//! Validation helpers for `revenue_distribution` (#1883, #1884).
//!
//! The configure path has one place to reject duplicate addresses, zero
//! shares and basis points that do not sum to exactly 10 000.

use crate::{Error, Recipient, TOTAL_BASIS_POINTS};
use soroban_sdk::Vec;

/// Returns `true` when the same address is listed more than once (#1883).
pub fn has_duplicate_addresses(recipients: &Vec<Recipient>) -> bool {
    for i in 0..recipients.len() {
        for j in (i + 1)..recipients.len() {
            if recipients.get(i).unwrap().address == recipients.get(j).unwrap().address {
                return true;
            }
        }
    }
    false
}

/// Validates that every share is positive and all shares sum to exactly
/// `TOTAL_BASIS_POINTS` with checked arithmetic.
pub fn validate_basis_points(recipients: &Vec<Recipient>) -> Result<(), Error> {
    let mut total: u32 = 0;
    for r in recipients.iter() {
        if r.basis_points == 0 {
            return Err(Error::InvalidShare);
        }
        total = total
            .checked_add(r.basis_points)
            .ok_or(Error::ArithmeticOverflow)?;
    }
    if total != TOTAL_BASIS_POINTS {
        return Err(Error::InvalidBasisPoints);
    }
    Ok(())
}
