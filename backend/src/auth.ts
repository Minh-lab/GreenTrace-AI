import {
  Injectable,
  Controller,
  Module,
  Post,
  Get,
  Body,
  UnauthorizedException,
  ExecutionContext,
  UseGuards,
  ForbiddenException,
  SetMetadata,
  Global,
} from "@nestjs/common";
import { JwtModule, JwtService } from "@nestjs/jwt";
import { PrismaClient } from "@prisma/client";
import { randomBytes } from "node:crypto";
import { compare, hash } from "bcryptjs";
export const coop = "CoopOrgMSP",
  supply = "SupplyOrgMSP",
  reg = "RegulatorOrgMSP";
export interface Actor {
  unitId: string;
  orgMsp: string;
  sub: string;
}
@Injectable()
export class Db extends PrismaClient {
  async onModuleInit() {
    for (const [unitId, orgMsp, unitName] of [
      ["COOP_01", coop, "HTX Rau An Toàn Đông Anh"],
      ["SOCHE_A", supply, "Cơ sở Sơ chế & Đóng gói A"],
      ["SOCHE_B", supply, "Cơ sở Sơ chế & Đóng gói B"],
      ["REG_01", reg, "Chi cục Kiểm định Chất lượng"],
    ]) {
      await this.user.upsert({
        where: { unitId },
        update: {},
        create: {
          username: unitId.toLowerCase(),
          unitId,
          orgMsp,
          unitName,
          fullName: unitName,
          passwordHash: await hash("Demo@123", 10),
        },
      });
    }
  }
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
export const Role = (role: string) => SetMetadata("role", role);
@Injectable()
export class Guard {
  constructor(private jwt: JwtService) {}
  canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    try {
      const [, token] = /^Bearer (\S+)$/.exec(req.headers.authorization)!;
      req.user = this.jwt.verify(token);
    } catch {
      throw new UnauthorizedException();
    }
    const role = Reflect.getMetadata("role", ctx.getHandler());
    if (role && role !== req.user.orgMsp) throw new ForbiddenException();
    return true;
  }
}
@Controller("api/auth")
class Auth {
  constructor(
    private db: Db,
    private jwt: JwtService,
  ) {}
  @Post("login") async login(@Body() body: any) {
    const row =
      typeof body?.username === "string"
        ? await this.db.user.findUnique({ where: { username: body.username } })
        : null;
    if (
      !row ||
      typeof body.password !== "string" ||
      !(await compare(body.password, row.passwordHash))
    )
      throw new UnauthorizedException("Sai tài khoản hoặc mật khẩu");
    const { passwordHash, createdAt, ...user } = row;
    return {
      accessToken: this.jwt.sign({
        sub: user.id,
        orgId: user.orgMsp,
        orgMsp: user.orgMsp,
        unitId: user.unitId,
      }),
      user,
    };
  }
  @Get("units") @UseGuards(Guard) units() {
    return this.db.user.findMany({
      where: { orgMsp: supply },
      select: { unitId: true, unitName: true },
      orderBy: { unitId: "asc" },
    });
  }
}
@Global()
@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || randomBytes(48),
      signOptions: { expiresIn: "8h" },
    }),
  ],
  controllers: [Auth],
  providers: [Db, Guard],
  exports: [Db, Guard, JwtModule],
})
export class AuthModule {}
