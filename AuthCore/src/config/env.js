

import dotenv from "dotenv";

dotenv.config();

const requiredVariables = [
  "MONGODB_URI"
];

for (const variable of requiredVariables) {
  if (!process.env[variable]) {
    throw new Error(
      `Missing required environment variable: ${variable}`
    );
  }
}

const env = Object.freeze({
  NODE_ENV: process.env.NODE_ENV || "development",

  PORT: Number(process.env.PORT) || 8000,

  SERVICE_NAME: process.env.SERVICE_NAME || "authcore",

  MONGODB_URI: process.env.MONGODB_URI,

  REDIS_URL: process.env.REDIS_URL || "redis://127.0.0.1:6379",

  JWT_ISSUER: process.env.JWT_ISSUER || "http://localhost:8000",

  JWT_AUDIENCE: process.env.JWT_AUDIENCE || "authcore-api",

  JWT_ACCESS_TOKEN_TTL:
    process.env.JWT_ACCESS_TOKEN_TTL || "15m",

  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:3000",

  LOG_LEVEL: process.env.LOG_LEVEL || "debug",
JWT_PRIVATE_KEY_PATH: process.env.JWT_PRIVATE_KEY_PATH || "./secrets/jwt-private.pem",
 JWT_PUBLIC_KEY_PATH: process.env.JWT_PUBLIC_KEY_PATH || "./secrets/jwt-public.pem",
 JWT_ACCESS_TOKEN_TTL: process.env.JWT_ACCESS_TOKEN_TTL || "15m",
 REFRESH_TOKEN_TTL_DAYS: Number(process.env.REFRESH_TOKEN_TTL_DAYS) || 7,
});

export default env;
