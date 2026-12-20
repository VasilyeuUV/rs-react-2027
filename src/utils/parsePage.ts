export function parsePage(value: string | null): number | null {
  if (value === null || !/^[1-9]\d*$/u.test(value)) return null;
  const page = Number(value);
  return Number.isSafeInteger(page) ? page : null;
}
