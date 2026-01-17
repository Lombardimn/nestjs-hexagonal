import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ServerConfig } from '@config/server.config';
import { getServerConfig, setupApp } from './setup.app';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const config: ServerConfig = getServerConfig(app);
  setupApp(app);

  await app.listen(config.port);
}

bootstrap().catch((err) => {
  console.error('Error during application bootstrap:', err);
  process.exit(1);
});
