export function buildQuery(page: number, search: string): string {
  const params = new URLSearchParams({ page: String(page) });
  const term = search.trim();
  if (term) params.set('search', term);
  return params.toString();
}
