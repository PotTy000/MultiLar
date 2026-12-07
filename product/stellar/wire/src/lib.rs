//! Byte-level collateral transport shared by the Stellar controller and EVM vault.
#![no_std]

use sha2::{Digest, Sha256};

pub const MAX_UNITS: u64 = 1_000_000_000_000;
pub const LOCK_LEN: usize = 87;
pub const RELEASE_LEN: usize = 74;

const LOCK_HEADER: &[u8; 6] = b"MLAR\x01\x01";
const RELEASE_HEADER: &[u8; 6] = b"MLAR\x01\x02";

#[derive(Clone, Debug, Eq, PartialEq)]
pub enum StellarRecipient {
    Account([u8; 32]),
    Contract([u8; 32]),
}

#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Lock {
    pub nonce: u64,
    pub units: u64,
    pub recipient: StellarRecipient,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum WireError {
    InvalidLength,
    InvalidHeader,
    WrongDomain,
    InvalidOperation,
    InvalidRecipient,
}

pub fn domain(
    token: &[u8; 20],
    vault: &[u8; 20],
    stellar_chain: &str,
    stellar_controller: &str,
) -> [u8; 32] {
    let mut hasher = Sha256::new();
    hasher.update(b"MultiLar collateral v1");
    hasher.update(11_155_111u64.to_be_bytes());
    hasher.update(token);
    hasher.update(vault);
    hasher.update(Sha256::digest(stellar_chain.as_bytes()));
    hasher.update(Sha256::digest(stellar_controller.as_bytes()));
    hasher.finalize().into()
}

pub fn decode_lock(domain_id: &[u8; 32], payload: &[u8]) -> Result<Lock, WireError> {
    let payload: &[u8; LOCK_LEN] = payload.try_into().map_err(|_| WireError::InvalidLength)?;
    if &payload[..6] != LOCK_HEADER {
        return Err(WireError::InvalidHeader);
    }
    if &payload[6..38] != domain_id {
        return Err(WireError::WrongDomain);
    }

    let mut integer = [0; 8];
    integer.copy_from_slice(&payload[38..46]);
    let nonce = u64::from_be_bytes(integer);
    integer.copy_from_slice(&payload[46..54]);
    let units = u64::from_be_bytes(integer);
    validate_operation(nonce, units)?;

    let mut address = [0; 32];
    address.copy_from_slice(&payload[55..]);
    if address == [0; 32] {
        return Err(WireError::InvalidRecipient);
    }
    let recipient = match payload[54] {
        0 => StellarRecipient::Account(address),
        1 => StellarRecipient::Contract(address),
        _ => return Err(WireError::InvalidRecipient),
    };
    Ok(Lock {
        nonce,
        units,
        recipient,
    })
}

pub fn encode_release(
    domain_id: &[u8; 32],
    nonce: u64,
    units: u64,
    recipient: &[u8; 20],
) -> Result<[u8; RELEASE_LEN], WireError> {
    validate_operation(nonce, units)?;
    if recipient == &[0; 20] {
        return Err(WireError::InvalidRecipient);
    }

    let mut payload = [0; RELEASE_LEN];
    payload[..6].copy_from_slice(RELEASE_HEADER);
    payload[6..38].copy_from_slice(domain_id);
    payload[38..46].copy_from_slice(&nonce.to_be_bytes());
    payload[46..54].copy_from_slice(&units.to_be_bytes());
    payload[54..].copy_from_slice(recipient);
    Ok(payload)
}

fn validate_operation(nonce: u64, units: u64) -> Result<(), WireError> {
    if nonce == 0 || units == 0 || units > MAX_UNITS {
        return Err(WireError::InvalidOperation);
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    const CHAIN: &str = "stellar-2026-q1-2";
    const CONTROLLER: &str = "CAN3J7XBTGYWKD72BDIZ7JZXMUNHAH5EIU74QRFIBVE3KYWHJ5QCBXXU";
    const DOMAIN: [u8; 32] = [
        0x91, 0x36, 0x08, 0xca, 0x20, 0x79, 0xc5, 0x47, 0x8e, 0xa7, 0xd4, 0x4e, 0x92, 0xcb, 0xcb,
        0xd0, 0xef, 0x61, 0x45, 0xfe, 0x3f, 0x1d, 0xd8, 0x83, 0x76, 0x49, 0x61, 0x69, 0xf9, 0xad,
        0xdd, 0x25,
    ];
    const LOCK_HEX: &[u8] = b"4d4c41520101913608ca2079c5478ea7d44e92cbcbd0ef6145fe3f1dd88376496169f9addd2500000000000000010000000001c9c380003333333333333333333333333333333333333333333333333333333333333333";
    const RELEASE_HEX: &[u8] = b"4d4c41520102913608ca2079c5478ea7d44e92cbcbd0ef6145fe3f1dd88376496169f9addd2500000000000000010000000001c9c3804444444444444444444444444444444444444444";

    fn hex<const N: usize>(value: &[u8]) -> [u8; N] {
        assert_eq!(value.len(), N * 2);
        let mut bytes = [0; N];
        for (out, pair) in bytes.iter_mut().zip(value.chunks_exact(2)) {
            let high = char::from(pair[0]).to_digit(16).unwrap();
            let low = char::from(pair[1]).to_digit(16).unwrap();
            *out = (high * 16 + low) as u8;
        }
        bytes
    }

    #[test]
    fn domain_matches_solidity_vector() {
        assert_eq!(domain(&[0x11; 20], &[0x22; 20], CHAIN, CONTROLLER), DOMAIN);
    }

    #[test]
    fn lock_decodes_account_and_contract_variants() {
        let mut payload = hex::<LOCK_LEN>(LOCK_HEX);
        assert_eq!(
            decode_lock(&DOMAIN, &payload),
            Ok(Lock {
                nonce: 1,
                units: 30_000_000,
                recipient: StellarRecipient::Account([0x33; 32])
            })
        );
        payload[54] = 1;
        assert_eq!(
            decode_lock(&DOMAIN, &payload).unwrap().recipient,
            StellarRecipient::Contract([0x33; 32])
        );
    }

    #[test]
    fn release_matches_solidity_vector() {
        assert_eq!(
            encode_release(&DOMAIN, 1, 30_000_000, &[0x44; 20]),
            Ok(hex(RELEASE_HEX))
        );
    }

    #[test]
    fn rejects_incompatible_lock_fields() {
        let mut payload = hex::<LOCK_LEN>(LOCK_HEX);
        assert_eq!(
            decode_lock(&DOMAIN, &payload[..86]),
            Err(WireError::InvalidLength)
        );
        assert_eq!(decode_lock(&[1; 32], &payload), Err(WireError::WrongDomain));
        payload[4] = 2;
        assert_eq!(
            decode_lock(&DOMAIN, &payload),
            Err(WireError::InvalidHeader)
        );
        payload[4] = 1;
        payload[54] = 2;
        assert_eq!(
            decode_lock(&DOMAIN, &payload),
            Err(WireError::InvalidRecipient)
        );
        payload[54] = 0;
        payload[46..54].copy_from_slice(&(MAX_UNITS + 1).to_be_bytes());
        assert_eq!(
            decode_lock(&DOMAIN, &payload),
            Err(WireError::InvalidOperation)
        );
    }

    #[test]
    fn rejects_invalid_release_fields() {
        assert_eq!(
            encode_release(&DOMAIN, 0, 1, &[1; 20]),
            Err(WireError::InvalidOperation)
        );
        assert_eq!(
            encode_release(&DOMAIN, 1, 0, &[1; 20]),
            Err(WireError::InvalidOperation)
        );
        assert_eq!(
            encode_release(&DOMAIN, 1, 1, &[0; 20]),
            Err(WireError::InvalidRecipient)
        );
    }
}
