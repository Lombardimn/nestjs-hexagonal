import z from 'zod';

export const envSchema = z.object({
  /*
   * Servidor
   */
  SERVER_PORT: z.coerce
    .number({ message: 'SERVER_PORT debe ser un número' })
    .min(1, 'SERVER_PORT debe ser mayor a 0')
    .max(65535, 'SERVER_PORT debe ser menor a 65536')
    .default(3000)
    .describe('Puerto donde corre el servidor HTTP'),

  /*
   * Base de Datos
   */
  DATABASE_HOST: z
    .string()
    .default('localhost')
    .describe('Host de la base de datos'),
  DATABASE_PORT: z.coerce
    .number({ message: 'DATABASE_PORT debe ser un número' })
    .min(1, 'DATABASE_PORT debe ser mayor a 0')
    .max(65535, 'DATABASE_PORT debe ser menor a 65536')
    .default(5432)
    .describe('Puerto de la base de datos'),
  DATABASE_NAME: z
    .string()
    .default('myapp')
    .describe('Nombre de la base de datos'),
  DATABASE_USER: z
    .string()
    .default('postgres')
    .describe('Usuario de la base de datos'),
  DATABASE_PASSWORD: z
    .string()
    .default('postgres')
    .describe('Contraseña de la base de datos'),

  /*
   * JWT Tokens
   */
  JWT_ACCESS_TOKEN_KEY: z
    .string({ message: 'JWT_ACCESS_TOKEN_KEY es obligatorio' })
    .min(
      8,
      'JWT_ACCESS_TOKEN_KEY debe tener una longitud mínima de 8 caracteres',
    )
    .default('secretKey')
    .describe('Clave secreta para firmar los Access Tokens'),
  JWT_ACCESS_TOKEN_EXPIRATION: z
    .string({ message: 'JWT_ACCESS_TOKEN_EXPIRATION es obligatorio' })
    .regex(
      /^(\d+)(s|m|h|d)$/,
      'JWT_ACCESS_TOKEN_EXPIRATION debe tener el formato correcto (e.g., 15m, 1h)',
    )
    .default('15m')
    .describe('Tiempo de expiración del Access Token'),
  JWT_REFRESH_TOKEN_KEY: z
    .string({ message: 'JWT_REFRESH_TOKEN_KEY es obligatorio' })
    .min(
      8,
      'JWT_REFRESH_TOKEN_KEY debe tener una longitud mínima de 8 caracteres',
    )
    .default('refreshSecretKey')
    .describe('Clave secreta para firmar los Refresh Tokens'),
  JWT_REFRESH_TOKEN_EXPIRATION: z
    .string({ message: 'JWT_REFRESH_TOKEN_EXPIRATION es obligatorio' })
    .regex(
      /^(\d+)(s|m|h|d)$/,
      'JWT_REFRESH_TOKEN_EXPIRATION debe tener el formato correcto (e.g., 7d, 30d)',
    )
    .default('7d')
    .describe('Tiempo de expiración del Refresh Token'),

  /*
   * Encriptación AES
   */
  AES_ENCRYPTION_KEY: z
    .string({ message: 'AES_ENCRYPTION_KEY es obligatorio' })
    .refine(
      (val) => [16, 24, 32].includes(val.length),
      'AES_ENCRYPTION_KEY debe tener una longitud de 16, 24 o 32 caracteres (AES-128/192/256)',
    )
    .default('1234567890123456')
    .describe('Clave para la encriptación AES'),
  AES_ENCRYPTION_IV: z
    .string({ message: 'AES_ENCRYPTION_IV es obligatorio' })
    .refine(
      (val) => val.length === 16,
      'AES_ENCRYPTION_IV debe tener una longitud de 16 caracteres',
    )
    .default('1234567890123456')
    .describe('Vector de inicialización (IV) para la encriptación AES'),
});

export type EnvVariables = z.infer<typeof envSchema>;

/**
 * FUNCIÓN DE VALIDACIÓN
 *
 * Esta función valida las variables de entorno contra el schema.
 * Se ejecuta automáticamente al iniciar la aplicación.
 *
 * @param config - Objeto con las variables de entorno (process.env)
 * @returns Los datos validados y parseados
 * @throws Error si la validación falla
 */
export function validateEnv(config: Record<string, unknown>): EnvVariables {
  const result = envSchema.safeParse(config);

  if (!result.success) {
    // Formatear los errores
    const errors = result.error.issues.map(
      (err: z.core.$ZodIssue) => `❌ ${err.path.join('.')}: ${err.message}`,
    );

    // Imprime los errores en consola
    console.error('\n🚨 ================================');
    console.error('🚨 CONFIG VALIDATION FAILED');
    console.error('🚨 ================================\n');
    console.error(errors.join('\n'));
    console.error('\n💡 Revisa tu archivo .env\n');

    throw new Error(
      '❌ Variables de entorno no validas. Revisa la consola para más detalles.',
    );
  }

  return result.data;
}
