export interface ServerConfig {
  port: number;
  apiPrefix: string;
}

export default () => ({
  server: {
    port: parseInt(process.env.SERVER_PORT || '3000', 10),
    apiPrefix: process.env.API_PREFIX || 'api/v1',
  },
});
