import { ServerConfig } from '@config/server.config';
import { generateSwaggerDocs } from 'src/utils/generateSwagger';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const httpMethods = ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'];

export function getServerConfig(app: INestApplication): ServerConfig {
  const config: ConfigService = app.get(ConfigService);
  return config.get<ServerConfig>('server')!;
}

export const setupApp = (app: INestApplication) => {
  const config = app.get(ConfigService);
  const apiPrefix = config.get<string>('server.apiPrefix')!;
  app.setGlobalPrefix(apiPrefix);

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      skipMissingProperties: false,
      transformOptions: {
        // Opcional: conversión automática de tipos
        enableImplicitConversion: true,
      },
    }),
  );

  app.enableCors({
    methods: httpMethods.join(','),
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });

  generateSwaggerDocs(app);
};
