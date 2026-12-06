#![no_std]

use stellar_axelar_gas_service::AxelarGasServiceClient;
use stellar_axelar_gateway::{executable::{AxelarExecutableInterface, CustomAxelarExecutable}, AxelarGatewayMessagingClient};
use stellar_axelar_std::{
    contract, contracterror, contractimpl, soroban_sdk, Address, AxelarExecutable, Bytes, BytesN, Env, String,
};
use stellar_axelar_std::types::Token;
use soroban_sdk::{contracttype, symbol_short};

mod wire;

#[contracttype]
#[derive(Clone)]
enum Key {
    Admin, Gateway, Gas, Chain, Peer, PeerText, Received(BytesN<32>), Replied(BytesN<32>),
}

#[contracterror]
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
#[repr(u32)]
pub enum Error {
    NotApproved = 1,
    BadConfig = 2,
    WrongPeer = 3,
    BadMessage = 4,
    BadState = 5,
}

#[contract]
#[derive(AxelarExecutable)]
#[axelar_executable(error = Error)]
pub struct PingPong;

fn bump(env: &Env) {
    let max = env.storage().max_ttl();
    env.storage().instance().extend_ttl(max / 2, max);
}
fn address_bytes(env: &Env, value: &String) -> Option<BytesN<20>> {
    if value.len() != 42 { return None; }
    let mut chars = [0u8; 42];
    value.copy_into_slice(&mut chars);
    if chars[0] != b'0' || chars[1] != b'x' { return None; }
    fn digit(c: u8) -> Option<u8> {
        match c { b'0'..=b'9' => Some(c-b'0'), b'a'..=b'f' => Some(c-b'a'+10),
            b'A'..=b'F' => Some(c-b'A'+10), _ => None }
    }
    let mut raw = [0u8; 20];
    for i in 0..20 { raw[i] = digit(chars[2+i*2])? * 16 + digit(chars[3+i*2])?; }
    Some(BytesN::from_array(env, &raw))
}
fn flag(env: &Env, key: &Key) -> bool {
    let p = env.storage().persistent();
    let found = p.get::<_, bool>(key).unwrap_or(false);
    if found { let max = env.storage().max_ttl(); p.extend_ttl(key, max/2, max); }
    found
}
fn mark(env: &Env, key: &Key) {
    let p = env.storage().persistent();
    p.set(key, &true);
    let max = env.storage().max_ttl();
    p.extend_ttl(key, max/2, max);
}

impl CustomAxelarExecutable for PingPong {
    type Error = Error;
    fn __gateway(env: &Env) -> Address { env.storage().instance().get(&Key::Gateway).unwrap() }
    fn __execute(env: &Env, source_chain: String, _message_id: String,
        source_address: String, payload: Bytes) -> Result<(), Error> {
        bump(env);
        let i = env.storage().instance();
        let chain: Option<String> = i.get(&Key::Chain);
        let peer: Option<BytesN<20>> = i.get(&Key::Peer);
        if chain.as_ref() != Some(&source_chain) || peer.is_none() ||
            address_bytes(env, &source_address) != peer { return Err(Error::WrongPeer); }
        let (kind, id) = wire::decode(env, &payload).ok_or(Error::BadMessage)?;
        if kind != 1 { return Err(Error::BadMessage); }
        let key = Key::Received(id.clone());
        if flag(env, &key) { return Err(Error::BadState); }
        mark(env, &key);
        env.events().publish((symbol_short!("ping"),), id);
        Ok(())
    }
}

#[contractimpl]
impl PingPong {
    pub fn __constructor(env: Env, admin: Address, gateway: Address, gas_service: Address) {
        admin.require_auth();
        let i = env.storage().instance();
        i.set(&Key::Admin, &admin);
        i.set(&Key::Gateway, &gateway);
        i.set(&Key::Gas, &gas_service);
        bump(&env);
    }
    pub fn configure(env: Env, chain: String, peer: String) -> Result<(), Error> {
        let i = env.storage().instance();
        let admin: Address = i.get(&Key::Admin).unwrap();
        admin.require_auth();
        if i.has(&Key::Peer) || chain.len() == 0 { return Err(Error::BadConfig); }
        let raw = address_bytes(&env, &peer).ok_or(Error::BadConfig)?;
        i.set(&Key::Chain, &chain); i.set(&Key::Peer, &raw); i.set(&Key::PeerText, &peer);
        bump(&env);
        Ok(())
    }
    pub fn send_pong(env: Env, id: BytesN<32>, gas_token: Address, gas_amount: i128) -> Result<(), Error> {
        let i = env.storage().instance();
        let admin: Address = i.get(&Key::Admin).unwrap();
        admin.require_auth();
        if gas_amount <= 0 { return Err(Error::BadConfig); }
        let received = Key::Received(id.clone());
        let replied = Key::Replied(id.clone());
        if !flag(&env, &received) || flag(&env, &replied) { return Err(Error::BadState); }
        let chain: String = i.get(&Key::Chain).ok_or(Error::BadConfig)?;
        let peer: String = i.get(&Key::PeerText).ok_or(Error::BadConfig)?;
        let gas: Address = i.get(&Key::Gas).unwrap();
        let payload = wire::encode(&env, 2, &id);
        mark(&env, &replied);
        let me = env.current_contract_address();
        AxelarGasServiceClient::new(&env, &gas).pay_gas(
            &me, &chain, &peer, &payload, &admin,
            &Token { address: gas_token, amount: gas_amount }, &Bytes::new(&env)
        );
        AxelarGatewayMessagingClient::new(&env, &Self::gateway(&env))
            .call_contract(&me, &chain, &peer, &payload);
        env.events().publish((symbol_short!("pong"),), id);
        bump(&env);
        Ok(())
    }
    pub fn received(env: Env, id: BytesN<32>) -> bool { flag(&env, &Key::Received(id)) }
    pub fn replied(env: Env, id: BytesN<32>) -> bool { flag(&env, &Key::Replied(id)) }
}
#[cfg(test)]
mod tests;
