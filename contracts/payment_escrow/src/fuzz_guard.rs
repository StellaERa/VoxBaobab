//! Amount-input guards for the payment_escrow property/fuzz harness (#1876).
//!
//! Shared predicate for valid escrow amounts used by entrypoint checks and
//! generated test inputs.

/// Returns `true` when `amount` is a usable (strictly positive) escrow amount.
pub fn is_valid_amount(amount: i128) -> bool {
    amount > 0
}
