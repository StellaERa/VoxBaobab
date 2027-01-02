// Client-side split validation mirroring the API DTO and the on-chain limits (#2317).
export const MAX_SPLIT_RECIPIENTS = 64;
export const TOTAL_BASIS_POINTS = 10000;

export interface SplitRow {
  accountId?: string;
  address?: string;
  basisPoints: number | string;
}

export interface SplitErrors {
  rows: Record<number, string>;
  form?: string;
}

export function validateSplit(rows: SplitRow[]): SplitErrors {
  const errors: SplitErrors = { rows: {} };
  const seen = new Set<string>();
  let total = 0;

  if (rows.length === 0) errors.form = 'Add at least one recipient';
  if (rows.length > MAX_SPLIT_RECIPIENTS) {
    errors.form = `At most ${MAX_SPLIT_RECIPIENTS} recipients are allowed`;
  }

  rows.forEach((row, i) => {
    const raw = String(row.basisPoints).trim();
    const bp = Number(raw);
    const validShare =
      /^\d+$/.test(raw) && bp >= 1 && bp <= TOTAL_BASIS_POINTS;
    const key = (row.accountId || row.address || '').trim().toLowerCase();
    let error: string | undefined;
    if (!key) error = 'Recipient is required';
    else if (seen.has(key)) error = 'Duplicate recipient';
    else if (!validShare) error = 'Share must be a whole number from 1 to 10000';
    if (key) seen.add(key);
    if (validShare) total += bp;
    if (error) errors.rows[i] = error;
  });

  if (!errors.form && total !== TOTAL_BASIS_POINTS) {
    errors.form = `Shares must add up to 10000 (currently ${total})`;
  }
  return errors;
}

export function isSplitValid(rows: SplitRow[]): boolean {
  const e = validateSplit(rows);
  return !e.form && Object.keys(e.rows).length === 0;
}
