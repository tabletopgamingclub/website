import "server-only";

import { api } from "./api";
import type { PaginatedResponse, PaginationMeta, PaginationParams } from "./pagination";
import type { GlossaryTerm, GlossaryTermLink, GlossaryTermStatus } from "./types";

export interface CreateGlossaryTermInput {
  term: string;
  definition: string;
  externalUrl?: string;
  categoryId?: string;
}

export type GlossaryProposalDecision = "APPROVED" | "REJECTED";

export interface UpdateGlossaryTermInput {
  term?: string;
  definition?: string;
  externalUrl?: string;
  categoryId?: string;
}

export interface GlossarySearchParams extends PaginationParams {
  q?: string;
  category?: string;
}

export async function getGlossaryTermsRequest(
  params: GlossarySearchParams = {},
): Promise<PaginatedResponse<GlossaryTerm>> {
  const response = await api.get<{ terms: GlossaryTerm[]; pagination: PaginationMeta }>(
    "/glossary",
    {
      params,
    },
  );

  return { items: response.data.terms, pagination: response.data.pagination };
}

export async function getGlossaryTermRequest(slug: string): Promise<GlossaryTerm> {
  const response = await api.get<GlossaryTerm>(`/glossary/${encodeURIComponent(slug)}`);

  return response.data;
}

export async function createGlossaryTermRequest(
  token: string,
  input: CreateGlossaryTermInput,
): Promise<GlossaryTerm> {
  const response = await api.post<GlossaryTerm>("/glossary", input, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data;
}

export async function updateGlossaryTermRequest(
  token: string,
  id: string,
  input: UpdateGlossaryTermInput,
): Promise<GlossaryTerm> {
  const response = await api.patch<GlossaryTerm>(`/glossary/${encodeURIComponent(id)}`, input, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data;
}

export async function deleteGlossaryTermRequest(token: string, id: string): Promise<void> {
  await api.delete(`/glossary/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function proposeGlossaryTermRequest(
  token: string,
  input: CreateGlossaryTermInput,
): Promise<GlossaryTerm> {
  const response = await api.post<GlossaryTerm>("/glossary/proposals", input, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data;
}

export interface GlossaryProposalsParams extends PaginationParams {
  status?: GlossaryTermStatus;
}

export async function getGlossaryProposalsRequest(
  token: string,
  params: GlossaryProposalsParams = {},
): Promise<PaginatedResponse<GlossaryTerm>> {
  const response = await api.get<{ terms: GlossaryTerm[]; pagination: PaginationMeta }>(
    "/glossary/proposals",
    {
      headers: { Authorization: `Bearer ${token}` },
      params,
    },
  );

  return { items: response.data.terms, pagination: response.data.pagination };
}

export async function reviewGlossaryProposalRequest(
  token: string,
  id: string,
  status: GlossaryProposalDecision,
): Promise<void> {
  await api.patch(
    `/glossary/proposals/${encodeURIComponent(id)}`,
    { status },
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
}

export async function getGlossaryTermOptions(): Promise<GlossaryTermLink[]> {
  try {
    const response = await api.get<{ terms: GlossaryTermLink[] }>("/glossary/options");

    return response.data.terms;
  } catch {
    return [];
  }
}
