import { ethers } from "ethers";
import { Keypair, Networks, Address, Contract, TransactionBuilder, BASE_FEE, Operation, nativeToScVal, rpc, xdr, Asset } from "@stellar/stellar-sdk";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { randomBytes } from "node:crypto";

const ETH_RPCS = ["https://sepolia.drpc.org", "https://ethereum-sepolia-rpc.publicnode.com", "https://rpc.sepolia.org"];
const STELLAR_RPC = "https://soroban-testnet.stellar.org";
const ETH_WALLET = "0x21bc37b9eF5e3f8Eec4F0E3EDE30091A15C98Fe7".toLowerCase();
const STELLAR_WALLET = "GC2D5NTQMKBABV3FP67J6TAACS6POWRVXT4VWDAVIZEDGSAP3ZYOIAHA";
const configUrl = "https://raw.githubusercontent.com/axelarnetwork/axelar-contract-deployments/main/axelar-chains-config/info/testnet.json";
const evidence = { mode: process.env.MODE, status:"started", stage:"initialization", transactions: [], rpcAttempts: [] };
const save = () => writeFileSync("phase0-evidence.json", JSON.stringify(evidence,null,2));
function fail(msg) { throw new Error(msg); }
function stage(name) { evidence.stage=name; save(); console.log("Stage:",name); }
function category(e) { return String(e?.code ?? e?.name ?? "UNKNOWN").replace(/[^a-zA-Z0-9_-]/g,"").slice(0,80); }
async function chooseProvider() {
  for (const url of ETH_RPCS) {
    let provider;
    try {
      const req=new ethers.FetchRequest(url); req.timeout=12000;
      provider=new ethers.JsonRpcProvider(req, undefined, {batchMaxCount:1});
      const chain=BigInt(await provider.send("eth_chainId",[]));
      check(chain===11155111n,"Wrong EVM chain");
      await provider.getBlockNumber();
      evidence.rpcAttempts.push({url,status:"ok"}); evidence.ethRpc=url;save();
      return provider;
    } catch(e) {
      evidence.rpcAttempts.push({url,status:"failed",category:category(e)});save();
      console.log("RPC failed:",url,category(e)); if(provider) provider.destroy();
    }
  }
  fail("No configured Sepolia RPC passed chain ID and block checks");
}
function check(ok,msg) { if (!ok) fail(msg); }
function artifact(name) {
  const hits = readdirSync("build",{recursive:true}).filter(p=>p.endsWith("/"+name)||p===name);
  check(hits.length===1,"Expected exactly one build artifact: "+name);
  return readFileSync("build/"+hits[0]);
}
const sleep = ms => new Promise(r=>setTimeout(r,ms));
async function main() {
  check(["preflight","deploy"].includes(process.env.MODE),"Invalid mode");
  const ethKey=process.env.SEPOLIA_PRIVATE_KEY?.trim();
  const stellarKey=process.env.STELLAR_SECRET_KEY?.trim();
  check(ethKey&&stellarKey,"Both testnet secrets must be configured");
  stage("validate_signers");
  const signer=new ethers.Wallet(ethKey.startsWith("0x")?ethKey:"0x"+ethKey);
  const kp=Keypair.fromSecret(stellarKey);
  check(signer.address.toLowerCase()===ETH_WALLET && kp.publicKey()===STELLAR_WALLET,"Signer address does not match approved test wallets");
  stage("sepolia_rpc");
  const provider=await chooseProvider();
  const wallet=signer.connect(provider);
  const network=await provider.getNetwork();
  check(network.chainId===11155111n,"Wrong EVM chain");
  stage("stellar_rpc");
  const server=new rpc.Server(STELLAR_RPC);
  const sn=await server.getNetwork();
  check(sn.passphrase===Networks.TESTNET,"Wrong Stellar network");
  stage("axelar_config");
  const response=await fetch(configUrl,{signal:AbortSignal.timeout(15000)});
  check(response.ok,"Axelar config unavailable");
  const config=await response.json();
  const ec=config.chains["ethereum-sepolia"];
  const candidates=Object.entries(config.chains).filter(([k,v])=>k.startsWith("stellar-")&&v.rpc===STELLAR_RPC);
  check(candidates.length===1,"Ambiguous or missing current Stellar Axelar config");
  const [stellarChain,sc]=candidates[0];
  check(Number(ec.chainId)===11155111,"Wrong config chain");
  const eg=ec.contracts.AxelarGateway.address, es=ec.contracts.AxelarGasService.address;
  const sg=sc.contracts.AxelarGateway.address, ss=sc.contracts.AxelarGasService.address;
  stage("evm_gateway_code");
  for(const a of [eg,es]) check((await provider.getCode(a))!=="0x","Missing EVM gateway/gas contract");
  stage("stellar_gateway_instances");
  for(const a of [sg,ss]) {
    const key=xdr.LedgerKey.contractData(new xdr.LedgerKeyContractData({contract:Address.fromString(a).toScAddress(),key:xdr.ScVal.scvLedgerKeyContractInstance(),durability:xdr.ContractDataDurability.persistent()}));
    const entries=await server.getLedgerEntries(key);
    check(entries.entries.length===1,"Missing Stellar gateway/gas contract instance");
  }
  stage("sepolia_balance");
  const ethBalance=await provider.getBalance(wallet.address);
  stage("stellar_balance");
  const horizon=await fetch("https://horizon-testnet.stellar.org/accounts/"+kp.publicKey(),{signal:AbortSignal.timeout(15000)});
  check(horizon.ok,"Stellar test account not funded or Horizon unavailable");
  const acct=await horizon.json();
  const xlm=acct.balances.find(b=>b.asset_type==="native")?.balance;
  check(xlm!==undefined,"Missing native Stellar balance");
  evidence.preflight={ethAddress:wallet.address,stellarAddress:kp.publicKey(),ethBalance:ethers.formatEther(ethBalance),xlmBalance:xlm,stellarChain,eg,es,sg,ss};
  save();
  console.log("Preflight:",JSON.stringify(evidence.preflight));
  // Conservative minimum for deployment only; GMP quote handled separately.
  check(ethBalance>=ethers.parseEther("0.01") && Number(xlm)>=20,"Insufficient test gas for deployment");
  if(process.env.MODE==="preflight"){evidence.status="preflight_pass";stage("complete");provider.destroy();return;}
  // Sign only fixed testnet contract operations. Never print keys or signed XDR.
  async function stellarTx(op,label) {
    const account=await server.getAccount(kp.publicKey());
    const tx=new TransactionBuilder(account,{fee:BASE_FEE,networkPassphrase:Networks.TESTNET}).addOperation(op).setTimeout(120).build();
    const sim=await server.simulateTransaction(tx);
    check(!rpc.Api.isSimulationError(sim),"Stellar simulation failed: "+label);
    const prepared=rpc.assembleTransaction(tx,sim).build();
    check(BigInt(prepared.fee)<=100000000n,"Stellar fee exceeds 10 XLM cap");
    prepared.sign(kp);
    const sent=await server.sendTransaction(prepared);
    evidence.transactions.push({chain:"stellar",label,hash:sent.hash,status:sent.status});save();
    check(["PENDING","DUPLICATE"].includes(sent.status),"Stellar submission failed: "+label);
    for(let i=0;i<60;i++){
      const result=await server.getTransaction(sent.hash);
      if(result.status==="SUCCESS") return result;
      check(result.status!=="FAILED","Stellar transaction failed: "+label);
      await sleep(2000);
    }
    fail("Stellar transaction pending; inspect hash before retrying: "+label);
  }
  stage("deployment");
  const abi=JSON.parse(artifact("PingPong.json").toString());
  const factory=new ethers.ContractFactory(abi.abi,abi.bytecode.object,wallet);
  const request=await factory.getDeployTransaction(eg,es);
  const estimated=await wallet.estimateGas(request);
  const fees=await provider.getFeeData();
  const maxFee=fees.maxFeePerGas??fees.gasPrice;
  check(maxFee!==null && estimated*maxFee*2n<=ethers.parseEther("0.01"),"EVM deployment fee exceeds budget");
  const app=await factory.deploy(eg,es,{gasLimit:estimated*12n/10n,maxFeePerGas:maxFee,maxPriorityFeePerGas:fees.maxPriorityFeePerGas??0n});
  const dep=app.deploymentTransaction();
  evidence.transactions.push({chain:"ethereum",label:"deploy",hash:dep.hash});save();
  await app.waitForDeployment();
  const evmAddress=await app.getAddress();
  evidence.evmAddress=evmAddress;save();
  const wasm=artifact("multilar_ping_pong.wasm");
  const upload=await stellarTx(Operation.uploadContractWasm({wasm}),"upload_wasm");
  const wasmHash=upload.returnValue.bytes();
  const deploy=await stellarTx(Operation.createCustomContract({address:Address.fromString(kp.publicKey()),wasmHash,salt:randomBytes(32),constructorArgs:[kp.publicKey(),sg,ss].map(a=>Address.fromString(a).toScVal())}),"deploy");
  const stellarAddress=Address.fromScVal(deploy.returnValue).toString();
  evidence.stellarAddress=stellarAddress;save();
  const cfg=await app.configure(stellarChain,stellarAddress);
  evidence.transactions.push({chain:"ethereum",label:"configure",hash:cfg.hash});save();
  check((await cfg.wait()).status===1,"EVM configure failed");
  await stellarTx(new Contract(stellarAddress).call("configure",nativeToScVal("ethereum-sepolia",{type:"string"}),nativeToScVal(evmAddress,{type:"string"})),"configure");
  check(await app.configured(),"EVM peer config not confirmed");
  evidence.status="deployed_and_configured";save();
  console.log("Deployment evidence:",JSON.stringify(evidence));
}
main().catch(e=>{evidence.status="failed";evidence.errorCategory=category(e);save();console.error("Phase 0 stopped at:",evidence.stage,"Error category:",category(e));process.exitCode=1;});
