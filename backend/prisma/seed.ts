import { hashPassword } from "../src/lib/password/index.js";
import { prisma } from "../src/lib/prisma.js";
import { USER_STATUSES } from "../src/lib/user-status.js";

const TEST_PASSWORD = "Club1234!";

const TEST_USERS = [
  { username: "lucia", name: "Lucía Fernández", status: USER_STATUSES.approved },
  { username: "martin", name: "Martín Rodríguez", status: USER_STATUSES.approved },
  { username: "sofia", name: "Sofía Martínez", status: USER_STATUSES.approved },
  { username: "diego", name: "Diego López", status: USER_STATUSES.approved },
  { username: "valentina", name: "Valentina García", status: USER_STATUSES.approved },
  { username: "tomas", name: "Tomás Pérez", status: USER_STATUSES.approved },
  { username: "camila", name: "Camila Sánchez", status: USER_STATUSES.approved },
  { username: "juan", name: "Juan Ramírez", status: USER_STATUSES.approved },
  { username: "florencia", name: "Florencia Torres", status: USER_STATUSES.approved },
  { username: "nico", name: "Nicolás Acosta", status: USER_STATUSES.approved },
  { username: "ana", name: "Ana Gómez", status: USER_STATUSES.pending },
  { username: "bruno", name: "Bruno Díaz", status: USER_STATUSES.pending },
] as const;

async function main(): Promise<void> {
  for (const user of TEST_USERS) {
    const passwordHash = await hashPassword(TEST_PASSWORD);

    await prisma.user.upsert({
      where: { username: user.username },
      create: {
        username: user.username,
        name: user.name,
        passwordHash,
        status: user.status,
      },
      update: {
        name: user.name,
        passwordHash,
        status: user.status,
      },
    });
  }

  console.log(`Se sembraron ${TEST_USERS.length} usuarios de prueba.`);
  console.log(`Contraseña para todos: ${TEST_PASSWORD}`);
  console.log(
    `Usuarios: ${TEST_USERS.map((user) => `${user.username} (${user.status})`).join(", ")}`,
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
