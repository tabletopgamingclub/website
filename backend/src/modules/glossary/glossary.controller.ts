import type { RequestHandler } from "express";

import { glossaryService } from "../../container.js";
import { AppError } from "../../errors/app-error.js";
import {
  parseCreateGlossaryTermInput,
  parseUpdateGlossaryTermInput,
} from "./glossary.validation.js";

function requireStringParam(value: string | string[] | undefined, name: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new AppError(400, "VALIDATION_ERROR", `El parámetro ${name} es inválido.`);
  }

  return value;
}

export const listGlossaryTerms: RequestHandler = async (_req, res) => {
  const terms = await glossaryService.listTerms();

  res.status(200).json({ terms });
};

export const createGlossaryTerm: RequestHandler = async (req, res) => {
  const input = parseCreateGlossaryTermInput(req.body);
  const term = await glossaryService.createTerm(input);

  res.status(201).json({ term });
};

export const updateGlossaryTerm: RequestHandler = async (req, res) => {
  const id = requireStringParam(req.params.id, "id");
  const input = parseUpdateGlossaryTermInput(req.body);
  const term = await glossaryService.updateTerm(id, input);

  res.status(200).json({ term });
};

export const deleteGlossaryTerm: RequestHandler = async (req, res) => {
  const id = requireStringParam(req.params.id, "id");

  await glossaryService.deleteTerm(id);
  res.status(204).send();
};
