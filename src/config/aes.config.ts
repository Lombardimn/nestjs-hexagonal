export interface AESConfig {
  key: string; // Clave de encriptación (16, 24 o 32 caracteres para AES-128/192/256)
  iv: string; // Vector de inicialización (DEBE ser 16 caracteres)
}

export default () => ({
  aes: {
    key: process.env.AES_ENCRYPTION_KEY,
    iv: process.env.AES_ENCRYPTION_IV,
  },
});
