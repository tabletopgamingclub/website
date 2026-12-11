import { AppError } from "../../errors/app-error.js";
import { verifyPassword } from "../../lib/password/index.js";
import type { AccessToken } from "../../lib/token/access-token-service.js";
import type { User } from "../users/user.js";
import type { UserRepository } from "../users/user.repository.js";

const DUMMY_PASSWORD_HASH =
  "$argon2id$v=19$m=19456,t=2,p=1$jRKFl/spKpc1Lj41cPNt5Q$BNdLw1RHInVJ5rFg+yhFrindQjImrSYRJdylMg2wc0U";

export interface LoginInput {
  username: string;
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

      const { token, expiresIn } = await signAccessToken(credentials.user.id);

      return { token, expiresIn, user: credentials.user };
    },
  };
}
