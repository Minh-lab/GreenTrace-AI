import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app";
async function start() {
  const app = await NestFactory.create(AppModule);
  const port = process.env.WEB_PORT || "3000";
  app.enableCors({
    origin: [`http://localhost:${port}`, `http://127.0.0.1:${port}`],
  });
  app.use((_: unknown, res: any, next: () => void) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });
  app.enableShutdownHooks();
  await app.listen(4000, process.env.LISTEN_HOST || "127.0.0.1");
}
void start();
