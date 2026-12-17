import "server-only";

import { api } from "./api";
import type { GlossaryCategory } from "./types";

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}

export async function getGlossaryCategoriesRequest(): Promise<GlossaryCategory[]> {
  const response = await api.get<{ categories: GlossaryCategory[] }>("/glossary-categories");

  return response.data.categories;
}

export async function createGlossaryCategoryRequest(
  token: string,
  name: string,
): Promise<GlossaryCategory> {
  const response = await api.post<{ category: GlossaryCategory }>(
    "/glossary-categories",
    { name },
    { headers: authHeaders(token) },
  );

  return response.data.category;
}

export async function renameGlossaryCategoryRequest(
  token: string,
  id: string,
  name: string,
): Promise<GlossaryCategory> {
  const response = await api.patch<{ category: GlossaryCategory }>(
    `/glossary-categories/${encodeURIComponent(id)}`,
    { name },
    { headers: authHeaders(token) },
  );

  return response.data.category;
}

export async function deleteGlossaryCategoryRequest(token: string, id: string): Promise<void> {
  await api.delete(`/glossary-categories/${encodeURIComponent(id)}`, {
    headers: authHeaders(token),
  });
}

export async function getGlossaryCategoriesOrEmpty(): Promise<GlossaryCategory[]> {
  try {
    return await getGlossaryCategoriesRequest();
  } catch {
    return [];
  }
}
