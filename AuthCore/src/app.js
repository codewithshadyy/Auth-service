


import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";

import notFound from "./middlewares/notFound.js";
import errorHandler from "./middlewares/errorHandler.js";
import userRoutes from "./modules/users/user.routes.js"

const app = express();


app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
  })
);


app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());

app.use(
  pinoHttp({
    level: process.env.LOG_LEVEL || "info",
    redact: [
      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers.set-cookie"
    ]
  })
);

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    service: "authcore",
    status: "healthy",
    timestamp: new Date().toISOString()
  });
});

app.get("/api/v1", (req, res) => {
  res.status(200).json({
    success: true,
    message: "AuthCore API v1"
  });
});


app.use('/api/v1/users', userRoutes)


app.use(notFound);


app.use(errorHandler);

export default app;
