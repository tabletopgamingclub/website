import type { RequestHandler } from "express";

import { glossaryService } from "../../container.js";
import { parseCreateGlossaryTermInput } from "./glossary.validation.js";

export const listGlossaryTerms: RequestHandler = async (_req, res) => {
  const terms = await glossaryService.listTerms();

  res.status(200).json({ terms });
};

export const createGlossaryTerm: RequestHandler = async (req, res) => {
  const input = parseCreateGlossaryTermInput(req.body);
  const term = await glossaryService.createTerm(input);

  res.status(201).json({ term });
};
