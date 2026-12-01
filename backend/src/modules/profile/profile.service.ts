import { AppError } from "../../errors/app-error.js";
import { prisma } from "../../lib/prisma.js";
import type { UserRole } from "../../lib/roles.js";

export interface Profile {
  id: string;
  username: string;
  name: string;
  role: UserRole;
}

export async function getProfile(userId: string): Promise<Profile> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, username: true, name: true, role: true },
  });

  if (!user) {
    throw new AppError(401, "UNAUTHORIZED", "La sesión ya no es válida.");
  }

  return user;
}

export interface UpdateProfileInput {
  name: string;
  username: string;
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}

export async function updateProfile(userId: string, input: UpdateProfileInput): Promise<Profile> {
  try {
    return await prisma.user.update({
      where: { id: userId },
      data: { name: input.name, username: input.username },
      select: { id: true, username: true, name: true, role: true },
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new AppError(409, "USERNAME_TAKEN", "Ese nombre de usuario ya está en uso.");
    }
    throw error;
  }
}
