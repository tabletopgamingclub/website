import "server-only";

import axios from "axios";

interface ApiErrorBody {
  error?: { code?: string; message?: string; details?: unknown };
}

export interface ApiError {
  status: number;
  message?: string;
  fieldErrors?: Record<string, string>;
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.values(value).every((item) => typeof item === "string")
  );
}

export function isUnauthorizedError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 401;
}

export function isForbiddenError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 403;
}

export function getApiError(error: unknown): ApiError | null {
  if (!axios.isAxiosError<ApiErrorBody>(error) || !error.response) {
    return null;
  }

  const { status, data } = error.response;
  const details = data?.error?.details;

  return {
    status,
    message: data?.error?.message,
    fieldErrors: isStringRecord(details) ? details : undefined,
  };
}
