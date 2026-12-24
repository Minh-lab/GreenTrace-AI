import Decimal from 'decimal.js';
import { Context, Contract } from 'fabric-contract-api';
import stringify from 'json-stringify-deterministic';

const COOP = 'CoopOrgMSP', SUPPLY = 'SupplyOrgMSP', REG = 'RegulatorOrgMSP';
type Status = 'CULTIVATING'|'PENDING_HANDOVER'|'RECEIVED'|'GRADED'|'REJECTED'|'PACKED'|'ON_SALE'|'RECALLED';
type Fields = Record<string, unknown>;
interface Batch {
    batchId: string; vegetableType: string; originLocation: string;
    coopUnitId: string; currentOwnerOrg: string; currentOwnerUnitId: string;
    gardenImageCid: string; cultivationHash: string;
    targetUnitId?: string; harvestWeightKg?: number;
    packageCount?: number; packedWeightKg?: number; weightPerPackageKg?: number;
    qualityGrade?: Fields; shippingHash?: string;
    recall?: Fields;
    status: Status; overrideFlagged: boolean; events: Fields[]; certificates: Fields[];
    createdAt: string; updatedAt: string;
}
function text(v: unknown, name: string): string {
    if (typeof v !== 'string' || !v.trim()) throw Error(`Missing ${name}`);
    return v;
}
function hash(v: unknown): string {
    const h = text(v,'hash');
    if (!/^[a-f0-9]{64}$/i.test(h)) throw Error('Invalid SHA-256');
    return h;
}
function iso(t: {seconds: {toString():string}, nanos:number}) {
    return new Date(Number(t.seconds.toString())*1000 + Math.floor(t.nanos/1e6)).toISOString();
}
function identity(ctx: Context, msp: string) {
    if (ctx.clientIdentity.getMSPID() !== msp) throw Error('Forbidden MSP');
    return text(ctx.clientIdentity.getAttributeValue('unitId'),'unitId');
}
async function read(ctx: Context, id: string): Promise<Batch> {
    const data = await ctx.stub.getState(text(id,'batchId'));
    if (!data.length) throw Error('Batch not found');
    return JSON.parse(data.toString());
}
async function save(ctx: Context, b: Batch, eventType: string, fields: Fields = {}) {
    const orgMsp = ctx.clientIdentity.getMSPID();
    const timestamp = iso(ctx.stub.getTxTimestamp());
    b.updatedAt = timestamp;
    b.events.push({eventType, orgMsp, unitId: identity(ctx,orgMsp), txId:ctx.stub.getTxID(), timestamp, ...fields});
    const json = stringify(b);
    await ctx.stub.putState(b.batchId, Buffer.from(json));
    return json;
}

function expectStatus(b: Batch, status: Status) {
    if (b.status !== status) throw Error(`Expected ${status}, got ${b.status}`);
}
function owner(ctx: Context, b: Batch, org: string, status: Status) {
    const unit = identity(ctx,org);
    expectStatus(b,status);
    if (unit !== b.currentOwnerUnitId || org !== b.currentOwnerOrg) throw Error('Wrong owner');
}
function positive(v: unknown) {
    if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0) throw Error('Invalid weight');
    return v;
}

function score(v: unknown, max: number) {
    if (typeof v !== 'number' || v < 0 || v > max) throw Error('Invalid score');
    return v;
}

async function regulatorBatch(ctx: Context, f: Fields) {
    identity(ctx,REG);
    const b = await read(ctx,text(f.batchId,'batchId'));
    if (b.status === 'RECALLED') throw Error('Batch RECALLED');
    return b;
}

export class GreenTraceContract extends Contract {
    async CreateBatch(ctx: Context, input: string) {
        const unit = identity(ctx, COOP);
        const f: Fields = JSON.parse(input);
        const batchId = text(f.batchId,'batchId');
        if ((await ctx.stub.getState(batchId)).length) throw Error('Batch already exists');
        const now = iso(ctx.stub.getTxTimestamp());
        return save(ctx, {
            batchId, vegetableType:text(f.vegetableType,'vegetableType'), originLocation:text(f.originLocation,'originLocation'),
            gardenImageCid:text(f.gardenImageCid,'gardenImageCid'), cultivationHash:hash(f.cultivationHash),
            coopUnitId:unit, currentOwnerUnitId:unit, currentOwnerOrg:COOP, status:'CULTIVATING',
            overrideFlagged:false, events:[], certificates:[], createdAt:now, updatedAt:now
        }, 'CREATE');
    }

    async RecordEvent(ctx: Context, input: string) {
        const f: Fields = JSON.parse(input);
        const b = await read(ctx,text(f.batchId,'batchId'));
        const eventHash = hash(f.eventHash);
        if (f.eventType === 'SHIP_RETAIL') {
            owner(ctx,b,SUPPLY,'PACKED');
            b.shippingHash = eventHash;
            b.status = 'ON_SALE';
            return save(ctx,b,'SHIP_RETAIL',{eventHash});
        }
        if (f.eventType !== 'HARVEST') throw Error('Invalid eventType');
        owner(ctx,b,COOP,'CULTIVATING');
        const harvestWeightKg = positive(f.harvestWeightKg);
        const targetUnitId = text(f.targetUnitId,'targetUnitId');
        if (!['SOCHE_A','SOCHE_B'].includes(targetUnitId)) throw Error('Invalid targetUnitId');
        const harvestDate = text(f.harvestDate,'harvestDate');
        b.harvestWeightKg = harvestWeightKg;
        b.targetUnitId = targetUnitId;
        b.status = 'PENDING_HANDOVER';
        return save(ctx,b,'HARVEST',{eventHash,harvestWeightKg,targetUnitId,harvestDate});
    }

    async ConfirmHandover(ctx: Context, input: string) {
        const unit = identity(ctx,SUPPLY);
        const f: Fields = JSON.parse(input);
        const b = await read(ctx,text(f.batchId,'batchId'));
        expectStatus(b,'PENDING_HANDOVER');
        if (unit !== b.targetUnitId) throw Error('Wrong targetUnitId');
        if (f.accepted === false) {
            const reason = text(f.reason,'reason');
            b.status = 'CULTIVATING';
            delete b.targetUnitId;
            delete b.harvestWeightKg;
            return save(ctx,b,'HANDOVER',{accepted:false,reason});
        }
        if (f.accepted !== true) throw Error('Invalid accepted');
        b.currentOwnerOrg = SUPPLY;
        b.currentOwnerUnitId = unit;
        b.status = 'RECEIVED';
        return save(ctx,b,'HANDOVER',{accepted:true});
    }

    async RecordQualityGrade(ctx: Context, input: string) {
        const f: Fields = JSON.parse(input);
        const b = await read(ctx,text(f.batchId,'batchId'));
        owner(ctx,b,SUPPLY,'RECEIVED');
        const grades = ['LOAI_BO','LOAI_2','LOAI_1'];
        const aiGrade = text(f.aiGrade,'aiGrade'), finalGrade = text(f.finalGrade,'finalGrade');
        if (!grades.includes(aiGrade) || !grades.includes(finalGrade)) throw Error('Invalid grade');
        const confidence = score(f.confidence,1), qualityScore = score(f.qualityScore,100);
        const isOverridden = aiGrade !== finalGrade || f.isOverridden === true;
        const overrideReason = isOverridden || confidence < 0.8 ? text(f.overrideReason,'overrideReason') : null;
        b.qualityGrade = {
            aiGrade, finalGrade, confidence, qualityScore, isOverridden, overrideReason,
            modelVersion:text(f.modelVersion,'modelVersion'), imageCid:text(f.imageCid,'imageCid'),
            gradcamCid:text(f.gradcamCid,'gradcamCid'), detailHash:hash(f.detailHash)
        };
        b.overrideFlagged = grades.indexOf(finalGrade) > grades.indexOf(aiGrade);
        b.status = finalGrade === 'LOAI_BO' ? 'REJECTED' : 'GRADED';
        return save(ctx,b,'QUALITY_GRADE',{finalGrade});
    }

    async PackBatch(ctx: Context, input: string) {
        const f: Fields = JSON.parse(input);
        const b = await read(ctx,text(f.batchId,'batchId'));
        owner(ctx,b,SUPPLY,'GRADED');
        const count = positive(f.packageCount), weight = positive(f.weightPerPackageKg);
        if (!Number.isSafeInteger(count)) throw Error('Invalid packageCount');
        const total = new Decimal(weight).times(count);
        if (!b.harvestWeightKg || total.gt(b.harvestWeightKg)) throw Error('Packed weight exceeds harvest');
        b.packageCount = count;
        b.packedWeightKg = total.toNumber();
        b.weightPerPackageKg = weight;
        b.status = 'PACKED';
        return save(ctx,b,'PACK',{packageCount:count,weightPerPackageKg:weight});
    }

    async AttachCertificate(ctx: Context, input: string) {
        const f: Fields = JSON.parse(input);
        const b = await regulatorBatch(ctx,f);
        const cert = {
            certType:text(f.certType,'certType'), certNumber:text(f.certNumber,'certNumber'),
            validUntil:text(f.validUntil,'validUntil'), pdfCid:text(f.pdfCid,'pdfCid'), certHash:hash(f.certHash)
        };
        b.certificates.push(cert);
        return save(ctx,b,'CERTIFICATE',{certNumber:cert.certNumber});
    }

    async TriggerRecall(ctx: Context, input: string) {
        const f: Fields = JSON.parse(input);
        const b = await regulatorBatch(ctx,f);
        b.recall = {
            reason:text(f.reason,'reason'), reportCid:text(f.reportCid,'reportCid'),
            recallHash:hash(f.recallHash), timestamp:iso(ctx.stub.getTxTimestamp())
        };
        b.status = 'RECALLED';
        return save(ctx,b,'RECALL');
    }

    async QueryBatchHistory(ctx: Context, batchId: string) {
        const batch = await read(ctx,batchId);
        const history = [];
        for await (const entry of ctx.stub.getHistoryForKey(batchId)) {
            history.push({txId:entry.txId, timestamp:iso(entry.timestamp)});
        }
        return stringify({...batch,history});
    }
}
export const contracts = [GreenTraceContract];
