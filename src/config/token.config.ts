export interface TokenConfig {
  accessKey: string; // Clave secreta para firmar access tokens
  accessExpiration: string; // Duración del access token (ej: "15m", "1h")
  refreshKey: string; // Clave secreta para firmar refresh tokens (DEBE ser diferente)
  refreshExpiration: string; // Duración del refresh token (ej: "7d", "30d")
}

export default () => ({
  token: {
    accessKey: process.env.TOKEN_ACCESS_KEY,
    accessExpiration: process.env.TOKEN_ACCESS_EXPIRATION,
    refreshKey: process.env.TOKEN_REFRESH_KEY,
    refreshExpiration: process.env.TOKEN_REFRESH_EXPIRATION,
  },
});
