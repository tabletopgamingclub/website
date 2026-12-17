import { hashPassword } from "../src/lib/password/index.js";
import { prisma } from "../src/lib/prisma.js";
import { ROLES, type UserRole } from "../src/lib/roles.js";
import { USER_STATUSES, type UserStatus } from "../src/lib/user-status.js";
import {
  normalizeGlossaryTerm,
  slugifyGlossaryTerm,
} from "../src/modules/glossary/glossary.slug.js";

const TEST_PASSWORD = "Club1234!";
const DAY_IN_MS = 24 * 60 * 60 * 1000;

interface SeedUser {
  username: string;
  name: string;
  role: UserRole;
  status: UserStatus;
}

const SEED_USERS: readonly SeedUser[] = [
  {
    username: "admin",
    name: "Administrador del Club",
    role: ROLES.admin,
    status: USER_STATUSES.approved,
  },
  {
    username: "lucia",
    name: "Lucía Fernández",
    role: ROLES.member,
    status: USER_STATUSES.approved,
  },
  {
    username: "martin",
    name: "Martín Rodríguez",
    role: ROLES.member,
    status: USER_STATUSES.approved,
  },
  { username: "sofia", name: "Sofía Martínez", role: ROLES.member, status: USER_STATUSES.approved },
  { username: "diego", name: "Diego López", role: ROLES.member, status: USER_STATUSES.approved },
  {
    username: "valentina",
    name: "Valentina García",
    role: ROLES.member,
    status: USER_STATUSES.approved,
  },
  { username: "tomas", name: "Tomás Pérez", role: ROLES.member, status: USER_STATUSES.approved },
  {
    username: "camila",
    name: "Camila Sánchez",
    role: ROLES.member,
    status: USER_STATUSES.approved,
  },
  { username: "juan", name: "Juan Ramírez", role: ROLES.member, status: USER_STATUSES.approved },
  {
    username: "florencia",
    name: "Florencia Torres",
    role: ROLES.member,
    status: USER_STATUSES.approved,
  },
  { username: "nico", name: "Nicolás Acosta", role: ROLES.member, status: USER_STATUSES.approved },
  { username: "ana", name: "Ana Gómez", role: ROLES.member, status: USER_STATUSES.pending },
  { username: "bruno", name: "Bruno Díaz", role: ROLES.member, status: USER_STATUSES.pending },
  { username: "rocio", name: "Rocío Herrera", role: ROLES.member, status: USER_STATUSES.rejected },
];

interface SeedCategory {
  name: string;
  slug: string;
}

const SEED_CATEGORIES: readonly SeedCategory[] = [
  { name: "Juegos de mesa", slug: "juegos-de-mesa" },
  { name: "Juegos de rol", slug: "juegos-de-rol" },
  { name: "Juegos de cartas", slug: "juegos-de-cartas" },
  { name: "Wargames", slug: "wargames" },
];

interface SeedTerm {
  term: string;
  definition: string;
  categorySlug: string | null;
  status: "APPROVED" | "PENDING" | "REJECTED";
  proposedByUsername?: string;
  externalUrl?: string;
}

const SEED_TERMS: readonly SeedTerm[] = [
  {
    term: "Meeple",
    definition:
      "Figura de madera o plástico que representa a un jugador o recurso en un juego de mesa.",
    categorySlug: "juegos-de-mesa",
    status: "APPROVED",
    externalUrl: "https://boardgamegeek.com/wiki/page/Meeple",
  },
  {
    term: "Eurogame",
    definition:
      "Juego de mesa con reglas simples, decisiones estratégicas y poca interacción directa o conflicto.",
    categorySlug: "juegos-de-mesa",
    status: "APPROVED",
  },
  {
    term: "Cooperativo",
    definition:
      "Juego en el que todos los jugadores trabajan juntos para alcanzar un objetivo común.",
    categorySlug: "juegos-de-mesa",
    status: "APPROVED",
  },
  {
    term: "Worker placement",
    definition:
      "Mecánica en la que los jugadores colocan tokens en espacios de un tablero para ejecutar acciones.",
    categorySlug: "juegos-de-mesa",
    status: "APPROVED",
  },
  {
    term: "Rol en vivo",
    definition:
      "Juego de rol en el que las personas interpretan a sus personajes físicamente durante la partida.",
    categorySlug: "juegos-de-rol",
    status: "APPROVED",
  },
  {
    term: "Dungeon Master",
    definition:
      "Persona que narra la historia, controla el mundo y arbitra las reglas en una partida de rol.",
    categorySlug: "juegos-de-rol",
    status: "APPROVED",
  },
  {
    term: "Mazo",
    definition: "Conjunto de cartas que un jugador utiliza durante una partida.",
    categorySlug: "juegos-de-cartas",
    status: "APPROVED",
  },
  {
    term: "Draft",
    definition:
      "Sistema en el que los jugadores eligen cartas o recursos por turnos de una reserva común.",
    categorySlug: "juegos-de-cartas",
    status: "APPROVED",
  },
  {
    term: "Wargame",
    definition:
      "Juego de estrategia que simula un conflicto militar o histórico con unidades y escenarios.",
    categorySlug: "wargames",
    status: "APPROVED",
  },
  {
    term: "Skirmish",
    definition: "Wargame de pequeña escala en el que se controla un puñado de unidades o figuras.",
    categorySlug: "wargames",
    status: "APPROVED",
  },
  {
    term: "Rol de mesa",
    definition:
      "Juego de rol que se juega alrededor de una mesa, con dados, hojas de personaje y narración.",
    categorySlug: "juegos-de-rol",
    status: "APPROVED",
    proposedByUsername: "diego",
  },
  {
    term: "Ludo",
    definition: "Juego de mesa de recorrido y carreras para varios jugadores.",
    categorySlug: "juegos-de-mesa",
    status: "PENDING",
    proposedByUsername: "lucia",
  },
  {
    term: "Deckbuilding",
    definition:
      "Mecánica en la que cada jugador construye y mejora su propio mazo a lo largo de la partida.",
    categorySlug: "juegos-de-cartas",
    status: "PENDING",
    proposedByUsername: "sofia",
  },
  {
    term: "Filler",
    definition:
      "Juego corto y de reglas sencillas que se usa para cubrir espacios entre partidas largas.",
    categorySlug: "juegos-de-mesa",
    status: "PENDING",
    proposedByUsername: "martin",
  },
  {
    term: "Munchkin",
    definition: "Término coloquial para un jugador que prioriza ganar por encima de la diversión.",
    categorySlug: "juegos-de-rol",
    status: "REJECTED",
    proposedByUsername: "tomas",
  },
];

interface SeedActivity {
  id: string;
  title: string;
  description: string;
  ownerUsername: string;
  termSlugs: readonly string[];
}

const SEED_ACTIVITIES: readonly SeedActivity[] = [
  {
    id: "seed-activity-1",
    title: "Catan para principiantes",
    description:
      "Partida abierta para quienes quieren aprender Catan desde cero. Traé tu mazo de cartas o usá los del club.",
    ownerUsername: "lucia",
    termSlugs: ["eurogame", "mazo"],
  },
  {
    id: "seed-activity-2",
    title: "Campaña de rol: La Torre Gris",
    description:
      "Sesión de rol narrativo con personajes de nivel 3. Hay lugar para dos personas nuevas en la mesa.",
    ownerUsername: "martin",
    termSlugs: ["dungeon-master", "rol-en-vivo"],
  },
  {
    id: "seed-activity-3",
    title: "Torneo de draft de cartas",
    description:
      "Torneo amistoso de draft con mazos armados en el momento. No hace falta traer material.",
    ownerUsername: "diego",
    termSlugs: ["draft", "mazo"],
  },
  {
    id: "seed-activity-4",
    title: "Escaramuza de wargame",
    description:
      "Escenario introductorio de wargame con miniaturas y reglas simplificadas para quienes se acercan por primera vez.",
    ownerUsername: "tomas",
    termSlugs: ["wargame", "skirmish"],
  },
  {
    id: "seed-activity-5",
    title: "Maratón de cooperativos",
    description:
      "Tarde de juegos cooperativos encadenados. Elegimos distintos títulos y vamos sumando personas.",
    ownerUsername: "sofia",
    termSlugs: ["cooperativo", "eurogame"],
  },
  {
    id: "seed-activity-6",
    title: "One-shot de rol de mesa",
    description:
      "Aventura autoconclusiva de rol de mesa, ideal para probar el formato sin compromiso de campaña.",
    ownerUsername: "valentina",
    termSlugs: ["rol-de-mesa", "dungeon-master"],
  },
];

interface SeedEvent {
  id: string;
  title: string;
  description: string;
  dayOffset: number;
  activityIds: readonly string[];
  attendeeUsernames: readonly string[];
}

const SEED_EVENTS: readonly SeedEvent[] = [
  {
    id: "seed-event-1",
    title: "Noche de juegos de mesa",
    description: "Encuentro semanal abierto para jugar partidas de mesa de todo tipo.",
    dayOffset: -7,
    activityIds: ["seed-activity-1"],
    attendeeUsernames: ["lucia", "martin", "sofia", "diego"],
  },
  {
    id: "seed-event-2",
    title: "Introducción al rol",
    description: "Sesión para conocer el rol en vivo y el rol de mesa con partidas cortas.",
    dayOffset: 3,
    activityIds: ["seed-activity-2", "seed-activity-6"],
    attendeeUsernames: ["lucia", "martin", "valentina", "tomas", "camila"],
  },
  {
    id: "seed-event-3",
    title: "Torneo de cartas",
    description: "Torneo amistoso con draft y partidas por rondas. Inscripción abierta.",
    dayOffset: 10,
    activityIds: ["seed-activity-3"],
    attendeeUsernames: ["diego", "sofia", "juan", "florencia", "nico"],
  },
  {
    id: "seed-event-4",
    title: "Partida de wargame",
    description: "Escaramuza demostrativa de wargame con material del club.",
    dayOffset: 17,
    activityIds: ["seed-activity-4"],
    attendeeUsernames: ["martin", "tomas"],
  },
  {
    id: "seed-event-5",
    title: "Maratón de cooperativos",
    description: "Tarde completa de juegos cooperativos para todas las edades.",
    dayOffset: 24,
    activityIds: ["seed-activity-5"],
    attendeeUsernames: ["lucia", "sofia", "valentina", "camila", "diego"],
  },
];

function dateFromToday(dayOffset: number): Date {
  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

  return new Date(todayUtc + dayOffset * DAY_IN_MS);
}

async function seedUsers(): Promise<Map<string, string>> {
  const passwordHash = await hashPassword(TEST_PASSWORD);
  const userIds = new Map<string, string>();

  for (const user of SEED_USERS) {
    const saved = await prisma.user.upsert({
      where: { username: user.username },
      create: {
        username: user.username,
        name: user.name,
        passwordHash,
        role: user.role,
        status: user.status,
      },
      update: {
        name: user.name,
        passwordHash,
        role: user.role,
        status: user.status,
      },
      select: { id: true },
    });

    userIds.set(user.username, saved.id);
  }

  return userIds;
}

async function seedGlossary(userIds: Map<string, string>): Promise<Map<string, string>> {
  const categoryIds = new Map<string, string>();

  for (const category of SEED_CATEGORIES) {
    const saved = await prisma.glossaryCategory.upsert({
      where: { slug: category.slug },
      create: { name: category.name, slug: category.slug },
      update: { name: category.name },
      select: { id: true },
    });

    categoryIds.set(category.slug, saved.id);
  }

  const termIds = new Map<string, string>();

  for (const term of SEED_TERMS) {
    const slug = slugifyGlossaryTerm(term.term);
    const normalizedTerm = normalizeGlossaryTerm(term.term);
    const categoryId = term.categorySlug ? (categoryIds.get(term.categorySlug) ?? null) : null;
    const proposedById = term.proposedByUsername
      ? (userIds.get(term.proposedByUsername) ?? null)
      : null;

    const saved = await prisma.glossaryTerm.upsert({
      where: { slug },
      create: {
        slug,
        term: term.term,
        normalizedTerm,
        definition: term.definition,
        externalUrl: term.externalUrl ?? null,
        status: term.status,
        categoryId,
        proposedById,
      },
      update: {
        term: term.term,
        normalizedTerm,
        definition: term.definition,
        externalUrl: term.externalUrl ?? null,
        status: term.status,
        categoryId,
        proposedById,
      },
      select: { id: true },
    });

    termIds.set(slug, saved.id);
  }

  return termIds;
}

async function seedActivities(
  userIds: Map<string, string>,
  termIds: Map<string, string>,
): Promise<void> {
  for (const activity of SEED_ACTIVITIES) {
    const ownerId = userIds.get(activity.ownerUsername);

    if (!ownerId) {
      throw new Error(`No existe el usuario semilla "${activity.ownerUsername}".`);
    }

    await prisma.activity.upsert({
      where: { id: activity.id },
      create: {
        id: activity.id,
        title: activity.title,
        description: activity.description,
        ownerId,
      },
      update: {
        title: activity.title,
        description: activity.description,
        ownerId,
      },
      select: { id: true },
    });

    await prisma.activityGlossaryTerm.deleteMany({ where: { activityId: activity.id } });

    const termLinks = activity.termSlugs.map((slug) => {
      const termId = termIds.get(slug);

      if (!termId) {
        throw new Error(`No existe el término semilla "${slug}".`);
      }

      return { activityId: activity.id, termId };
    });

    if (termLinks.length > 0) {
      await prisma.activityGlossaryTerm.createMany({ data: termLinks, skipDuplicates: true });
    }
  }
}

async function seedEvents(userIds: Map<string, string>): Promise<void> {
  const adminId = userIds.get("admin");

  if (!adminId) {
    throw new Error('No existe el usuario semilla "admin".');
  }

  for (const event of SEED_EVENTS) {
    const date = dateFromToday(event.dayOffset);

    await prisma.event.upsert({
      where: { id: event.id },
      create: {
        id: event.id,
        title: event.title,
        description: event.description,
        date,
        authorId: adminId,
      },
      update: {
        title: event.title,
        description: event.description,
        date,
        authorId: adminId,
      },
      select: { id: true },
    });

    await prisma.eventActivity.deleteMany({ where: { eventId: event.id } });

    if (event.activityIds.length > 0) {
      await prisma.eventActivity.createMany({
        data: event.activityIds.map((activityId) => ({ eventId: event.id, activityId })),
        skipDuplicates: true,
      });
    }

    await prisma.eventAttendance.deleteMany({ where: { eventId: event.id } });

    const attendances = event.attendeeUsernames.map((username) => {
      const userId = userIds.get(username);

      if (!userId) {
        throw new Error(`No existe el usuario semilla "${username}".`);
      }

      return { eventId: event.id, userId };
    });

    if (attendances.length > 0) {
      await prisma.eventAttendance.createMany({ data: attendances, skipDuplicates: true });
    }
  }
}

interface SeedPenalty {
  id: string;
  username: string;
  reason: string;
  startsAt: Date;
  endsAt: Date;
  revokedAt: Date | null;
}

async function seedPenalties(userIds: Map<string, string>): Promise<void> {
  const adminId = userIds.get("admin");
  const nicoId = userIds.get("nico");
  const diegoId = userIds.get("diego");
  const camilaId = userIds.get("camila");

  if (!adminId || !nicoId || !diegoId || !camilaId) {
    throw new Error("Faltan usuarios semilla para crear las sanciones.");
  }

  const now = new Date();
  const penalties: readonly SeedPenalty[] = [
    {
      id: "seed-penalty-active",
      username: "nico",
      reason: "Incumplimiento del reglamento durante una actividad del club.",
      startsAt: new Date(now.getTime() - DAY_IN_MS),
      endsAt: new Date(now.getTime() + 6 * DAY_IN_MS),
      revokedAt: null,
    },
    {
      id: "seed-penalty-expired",
      username: "camila",
      reason: "Llegó fuera del horario acordado a una partida.",
      startsAt: new Date(now.getTime() - 30 * DAY_IN_MS),
      endsAt: new Date(now.getTime() - 23 * DAY_IN_MS),
      revokedAt: null,
    },
    {
      id: "seed-penalty-revoked",
      username: "diego",
      reason: "Sanción levantada tras conversar con la comisión directiva.",
      startsAt: new Date(now.getTime() - 20 * DAY_IN_MS),
      endsAt: new Date(now.getTime() - 13 * DAY_IN_MS),
      revokedAt: new Date(now.getTime() - 16 * DAY_IN_MS),
    },
  ];

  for (const penalty of penalties) {
    const userId = userIds.get(penalty.username);

    if (!userId) {
      throw new Error(`No existe el usuario semilla "${penalty.username}".`);
    }

    await prisma.penalty.upsert({
      where: { id: penalty.id },
      create: {
        id: penalty.id,
        userId,
        appliedById: adminId,
        reason: penalty.reason,
        startsAt: penalty.startsAt,
        endsAt: penalty.endsAt,
        revokedAt: penalty.revokedAt,
      },
      update: {
        userId,
        appliedById: adminId,
        reason: penalty.reason,
        startsAt: penalty.startsAt,
        endsAt: penalty.endsAt,
        revokedAt: penalty.revokedAt,
      },
      select: { id: true },
    });
  }
}

async function main(): Promise<void> {
  const userIds = await seedUsers();
  const termIds = await seedGlossary(userIds);
  await seedActivities(userIds, termIds);
  await seedEvents(userIds);
  await seedPenalties(userIds);

  console.log("Datos de ejemplo cargados correctamente.");
  console.log(`Contraseña para todos los usuarios: ${TEST_PASSWORD}`);
  console.log(`Administrador: admin`);
  console.log(
    `Usuarios: ${SEED_USERS.map((user) => `${user.username} (${user.role}/${user.status})`).join(", ")}`,
  );
  console.log(
    `Glosario: ${SEED_CATEGORIES.length} categorías, ${SEED_TERMS.length} términos (aprobados, pendientes y rechazados).`,
  );
  console.log(
    `Actividades: ${SEED_ACTIVITIES.length}; eventos: ${SEED_EVENTS.length}; sanciones: 3.`,
  );
}

try {
  await main();
} catch (error) {
  console.error("No se pudieron sembrar los datos:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
