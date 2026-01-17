export interface DatabaseConfig {
  host: string;
  port: number;
  name: string;
  username: string;
  password: string;
  // Configuraciones adicionales
  ssl?: {
    enabled: boolean;
    rejectUnauthorized: boolean;
  };
  pool?: {
    max: number;
    min: number;
    idleTimeoutMillis: number;
    connectionTimeoutMillis: number;
  };
  retry?: {
    attempts: number;
    delay: number;
  };
  logging?: {
    enabled: boolean;
    level: 'query' | 'error' | 'warn' | 'all';
  };
}

export default () => {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const isProduction = nodeEnv === 'production';
  const isDevelopment = nodeEnv === 'development';

  return {
    database: {
      host: process.env.DATABASE_HOST,
      port: parseInt(process.env.DATABASE_PORT || '5432', 10),
      name: process.env.DATABASE_NAME,
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,

      // Configuraciones avanzadas
      ssl: {
        enabled: isProduction,
        rejectUnauthorized:
          process.env.DATABASE_SSL_REJECT_UNAUTHORIZED === 'true',
      },

      pool: {
        max: isProduction ? 20 : 10,
        min: isProduction ? 5 : 2,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
      },

      retry: {
        attempts: isProduction ? 10 : 3,
        delay: 3000,
      },

      logging: {
        enabled: isDevelopment,
        level: isDevelopment ? 'all' : 'error',
      },
    } as DatabaseConfig,
  };
};
