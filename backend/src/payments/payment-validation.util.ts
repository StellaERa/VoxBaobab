import { BadRequestException, ForbiddenException } from '@nestjs/common';

function toFiniteNumber(value: number | string): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const trimmed = value.trim();
  if (trimmed === '') return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

/** #2086: the payment amount must equal the booking's server-side price. */
export function assertAmountMatchesBooking(amount: number | string, bookingPrice: number | string): void {
  const requested = toFiniteNumber(amount);
  const expected = toFiniteNumber(bookingPrice);
  if (requested === null || expected === null || requested !== expected) {
    throw new BadRequestException('Payment amount does not match the booking price');
  }
}

/** #2087: only the booking's owner may initiate a payment for it. */
export function assertBookingOwner(booking: { userId: string }, userId: string): void {
  if (booking.userId !== userId) throw new ForbiddenException('You cannot pay for this booking');
}
