import type { RequestHandler } from "express";

import type { AuthedHandler } from "../../lib/auth-route.js";
import { glossaryService } from "../../container.js";
import { parsePaginationQuery, toPaginationMeta } from "../../lib/pagination.js";
import { parseNonEmptyStringParam } from "../../lib/validation.js";
import {
  parseCreateGlossaryTermInput,
  parseGlossaryTermSearch,
  parseProposalStatus,
  parseProposalStatusQuery,
  parseUpdateGlossaryTermInput,
} from "./glossary.validation.js";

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
  const slug = parseNonEmptyStringParam(req.params.slug, "slug");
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
  const status = parseProposalStatusQuery(req.query.status);
  const result = await glossaryService.listProposals(req.user, status, pagination);

  res.status(200).json({
    terms: result.items,
    pagination: toPaginationMeta(pagination, result.total),
  });
};

export const reviewGlossaryProposal: AuthedHandler<{ id: string }> = async (req, res) => {
  const id = parseNonEmptyStringParam(req.params.id, "id");
  const decision = parseProposalStatus(req.body);
  const term = await glossaryService.reviewProposal(id, decision);

  res.status(200).json({ term });
};

export const updateGlossaryTerm: AuthedHandler<{ id: string }> = async (req, res) => {
  const id = parseNonEmptyStringParam(req.params.id, "id");
  const input = parseUpdateGlossaryTermInput(req.body);
  const term = await glossaryService.updateTerm(id, input);

  res.status(200).json({ term });
};

export const deleteGlossaryTerm: AuthedHandler<{ id: string }> = async (req, res) => {
  const id = parseNonEmptyStringParam(req.params.id, "id");

  await glossaryService.deleteTerm(id);
  res.status(204).send();
};
