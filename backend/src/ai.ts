import {
  Module,
  Injectable,
  BadRequestException,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { Actor } from "./auth";
import { multipart } from "./ipfs";
import { z } from "zod";
export const grade = z.enum(["LOAI_1", "LOAI_2", "LOAI_BO"]);
const prediction = z.object({
  aiGrade: grade,
  confidence: z.number(),
  qualityScore: z.number(),
  probabilities: z.object({ fresh: z.number(), rotten: z.number() }),
  gradcamPngBase64: z.string().min(1),
  modelVersion: z.string(),
  modelName: z.string(),
  weightsSha256: z.string(),
  requiresManualReview: z.boolean(),
  inferenceTimeMs: z.number(),
});
type Preview = {
  batchId: string;
  user: Actor;
  image: Buffer;
  result: z.infer<typeof prediction>;
};
@Injectable()
export class AiClient {
  private cache = new Map<string, Preview>();
  async preview(
    user: Actor,
    batchId: string,
    vegetableType: string,
    file: Express.Multer.File,
  ) {
    if (!file) throw new UnprocessableEntityException("Thiếu ảnh");
    const form = multipart(file.buffer, "image", file.mimetype);
    form.append("vegetableType", vegetableType);
    const response = await fetch(`http://${process.env.AI_HOST || "127.0.0.1"}:8000/api/v1/classify`, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(30000),
    });
    const json: any = await response.json();
    if (response.status === 422)
      throw new UnprocessableEntityException(
        json.message ? json : "Ảnh không hợp lệ",
      );
    const parsed = prediction.safeParse(json);
    if (!response.ok || !parsed.success)
      throw new ServiceUnavailableException("AI unavailable");
    const result = parsed.data,
      previewToken = randomUUID();
    if (this.cache.size >= 24)
      this.cache.delete(this.cache.keys().next().value!);
    this.cache.set(previewToken, { batchId, user, image: file.buffer, result });
    setTimeout(() => this.cache.delete(previewToken), 600000).unref();
    return { ...result, previewToken };
  }
  get(token: string, batchId: string, user: Actor) {
    const entry = this.cache.get(token);
    if (
      !entry ||
      entry.batchId !== batchId ||
      entry.user.sub !== user.sub ||
      entry.user.unitId !== user.unitId
    )
      throw new BadRequestException("Kết quả không hợp lệ hoặc đã hết hạn");
    return entry;
  }
  remove(token: string) {
    this.cache.delete(token);
  }
}
@Module({ providers: [AiClient], exports: [AiClient] })
export class AiClientModule {}
