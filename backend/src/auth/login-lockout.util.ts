import { createHash, randomBytes } from 'crypto';

/** #2078: per-account login lockout after repeated failures. */
export class LoginLockout {
  private failures = new Map<string, { count: number; until?: number }>();
  constructor(private maxAttempts = 5, private lockMs = 15 * 60_000) {}

  private key(email: string): string {
    return email.trim().toLowerCase();
  }

  isLocked(email: string): boolean {
    const key = this.key(email);
    const f = this.failures.get(key);
    if (!f?.until) return false;
    if (f.until > Date.now()) return true;
    this.failures.delete(key);
    return false;
  }
  recordFailure(email: string): void {
    const key = this.key(email);
    const now = Date.now();
    let f = this.failures.get(key);
    if (f?.until && f.until <= now) {
      this.failures.delete(key);
      f = undefined;
    }
    f ??= { count: 0 };
    f.count += 1;
    if (f.count >= this.maxAttempts) { f.until = now + this.lockMs; f.count = 0; }
    this.failures.set(key, f);
  }
  reset(email: string): void { this.failures.delete(this.key(email)); }
}

/** #2079: password-reset token; store only the hash, email the raw token. */
export function createPasswordResetToken() {
  const token = randomBytes(32).toString('hex');
  return { token, tokenHash: createHash('sha256').update(token).digest('hex') };
}
