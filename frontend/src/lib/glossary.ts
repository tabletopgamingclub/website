import { api } from "./api";
import type { PaginatedResponse, PaginationMeta, PaginationParams } from "./pagination";

export interface GlossaryTerm {
  id: string;
  slug: string;
  term: string;
  definition: string;
}

export interface CreateGlossaryTermInput {
  term: string;
  definition: string;
}

export interface UpdateGlossaryTermInput {
  term?: string;
  definition?: string;
}

export async function getGlossaryTermsRequest(
  params: PaginationParams = {},
): Promise<PaginatedResponse<GlossaryTerm>> {
  const response = await api.get<{ terms: GlossaryTerm[]; pagination: PaginationMeta }>(
    "/glossary",
    {
      params,
    },
  );

  return { items: response.data.terms, pagination: response.data.pagination };
}

export async function createGlossaryTermRequest(
  token: string,
  input: CreateGlossaryTermInput,
): Promise<GlossaryTerm> {
  const response = await api.post<{ term: GlossaryTerm }>("/glossary", input, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data.term;
}

export async function updateGlossaryTermRequest(
  token: string,
  id: string,
  input: UpdateGlossaryTermInput,
): Promise<GlossaryTerm> {
  const response = await api.patch<{ term: GlossaryTerm }>(
    `/glossary/${encodeURIComponent(id)}`,
    input,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  return response.data.term;
}

export async function deleteGlossaryTermRequest(token: string, id: string): Promise<void> {
  await api.delete(`/glossary/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}
