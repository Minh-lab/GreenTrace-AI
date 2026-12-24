import {
  Injectable,
  Module,
  ForbiddenException,
  ConflictException,
  NotFoundException,
  ServiceUnavailableException,
} from "@nestjs/common";
import { Client, credentials } from "@grpc/grpc-js";
import { connect, signers, Gateway } from "@hyperledger/fabric-gateway";
import { readFileSync } from "node:fs";
import { createPrivateKey } from "node:crypto";
import { Db, Actor, coop, supply, reg } from "./auth";
import { Prisma } from "@prisma/client";
const peers: Record<string, [string, number]> = {
  COOP_01: [coop, 7051],
  SOCHE_A: [supply, 9051],
  SOCHE_B: [supply, 9051],
  REG_01: [reg, 11051],
};
@Injectable()
export class Fabric {
  constructor(private db: Db) {}
  private connections = new Map<string, { gateway: Gateway; client: Client }>();
  private contract(unit: string) {
    if (!this.connections.has(unit)) {
      const [mspId, port] = peers[unit];
      const pem = (s: string) =>
        readFileSync("../infra/identities/" + unit + "/" + s + ".pem");
      const client = new Client(
        (process.env.FABRIC_DNS === "true" ? `peer0.${mspId.slice(0, -3).toLowerCase()}.greentrace.local` : "127.0.0.1") + ":" + port,
        credentials.createSsl(pem("tls")),
        {
          "grpc.ssl_target_name_override":
            "peer0." + mspId.slice(0, -3).toLowerCase() + ".greentrace.local",
        },
      );
      const opts = () => ({ deadline: Date.now() + 10000 });
      const gateway = connect({
        client,
        identity: { mspId, credentials: pem("cert") },
        signer: signers.newPrivateKeySigner(createPrivateKey(pem("key"))),
        evaluateOptions: opts,
        endorseOptions: opts,
        submitOptions: opts,
        commitStatusOptions: () => ({ deadline: Date.now() + 25000 }),
      });
      this.connections.set(unit, { gateway, client });
    }
    return this.connections
      .get(unit)!
      .gateway.getNetwork("greentrace")
      .getContract("greentrace");
  }
  onModuleDestroy() {
    for (const { gateway, client } of this.connections.values()) {
      gateway.close();
      client.close();
    }
  }
  private async invoke(unit: string, method: string, arg: string) {
    const cc = this.contract(unit);
    try {
      const data =
        method === "QueryBatchHistory"
          ? await cc.evaluateTransaction(method, arg)
          : await cc.submitTransaction(method, arg);
      return JSON.parse(Buffer.from(data).toString());
    } catch (e: any) {
      const message =
        e.details?.[0]?.message || e.message || "Fabric unavailable";
      if (/Wrong targetUnitId|Wrong owner|Forbidden MSP/.test(message))
        throw new ForbiddenException(message);
      if (/Batch not found/.test(message)) throw new NotFoundException(message);
      if (
        /Expected |already exists|exceeds harvest|RECALLED|Missing |Invalid /.test(
          message,
        )
      )
        throw new ConflictException(message);
      console.error(e);
      throw new ServiceUnavailableException(
        "Không thể xác minh giao dịch Fabric",
      );
    }
  }
  read(batchId: string, unit = "REG_01") {
    return this.invoke(unit, "QueryBatchHistory", batchId);
  }
  async write(
    user: Actor,
    method: string,
    data: { batchId: string; [key: string]: unknown },
    stage?: (tx: Prisma.TransactionClient) => Promise<unknown>,
  ) {
    // Serialize related writes; no detail becomes visible until peer commit succeeds.
    try {
      return await this.db.$transaction(
        async (tx) => {
          await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${data.batchId}))`;
          if (stage) await stage(tx);
          const asset = await this.invoke(
            user.unitId,
            method,
            JSON.stringify(data),
          );
          return { ...asset, txId: asset.events.at(-1).txId };
        },
        { timeout: 75000 },
      );
    } catch (e: any) {
      if (e.code === "P2002") throw new ConflictException("Bản ghi đã tồn tại");
      if (e.code === "P2003") throw new NotFoundException();
      throw e;
    }
  }
}
@Module({ providers: [Fabric], exports: [Fabric] })
export class FabricModule {}
