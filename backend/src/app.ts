import { Module } from "@nestjs/common";
import { AuthModule } from "./auth";
import { BatchesModule } from "./batches";
@Module({ imports: [AuthModule, BatchesModule] })
export class AppModule {}
