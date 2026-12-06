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
function fail(msg) { const e=new Error(msg); e.safeReason=msg; throw e; }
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
  check(["preflight","resume"].includes(process.env.MODE),"Invalid mode");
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
    const fee=BigInt(prepared.fee);
    const cap=label==="deploy"?3000000000n:1000000000n;
    const quote={label,feeStroops:fee.toString(),feeXlm:Number(fee)/1e7,capXlm:Number(cap)/1e7,minResourceFeeStroops:String(sim.minResourceFee??"unknown")};
    evidence.stellarFeeQuotes ??= []; evidence.stellarFeeQuotes.push(quote);save();
    console.log("Stellar fee quote:",JSON.stringify(quote));
    check(fee>0n && fee<=cap,"Stellar fee exceeds "+quote.capXlm+" XLM cap for "+label+"; quoted "+quote.feeXlm+" XLM");
    prepared.sign(kp);
    const hash=prepared.hash().toString("hex");
    evidence.transactions.push({chain:"stellar",label,hash,status:"SIGNED_NOT_CONFIRMED"});save();
    console.log("Stellar transaction:",label,hash);
    const sent=await server.sendTransaction(prepared);
    check(sent.hash===hash,"Stellar submission hash mismatch");
    evidence.transactions.at(-1).status=sent.status;save();
    check(["PENDING","DUPLICATE"].includes(sent.status),"Stellar submission failed: "+label);
    for(let i=0;i<60;i++){
      const result=await server.getTransaction(sent.hash);
      if(result.status==="SUCCESS") { evidence.transactions.at(-1).status="SUCCESS"; save(); return result; }
      if(result.status==="FAILED"){ evidence.transactions.at(-1).status="FAILED"; save(); fail("Stellar transaction failed: "+label); }
      await sleep(2000);
    }
    fail("Stellar transaction pending; inspect hash before retrying: "+label);
  }
  stage("recover_evm_deployment");
  const evmAddress="0x7474fB32e5bBCb74530Ecc91cDf2C54Be4c54CBc";
  const evmHash="0xb44a785e107c414164d1b7fc911c97b44e13e29efa34f105b0e18f63751ec00e";
  const receipt=await provider.getTransactionReceipt(evmHash);
  check(receipt && receipt.status===1 && receipt.contractAddress?.toLowerCase()===evmAddress.toLowerCase() && receipt.from.toLowerCase()===ETH_WALLET,"Existing EVM deployment receipt not verified");
  const abi=JSON.parse(artifact("PingPong.json").toString());
  const app=new ethers.Contract(evmAddress,abi.abi,wallet);
  check((await provider.getCode(evmAddress))!=="0x","Existing EVM contract missing");
  check((await app.owner()).toLowerCase()===ETH_WALLET,"Existing EVM owner mismatch");
  check((await app.gateway()).toLowerCase()===eg.toLowerCase() && (await app.gasService()).toLowerCase()===es.toLowerCase(),"Existing EVM gateway configuration mismatch");
  check(!(await app.configured()),"Existing EVM peer already configured; inspect state before resuming");
  evidence.evmAddress=evmAddress;
  evidence.transactions.push({chain:"ethereum",label:"recovered_deploy",hash:evmHash,status:"SUCCESS"});save();
  stage("recover_stellar_wasm");
  const uploadHash="84d917f5fc28c06cee2565ea533e2061626fd1cfa796ef53d9ca311559923133";
  const upload=await server.getTransaction(uploadHash);
  evidence.transactions.push({chain:"stellar",label:"previous_upload_wasm",hash:uploadHash,status:upload.status});save();
  if(upload.status==="FAILED"){
    const result=upload.resultXdr;
    if(result){const code=result.result().switch().name; evidence.stellarResultCode=code;save();console.log("Stellar upload result code:",code);}
    fail("Previous Stellar WASM upload failed; inspect result before retrying");
  }
  check(upload.status==="SUCCESS" && upload.returnValue,"Previous WASM upload not confirmed successful; do not resubmit");
  const wasmHash=upload.returnValue.bytes();
  const codeKey=xdr.LedgerKey.contractCode(new xdr.LedgerKeyContractCode({hash:wasmHash}));
  const codeEntries=await server.getLedgerEntries(codeKey);
  check(codeEntries.entries.length===1,"Uploaded WASM code not available in live ledger");
  evidence.wasmHash=Buffer.from(wasmHash).toString("hex");save();
  stage("stellar_create_contract");
  const deploy=await stellarTx(Operation.createCustomContract({address:Address.fromString(kp.publicKey()),wasmHash,salt:randomBytes(32),constructorArgs:[kp.publicKey(),sg,ss].map(a=>Address.fromString(a).toScVal())}),"deploy");
  const stellarAddress=Address.fromScVal(deploy.returnValue).toString();
  evidence.stellarAddress=stellarAddress;save();
  stage("configure_evm");
  const gasEstimate=await app.configure.estimateGas(stellarChain,stellarAddress);
  const feeData=await provider.getFeeData();
  const feePerGas=feeData.maxFeePerGas??feeData.gasPrice;
  check(feePerGas!==null && gasEstimate*feePerGas*2n<=ethers.parseEther("0.005"),"EVM configure fee exceeds test budget");
  const cfg=await app.configure(stellarChain,stellarAddress,{gasLimit:gasEstimate*12n/10n,...(feeData.maxFeePerGas!==null?{maxFeePerGas:feeData.maxFeePerGas,maxPriorityFeePerGas:feeData.maxPriorityFeePerGas??0n}:{gasPrice:feeData.gasPrice})});
  evidence.transactions.push({chain:"ethereum",label:"configure",hash:cfg.hash});save();
  check((await cfg.wait()).status===1,"EVM configure failed");
  stage("configure_stellar");
  await stellarTx(new Contract(stellarAddress).call("configure",nativeToScVal("ethereum-sepolia",{type:"string"}),nativeToScVal(evmAddress,{type:"string"})),"configure");
  check(await app.configured(),"EVM peer config not confirmed");
  evidence.status="deployed_and_configured";save();
  console.log("Deployment evidence:",JSON.stringify(evidence));
}
main().catch(e=>{evidence.status="failed";evidence.errorCategory=category(e);if(e.safeReason)evidence.reason=e.safeReason;save();console.error("Phase 0 stopped at:",evidence.stage,"Error category:",category(e),e.safeReason??"");process.exitCode=1;});
