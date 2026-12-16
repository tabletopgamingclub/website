import { z } from "zod";
import {
  createDocument,
  type ZodOpenApiPathsObject,
  type ZodOpenApiResponsesObject,
} from "zod-openapi";

import { paginationQuerySchema } from "../lib/pagination.js";
import { changeRoleBodySchema, roleSchema } from "../modules/admin/admin.schemas.js";
import {
  createActivityBodySchema,
  linkEventBodySchema,
} from "../modules/activities/activities.schemas.js";
import { loginBodySchema } from "../modules/auth/auth.schemas.js";
import { createEventBodySchema, listEventsQuerySchema } from "../modules/events/events.schemas.js";
import {
  createGlossaryTermBodySchema,
  updateGlossaryTermBodySchema,
} from "../modules/glossary/glossary.schemas.js";
import { applyPenaltyBodySchema } from "../modules/penalties/penalties.schemas.js";
import { updateProfileBodySchema } from "../modules/profile/profile.schemas.js";

const dateTimeSchema = z.iso.datetime().meta({ description: "Fecha y hora en formato ISO 8601" });

const userSchema = z
  .object({
    id: z.string().meta({ description: "Identificador del usuario" }),
    username: z.string().meta({ description: "Nombre de usuario" }),
    name: z.string().meta({ description: "Nombre visible" }),
    role: roleSchema,
  })
  .meta({ id: "User", description: "Usuario del club" });

const activePenaltySchema = z
  .object({
    id: z.string(),
    reason: z.string(),
    startsAt: dateTimeSchema,
    endsAt: dateTimeSchema,
    appliedById: z.string(),
  })
  .nullable()
  .meta({ id: "ActivePenalty", description: "Sanción activa, o null si no la hay" });

const userProfileSchema = userSchema
  .extend({ activePenalty: activePenaltySchema })
  .meta({ id: "UserProfile", description: "Perfil del usuario en sesión" });

const adminUserSchema = userSchema
  .extend({ createdAt: dateTimeSchema, activePenalty: activePenaltySchema })
  .meta({ id: "AdminUser", description: "Usuario del panel de administración" });

const loginResultSchema = z
  .object({
    token: z.string().meta({ description: "Token JWT de acceso" }),
    expiresIn: z.number().int().meta({ description: "Vigencia del token en segundos" }),
    user: userSchema,
  })
  .meta({ id: "LoginResult" });

const paginationMetaSchema = z
  .object({
    limit: z.number().int(),
    offset: z.number().int(),
    total: z.number().int(),
    hasMore: z.boolean(),
  })
  .meta({ id: "Pagination", description: "Metadatos de paginación del listado" });

const errorSchema = z
  .object({
    error: z.object({
      code: z.string().meta({ description: "Código de error de la API" }),
      message: z.string().meta({ description: "Mensaje en español" }),
      details: z.record(z.string(), z.unknown()).optional(),
    }),
  })
  .meta({ id: "ErrorResponse", description: "Respuesta de error de la API" });

const healthSchema = z.object({
  status: z.string(),
  uptime: z.number(),
  timestamp: dateTimeSchema,
});

const readinessSchema = z.object({ status: z.string(), timestamp: dateTimeSchema });

const activitySchema = z
  .object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    createdAt: dateTimeSchema,
    updatedAt: dateTimeSchema,
  })
  .meta({ id: "Activity", description: "Actividad creada por un miembro" });

const linkedActivitySchema = z
  .object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    owner: z.object({ name: z.string() }),
  })
  .meta({ id: "LinkedActivity", description: "Actividad vinculada a un evento" });

const eventSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    description: z.string().nullable(),
    date: dateTimeSchema,
    createdAt: dateTimeSchema,
    author: z.object({ id: z.string(), name: z.string() }),
  })
  .meta({ id: "Event", description: "Evento del club" });

const eventDetailSchema = eventSchema
  .extend({ activities: z.array(linkedActivitySchema) })
  .meta({ id: "EventDetail", description: "Evento con sus actividades vinculadas" });

const glossaryTermSchema = z
  .object({
    id: z.string(),
    slug: z.string(),
    term: z.string(),
    definition: z.string(),
    createdAt: dateTimeSchema,
    updatedAt: dateTimeSchema,
  })
  .meta({ id: "GlossaryTerm", description: "Término del glosario" });

const idParam = z.object({ id: z.string().meta({ description: "Identificador" }) });
const activityIdParam = z.object({
  activityId: z.string().meta({ description: "Identificador de la actividad" }),
});
const eventIdParam = z.object({
  eventId: z.string().meta({ description: "Identificador del evento" }),
});
const penaltyIdParam = z.object({
  penaltyId: z.string().meta({ description: "Identificador de la sanción" }),
});

const ERROR_DESCRIPTIONS: Record<number, string> = {
  400: "Datos inválidos",
  401: "Se requiere autenticación",
  403: "Sin permisos para esta operación",
  404: "Recurso no encontrado",
  409: "Conflicto con el estado actual",
  500: "Error interno del servidor",
  503: "Servicio no disponible",
};

function errors(...codes: number[]): ZodOpenApiResponsesObject {
  return Object.fromEntries(
    codes.map((code) => [
      String(code),
      {
        description: ERROR_DESCRIPTIONS[code] ?? "Error",
        content: { "application/json": { schema: errorSchema } },
      },
    ]),
  );
}

function jsonResponse(description: string, schema: z.ZodType) {
  return { description, content: { "application/json": { schema } } };
}

function body(schema: z.ZodType, description?: string) {
  return {
    description: description ?? "Cuerpo de la solicitud",
    required: true,
    content: { "application/json": { schema } },
  };
}

const AUTENTICADO = [{ bearerAuth: [] }];

const paths: ZodOpenApiPathsObject = {
  "/health": {
    get: {
      tags: ["Salud"],
      summary: "Estado de la API",
      description: "Devuelve el estado del proceso sin consultar la base de datos.",
      security: [],
      responses: {
        "200": jsonResponse("La API está activa", healthSchema),
        ...errors(500),
      },
    },
  },
  "/health/ready": {
    get: {
      tags: ["Salud"],
      summary: "Estado de la base de datos",
      description: "Ejecuta una consulta simple contra PostgreSQL.",
      security: [],
      responses: {
        "200": jsonResponse("La base de datos responde", readinessSchema),
        "503": jsonResponse("La base de datos no responde", readinessSchema),
      },
    },
  },
  "/auth/login": {
    post: {
      tags: ["Auth"],
      summary: "Iniciar sesión",
      description: "Devuelve un token JWT que se usa como `Bearer` en el resto de los endpoints.",
      security: [],
      requestBody: body(loginBodySchema),
      responses: {
        "200": jsonResponse("Sesión iniciada", loginResultSchema),
        ...errors(400, 401),
      },
    },
  },
  "/profile": {
    get: {
      tags: ["Perfil"],
      summary: "Ver mi perfil",
      security: AUTENTICADO,
      responses: {
        "200": jsonResponse("Perfil del usuario", userProfileSchema),
        ...errors(401),
      },
    },
    patch: {
      tags: ["Perfil"],
      summary: "Actualizar mi perfil",
      security: AUTENTICADO,
      requestBody: body(updateProfileBodySchema),
      responses: {
        "200": jsonResponse("Perfil actualizado", userProfileSchema),
        ...errors(400, 401, 409),
      },
    },
  },
  "/admin/users": {
    get: {
      tags: ["Admin"],
      summary: "Listar usuarios",
      description: "Requiere rol ADMIN.",
      security: AUTENTICADO,
      requestParams: { query: paginationQuerySchema },
      responses: {
        "200": jsonResponse(
          "Lista paginada de usuarios",
          z.object({
            users: z.array(adminUserSchema),
            pagination: paginationMetaSchema,
          }),
        ),
        ...errors(400, 401, 403),
      },
    },
  },
  "/admin/users/{id}/role": {
    patch: {
      tags: ["Admin"],
      summary: "Cambiar el rol de un usuario",
      description: "Requiere rol ADMIN. No se puede quitar el rol al último administrador.",
      security: AUTENTICADO,
      requestParams: { path: idParam },
      requestBody: body(changeRoleBodySchema),
      responses: {
        "200": jsonResponse("Rol actualizado", userSchema),
        ...errors(400, 401, 403, 404, 409),
      },
    },
  },
  "/admin/users/{id}/penalties": {
    post: {
      tags: ["Admin"],
      summary: "Sancionar a un usuario",
      description: "Requiere rol ADMIN.",
      security: AUTENTICADO,
      requestParams: { path: idParam },
      requestBody: body(applyPenaltyBodySchema),
      responses: {
        "201": jsonResponse("Sanción aplicada", z.object({ penalty: activePenaltySchema })),
        ...errors(400, 401, 403, 404),
      },
    },
  },
  "/admin/users/{id}/penalties/{penaltyId}": {
    delete: {
      tags: ["Admin"],
      summary: "Revocar una sanción",
      description: "Requiere rol ADMIN.",
      security: AUTENTICADO,
      requestParams: { path: idParam.merge(penaltyIdParam) },
      responses: {
        "204": { description: "Sanción revocada" },
        ...errors(400, 401, 403, 404),
      },
    },
  },
  "/glossary": {
    get: {
      tags: ["Glosario"],
      summary: "Listar términos del glosario",
      security: [],
      requestParams: { query: paginationQuerySchema },
      responses: {
        "200": jsonResponse(
          "Lista paginada de términos",
          z.object({
            terms: z.array(glossaryTermSchema),
            pagination: paginationMetaSchema,
          }),
        ),
        ...errors(400),
      },
    },
    post: {
      tags: ["Glosario"],
      summary: "Crear un término",
      description: "Requiere rol ADMIN.",
      security: AUTENTICADO,
      requestBody: body(createGlossaryTermBodySchema),
      responses: {
        "201": jsonResponse("Término creado", z.object({ term: glossaryTermSchema })),
        ...errors(400, 401, 403, 409),
      },
    },
  },
  "/glossary/{id}": {
    patch: {
      tags: ["Glosario"],
      summary: "Editar un término",
      description: "Requiere rol ADMIN. Indicar al menos uno de los dos campos.",
      security: AUTENTICADO,
      requestParams: { path: idParam },
      requestBody: body(updateGlossaryTermBodySchema),
      responses: {
        "200": jsonResponse("Término actualizado", z.object({ term: glossaryTermSchema })),
        ...errors(400, 401, 403, 404, 409),
      },
    },
    delete: {
      tags: ["Glosario"],
      summary: "Eliminar un término",
      description: "Requiere rol ADMIN.",
      security: AUTENTICADO,
      requestParams: { path: idParam },
      responses: {
        "204": { description: "Término eliminado" },
        ...errors(400, 401, 403, 404),
      },
    },
  },
  "/events": {
    get: {
      tags: ["Eventos"],
      summary: "Listar eventos",
      description: "Por defecto devuelve los eventos próximos.",
      security: [],
      requestParams: { query: listEventsQuerySchema },
      responses: {
        "200": jsonResponse(
          "Lista paginada de eventos",
          z.object({
            events: z.array(eventDetailSchema),
            pagination: paginationMetaSchema,
          }),
        ),
        ...errors(400),
      },
    },
    post: {
      tags: ["Eventos"],
      summary: "Crear un evento",
      description: "Requiere rol ADMIN.",
      security: AUTENTICADO,
      requestBody: body(createEventBodySchema),
      responses: {
        "201": jsonResponse("Evento creado", eventSchema),
        ...errors(400, 401, 403),
      },
    },
  },
  "/events/{id}": {
    get: {
      tags: ["Eventos"],
      summary: "Ver un evento",
      security: [],
      requestParams: { path: idParam },
      responses: {
        "200": jsonResponse("Detalle del evento", eventDetailSchema),
        ...errors(404),
      },
    },
  },
  "/activities": {
    post: {
      tags: ["Actividades"],
      summary: "Crear una actividad propia",
      security: AUTENTICADO,
      requestBody: body(createActivityBodySchema),
      responses: {
        "201": jsonResponse("Actividad creada", activitySchema),
        ...errors(400, 401, 403),
      },
    },
  },
  "/activities/mine": {
    get: {
      tags: ["Actividades"],
      summary: "Listar mis actividades",
      security: AUTENTICADO,
      responses: {
        "200": jsonResponse(
          "Actividades del usuario",
          z.object({ activities: z.array(activitySchema) }),
        ),
        ...errors(401),
      },
    },
  },
  "/activities/{activityId}/events": {
    post: {
      tags: ["Actividades"],
      summary: "Vincular una actividad a un evento",
      description: "Solo el dueño de la actividad puede vincularla.",
      security: AUTENTICADO,
      requestParams: { path: activityIdParam },
      requestBody: body(linkEventBodySchema),
      responses: {
        "201": jsonResponse(
          "Vínculo creado",
          z.object({ activityId: z.string(), eventId: z.string() }),
        ),
        ...errors(400, 401, 403, 404, 409),
      },
    },
  },
  "/activities/{activityId}/events/{eventId}": {
    delete: {
      tags: ["Actividades"],
      summary: "Desvincular una actividad de un evento",
      security: AUTENTICADO,
      requestParams: { path: activityIdParam.merge(eventIdParam) },
      responses: {
        "204": { description: "Vínculo eliminado" },
        ...errors(400, 401, 403, 404),
      },
    },
  },
};

export const openApiDocument = createDocument({
  openapi: "3.1.0",
  info: {
    title: "Tabletop Gaming Club API",
    version: "0.0.0",
    description:
      "API REST del club. Todas las rutas están bajo `/api`. Las operaciones protegidas usan el token JWT devuelto por `POST /auth/login`.",
  },
  servers: [{ url: "/api", description: "API local" }],
  tags: [
    { name: "Salud", description: "Estado del servicio" },
    { name: "Auth", description: "Inicio de sesión" },
    { name: "Perfil", description: "Perfil del usuario en sesión" },
    { name: "Admin", description: "Gestión de usuarios y sanciones" },
    { name: "Glosario", description: "Términos del club" },
    { name: "Eventos", description: "Juntadas del club" },
    { name: "Actividades", description: "Actividades de los miembros" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Token JWT obtenido en `POST /auth/login`",
      },
    },
  },
  paths,
});
