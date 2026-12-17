export function getExternalUrlHost(externalUrl: string): string {
  try {
    return new URL(externalUrl).hostname.replace(/^www\./, "");
  } catch {
    return externalUrl;
  }
}
