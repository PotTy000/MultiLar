import { ethers } from "ethers";
import { Account, Keypair, Networks, Address, Contract, TransactionBuilder, BASE_FEE, Operation, nativeToScVal, rpc, xdr } from "@stellar/stellar-sdk";
import { readFileSync, writeFileSync } from "node:fs";
const MODE=process.env.MODE;
const EVM="0x7474fB32e5bBCb74530Ecc91cDf2C54Be4c54CBc";
const ORIGINAL="CAN3J7XBTGYWKD72BDIZ7JZXMUNHAH5EIU74QRFIBVE3KYWHJ5QCBXXU";
const OWNER="0x21bc37b9ef5e3f8eec4f0e3ede30091a15c98fe7";
const ADMIN="GC2D5NTQMKBABV3FP67J6TAACS6POWRVXT4VWDAVIZEDGSAP3ZYOIAHA";
const EG="0xe432150cce91c13a887f7D836923d5597adD8E31", ES="0xbE406F0189A0B4cf3A05C286473D23791Dd44Cc6";
const SG="CB2JYOOZPHO43R57TC5PXV22QICKIDC5NKRF62BZG2J6JYFUIQPIAYY3", SS="CCLZOCGHHC6F6JCZHEUP53LDQHRBPPCNRYXOVFZFS3O63OGRC47CKCGV";
const CHAIN="stellar-2026-q1-2", RPC="https://soroban-testnet.stellar.org";
const WASM="c0af31dbf372ba06a8e692b27117b047d2ad1a9d1297b725704086401aeb49f0";
const id=ethers.id("MultiLar isolated adversarial business 001"), wrongId=ethers.id("MultiLar wrong peer 001");
const str=v=>nativeToScVal(v,{type:"string"}), bytes=v=>nativeToScVal(Buffer.from(v.slice(2),"hex"),{type:"bytes"});
const e={mode:MODE,status:"started",transactions:[]};const save=()=>writeFileSync("phase0-adversarial-evidence.json",JSON.stringify(e,null,2));
function check(v,m){if(!v)throw Object.assign(new Error(m),{safe:m});}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let provider;
async function main(){
 const server=new rpc.Server(RPC);
 check((await server.getNetwork()).passphrase===Networks.TESTNET,"Wrong Stellar network");
 async function txFor(op,account=ADMIN){return new TransactionBuilder(await server.getAccount(account),{fee:BASE_FEE,networkPassphrase:Networks.TESTNET}).addOperation(op).setTimeout(120).build();}
 async function read(op){const r=await server.simulateTransaction(await txFor(op));check(!rpc.Api.isSimulationError(r)&&r.result,"Stellar read failed");return r.result.retval;}
 const original=new Contract(ORIGINAL);
 if(MODE==="admin_check"){
  // An unsigned, synthetic non-admin source is sufficient for host auth simulation.
  // No account creation, signature or transaction submission.
  const outsider=Keypair.random().publicKey();
  const op=original.call("configure",str("ethereum-sepolia"),str(EVM));
  async function raw(source,mode){
   const account=source===ADMIN?await server.getAccount(ADMIN):new Account(source,"0");
   // Enforce mode requires explicit Soroban authorization entries, including source-account credentials.
   // The entry is bound to the exact configure invocation and authorizes only the transaction source.
   const invocation=new xdr.SorobanAuthorizedInvocation({function:xdr.SorobanAuthorizedFunction.sorobanAuthorizedFunctionTypeContractFn(new xdr.InvokeContractArgs({contractAddress:Address.fromString(ORIGINAL).toScAddress(),functionName:"configure",args:[str("ethereum-sepolia"),str(EVM)]})),subInvocations:[]});
   const auth=new xdr.SorobanAuthorizationEntry({credentials:xdr.SorobanCredentials.sorobanCredentialsSourceAccount(),rootInvocation:invocation});
   const call=original.call("configure",str("ethereum-sepolia"),str(EVM));
   const host=call.body().invokeHostFunctionOp();
   if(mode==="enforce")host.auth([auth]);
   const tx=new TransactionBuilder(account,{fee:BASE_FEE,networkPassphrase:Networks.TESTNET}).addOperation(call).setTimeout(120).build();
   const r=await fetch(RPC,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id:1,method:"simulateTransaction",params:{transaction:tx.toXDR(),authMode:mode}}),signal:AbortSignal.timeout(20000)});
   check(r.ok,"RPC HTTP failed");const j=await r.json();check(!j.error&&j.result,"RPC auth mode unavailable");return String(j.result.error??"");
  }
  const admin=await raw(ADMIN,"enforce"), outsiderError=await raw(outsider,"enforce"), recorded=await raw(outsider,"record");
  e.admin={admin,outsiderError,recorded};save();console.log("Authorization controls:",JSON.stringify(e.admin));
  check(/Error\(Contract, #2\)/.test(admin)&&/Error\(Contract, #2\)/.test(recorded),"Control did not reach BadConfig");
  check(/Error\(Auth,/.test(outsiderError),"Missing explicit auth rejection");
  e.status="admin_enforced_simulation_pass";save();return;
 }
 for(const url of ["https://ethereum-sepolia-rpc.publicnode.com","https://rpc.sepolia.org"]){
  let p;try{p=new ethers.JsonRpcProvider(url,undefined,{batchMaxCount:1});check(BigInt(await p.send("eth_chainId",[]))===11155111n,"Wrong chain");await p.getBlockNumber();provider=p;break;}catch{p?.destroy();}
 }
 check(provider,"No Sepolia RPC");
 const abi=["function owner() view returns(address)","function gateway() view returns(address)","function gasService() view returns(address)","function sent(bytes32) view returns(bool)","function probe(bytes32,string,bytes) payable"];
 function wallet(){const k=process.env.SEPOLIA_PRIVATE_KEY?.trim();check(k,"Missing signer");const w=new ethers.Wallet(k.startsWith("0x")?k:"0x"+k,provider);check(w.address.toLowerCase()===OWNER,"Wrong signer");return w;}
 async function sendEvm(call,label,signer){const gas=await provider.estimateGas({...call,from:signer.address});const fee=await provider.getFeeData();const price=fee.maxFeePerGas??fee.gasPrice;const limit=gas*12n/10n;check(price!==null&&limit*price<=ethers.parseEther("0.005"),"EVM fee exceeds cap");check(await provider.getBalance(signer.address)>=BigInt(call.value??0)+limit*price,"Insufficient test ETH");const tx=await signer.sendTransaction({...call,gasLimit:limit,...(fee.maxFeePerGas!==null?{maxFeePerGas:fee.maxFeePerGas,maxPriorityFeePerGas:fee.maxPriorityFeePerGas??0n}:{gasPrice:fee.gasPrice})});e.transactions.push({label,hash:tx.hash});save();console.log(label,tx.hash);const r=await tx.wait(1,120000);check(r?.status===1,"EVM receipt not confirmed");return r;}
 if(MODE==="deploy_sender"){
  check(!process.env.SENDER?.trim(),"Do not redeploy existing fixture");
  const w=wallet(), a=JSON.parse(readFileSync("contracts/ethereum/out/SecurityProbeSender.sol/SecurityProbeSender.json","utf8"));
  const factory=new ethers.ContractFactory(a.abi,a.bytecode.object,w);
  const r=await sendEvm(await factory.getDeployTransaction(EG,ES),"deploy_sender",w);
  e.sender=r.contractAddress;e.status="sender_deployed";save();console.log("Fixture sender:",e.sender);return;
 }
 const sender=ethers.getAddress(process.env.SENDER?.trim()??"");check(sender.toLowerCase()!==EVM.toLowerCase(),"Original sender forbidden");
 const probe=new ethers.Contract(sender,abi,provider);
 check((await probe.owner()).toLowerCase()===OWNER&&(await probe.gateway()).toLowerCase()===EG.toLowerCase()&&(await probe.gasService()).toLowerCase()===ES.toLowerCase(),"Fixture sender mismatch");
 // Require exact deployed fixture source identity from its deployment tx before proceeding.
 e.sender=sender;save();
 async function sendStellar(op,label,cap){const kp=Keypair.fromSecret(process.env.STELLAR_SECRET_KEY);check(kp.publicKey()===ADMIN,"Wrong Stellar signer");const tx=await txFor(op);const sim=await server.simulateTransaction(tx);check(!rpc.Api.isSimulationError(sim)&&sim.result,"Stellar simulation failed");const prepared=rpc.assembleTransaction(tx,sim).build();const fee=BigInt(prepared.fee);e.feeXlm=Number(fee)/1e7;save();console.log("Fee XLM:",e.feeXlm);check(fee>0n&&fee<=cap,"Stellar fee cap exceeded");prepared.sign(kp);const hash=prepared.hash().toString("hex");e.transactions.push({label,hash});save();console.log(label,hash);const sent=await server.sendTransaction(prepared);check(sent.hash===hash&&["PENDING","DUPLICATE"].includes(sent.status),"Submission uncertain; inspect hash");for(let n=0;n<60;n++){const r=await server.getTransaction(hash);if(r.status==="SUCCESS")return r;check(r.status!=="FAILED","Stellar transaction failed");await sleep(2000);}check(false,"Pending; inspect hash");}
 if(MODE==="deploy_receiver"){
  check(!process.env.RECEIVER?.trim(),"Do not redeploy existing fixture");
  const wasmHash=Buffer.from(WASM,"hex");const key=xdr.LedgerKey.contractCode(new xdr.LedgerKeyContractCode({hash:wasmHash}));check((await server.getLedgerEntries(key)).entries.length===1,"Original WASM not live");
  const salt=Buffer.from(ethers.id("MultiLar adversarial receiver "+sender.toLowerCase()).slice(2),"hex");
  const r=await sendStellar(Operation.createCustomContract({address:Address.fromString(ADMIN),wasmHash,salt,constructorArgs:[ADMIN,SG,SS].map(a=>Address.fromString(a).toScVal())}),"deploy_receiver",3000000000n);
  e.receiver=Address.fromScVal(r.returnValue).toString();e.status="receiver_deployed";save();console.log("Fixture receiver:",e.receiver);return;
 }
 const receiver=process.env.RECEIVER?.trim();check(receiver&&receiver!==ORIGINAL,"Distinct fixture receiver required");const target=new Contract(receiver);
 const instanceKey=xdr.LedgerKey.contractData(new xdr.LedgerKeyContractData({contract:Address.fromString(receiver).toScAddress(),key:xdr.ScVal.scvLedgerKeyContractInstance(),durability:xdr.ContractDataDurability.persistent()}));
 const entries=await server.getLedgerEntries(instanceKey);check(entries.entries.length===1,"Fixture receiver not found");
 const executable=entries.entries[0].val.contractData().val().instance().executable();
 check(executable.switch().name==="contractExecutableWasm"&&Buffer.from(executable.wasmHash()).toString("hex")===WASM,"Receiver WASM mismatch");
 check(Address.fromScVal(await read(target.call("gateway"))).toString()===SG,"Receiver gateway mismatch");
 e.receiver=receiver;save();
 if(MODE==="configure_receiver"){await sendStellar(target.call("configure",str("ethereum-sepolia"),str(sender)),"configure_receiver",1000000000n);e.status="configured";save();return;}
 const kind=MODE.replace(/^(send|verify)_/,"");check(["wrong_peer","positive","malformed","replay"].includes(kind),"Unknown action");
 const dest=kind==="wrong_peer"?ORIGINAL:receiver;
 const payload=kind==="malformed"?"0x1234":ethers.AbiCoder.defaultAbiCoder().encode(["uint8","uint8","bytes32"],[1,1,kind==="wrong_peer"?wrongId:id]);
 const nonce=ethers.id("MultiLar adversarial "+kind+" "+receiver);
 const app=new Contract(dest), gw=new Contract(SG);
 const getFlag=async(v)=>(await read(app.call("received",bytes(v)))).b();
 if(MODE.startsWith("send_")){
  check(!(await probe.sent(nonce)),"Probe already sent; verify existing hash");
  if(kind==="replay")check(await getFlag(id),"Positive fixture PING must execute first");
  if(kind==="positive")check(!(await getFlag(id)),"Positive already received");
  const w=wallet();const payment=ethers.parseEther("0.00005");
  const r=await sendEvm(await probe.probe.populateTransaction(nonce,dest,payload,{value:payment}),"send_"+kind,w);
  e.sourceTx=r.hash;e.status="source_confirmed_approval_pending";save();console.log("Source tx:",r.hash);return;
 }
 const hash=process.env.SOURCE_TX?.trim();check(/^0x[0-9a-fA-F]{64}$/.test(hash??""),"Source transaction hash required");
 const r=await provider.getTransactionReceipt(hash);check(r?.status===1&&r.to?.toLowerCase()===sender.toLowerCase()&&r.from.toLowerCase()===OWNER,"Source receipt mismatch");
 const iface=new ethers.Interface(["event ContractCall(address indexed sender,string destinationChain,string destinationContractAddress,bytes32 indexed payloadHash,bytes payload)"]);
 const logs=r.logs.map((l,i)=>({l,i})).filter(({l})=>l.address.toLowerCase()===EG.toLowerCase()).map(({l,i})=>({l,i,event:iface.parseLog(l)})).filter(({event})=>event&&event.args.sender.toLowerCase()===sender.toLowerCase()&&event.args.destinationChain===CHAIN&&event.args.destinationContractAddress===dest&&event.args.payload===payload&&event.args.payloadHash===ethers.keccak256(payload));
 check(logs.length===1,"Expected exact Gateway event");
 const {l,i,event}=logs[0];const msg=hash+"-"+i, source=event.args.sender;
 const approved=async()=>(await read(gw.call("is_message_approved",str("ethereum-sepolia"),str(msg),str(source),Address.fromString(dest).toScVal(),bytes(event.args.payloadHash)))).b();
 const executed=async()=>(await read(gw.call("is_message_executed",str("ethereum-sepolia"),str(msg)))).b();
 e.message={hash,messageId:msg,eventIndex:i,logIndex:l.index,source,dest,payloadHash:event.args.payloadHash};save();console.log("Message:",JSON.stringify(e.message));
 const op=app.call("execute",str("ethereum-sepolia"),str(msg),str(source),bytes(payload));
 if(kind==="positive"){
  if(!(await executed())){check(await approved(),"Approval pending; verify later");await sendStellar(op,"manual_positive",1000000000n);}
  check(await executed()&&await getFlag(id),"Positive fixture execution not verified");e.status="positive_pass";save();return;
 }
 check(await approved()&&!(await executed()),"Approval not yet present or already consumed; inspect message");
 const before=await getFlag(kind==="wrong_peer"?wrongId:id);
 if(kind==="wrong_peer")check(!before,"Unexpected wrong-peer mutation");
 if(kind==="replay"){
  check(before,"Original business ID not received");
  const positiveHash=await probe.sent(ethers.id("MultiLar adversarial positive "+receiver));check(positiveHash,"Positive nonce absent");
  const input=await provider.getTransaction(hash);
  const parsed=probe.interface.parseTransaction({data:input.data,value:input.value});
  check(parsed?.args[0]===nonce,"Replay nonce mismatch");
 }
 const result=await server.simulateTransaction(await txFor(op));
 const code={wrong_peer:3,malformed:4,replay:5}[kind];
 check(rpc.Api.isSimulationError(result)&&String(result.error).includes("Error(Contract, #"+code+")"),"Expected exact rejection not observed: "+String(result.error).slice(0,200));
 check(await getFlag(kind==="wrong_peer"?wrongId:id)===before&&await approved()&&!(await executed()),"State or approval changed");
 e.status=kind+"_approved_simulation_pass";save();console.log("PASS:",e.status,"Contract error #"+code);
}
main().catch(x=>{e.status="failed";e.error=x.safe??String(x.code??x.name);save();console.error(e.error);process.exitCode=1;}).finally(()=>provider?.destroy());
