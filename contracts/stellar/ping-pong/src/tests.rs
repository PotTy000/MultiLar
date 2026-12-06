use super::*;
use soroban_sdk::testutils::Address as _;
use soroban_sdk::{contract as sdk_contract, contractimpl as sdk_contractimpl};

// Mock gateway validates a one-time approval bound to exact target and message.
#[sdk_contract]
struct MockGateway;
#[sdk_contractimpl]
impl MockGateway {
    pub fn approve(env: Env, target: Address, chain: String, id: String, peer: String, payload: Bytes) {
        let key = (target, chain, id, peer, BytesN::<32>::from(env.crypto().keccak256(&payload)));
        env.storage().temporary().set(&key, &true);
    }
    pub fn validate_message(env: Env, target: Address, chain: String, id: String, peer: String, hash: BytesN<32>) -> bool {
        let key = (target, chain, id, peer, hash);
        let t = env.storage().temporary();
        if !t.get::<_, bool>(&key).unwrap_or(false) { return false; }
        t.remove(&key); true
    }
    pub fn call_contract(env: Env, sender: Address, _chain: String, _peer: String, payload: Bytes) {
        sender.require_auth();
        env.storage().instance().set(&symbol_short!("sent"), &payload);
    }
    pub fn sent(env: Env) -> Bytes { env.storage().instance().get(&symbol_short!("sent")).unwrap() }
}
#[sdk_contract]
struct MockGas;
#[sdk_contractimpl]
impl MockGas {
    pub fn pay_gas(_env: Env, _sender: Address, _chain: String, _peer: String, _payload: Bytes,
        spender: Address, _token: Token, _metadata: Bytes) { spender.require_auth(); }
}
fn setup(env: &Env) -> (Address, Address, Address, Address) {
    env.mock_all_auths();
    let admin = Address::generate(env);
    let gateway = env.register(MockGateway, ());
    let gas = env.register(MockGas, ());
    let app = env.register(PingPong, (&admin, &gateway, &gas));
    PingPongClient::new(env, &app).configure(&String::from_str(env,"ethereum-sepolia"),
        &String::from_str(env,"0x1234567890abcdef1234567890abcdef12345678"));
    (admin,gateway,gas,app)
}
#[test]
fn wire_vector_and_invalid_padding() {
    let env = Env::default();
    let id = BytesN::from_array(&env, &[0x42;32]);
    let encoded = wire::encode(&env,1,&id);
    let mut expected = [0u8;96]; expected[31]=1; expected[63]=1; expected[64..].fill(0x42);
    assert_eq!(encoded,Bytes::from_slice(&env,&expected));
    assert_eq!(wire::decode(&env,&encoded),Some((1,id)));
    expected[0]=1;
    assert!(wire::decode(&env,&Bytes::from_slice(&env,&expected)).is_none());
}
#[test]
fn approved_ping_case_normalization_and_replay() {
    let env=Env::default();
    let (_,g,_,app)=setup(&env);
    let c=PingPongClient::new(&env,&app); let gw=MockGatewayClient::new(&env,&g);
    let chain=String::from_str(&env,"ethereum-sepolia");
    let peer=String::from_str(&env,"0x1234567890ABCDEF1234567890ABCDEF12345678");
    let id=BytesN::from_array(&env,&[7;32]); let payload=wire::encode(&env,1,&id);
    let cmd=String::from_str(&env,"cmd1");
    assert!(c.try_execute(&chain,&cmd,&peer,&payload).is_err());
    gw.approve(&app,&chain,&cmd,&peer,&payload);
    c.execute(&chain,&cmd,&peer,&payload);
    assert!(c.received(&id));
    assert!(c.try_execute(&chain,&cmd,&peer,&payload).is_err());
    let cmd2=String::from_str(&env,"cmd2");
    gw.approve(&app,&chain,&cmd2,&peer,&payload);
    assert!(c.try_execute(&chain,&cmd2,&peer,&payload).is_err());
    let token=Address::generate(&env);
    c.send_pong(&id,&token,&1);
    assert!(c.replied(&id));
    assert_eq!(gw.sent(),wire::encode(&env,2,&id));
    assert!(c.try_send_pong(&id,&token,&1).is_err());
}
#[test]
fn rejects_wrong_peer_and_malformed() {
    let env=Env::default();
    let (_,g,_,app)=setup(&env);
    let c=PingPongClient::new(&env,&app); let gw=MockGatewayClient::new(&env,&g);
    let chain=String::from_str(&env,"ethereum-sepolia");
    let peer=String::from_str(&env,"0x1234567890abcdef1234567890abcdef12345678");
    let wrong=String::from_str(&env,"0x2234567890abcdef1234567890abcdef12345678");
    let id=BytesN::from_array(&env,&[9;32]);
    let cmd=String::from_str(&env,"bad1"); let payload=wire::encode(&env,1,&id);
    gw.approve(&app,&chain,&cmd,&wrong,&payload);
    assert!(c.try_execute(&chain,&cmd,&wrong,&payload).is_err());
    let cmd2=String::from_str(&env,"bad2"); let malformed=Bytes::from_slice(&env,&[1]);
    gw.approve(&app,&chain,&cmd2,&peer,&malformed);
    assert!(c.try_execute(&chain,&cmd2,&peer,&malformed).is_err());
    assert!(!c.received(&id));
    assert!(c.try_send_pong(&id,&Address::generate(&env),&1).is_err());
}
#[test]
fn configure_requires_admin_auth() {
    let env=Env::default();
    let (_,_,_,app)=setup(&env);
    env.set_auths(&[]);
    let c=PingPongClient::new(&env,&app);
    assert!(c.try_configure(&String::from_str(&env,"other"),&String::from_str(&env,"0x1234567890abcdef1234567890abcdef12345678")).is_err());
}
