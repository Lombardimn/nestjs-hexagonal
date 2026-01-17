import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './env.validation';
import databaseConfig from './database.config';
import serverConfig from './server.config';
import tokenConfig from './token.config';
import aesConfig from './aes.config';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      expandVariables: true,
      load: [
        databaseConfig, // PostgreSQL config
        serverConfig, // Puerto del servidor
        tokenConfig, // JWT tokens (access/refresh)
        aesConfig, // Encriptación AES
      ],
      validate: validateEnv,
    }),
  ],
})
export class ConfigLoaderModule {}
