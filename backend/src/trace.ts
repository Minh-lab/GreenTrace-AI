import {
  Module,
  Controller,
  Injectable,
  Get,
  Param,
  ForbiddenException,
} from "@nestjs/common";
import { Db, Actor, reg } from "./auth";
import { Fabric, FabricModule } from "./fabric";
import { Ipfs, IpfsModule, canonicalHash } from "./ipfs";
export function visible(u: Actor, a: any) {
  return (
    u.orgMsp === reg ||
    [a.coopUnitId, a.currentOwnerUnitId, a.targetUnitId].includes(u.unitId)
  );
}
@Injectable()
export class Trace {
  constructor(
    private db: Db,
    private fabric: Fabric,
    private ipfs: Ipfs,
  ) {}
  async load(batchId: string, user?: Actor) {
    const a = await this.fabric.read(batchId, user?.unitId);
    if (user && !visible(user, a)) throw new ForbiddenException();
    const row = await this.db.batchDetail.findUnique({
      where: { batchId },
      include: {
        events: { orderBy: { id: "asc" } },
        inspection: true,
        certificates: { orderBy: { id: "asc" } },
      },
    });
    const tamperedFields: string[] = [];
    const check = (
      label: string,
      hash: string,
      stored: string,
      data: unknown,
    ) => {
      if (hash !== stored || canonicalHash(data) !== hash)
        tamperedFields.push(label);
    };
    const files: Record<string, string> = { gardenImageCid: a.gardenImageCid };
    if (!row) tamperedFields.push("BatchDetail");
    else {
      const {
        updatedAt,
        events,
        inspection,
        certificates,
        cultivationHash,
        ...fields
      } = row;
      check("cultivationHash", a.cultivationHash, cultivationHash, fields);
      const hashed = a.events.filter((e: any) => e.eventHash);
      if (hashed.length !== events.length) tamperedFields.push("events");
      events.forEach(({ id, createdAt, payloadHash, ...data }, i) =>
        check(
          `events[${i}].eventHash`,
          hashed[i]?.eventHash,
          payloadHash,
          data,
        ),
      );
      if (inspection) {
        const { id, createdAt, detailHash, ...data } = inspection;
        check("detailHash", a.qualityGrade?.detailHash, detailHash, data);
      } else if (a.qualityGrade) tamperedFields.push("detailHash");
      if (certificates.length !== a.certificates.length)
        tamperedFields.push("certificates");
      certificates.forEach(({ id, createdAt, certHash, ...data }, i) =>
        check(
          `certificates[${i}].certHash`,
          a.certificates[i]?.certHash,
          certHash,
          data,
        ),
      );
    }
    if (a.qualityGrade)
      Object.assign(files, {
        imageCid: a.qualityGrade.imageCid,
        gradcamCid: a.qualityGrade.gradcamCid,
      });
    a.certificates.forEach(
      (c: any, i: number) => (files[`certificates[${i}].pdfCid`] = c.pdfCid),
    );
    if (a.recall) files.reportCid = a.recall.reportCid;
    await Promise.all(
      Object.entries(files).map(async ([key, cid]) => {
        try {
          if (/^[a-zA-Z0-9]+$/.test(cid)) {
            const res = await fetch(`http://${process.env.IPFS_HOST || "127.0.0.1"}:8080/ipfs/` + cid, {
              signal: AbortSignal.timeout(12000),
            });
            if (
              res.ok &&
              (await this.ipfs.add(
                Buffer.from(await res.arrayBuffer()),
                true,
              )) === cid
            )
              return;
          }
        } catch {
          /* Do not label unavailable evidence as verified. */
        }
        tamperedFields.push(key);
      }),
    );
    const {
      events: eventDetails,
      certificates: certificateDetails,
      inspection,
      ...detail
    } = row ?? { events: [], certificates: [], inspection: null };
    return {
      ...a,
      detail: row ? detail : null,
      eventDetails,
      certificateDetails,
      inspection,
      integrityStatus: tamperedFields.length ? "TAMPERED" : "VALID",
      tamperedFields,
    };
  }
}
@Controller("api/public")
class PublicTrace {
  constructor(private trace: Trace) {}
  @Get("trace/:id") traceBatch(@Param("id") id: string) {
    return this.trace.load(id);
  }
}
@Module({
  imports: [IpfsModule, FabricModule],
  controllers: [PublicTrace],
  providers: [Trace],
  exports: [Trace],
})
export class PublicTraceModule {}
