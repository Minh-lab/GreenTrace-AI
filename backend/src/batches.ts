import {
  Controller,
  Module,
  UseGuards,
  UseInterceptors,
  Req,
  Post,
  Get,
  Body,
  Param,
  UploadedFile,
  Query,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  ConflictException,
  Injectable,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { Db, Guard, Role, Actor, coop, supply, reg } from "./auth";
import { z } from "zod";
type Request = { user: Actor };
type File = Express.Multer.File;
const Upload = () =>
  UseInterceptors(
    FileInterceptor("file", {
      limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 16 },
    }),
  );
import { AiClient, AiClientModule, grade } from "./ai";
import { Fabric, FabricModule } from "./fabric";
import { Ipfs, IpfsModule, canonicalHash } from "./ipfs";
const text = z.string().trim().min(1).max(4000),
  notes = z.string().max(4000).default(""),
  vegetable = z.enum(["tomato", "potato", "cucumber", "capsicum"]);
function parse<T>(schema: z.ZodType<T>, body: unknown) {
  const result = schema.safeParse(body);
  if (!result.success)
    throw new BadRequestException(
      result.error.issues.map((i) => i.path.join(".") + ": " + i.message),
    );
  return result.data;
}
import { Trace, PublicTraceModule, visible } from "./trace";
@Controller("api/batches")
@UseGuards(Guard)
class Batches {
  constructor(
    private trace: Trace,
    private ai: AiClient,
    private db: Db,
    private fabric: Fabric,
    private ipfs: Ipfs,
  ) {}
  @Get(":id") detail(@Req() r: Request, @Param("id") id: string) {
    return this.trace.load(id, r.user);
  }
  @Post(":id/ship-retail") @Role(supply) ship(
    @Req() r: Request,
    @Param("id") batchId: string,
    @Body() body: unknown,
  ) {
    const data = parse(
      z.object({
        temperatureC: z.number(),
        durationHours: z.number().nonnegative(),
        retailLocation: text,
        notes,
      }),
      body,
    );
    return this.event(r.user, batchId, "SHIP_RETAIL", data);
  }
  @Get() async list(@Req() r: Request, @Query() q: Record<string, string>) {
    const rows = await this.db.batchDetail.findMany({
      select: { batchId: true },
      where: { batchId: { contains: q.search || "", mode: "insensitive" } },
      orderBy: { updatedAt: "desc" },
    });
    const out = [];
    for (let i = 0; i < rows.length; i += 6) {
      const assets = await Promise.all(
        rows
          .slice(i, i + 6)
          .map((row) => this.fabric.read(row.batchId, r.user.unitId)),
      );
      for (const a of assets)
        if (
          visible(r.user, a) &&
          (!q.status || a.status === q.status) &&
          (!q.aiGrade || a.qualityGrade?.aiGrade === q.aiGrade) &&
          (!q.overrideFlagged ||
            String(a.overrideFlagged) === q.overrideFlagged)
        )
          out.push(a);
    }
    return out;
  }
  @Post(":id/harvest") @Role(coop) harvest(
    @Req() r: Request,
    @Param("id") batchId: string,
    @Body() body: unknown,
  ) {
    const data = parse(
      z.object({
        harvestDate: z.iso.date(),
        harvestWeightKg: z.number().positive(),
        targetUnitId: z.enum(["SOCHE_A", "SOCHE_B"]),
        notes,
      }),
      body,
    );
    return this.event(r.user, batchId, "HARVEST", data);
  }
  private event(
    user: Actor,
    batchId: string,
    eventType: string,
    payloadJson: Record<string, string | number>,
  ) {
    const data = {
      batchId,
      eventType,
      payloadJson,
      createdByUnitId: user.unitId,
    };
    const eventHash = canonicalHash(data);
    return this.fabric.write(
      user,
      "RecordEvent",
      { batchId, eventType, eventHash, ...payloadJson },
      (tx) =>
        tx.batchEventDetail.create({
          data: { ...data, payloadHash: eventHash },
        }),
    );
  }

  @Post() @Role(coop) @Upload() async create(
    @Req() r: Request,
    @Body() body: unknown,
    @UploadedFile() file: File,
  ) {
    const input = parse(
      z.object({
        batchId: z.string().regex(/^[A-Za-z0-9_-]{1,80}$/),
        vegetableType: vegetable,
        originLocation: text,
        sowingDate: z.iso.date(),
        fertilizerLog: text,
        pesticideWaitDays: z
          .string()
          .regex(/^\d{1,6}$/)
          .transform(Number),
        notes,
      }),
      body,
    );
    const fields = { ...input, gardenImageCid: await this.ipfs.upload(file) };
    const data = { ...fields, cultivationHash: canonicalHash(fields) };
    return this.fabric.write(r.user, "CreateBatch", data, (tx) =>
      tx.batchDetail.create({ data }),
    );
  }
  @Post(":id/handover/confirm") @Role(supply) async confirm(
    @Req() r: Request,
    @Param("id") batchId: string,
    @Body() body: unknown,
  ) {
    const data = parse(
      z.discriminatedUnion("accepted", [
        z.object({ accepted: z.literal(true) }),
        z.object({ accepted: z.literal(false), reason: text }),
      ]),
      body,
    );
    return this.fabric.write(r.user, "ConfirmHandover", { batchId, ...data });
  }
  @Role(supply) @Post(":id/ai-preview") @Upload() async preview(
    @Req() r: Request,
    @Param("id") batchId: string,
    @Body() body: unknown,
    @UploadedFile() file: File,
  ) {
    const a = await this.fabric.read(batchId, r.user.unitId);
    if (a.currentOwnerUnitId !== r.user.unitId) throw new ForbiddenException();
    if (a.status !== "RECEIVED") throw new ConflictException(a.status);
    const { vegetableType } = parse(
      z.object({ vegetableType: vegetable }),
      body,
    );
    if (vegetableType !== a.vegetableType)
      throw new BadRequestException("Loại rau không khớp lô");
    return this.ai.preview(r.user, batchId, vegetableType, file);
  }
  @Role(supply) @Post(":id/grade") async record(
    @Req() r: Request,
    @Param("id") batchId: string,
    @Body() body: unknown,
  ) {
    const { previewToken, finalGrade, overrideReason } = parse(
      z.object({
        previewToken: text,
        finalGrade: grade,
        overrideReason: z.string().trim().max(4000).optional(),
      }),
      body,
    );
    const { image, result } = this.ai.get(previewToken, batchId, r.user);
    const {
      aiGrade,
      qualityScore,
      confidence,
      probabilities,
      modelVersion,
      modelName,
      weightsSha256,
      gradcamPngBase64,
    } = result;
    const isOverridden = aiGrade !== finalGrade,
      reasonRequired = isOverridden || confidence < 0.8;
    if (reasonRequired && !overrideReason)
      throw new BadRequestException("Cần nhập lý do ghi đè");
    const [imageCid, gradcamCid] = await Promise.all([
      this.ipfs.add(image),
      this.ipfs.add(Buffer.from(gradcamPngBase64, "base64")),
    ]);
    const fields = {
      batchId,
      aiGrade,
      qualityScore,
      confidence,
      probabilitiesJson: {
        fresh: Number(probabilities.fresh.toPrecision(12)),
        rotten: Number(probabilities.rotten.toPrecision(12)),
      },
      modelVersion,
      modelName,
      weightsSha256,
      imageCid,
      gradcamCid,
      isOverridden,
      finalGrade,
      overrideReason: reasonRequired ? overrideReason! : null,
    };
    const data = { ...fields, detailHash: canonicalHash(fields) };
    const asset = await this.fabric.write(
      r.user,
      "RecordQualityGrade",
      data,
      (tx) => tx.qualityInspectionDetail.create({ data }),
    );
    this.ai.remove(previewToken);
    return asset;
  }
  @Post(":id/pack") @Role(supply) async pack(
    @Req() r: Request,
    @Param("id") batchId: string,
    @Body() body: unknown,
  ) {
    const data = parse(
      z.object({
        packageCount: z.number().int().positive(),
        weightPerPackageKg: z.number().positive(),
      }),
      body,
    );
    return this.fabric.write(r.user, "PackBatch", { batchId, ...data });
  }
  @Post(":id/certificates") @Role(reg) @Upload() async certificate(
    @Req() r: Request,
    @Param("id") batchId: string,
    @Body() body: unknown,
    @UploadedFile() file: File,
  ) {
    const input = parse(
      z.object({
        certType: text,
        certNumber: text,
        validUntil: z.iso.date(),
        notes,
      }),
      body,
    );
    const fields = {
      ...input,
      batchId,
      pdfCid: await this.ipfs.upload(file, true),
    };
    const data = { ...fields, certHash: canonicalHash(fields) };
    return this.fabric.write(r.user, "AttachCertificate", data, (tx) =>
      tx.certificateDetail.create({ data }),
    );
  }
  @Post(":id/recall") @Role(reg) @Upload() async recall(
    @Req() r: Request,
    @Param("id") batchId: string,
    @Body() body: unknown,
    @UploadedFile() file: File,
  ) {
    const { reason } = parse(z.object({ reason: text }), body);
    const fields = {
      batchId,
      reason,
      reportCid: await this.ipfs.upload(file, true),
    };
    return this.fabric.write(r.user, "TriggerRecall", {
      ...fields,
      recallHash: canonicalHash(fields),
    });
  }
}
@Module({
  imports: [PublicTraceModule, AiClientModule, FabricModule, IpfsModule],
  controllers: [Batches],
})
export class BatchesModule {}
