use soroban_sdk::{Bytes, BytesN, Env};

// Solidity abi.encode(uint8 version, uint8 kind, bytes32 correlationId).
pub fn encode(env: &Env, kind: u8, id: &BytesN<32>) -> Bytes {
    let mut data = [0u8; 96];
    data[31] = 1;
    data[63] = kind;
    data[64..].copy_from_slice(&id.to_array());
    Bytes::from_slice(env, &data)
}
pub fn decode(env: &Env, payload: &Bytes) -> Option<(u8, BytesN<32>)> {
    if payload.len() != 96 { return None; }
    let mut data = [0u8; 96];
    payload.copy_into_slice(&mut data);
    if data[..31].iter().any(|&b| b != 0) || data[32..63].iter().any(|&b| b != 0) ||
        data[31] != 1 || !(data[63] == 1 || data[63] == 2) ||
        data[64..].iter().all(|&b| b == 0) { return None; }
    let mut id = [0u8; 32];
    id.copy_from_slice(&data[64..]);
    Some((data[63], BytesN::from_array(env, &id)))
}
