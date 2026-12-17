# Backend — Tabletop Gaming Club

API REST del Tabletop Gaming Club.

## Stack

- Node.js 22.20.5 LTS
- TypeScript en modo ESM
- Express 5
- Prisma 7 con PostgreSQL y `@prisma/adapter-pg`
- Autenticación con JWT (HS256) y contraseñas con Argon2id
- Pino para logging
- `ws` para WebSockets

## Requisitos

- Node.js 22.20.5 LTS
- Podman con soporte para `podman compose`
- PostgreSQL local (lo levanta `npm run db:up` desde la raíz del repositorio)

## Estructura

```
src/
├── app.ts          Composición de Express
├── server.ts       Arranque HTTP y cierre ordenado
├── routes.ts       Router raíz montado en /api
├── config/         Variables de entorno
├── errors/         Errores de aplicación
├── lib/            Logger y cliente de Prisma
├── middlewares/    Logging, 404 y manejo de errores
├── modules/        Módulos de dominio
└── generated/      Cliente de Prisma generado (no editar)
```

El esquema de Prisma usa archivos múltiples en `prisma/schema/`: `base.prisma` contiene `generator` y `datasource`, y cada dominio tiene su archivo (`users.prisma`, `events.prisma`, `activities.prisma`, `penalties.prisma`). No se edita `prisma/schema.prisma`; los cambios van en el archivo del dominio correspondiente.

## Puesta en marcha

Desde la raíz del repositorio, levantar la base de datos:

```bash
npm run db:up
podman compose ps
```

Esperar a que el contenedor figure como `healthy` antes de aplicar migraciones.

Luego, en `backend/`:

```bash
cd backend
cp .env.example .env
# Completar JWT_ACCESS_SECRET en .env, por ejemplo:
# openssl rand -base64 48
# Completar también DEFAULT_ADMIN_PASSWORD para crear el administrador inicial.
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

La API queda disponible en `http://localhost:3000/api`.

## Variables de entorno

| Variable                 | Descripción                                                         | Por defecto             |
| ------------------------ | ------------------------------------------------------------------- | ----------------------- |
| `NODE_ENV`               | Entorno: `development`, `production` o `test`                       | `development`           |
| `PORT`                   | Puerto HTTP                                                         | `3000`                  |
| `LOG_LEVEL`              | Nivel de logs de Pino                                               | `info`                  |
| `CORS_ORIGIN`            | Orígenes permitidos por CORS, separados por coma                    | `http://localhost:3001` |
| `DATABASE_URL`           | Cadena de conexión a PostgreSQL (obligatoria; pooled en producción) | —                       |
| `DIRECT_DATABASE_URL`    | Conexión directa para migraciones (opcional, solo producción)       | —                       |
| `JWT_ACCESS_SECRET`      | Secreto para firmar los JWT (obligatorio, mínimo 32 caracteres)     | —                       |
| `JWT_ACCESS_EXPIRES_IN`  | Vigencia del token (`s`, `m`, `h` o `d`)                            | `7d`                    |
| `DEFAULT_ADMIN_USERNAME` | Usuario del administrador inicial (ver abajo)                       | `admin` en el ejemplo   |
| `DEFAULT_ADMIN_NAME`     | Nombre del administrador inicial                                    | —                       |
| `DEFAULT_ADMIN_PASSWORD` | Contraseña del administrador inicial (8 a 128 caracteres)           | —                       |

En producción `CORS_ORIGIN` es obligatoria y no admite `*`.
Generá el secreto con `openssl rand -base64 48`.

### Administrador inicial

Al arrancar, si no existe ningún usuario con rol `ADMIN`, el backend crea uno con `DEFAULT_ADMIN_USERNAME`, `DEFAULT_ADMIN_NAME` y `DEFAULT_ADMIN_PASSWORD`, con la contraseña hasheada con Argon2id.

- Si ya existe un `ADMIN`, no se crea otro ni se modifica el existente, y las tres variables pueden faltar.
- Si no hay `ADMIN` y falta alguna variable, o el usuario indicado ya existe como `MEMBER`, el arranque falla con un mensaje que indica qué corregir.
- Cambiar `DEFAULT_ADMIN_PASSWORD` después de creado el administrador no cambia su contraseña.

### Datos de ejemplo

`npm run db:seed` carga datos de todos los dominios de forma idempotente: 14 usuarios (incluido el administrador `admin` y cuentas aprobadas, pendientes y rechazadas), 4 categorías y 15 términos del glosario (aprobados, pendientes y rechazados), 6 actividades con términos vinculados, 5 eventos con actividades y asistencias, y 3 sanciones (activa, vencida y levantada). Todos los usuarios usan la contraseña `Club1234!`.

## Endpoints

| Método   | Ruta                                          | Descripción                                                                                 |
| -------- | --------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `GET`    | `/api/health`                                 | Estado del servicio                                                                         |
| `GET`    | `/api/health/ready`                           | Estado de la conexión con la base de datos                                                  |
| `POST`   | `/api/auth/login`                             | Inicia sesión y devuelve un JWT                                                             |
| `POST`   | `/api/auth/register`                          | Solicita el alta como miembro (queda `PENDING`)                                             |
| `GET`    | `/api/profile`                                | Perfil del usuario autenticado                                                              |
| `GET`    | `/api/users`                                  | Listado de usuarios, filtrable con `?status=` (solo `ADMIN`)                                |
| `PATCH`  | `/api/users/:id/status`                       | Aprobar o rechazar una cuenta pendiente (solo `ADMIN`)                                      |
| `PATCH`  | `/api/users/:id/role`                         | Cambia el rol de un usuario (solo `ADMIN`)                                                  |
| `POST`   | `/api/users/:id/penalties`                    | Aplica una sanción a un usuario (solo `ADMIN`)                                              |
| `DELETE` | `/api/users/:id/penalties/:penaltyId`         | Levanta una sanción activa (solo `ADMIN`)                                                   |
| `POST`   | `/api/activities`                             | Crea una actividad del usuario autenticado (`403` si tiene sanción)                         |
| `GET`    | `/api/activities/mine`                        | Actividades del usuario autenticado                                                         |
| `GET`    | `/api/activities`                             | Todas las actividades con su dueño, paginadas (solo `ADMIN`)                                |
| `PATCH`  | `/api/activities/:id`                         | Edita una actividad (su dueño o un `ADMIN`)                                                 |
| `DELETE` | `/api/activities/:id`                         | Elimina una actividad y sus vínculos (su dueño o un `ADMIN`)                                |
| `PUT`    | `/api/activities/:activityId/events/:eventId` | Vincula una actividad propia a un evento, idempotente (`403` si tiene sanción)              |
| `DELETE` | `/api/activities/:activityId/events/:eventId` | Desvincula una actividad de un evento (su dueño o un `ADMIN`)                               |
| `POST`   | `/api/realtime/tickets`                       | Pase de un solo uso para abrir la conexión de tiempo real (con sesión)                      |
| `GET`    | `/api/realtime/presence`                      | Quiénes están conectados (solo `ADMIN`)                                                     |
| `GET`    | `/api/events`                                 | Próximos eventos con sus actividades (`?scope=all` incluye los pasados)                     |
| `POST`   | `/api/events`                                 | Crea un evento (solo `ADMIN`)                                                               |
| `GET`    | `/api/events/:id`                             | Detalle de un evento con sus actividades vinculadas                                         |
| `PATCH`  | `/api/events/:id`                             | Actualiza parcialmente título, descripción o fecha de un evento (solo `ADMIN`)              |
| `DELETE` | `/api/events/:id`                             | Elimina un evento y sus vínculos con actividades, sin borrar las actividades (solo `ADMIN`) |
| `GET`    | `/api/events/:id/attendance/me`               | Indica si el usuario autenticado está anotado al evento                                     |
| `POST`   | `/api/events/:id/attendance/me`               | Anota al usuario autenticado (`409` si ya está anotado o el evento pasó)                    |
| `DELETE` | `/api/events/:id/attendance/me`               | Desanota al usuario autenticado (`409` si el evento pasó)                                   |
| `GET`    | `/api/events/:id/attendees`                   | Lista de anotados a un evento (solo `ADMIN`)                                                |

Los listados (`/api/users`, `/api/activities`, `/api/events` y `/api/glossary`) aceptan `limit` (entero entre 1 y 100, por defecto 20) y `offset` (entero mayor o igual a 0, por defecto 0). La respuesta incluye `pagination` con `limit`, `offset`, `total` y `hasMore`.

`GET /api/events` también acepta `month` con formato `AAAA-MM` (por ejemplo `2026-12`): devuelve los eventos de ese mes, pasados o futuros, e ignora `scope`. Lo usa el calendario de eventos.

### Registro y aprobación

Una cuenta creada con `POST /api/auth/register` queda en estado `PENDING` con rol `MEMBER` y no puede iniciar sesión hasta que un `ADMIN` la apruebe con `PATCH /api/users/:id/status` (`{ "status": "APPROVED" | "REJECTED" }`). Solo las cuentas `PENDING` se pueden aprobar o rechazar; asignar el estado que ya tiene responde `200` sin cambios y cualquier otra transición responde `409 INVALID_STATUS_TRANSITION`. El login responde `403 ACCOUNT_PENDING` o `403 ACCOUNT_REJECTED` según el estado, y las rutas protegidas responden `403 ACCOUNT_NOT_APPROVED` si una cuenta deja de estar aprobada aunque tenga un token vigente. Un administrador no puede cambiar el estado de su propia cuenta.

### Propuestas de términos del glosario

Cualquier miembro con sesión puede proponer un término con `POST /api/glossary/proposals` (`{ "term", "definition" }`). La propuesta queda en estado `PENDING` y no aparece en `GET /api/glossary` hasta que un `ADMIN` la revise con `PATCH /api/glossary/proposals/:id` (`{ "status": "APPROVED" | "REJECTED" }`): aprobarla la publica y rechazarla la deja en estado `REJECTED` sin borrarla. Un `ADMIN` puede cambiar una propuesta entre `APPROVED` y `REJECTED`; asignar el estado que ya tiene responde `200` sin cambios. `GET /api/glossary/proposals` acepta `?status=PENDING|APPROVED|REJECTED` (por defecto `PENDING`): un `ADMIN` ve todas y un miembro solo las suyas. Un término propuesto ocupa su nombre, así que proponerlo otra vez responde `409 TERM_ALREADY_PROPOSED` mientras está `PENDING`, o `409 TERM_ALREADY_EXISTS` si ya está aprobado o rechazado. Los términos que crea un `ADMIN` con `POST /api/glossary` se publican directamente.

Las respuestas de recursos únicos se devuelven planas (por ejemplo `GET /api/glossary/:slug` devuelve el término y `POST /api/auth/register` devuelve el usuario); las colecciones mantienen su clave descriptiva (`{ "terms": [...], "pagination": ... }`, `{ "events": [...] }`, etc.).

Los términos aceptan `externalUrl` opcional (un enlace `http` o `https` de hasta 500 caracteres; vacío o `null` lo quita). `GET /api/glossary/:slug` devuelve un término publicado por su identificador (`404 TERM_NOT_FOUND` si no existe o está en revisión).

`GET /api/glossary` acepta `q` (busca en el nombre, sin distinguir mayúsculas ni tildes, y en la definición) y `category` (el `slug` de una categoría). Cada término incluye `category` (`null` si no tiene) y acepta `categoryId` al crearlo, editarlo o proponerlo (vacío o `null` lo deja sin categoría).

Las categorías se administran en `/api/glossary-categories`: `GET` es público y devuelve todas con `termsCount` (términos publicados), y `POST`, `PATCH /:id` (`{ "name" }`) y `DELETE /:id` son solo para `ADMIN`. Borrar una categoría no borra sus términos: quedan sin categoría.

Una actividad puede vincular hasta 10 términos publicados del glosario con `glossaryTermIds` (lista de `id`); `GET /api/glossary/options` devuelve todos los términos publicados, sin paginar y solo con `id`, `slug` y `term`, para elegirlos al crearla con `POST /api/activities` o editarla con `PATCH /api/activities/:id`; al editar, la lista reemplaza a la anterior y, si se omite, no cambia. Las actividades (`/api/activities/mine`, `/api/activities` y las de cada evento en `/api/events`) incluyen `glossaryTerms` con `id`, `slug` y `term`. Al borrar un término, desaparece de las actividades que lo usaban.

### Límite de intentos de inicio de sesión

`POST /api/auth/login` permite hasta 10 intentos fallidos por IP cada 15 minutos. Los inicios de sesión exitosos no cuentan para el límite. Al superarlo responde `429 TOO_MANY_REQUESTS` con las cabeceras estándar `RateLimit-*` y `Retry-After`.

### Tiempo real

El servidor acepta conexiones WebSocket en `ws://<host>/ws`, montadas sobre el mismo servidor HTTP que la API.

- **Autenticación:** el navegador no tiene el token de sesión, así que primero se pide un pase con `POST /api/realtime/tickets` (con `Authorization: Bearer`). La respuesta es `201 { "ticket", "expiresIn" }`: el pase vale 30 segundos y sirve una sola vez. Después se abre la conexión con `/ws?ticket=<pase>`.
- **Conexión anónima:** sin `ticket`, la conexión se acepta igual pero solo recibe mensajes públicos. Un pase inválido, vencido o ya usado se rechaza con `401`.
- **Origen:** si el navegador envía `Origin`, tiene que estar en `CORS_ORIGIN`; si no, se rechaza con `403`.
- **Mensajes:** JSON con la forma `{ "type": "...", ... }`. Al conectarse, el servidor envía `{ "type": "ready", "authenticated": true | false }`. El cliente no necesita enviar mensajes; los que superen 1 KB cierran la conexión.
- **Heartbeat:** el servidor envía `ping` cada 30 segundos y cierra las conexiones que no respondieron al anterior.
- **Cambio de rol:** al cambiar el rol de un usuario se cierran sus conexiones con el código `4001`, para que el cliente se reconecte con un pase nuevo.

Mensajes que envía el servidor:

- `{ "type": "presence", "count" }` a toda conexión autenticada: cuántas personas están conectadas. Varias pestañas de la misma persona cuentan una vez y las conexiones anónimas no cuentan. Al cerrarse la última conexión de alguien se esperan 5 segundos antes de descontarlo, para que una recarga no lo haga parpadear.
- `{ "type": "presence:users", "users": [{ "id", "name", "username" }] }` solo a administradores: quiénes están conectados, ordenados por nombre. `GET /api/realtime/presence` (solo `ADMIN`) devuelve lo mismo junto con `count`, para mostrarlo antes de que abra la conexión.
- `{ "type": "attendance", "eventId", "count" }` a todas las conexiones, anónimas incluidas, cada vez que alguien se anota a un evento o se da de baja. Solo viaja la cantidad, nunca quién.

Las conexiones se guardan en memoria, así que esto funciona con una sola instancia del backend.

## Scripts

| Comando                | Acción                                     |
| ---------------------- | ------------------------------------------ |
| `npm run dev`          | Servidor de desarrollo con recarga         |
| `npm run build`        | Genera Prisma y compila a `dist/`          |
| `npm start`            | Ejecuta la versión compilada               |
| `npm run lint`         | Análisis estático                          |
| `npm run format`       | Formatea el código                         |
| `npm run format:check` | Verifica el formato                        |
| `npm run typecheck`    | Verificación de tipos                      |
| `npm run db:generate`  | Genera el cliente de Prisma                |
| `npm run db:migrate`   | Crea y aplica migraciones (solo local)     |
| `npm run db:deploy`    | Aplica migraciones pendientes (producción) |
| `npm run db:seed`      | Carga datos de ejemplo                     |
| `npm run db:studio`    | Abre Prisma Studio                         |

La API responde en `http://localhost:3000/api`. El estado se verifica con `GET /api/health`.
