import { BadRequestException } from '@nestjs/common';

/** Clamp a page input to a finite integer inside [min, max]. */
function clampInteger(
  value: unknown,
  fallback: number,
  min: number,
  max: number,
): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(parsed)));
}

/** #2107/#2108: shared page/pageSize parsing for admin listings. */
export function listingPage(page?: unknown, pageSize?: unknown) {
  const p = clampInteger(page, 1, 1, 1_000_000);
  const size = clampInteger(pageSize, 20, 1, 100);
  return { skip: (p - 1) * size, take: size, page: p, pageSize: size };
}

/** #2107/#2108: reject unknown enum filters with 400 instead of a 500 from the DB. */
export function parseEnumFilter<T extends string>(value: string | undefined, allowed: readonly T[], name: string): T | undefined {
  if (value === undefined || value === '') return undefined;
  if (!allowed.includes(value as T)) throw new BadRequestException(`Invalid ${name}: ${value}`);
  return value as T;
}
