import { Router } from "express";
import swaggerUi from "swagger-ui-express";

import { openApiDocument } from "./openapi.js";

export const docsRouter = Router();

docsRouter.get("/openapi.json", (_req, res) => {
  res.json(openApiDocument);
});

// Los assets de Swagger UI usan rutas relativas: la UI se sirve en /api/docs/.
docsRouter.get("/", (req, res, next) => {
  if (req.path !== "/") {
    next();
    return;
  }

  const [path, query] = req.originalUrl.split("?");

  if (!path?.endsWith("/")) {
    res.redirect(308, `${path}/${query ? `?${query}` : ""}`);
    return;
  }

  next();
});

docsRouter.use(
  "/",
  swaggerUi.serve,
  swaggerUi.setup(openApiDocument, {
    customSiteTitle: "Tabletop Gaming Club API",
  }),
);
