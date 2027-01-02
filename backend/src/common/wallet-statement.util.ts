import { NotFoundException } from '@nestjs/common';
import { listingPage } from './listing-query.util';

/** #2096: ensure the wallet belongs to the caller before soft-deleting it. */
export function assertWalletDeletable(wallet: { userId: string } | null, userId: string): void {
  if (!wallet || wallet.userId !== userId) throw new NotFoundException('Wallet not found');
}

/** #2097: honour page/pageSize on GET /credits/statement and return a paged envelope. */
export function statementWindow(page?: unknown, pageSize?: unknown) {
  return listingPage(page, pageSize);
}

export function toStatementPage<T>(items: T[], total: number, page: number, pageSize: number) {
  return { items, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
}
