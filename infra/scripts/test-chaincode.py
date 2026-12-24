"""Real Fabric peer CLI acceptance tests. No backend or simulated ledger."""
from network import peer, ORGS
from deploy import ORDER, ENDORSERS
import uuid, json, hashlib

C,A,B,R = 'COOP_01','SOCHE_A','SOCHE_B','REG_01'
base = 'CLI-'+uuid.uuid4().hex[:12]
H = hashlib.sha256(base.encode()).hexdigest()
channel = ['-C','greentrace','-n','greentrace']

def invoke(unit,fn,error=None,**fields):
    org = next(org for org,(_,units) in ORGS.items() if unit in units)
    payload = json.dumps({'Args':[fn,json.dumps(dict(batchId=batch,**fields))]})
    try:
        peer(org,'chaincode','invoke',*channel,'-c',payload,*ORDER,*ENDORSERS,'--waitForEvent',unit=unit)
    except RuntimeError as exc:
        if not error or error not in str(exc):
            raise
        print('BLOCK',unit,fn,error)
    else:
        assert not error, (fn,'expected refusal',error)
        print('OK',batch,unit,fn)

def query(org='cooporg'):
    payload = json.dumps({'Args':['QueryBatchHistory',batch]})
    return json.loads(peer(org,'chaincode','query',*channel,'-c',payload,unit=ORGS[org][1][0]))

create = dict(vegetableType='Tomato',originLocation='Dong Anh',gardenImageCid='garden',cultivationHash=H)
batch = base
invoke(A,'CreateBatch','MSP',**create)
invoke(C,'CreateBatch',**create)
invoke(C,'CreateBatch','exists',**create)
asset = query()
assert asset['status']=='CULTIVATING' and asset['coopUnitId']==C and len(asset['history'])==1

harvest = dict(eventType='HARVEST',harvestDate='2026-01-01',eventHash=H,targetUnitId=A,harvestWeightKg=3)
invoke(C,'RecordEvent','weight',**{**harvest,'harvestWeightKg':0})
invoke(C,'RecordEvent','targetUnitId',**{**harvest,'targetUnitId':R})
invoke(C,'RecordEvent',**harvest)
invoke(B,'ConfirmHandover','targetUnitId',accepted=True,unitId=A)
invoke(A,'ConfirmHandover','reason',accepted=False)
invoke(A,'ConfirmHandover',accepted=False,reason='Mismatch')
assert query()['status']=='CULTIVATING'
invoke(C,'RecordEvent',**harvest)
invoke(A,'ConfirmHandover',accepted=True)
assert query()['currentOwnerUnitId']==A and query()['status']=='RECEIVED'

pack = dict(packageCount=6,weightPerPackageKg=0.5)
grade = dict(aiGrade='LOAI_2',finalGrade='LOAI_1',isOverridden=True,qualityScore=72,confidence=0.9,modelVersion='cli-test',imageCid='photo',gradcamCid='heatmap',detailHash=H)
invoke(A,'PackBatch','GRADED',**pack)
invoke(B,'RecordQualityGrade','owner',**grade)
invoke(A,'RecordQualityGrade','overrideReason',**grade)
invoke(A,'RecordQualityGrade','overrideReason',**{**grade,'isOverridden':False})
invoke(A,'RecordQualityGrade',overrideReason='Inspected',**grade)
assert query()['overrideFlagged'] and query()['status']=='GRADED'
invoke(C,'PackBatch','MSP',**pack)
invoke(B,'PackBatch','owner',**pack)
invoke(A,'PackBatch','weight',packageCount=7,weightPerPackageKg=0.5)
invoke(A,'PackBatch',**pack)
assert query()['packedWeightKg']==3
invoke(A,'RecordEvent',eventType='SHIP_RETAIL',eventHash=H)
assert query()['status']=='ON_SALE' and query()['shippingHash']==H

cert = dict(certType='VietGAP',certNumber='CLI',validUntil='2028-01-01',pdfCid='pdf',certHash=H)
recall = dict(reason='Inspection',reportCid='report',recallHash=H)
invoke(A,'AttachCertificate','MSP',**cert)
invoke(R,'AttachCertificate',**cert)
invoke(C,'TriggerRecall','MSP',**recall)
invoke(R,'TriggerRecall',**recall)
invoke(R,'TriggerRecall','RECALLED',**recall)
invoke(R,'AttachCertificate','RECALLED',**cert)
invoke(A,'PackBatch','RECALLED',**pack)
assets = [query(org) for org in ORGS]
assert assets[0]==assets[1]==assets[2]
asset = assets[0]
assert asset['status']=='RECALLED' and asset['certificates']==[cert] and asset['recall']['reason']==recall['reason']
assert len(asset['history'])==len(asset['events'])==10
assert {item['txId'] for item in asset['history']}=={event['txId'] for event in asset['events']}
print('PASS TC-10',batch,list(ORGS),asset['status'],len(asset['history']),asset['history'][0])
batch += '-BAD'
invoke(C,'CreateBatch',**create)
invoke(C,'RecordEvent',**harvest)
invoke(R,'ConfirmHandover','MSP',accepted=True)
invoke(A,'ConfirmHandover',accepted=True)
invoke(A,'RecordQualityGrade',**{**grade,'aiGrade':'LOAI_BO','finalGrade':'LOAI_BO','isOverridden':False})
assert query()['status']=='REJECTED'
invoke(A,'PackBatch','REJECTED',**pack)
print('PASS CLI')
