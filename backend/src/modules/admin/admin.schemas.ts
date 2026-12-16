import { z } from "zod";

import { ROLES, type UserRole } from "../../lib/roles.js";

const ROLE_VALUES = Object.values(ROLES) as [UserRole, ...UserRole[]];
const ROLE_ERROR = `El rol debe ser uno de: ${ROLE_VALUES.join(", ")}.`;

export const roleSchema = z.enum(ROLE_VALUES, { error: ROLE_ERROR }).meta({
  id: "Role",
  description: "Rol del usuario en el club",
  example: ROLES.member,
});

export const changeRoleBodySchema = z
  .object({ role: roleSchema })
  .meta({ id: "ChangeRoleBody", description: "Nuevo rol del usuario" });
