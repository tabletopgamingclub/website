# Backend

API REST del Tabletop Gaming Club. Cada carpeta del repositorio es independiente: este backend tiene sus propias dependencias, scripts y variables de entorno.

## Stack

- Node.js 22.20.5 LTS (`.nvmrc`)
- TypeScript en modo ESM (`"type": "module"`)
- Express 5 con CORS
- Prisma 7 con PostgreSQL y `@prisma/adapter-pg`
- Pino para logging
- ESLint + Prettier

## Estructura

```
src/
├── app.ts          Composición de Express (sin listen, exportable)
├── server.ts       Arranque HTTP y cierre ordenado
├── routes.ts       Router raíz montado en /api
├── container.ts    Composition root: repositorios, servicios y middleware
├── config/         Lectura de variables de entorno
├── docs/           Contrato OpenAPI y Swagger UI (solo desarrollo)
├── errors/         Errores de aplicación
├── lib/            Logger, cliente de Prisma y helpers de validación
├── middlewares/    Logging, 404 y manejo centralizado de errores
├── modules/        Un directorio por módulo de dominio
└── generated/      Cliente de Prisma generado (no editar ni versionar)
```

Los módulos exponen un router propio. Para agregar uno, crear `src/modules/<nombre>/` con controlador y rutas, y montarlo en `src/routes.ts`.

## Repositorios y composition root

Los módulos que acceden a datos separan la persistencia del dominio:

- `<entidad>.ts` define la entidad y los tipos de dominio.
- `<entidad>.repository.ts` declara la interfaz (puerto) que consumen los servicios.
- `<entidad>.errors.ts` contiene los errores de dominio, sin código HTTP ni de Prisma.
- `prisma-<entidad>.repository.ts` es el único adaptador que usa `prisma.<modelo>`: concentra los `select`, mapea los resultados a tipos de dominio y traduce errores de Prisma a errores de dominio.

Los adaptadores reciben el cliente de Prisma por constructor, no importan el singleton. Los servicios, middlewares y bootstrap son factories que reciben la interfaz de repositorio; las instancias se arman en `src/container.ts` y controladores, rutas y arranque importan esas instancias desde ahí. Los errores de dominio se traducen a `AppError` en la capa de servicio.

Quedan fuera de esta convención, a propósito, el chequeo de infraestructura de `health.controller.ts` (`$queryRaw`), el ciclo de vida de `server.ts` (`$disconnect`) y el script `prisma/seed.ts`.

## Esquema de Prisma

El esquema usa archivos múltiples dentro de `prisma/schema/`:

- `base.prisma` contiene `generator` y `datasource`.
- Cada dominio tiene su propio archivo (`users.prisma`, `events.prisma`, `activities.prisma`, `penalties.prisma`).

No editar `prisma/schema.prisma`: ya no existe. Todo modelo, enum o campo nuevo va en el archivo `.prisma` del dominio correspondiente, y la migración se genera después de ese cambio.

## Validación y documentación de la API

Las validaciones usan zod 4 y son la fuente del contrato OpenAPI:

- Cada módulo define sus schemas en `<modulo>.schemas.ts` y les agrega `.meta()` con descripción, ejemplo e `id` cuando se reutilizan como componentes.
- `<modulo>.validation.ts` conserva las funciones `parseXInput()` de siempre: delegan en `parseOrThrow()` (`src/lib/validation/zod.ts`), que convierte cada `ZodError` en `AppError(400, "VALIDATION_ERROR", ...)` con `details` como `Record<string, string>`. No cambiar ese formato: el frontend lo consume.
- Los mensajes de error siguen en español y se definen en el schema, no en el controlador.
- `src/docs/openapi.ts` registra una operación por endpoint con seguridad, parámetros, cuerpo y respuestas de error. Al agregar o modificar un endpoint, actualizar ese archivo en el mismo cambio.
- Swagger UI se monta solo en desarrollo en `/api/docs` (`src/app.ts`); el `helmet()` de esa ruta relaja la CSP porque la UI necesita scripts y estilos inline. En producción la ruta no existe.

## Convenciones

- Mantener la lógica de negocio fuera de los routers y controladores.
- Depender de interfaces de repositorio en servicios, middlewares y bootstrap; el cableado vive en `src/container.ts`.
- Lanzar `AppError` para errores esperados con su código HTTP y código de error.
- No devolver detalles internos en producción; el manejador de errores ya lo resuelve.
- Leer variables de entorno desde `src/config/env.ts`, no desde `process.env` disperso.
- Los orígenes permitidos por CORS se configuran con `CORS_ORIGIN` y se leen desde `env.corsOrigins`.
- Usar imports relativos con extensión `.js`, como exige Node en modo ESM.
- No editar `src/generated/`; se regenera con `npm run db:generate`.
- Mensajes de error y commits en español, con el formato `type(scope): descripción`.

## Comandos

| Comando               | Acción                             |
| --------------------- | ---------------------------------- |
| `npm run dev`         | Servidor de desarrollo con recarga |
| `npm run build`       | Genera Prisma y compila a `dist/`  |
| `npm start`           | Ejecuta la versión compilada       |
| `npm run lint`        | Análisis estático                  |
| `npm run typecheck`   | Verificación de tipos              |
| `npm run format`      | Formatea el código                 |
| `npm run db:generate` | Genera el cliente de Prisma        |
| `npm run db:migrate`  | Crea y aplica migraciones          |
| `npm run db:deploy`   | Aplica migraciones pendientes      |
| `npm run db:seed`     | Carga datos de ejemplo             |
| `npm run db:studio`   | Abre Prisma Studio                 |

La API responde en `http://localhost:3000/api`. El estado se verifica con `GET /api/health`.
