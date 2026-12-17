import { AppError } from "../../errors/app-error.js";
import { hashPassword, verifyPassword } from "../../lib/password/index.js";
import { ROLES } from "../../lib/roles.js";
import type { AccessToken } from "../../lib/token/access-token-service.js";
import { USER_STATUSES } from "../../lib/user-status.js";
import { DuplicateUsernameError } from "../users/user.errors.js";
import type { User } from "../users/user.js";
import type { UserRepository } from "../users/user.repository.js";

const DUMMY_PASSWORD_HASH =
  "$argon2id$v=19$m=19456,t=2,p=1$jRKFl/spKpc1Lj41cPNt5Q$BNdLw1RHInVJ5rFg+yhFrindQjImrSYRJdylMg2wc0U";

export interface LoginInput {
  username: string;
  password: string;
}

export interface RegisterInput {
  username: string;
  name: string;
  password: string;
}

export interface LoginResult {
  token: string;
  expiresIn: number;
  user: User;
}

export interface AuthServiceDependencies {
  signAccessToken: (userId: string) => Promise<AccessToken>;
}

export function createAuthService(
  users: UserRepository,
  { signAccessToken }: AuthServiceDependencies,
) {
  return {
    async login({ username, password }: LoginInput): Promise<LoginResult> {
      const credentials = await users.findCredentialsByUsername(username);

      const passwordMatches = await verifyPassword(
        credentials?.passwordHash ?? DUMMY_PASSWORD_HASH,
        password,
      );

      if (!credentials || !passwordMatches) {
        throw new AppError(401, "INVALID_CREDENTIALS", "Usuario o contraseña incorrectos.");
      }

      if (credentials.user.status === USER_STATUSES.pending) {
        throw new AppError(
          403,
          "ACCOUNT_PENDING",
          "Tu solicitud de alta todavía no fue aprobada. Un administrador la va a revisar.",
        );
      }

      if (credentials.user.status === USER_STATUSES.rejected) {
        throw new AppError(
          403,
          "ACCOUNT_REJECTED",
          "Tu solicitud de alta fue rechazada. Si creés que es un error, hablá con un administrador del club.",
        );
      }

      const { token, expiresIn } = await signAccessToken(credentials.user.id);

      return { token, expiresIn, user: credentials.user };
    },

    async register({ username, name, password }: RegisterInput): Promise<User> {
      const passwordHash = await hashPassword(password);

      try {
        return await users.create({
          username,
          name,
          passwordHash,
          role: ROLES.member,
          status: USER_STATUSES.pending,
        });
      } catch (error) {
        if (error instanceof DuplicateUsernameError) {
          throw new AppError(409, "USERNAME_TAKEN", "Ese nombre de usuario ya está en uso.");
        }

        throw error;
      }
    },
  };
}
