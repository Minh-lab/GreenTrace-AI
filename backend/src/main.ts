import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app";
async function start() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: ["http://localhost:3000", "http://127.0.0.1:3000"],
  });
  app.use((_: unknown, res: any, next: () => void) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });
  app.enableShutdownHooks();
  await app.listen(4000, "127.0.0.1");
}
void start();
