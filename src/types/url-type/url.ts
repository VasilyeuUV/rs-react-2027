const URL_PROTOCOLS = {
  http: 'http:',
  https: 'https:',
} as const;

const ALLOWED_PROTOCOLS = new Set<string>([URL_PROTOCOLS.http, URL_PROTOCOLS.https]);

export type Url = string & { readonly __urlBrand: true };

export function parseUrl(value: unknown): Url | null {
  if (typeof value !== 'string') {
    return null;
  }

  const raw = value.trim();
  if (!raw) {
    return null;
  }

  try {
    const url = new URL(raw);

    if (!ALLOWED_PROTOCOLS.has(url.protocol)) {
      return null;
    }

    return url.href as Url;
  } catch {
    return null;
  }
}
