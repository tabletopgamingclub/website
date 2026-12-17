import "server-only";

import { api, authHeaders } from "@/lib/api/client";
import type { GlossaryCategory } from "@/lib/types";

export async function getGlossaryCategoriesRequest(): Promise<GlossaryCategory[]> {
  const response = await api.get<{ categories: GlossaryCategory[] }>("/glossary-categories");

  return response.data.categories;
}

export async function createGlossaryCategoryRequest(
  token: string,
  name: string,
): Promise<GlossaryCategory> {
  const response = await api.post<GlossaryCategory>(
    "/glossary-categories",
    { name },
    { ...authHeaders(token) },
  );

  return response.data;
}

export async function renameGlossaryCategoryRequest(
  token: string,
  id: string,
  name: string,
): Promise<GlossaryCategory> {
  const response = await api.patch<GlossaryCategory>(
    `/glossary-categories/${encodeURIComponent(id)}`,
    { name },
    { ...authHeaders(token) },
  );

  return response.data;
}

export async function deleteGlossaryCategoryRequest(token: string, id: string): Promise<void> {
  await api.delete(`/glossary-categories/${encodeURIComponent(id)}`, {
    ...authHeaders(token),
  });
}

export async function getGlossaryCategoriesOrEmpty(): Promise<GlossaryCategory[]> {
  try {
    return await getGlossaryCategoriesRequest();
  } catch {
    return [];
  }
}
