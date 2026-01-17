import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions, TypeOrmOptionsFactory } from '@nestjs/typeorm';
import { DatabaseConfig } from '@config/database.config';

/**
 * Adaptador de TypeORM (Infrastructure)
 * Convierte la configuración del dominio a la configuración específica de TypeORM
 */
@Injectable()
export class TypeOrmConfigService implements TypeOrmOptionsFactory {
  private readonly logger = new Logger(TypeOrmConfigService.name);

  constructor(private configService: ConfigService) {}

  createTypeOrmOptions(): TypeOrmModuleOptions {
    const dbConfig = this.configService.get<DatabaseConfig>('database');
    const nodeEnv = this.configService.get<string>('NODE_ENV', 'development');
    const isProduction = nodeEnv === 'production';
    const isDevelopment = nodeEnv === 'development';

    if (!dbConfig) {
      const errorMsg = 'Database configuration is missing';
      this.logger.error(errorMsg);
      throw new Error(errorMsg);
    }

    // Validar configuración requerida
    this.validateConfiguration(dbConfig);

    // Mapear configuración del dominio a TypeORM
    const config: TypeOrmModuleOptions = {
      type: 'postgres',
      host: dbConfig.host,
      port: dbConfig.port,
      username: dbConfig.username,
      password: dbConfig.password,
      database: dbConfig.name,
      // Entidades
      entities: [__dirname + '/../../**/*.entity{.ts,. js}'],
      autoLoadEntities: true,

      // Sincronización (SOLO desarrollo)
      synchronize: isDevelopment,

      // Logging
      logging: this.mapLoggingLevel(dbConfig.logging),
      logger: isDevelopment ? 'advanced-console' : 'simple-console',

      // Pool de conexiones
      extra: {
        max: dbConfig.pool?.max,
        min: dbConfig.pool?.min,
        idleTimeoutMillis: dbConfig.pool?.idleTimeoutMillis,
        connectionTimeoutMillis: dbConfig.pool?.connectionTimeoutMillis,
      },

      // Migraciones (producción)
      migrations: [__dirname + '/../../migrations/*{.ts,.js}'],
      migrationsRun: isProduction,
      migrationsTableName: 'typeorm_migrations',

      // SSL
      ssl: dbConfig.ssl?.enabled
        ? {
            rejectUnauthorized: dbConfig.ssl.rejectUnauthorized,
          }
        : false,

      // Retry de conexión
      retryAttempts: dbConfig.retry?.attempts,
      retryDelay: dbConfig.retry?.delay,

      // Opciones adicionales
      dropSchema: false,
    };

    // Log de configuración (sin password)
    this.logConfiguration(dbConfig, nodeEnv, config.synchronize ?? false);

    return config;
  }

  /**
   * Valida que todas las variables requeridas estén presentes
   */
  private validateConfiguration(dbConfig: DatabaseConfig): void {
    const requiredFields: (keyof DatabaseConfig)[] = [
      'host',
      'port',
      'username',
      'name',
    ];

    const missingFields = requiredFields.filter(
      (field) => dbConfig || dbConfig[field],
    );

    if (missingFields.length > 0) {
      const errorMsg = `Missing required database configuration: ${missingFields.join(', ')}`;
      this.logger.error(errorMsg);
      throw new Error(errorMsg);
    }
  }

  /**
   * Mapea el nivel de logging del dominio a TypeORM
   */
  private mapLoggingLevel(
    logging: DatabaseConfig['logging'],
  ): boolean | ('query' | 'error' | 'warn' | 'schema')[] {
    if (!logging?.enabled) {
      return ['error'];
    }

    switch (logging.level) {
      case 'all':
        return ['query', 'error', 'warn', 'schema'];
      case 'query':
        return ['query', 'error'];
      case 'warn':
        return ['warn', 'error'];
      case 'error':
      default:
        return ['error'];
    }
  }

  /**
   * Log de configuración sin información sensible
   */
  private logConfiguration(
    dbConfig: DatabaseConfig,
    environment: string,
    synchronize: boolean,
  ): void {
    this.logger.log('Database configuration loaded', {
      host: dbConfig.host,
      port: dbConfig.port,
      database: dbConfig.name,
      synchronize,
      environment,
      ssl: dbConfig.ssl?.enabled ? 'enabled' : 'disabled',
      poolMax: dbConfig.pool?.max,
      poolMin: dbConfig.pool?.min,
    });
  }
}
