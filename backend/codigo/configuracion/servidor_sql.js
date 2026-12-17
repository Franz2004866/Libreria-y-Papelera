const asBoolean = (value, fallback) => {
  if (value === undefined || value === '') return fallback;
  return value.toLowerCase() === 'true';
};

export const sqlServerConfig = {
  server: process.env.DB_SERVER || 'localhost',
  port: Number(process.env.DB_PORT || 1433),
  database: process.env.DB_NAME || 'VelvetPaperDB',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  options: {
    encrypt: asBoolean(process.env.DB_ENCRYPT, true),
    trustServerCertificate: asBoolean(process.env.DB_TRUST_SERVER_CERTIFICATE, true),
  },
  pool: { max: 10, min: 0, idleTimeoutMillis: 30000 },
};
