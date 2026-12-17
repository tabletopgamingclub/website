import "server-only";

import { redirect } from "next/navigation";

import { getApiError, type ApiError } from "./api/errors";
import { USER_PANEL_ENTRY_PATH } from "./user-paths";

export interface ActionErrorRedirects {
  unauthorized?: string;
  forbidden?: string;
}

export const SESSION_REDIRECTS: ActionErrorRedirects = {
  unauthorized: "/login",
};

export const ADMIN_REDIRECTS: ActionErrorRedirects = {
  unauthorized: "/login",
  forbidden: USER_PANEL_ENTRY_PATH,
};

export type StatusMessages = Partial<Record<number, string>>;

export function handleActionError(
  error: unknown,
  redirects: ActionErrorRedirects = {},
): ApiError | null {
  const apiError = getApiError(error);

  if (apiError?.status === 401 && redirects.unauthorized) {
    redirect(redirects.unauthorized);
  }

  if (apiError?.status === 403 && redirects.forbidden) {
    redirect(redirects.forbidden);
  }

  return apiError;
}

export function pickFieldErrors<Field extends string>(
  apiError: ApiError | null,
  fields: readonly Field[],
): Partial<Record<Field, string>> | undefined {
  if (apiError?.status !== 400 || !apiError.fieldErrors) {
    return undefined;
  }

  const errors: Partial<Record<Field, string>> = {};

  for (const field of fields) {
    const message = apiError.fieldErrors[field];

    if (message) {
      errors[field] = message;
    }
  }

  return errors;
}

export function getApiMessage(
  apiError: ApiError | null,
  statuses: readonly number[],
  fallback: string,
): string | undefined {
  if (!apiError || !statuses.includes(apiError.status)) {
    return undefined;
  }

  return apiError.message ?? fallback;
}

export function getStatusMessage(
  apiError: ApiError | null,
  messages: StatusMessages,
): string | undefined {
  return apiError ? messages[apiError.status] : undefined;
}
