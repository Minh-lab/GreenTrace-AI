import {
  Module,
  Injectable,
  UnprocessableEntityException,
  ServiceUnavailableException,
} from "@nestjs/common";
import { createHash } from "node:crypto";
import stringify from "json-stable-stringify";
export const canonicalHash = (data: unknown) =>
  createHash("sha256").update(stringify(data)!).digest("hex");
export function multipart(
  data: Buffer,
  name = "file",
  mime = "application/octet-stream",
) {
  const form = new FormData();
  form.append(name, new Blob([new Uint8Array(data)], { type: mime }), "upload");
  return form;
}
@Injectable()
export class Ipfs {
  async add(data: Buffer, onlyHash = false) {
    const res = await fetch(
      `http://${process.env.IPFS_HOST || "127.0.0.1"}:5001/api/v0/add?` +
        (onlyHash ? "only-hash=true&pin=false" : "pin=true"),
      {
        method: "POST",
        body: multipart(data),
        signal: AbortSignal.timeout(20000),
      },
    );
    if (!res.ok) throw new ServiceUnavailableException("IPFS add failed");
    return ((await res.json()) as { Hash: string }).Hash;
  }
  upload(file: Express.Multer.File, pdf = false) {
    const b = file?.buffer;
    if (
      !b ||
      !(
        b.subarray(0, 3).toString("hex") === "ffd8ff" ||
        b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" ||
        (b.toString("ascii", 0, 4) === "RIFF" &&
          b.toString("ascii", 8, 12) === "WEBP") ||
        (pdf && b.toString("ascii", 0, 5) === "%PDF-")
      )
    )
      throw new UnprocessableEntityException("Tệp không hợp lệ");
    return this.add(b);
  }
}
@Module({ providers: [Ipfs], exports: [Ipfs] })
export class IpfsModule {}
