const LONG_DEFINITION_LENGTH = 320;
const LONG_DEFINITION_LINES = 4;

export function isLongDefinition(definition: string): boolean {
  return (
    definition.length > LONG_DEFINITION_LENGTH ||
    definition.split("\n").length > LONG_DEFINITION_LINES
  );
}

export function getGlossaryTermPath(slug: string): string {
  return `/glossary/${encodeURIComponent(slug)}`;
}

export function getExternalUrlHost(externalUrl: string): string {
  try {
    return new URL(externalUrl).hostname.replace(/^www\./, "");
  } catch {
    return externalUrl;
  }
}
