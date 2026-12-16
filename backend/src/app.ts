import cors from "cors";
import express from "express";
import helmet from "helmet";

import { env, isDevelopment } from "./config/env.js";
import { docsRouter } from "./docs/docs.routes.js";
import { errorHandler } from "./middlewares/error-handler.js";
import { notFound } from "./middlewares/not-found.js";
import { requestLogger } from "./middlewares/request-logger.js";
import { apiRouter } from "./routes.js";

export const app = express();

if (env.nodeEnv === "production") {
  app.set("trust proxy", 1);
}

app.disable("x-powered-by");
app.use(helmet());
app.use(
  cors({
    origin: env.corsOrigins,
    credentials: true,
    maxAge: 86_400,
  }),
);
app.use(requestLogger);
app.use(express.json({ limit: "1mb" }));

if (isDevelopment) {
  app.use(
    "/api/docs",
    helmet({
      contentSecurityPolicy: {
        directives: {
          "script-src": ["'self'", "'unsafe-inline'"],
          "style-src": ["'self'", "'unsafe-inline'"],
          "img-src": ["'self'", "data:"],
          "upgrade-insecure-requests": null,
        },
      },
    }),
    docsRouter,
  );
}

app.use("/api", apiRouter);
app.use(notFound);
app.use(errorHandler);
