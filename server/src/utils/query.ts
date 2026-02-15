/**
 * Safely extract a string from req.query values
 * Express v5 types query values as string | string[] | undefined
 */
export function queryString(value: unknown): string | undefined {
  if (typeof value === 'string') return value;
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
  return undefined;
}

export function queryNumber(value: unknown): number | undefined {
  const str = queryString(value);
  if (!str) return undefined;
  const num = Number(str);
  return isNaN(num) ? undefined : num;
}
