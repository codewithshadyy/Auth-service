
import env from "./config/env.js";
import app from "./app.js";

import {
  connectMongoDB,
  disconnectMongoDB
} from "./database/mongodb.js";

import tokenService from "./modules/tokens/token.service.js";

let server;

const startServer = async () => {
  try {
   

      await tokenService.initialize()
    await connectMongoDB();

 
    server = app.listen(env.PORT, () => {
      console.log(`${env.SERVICE_NAME} running on port ${env.PORT}`);
      console.log(`Environment: ${env.NODE_ENV}`);
    });
  } catch (error) {
    console.error("Application startup failed:", error.message);
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down...`);

  if (server) {
    server.close(async () => {
      try {
        await disconnectMongoDB();
        console.log("Application shut down successfully.");
        process.exit(0);
      } catch (error) {
        console.error("Shutdown failed:", error.message);
        process.exit(1);
      }
    });
  } else {
    await disconnectMongoDB();
    process.exit(0);
  }

  setTimeout(() => {
    console.error("Forced shutdown after timeout.");
    process.exit(1);
  }, 10000).unref();
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

startServer();
