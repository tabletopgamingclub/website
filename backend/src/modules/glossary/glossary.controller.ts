import type { RequestHandler } from "express";

import type { AuthedHandler } from "../../lib/auth-route.js";
import { glossaryService } from "../../container.js";
import { AppError } from "../../errors/app-error.js";
import { parsePaginationQuery, toPaginationMeta } from "../../lib/pagination.js";
import {
  parseCreateGlossaryTermInput,
  parseGlossaryTermSearch,
  parseProposalDecision,
  parseUpdateGlossaryTermInput,
} from "./glossary.validation.js";

function requireStringParam(value: string | string[] | undefined, name: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new AppError(400, "VALIDATION_ERROR", `El parámetro ${name} es inválido.`);
  }

  return value;
}

export const listGlossaryTerms: RequestHandler = async (req, res) => {
  const pagination = parsePaginationQuery(req.query);
  const search = parseGlossaryTermSearch(req.query);
  const result = await glossaryService.listTerms(pagination, search);

  res.status(200).json({
    terms: result.items,
    pagination: toPaginationMeta(pagination, result.total),
  });
};

export const listGlossaryTermOptions: RequestHandler = async (_req, res) => {
  const terms = await glossaryService.listTermOptions();

  res.status(200).json({ terms });
};

export const getGlossaryTerm: RequestHandler = async (req, res) => {
  const slug = requireStringParam(req.params.slug, "slug");
  const term = await glossaryService.getTermBySlug(slug);

  res.status(200).json({ term });
};

export const createGlossaryTerm: AuthedHandler = async (req, res) => {
  const input = parseCreateGlossaryTermInput(req.body);
  const term = await glossaryService.createTerm(input);

  res.status(201).json({ term });
};

export const proposeGlossaryTerm: AuthedHandler = async (req, res) => {
  const input = parseCreateGlossaryTermInput(req.body);
  const term = await glossaryService.proposeTerm(req.user.userId, input);

  res.status(201).json({ term });
};

export const listGlossaryProposals: AuthedHandler = async (req, res) => {
  const pagination = parsePaginationQuery(req.query);
  const result = await glossaryService.listProposals(req.user, pagination);

  res.status(200).json({
    terms: result.items,
    pagination: toPaginationMeta(pagination, result.total),
  });
};

export const reviewGlossaryProposal: AuthedHandler<{ id: string }> = async (req, res) => {
  const id = requireStringParam(req.params.id, "id");
  const decision = parseProposalDecision(req.body);
  const term = await glossaryService.reviewProposal(id, decision);

  if (!term) {
    res.status(204).send();
    return;
  }

  res.status(200).json({ term });
};

export const updateGlossaryTerm: AuthedHandler<{ id: string }> = async (req, res) => {
  const id = requireStringParam(req.params.id, "id");
  const input = parseUpdateGlossaryTermInput(req.body);
  const term = await glossaryService.updateTerm(id, input);

  res.status(200).json({ term });
};

export const deleteGlossaryTerm: AuthedHandler<{ id: string }> = async (req, res) => {
  const id = requireStringParam(req.params.id, "id");

  await glossaryService.deleteTerm(id);
  res.status(204).send();
};
