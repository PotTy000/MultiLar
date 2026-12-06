import { ethers } from "ethers";
import { Keypair, Networks, Address, Asset, Contract, TransactionBuilder, BASE_FEE, nativeToScVal, rpc, xdr } from "@stellar/stellar-sdk";
import { writeFileSync } from "node:fs";

const EVM="0x7474fB32e5bBCb74530Ecc91cDf2C54Be4c54CBc";
const STELLAR="CAN3J7XBTGYWKD72BDIZ7JZXMUNHAH5EIU74QRFIBVE3KYWHJ5QCBXXU";
const CHAIN="stellar-2026-q1-2";
const ID=ethers.id("MultiLar Phase 0 testnet round trip 001");
const ETH_OWNER="0x21bc37b9ef5e3f8eec4f0e3ede30091a15c98fe7";
const XLM_OWNER="GC2D5NTQMKBABV3FP67J6TAACS6POWRVXT4VWDAVIZEDGSAP3ZYOIAHA";
const evidence={mode:process.env.MODE,id:ID,started:new Date().toISOString(),transactions:[]};
const save=()=>writeFileSync("phase0-ping-pong-evidence.json",JSON.stringify(evidence,null,2));
const stage=s=>{evidence.stage=s;save();console.log("Stage:",s);};
function check(v,msg){if(!v){const e=new Error(msg);e.safe=msg;throw e;}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let provider;
async function connect(){
 for(const url of ["https://ethereum-sepolia-rpc.publicnode.com","https://rpc.sepolia.org","https://sepolia.drpc.org"]){
  let p;try{const req=new ethers.FetchRequest(url);req.timeout=12000;p=new ethers.JsonRpcProvider(req,undefined,{batchMaxCount:1});check(BigInt(await p.send("eth_chainId",[]))===11155111n,"Wrong chain");await p.getBlockNumber();return p;}catch{p?.destroy();}
 }check(false,"No Sepolia RPC available");
}
async function quote(source,destination,cap){
 const override=process.env.GAS_AMOUNT?.trim();
 let amount;
 if(override){check(/^\d+$/.test(override),"Gas override must be integer smallest units");amount=BigInt(override);}
 else{
  const response=await fetch("https://testnet.api.axelarscan.io/gmp/estimateGasFee",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({sourceChain:source,destinationChain:destination,gasLimit:"500000",gasMultiplier:2,showDetailedFees:true}),signal:AbortSignal.timeout(20000)});
  check(response.ok,"Axelar estimate HTTP failure; obtain a testnet quote before supplying override");
  const data=await response.json();
  const shape=v=>v===null?"null":typeof v==="object"?Object.keys(v).slice(0,30):typeof v;
  evidence.quoteResponseShape={top:shape(data),result:shape(data?.result),data:shape(data?.data)};save();
  console.log("Axelar quote response shape:",JSON.stringify(evidence.quoteResponseShape));
  check(!data?.error&&!data?.result?.error&&data?.success!==false&&data?.result?.success!==false,"Axelar quote API returned an error");
  const raw=data?.totalFee??data?.total_fee??data?.result?.totalFee??data?.result?.total_fee??data?.data?.totalFee??data?.data?.total_fee??(typeof data?.result==="string"||typeof data?.result==="number"?data.result:undefined)??(typeof data==="string"||typeof data==="number"?data:undefined);
  check((typeof raw==="string"||typeof raw==="number")&&/^\d+$/.test(String(raw)),"Unrecognized Axelar quote response; no payment sent");
  check(typeof raw!=="number"||Number.isSafeInteger(raw),"Unsafe numeric quote");
  amount=BigInt(raw);
 }
 check(amount>0n&&amount<=cap,"Axelar fee exceeds bounded testnet budget");
 evidence.quote={source,destination,amount:amount.toString(),manual:!!override};save();console.log("Gas quote:",JSON.stringify(evidence.quote));return amount;
}
async function main(){
 stage("network");
 check(["status","ping","pong","recover_check","recover_gas","execute_check","execute_retry"].includes(process.env.MODE),"Invalid action");
 provider=await connect();
 const server=new rpc.Server("https://soroban-testnet.stellar.org");
 check((await server.getNetwork()).passphrase===Networks.TESTNET,"Wrong Stellar network");
 const app=new ethers.Contract(EVM,["function owner() view returns(address)","function configured() view returns(bool)","function stellarPeer() view returns(string)","function stellarChain() view returns(string)","function state(bytes32) view returns(uint8)","function sendPing(bytes32) payable","event PingSent(bytes32 indexed id)","event PongReceived(bytes32 indexed id,bytes32 indexed commandId)"],provider);
 check((await app.owner()).toLowerCase()===ETH_OWNER&&await app.configured()&&await app.stellarPeer()===STELLAR&&await app.stellarChain()===CHAIN,"EVM peer mismatch");
 const contract=new Contract(STELLAR);
 const id=nativeToScVal(Buffer.from(ID.slice(2),"hex"),{type:"bytes"});
 async function sim(op){
  const account=await server.getAccount(XLM_OWNER);
  const tx=new TransactionBuilder(account,{fee:BASE_FEE,networkPassphrase:Networks.TESTNET}).addOperation(op).setTimeout(120).build();
  const result=await server.simulateTransaction(tx);
  check(!rpc.Api.isSimulationError(result)&&result.result,"Stellar simulation failed");
  return {tx,result};
 }
 async function flag(name){const {result}=await sim(contract.call(name,id));return result.result.retval.b();}
 async function status(){
  const state=Number(await app.state(ID)),received=await flag("received"),replied=await flag("replied");
  evidence.state={state,received,replied};save();console.log("On-chain state:",JSON.stringify(evidence.state));return evidence.state;
 }
 stage("read_status");
 let current=await status();
 if(process.env.MODE==="status"){evidence.status=current.state===2&&current.received&&current.replied?"round_trip_observed":"status_checked";save();return;}
 if(["execute_check","execute_retry"].includes(process.env.MODE)){
  check(current.state===1&&!current.received&&!current.replied,"No outstanding undelivered PING; use status");
  check(!process.env.GAS_AMOUNT?.trim(),"Leave gas_amount blank for manual execution");
  stage("verify_original_ping");
  const hash="0x4a0615c1d186a5f2217de480df77ef99675cc7ffcd7116383467579e4a8bafd5";
  const gateway="0xe432150cce91c13a887f7D836923d5597adD8E31";
  const stellarGateway="CB2JYOOZPHO43R57TC5PXV22QICKIDC5NKRF62BZG2J6JYFUIQPIAYY3";
  const receipt=await provider.getTransactionReceipt(hash);
  check(receipt?.status===1&&receipt.to?.toLowerCase()===EVM.toLowerCase()&&receipt.from.toLowerCase()===ETH_OWNER,"Original PING receipt mismatch");
  const iface=new ethers.Interface(["event ContractCall(address indexed sender,string destinationChain,string destinationContractAddress,bytes32 indexed payloadHash,bytes payload)"]);
  const log=receipt.logs.find(l=>l.index===26&&l.address.toLowerCase()===gateway.toLowerCase());
  check(log,"Original Gateway log missing");
  const event=iface.parseLog(log);
  const payload=ethers.AbiCoder.defaultAbiCoder().encode(["uint8","uint8","bytes32"],[1,1,ID]);
  check(event&&event.args.sender.toLowerCase()===EVM.toLowerCase()&&event.args.destinationChain===CHAIN&&event.args.destinationContractAddress===STELLAR&&event.args.payload===payload&&event.args.payloadHash===ethers.keccak256(payload),"Original Gateway event mismatch");
  const actualGateway=(await sim(contract.call("gateway"))).result.result.retval;
  check(Address.fromScVal(actualGateway).toString()===stellarGateway,"Unexpected Stellar trusted gateway");
  stage("verify_gateway_approval");
  const scString=v=>nativeToScVal(v,{type:"string"});
  const scBytes=v=>nativeToScVal(Buffer.from(v.slice(2),"hex"),{type:"bytes"});
  const sourceChain=scString("ethereum-sepolia");
  const gw=new Contract(stellarGateway);
  // Explorer identifies event index 3; log index 26 is also tested as a candidate.
  // No candidate is trusted unless the actual gateway approves the exact full tuple.
  const candidates=[...new Set([hash+"-3",hash+"-26",hash.slice(2)+"-3",hash.slice(2)+"-26"])];
  const sources=[...new Set([event.args.sender,event.args.sender.toLowerCase()])];
  const matches=[];
  evidence.approvalChecks=[];
  for(const messageId of candidates)for(const source of sources){
   const {result}=await sim(gw.call("is_message_approved",sourceChain,scString(messageId),scString(source),Address.fromString(STELLAR).toScVal(),scBytes(event.args.payloadHash)));
   const approved=result.result.retval.b();
   evidence.approvalChecks.push({messageId,source,approved});save();
   if(approved)matches.push({messageId,source});
  }
  check(matches.length===1,"No unique approved tuple; inspect approval transaction rather than submit");
  const {messageId,source}=matches[0];
  const executed=(await sim(gw.call("is_message_executed",sourceChain,scString(messageId)))).result.result.retval.b();
  check(!executed,"Gateway message already executed; inspect status");
  evidence.approvedMessage={messageId,source,payloadHash:event.args.payloadHash};save();console.log("Approved message:",JSON.stringify(evidence.approvedMessage));
  stage("simulate_manual_execution");
  const {tx,result}=await sim(contract.call("execute",sourceChain,scString(messageId),scString(source),scBytes(payload)));
  const prepared=rpc.assembleTransaction(tx,result).build();
  const fee=BigInt(prepared.fee);
  check(fee>0n&&fee<=1000000000n,"Manual execution exceeds 100 test XLM fee cap");
  // No external authorization should be needed to relay an approved message.
  evidence.executionQuote={feeStroops:fee.toString(),feeXlm:Number(fee)/1e7,resourceFeeStroops:String(result.minResourceFee??"unknown")};save();console.log("Manual execution quote:",JSON.stringify(evidence.executionQuote));
  if(process.env.MODE==="execute_check"){evidence.status="manual_execution_simulated";save();return;}
  const kp=Keypair.fromSecret(process.env.STELLAR_SECRET_KEY);
  check(kp.publicKey()===XLM_OWNER,"Wrong Stellar signer");
  current=await status();check(current.state===1&&!current.received&&!current.replied,"Message no longer pending");
  stage("submit_manual_execution");
  prepared.sign(kp);
  const txHash=prepared.hash().toString("hex");
  evidence.transactions.push({label:"manual_execute",hash:txHash,status:"SIGNED_NOT_CONFIRMED"});save();console.log("Manual execution tx:",txHash);
  const sent=await server.sendTransaction(prepared);
  check(sent.hash===txHash&&["PENDING","DUPLICATE"].includes(sent.status),"Manual execution submission not confirmed; inspect hash");
  let confirmed=false;
  for(let n=0;n<60;n++){const r=await server.getTransaction(txHash);if(r.status==="SUCCESS"){confirmed=true;break;}check(r.status!=="FAILED","Manual execution transaction failed");await sleep(2000);}
  check(confirmed,"Manual execution pending; inspect hash before retry");
  evidence.transactions[0].status="SUCCESS";save();
  current=await status();
  check(current.state===1&&current.received&&!current.replied,"Expected received flag not verified");
  check((await sim(gw.call("is_message_executed",sourceChain,scString(messageId)))).result.result.retval.b(),"Gateway execution state not verified");
  evidence.status="ping_received_manual_execution";save();return;
 }
 if(["recover_check","recover_gas"].includes(process.env.MODE)){
  check(current.state===1&&!current.received&&!current.replied,"No outstanding undelivered PING");
  stage("recover_verify_original");
  const hash="0x4a0615c1d186a5f2217de480df77ef99675cc7ffcd7116383467579e4a8bafd5";
  const gateway="0xe432150cce91c13a887f7D836923d5597adD8E31";
  const gasService="0xbE406F0189A0B4cf3A05C286473D23791Dd44Cc6";
  const receipt=await provider.getTransactionReceipt(hash);
  check(receipt?.status===1&&receipt.to?.toLowerCase()===EVM.toLowerCase()&&receipt.from.toLowerCase()===ETH_OWNER,"Original PING receipt mismatch");
  const iface=new ethers.Interface(["event ContractCall(address indexed sender,string destinationChain,string destinationContractAddress,bytes32 indexed payloadHash,bytes payload)"]);
  const log=receipt.logs.find(l=>l.index===26&&l.address.toLowerCase()===gateway.toLowerCase());
  check(log,"Missing original Gateway event");
  const event=iface.parseLog(log);
  const payload=ethers.AbiCoder.defaultAbiCoder().encode(["uint8","uint8","bytes32"],[1,1,ID]);
  check(event&&event.args.sender.toLowerCase()===EVM.toLowerCase()&&event.args.destinationChain===CHAIN&&event.args.destinationContractAddress===STELLAR&&event.args.payload===payload,"Gateway event mismatch");
  check(await provider.getCode(gasService)!=="0x","Missing Gas Service");
  const key=process.env.SEPOLIA_PRIVATE_KEY?.trim();check(key,"Missing EVM signer");
  const signer=new ethers.Wallet(key.startsWith("0x")?key:"0x"+key,provider);
  check(signer.address.toLowerCase()===ETH_OWNER,"Wrong signer");
  const gasContract=new ethers.Contract(gasService,["function addNativeGas(bytes32 txHash,uint256 logIndex,address refundAddress) payable","event NativeGasAdded(bytes32 indexed txHash,uint256 indexed logIndex,uint256 gasFeeAmount,address refundAddress)"],signer);
  stage("recover_estimate");
  // Explicit bounded test-only top-up, not a guaranteed delivery quote.
  const amount=ethers.parseEther("0.00005");
  const raw=process.env.GAS_AMOUNT?.trim();
  check(!raw,"Leave gas_amount blank for fixed recovery budget");
  const topic=gasContract.interface.getEvent("NativeGasAdded").topicHash;
  const prior=await provider.getLogs({address:gasService,fromBlock:receipt.blockNumber,toBlock:"latest",topics:[topic,hash,ethers.zeroPadValue(ethers.toBeHex(log.index),32)]});
  check(prior.length===0,"Existing top-up found; inspect delivery instead of paying twice");
  const call=await gasContract.addNativeGas.populateTransaction(hash,log.index,signer.address,{value:amount});
  const gas=await provider.estimateGas({...call,from:signer.address,gasLimit:300000n});
  const fees=await provider.getFeeData();
  const fee=fees.maxFeePerGas??fees.gasPrice;
  const limit=gas*12n/10n;
  check(fee!==null&&limit<=300000n&&limit*fee<=ethers.parseEther("0.001"),"Recovery execution fee exceeds cap");
  check(await provider.getBalance(signer.address)>=amount+limit*fee,"Insufficient test ETH for recovery");
  evidence.recovery={originalHash:hash,logIndex:log.index,valueWei:amount.toString(),gasLimit:limit.toString(),maxExecutionWei:(limit*fee).toString(),balanceWei:(await provider.getBalance(signer.address)).toString()};save();console.log("Recovery estimate:",JSON.stringify(evidence.recovery));
  if(process.env.MODE==="recover_check"){evidence.status="recovery_estimated";save();return;}
  current=await status();check(current.state===1&&!current.received&&!current.replied,"Message no longer needs recovery");
  stage("recover_submit");
  const tx=await signer.sendTransaction({...call,gasLimit:limit,...(fees.maxFeePerGas!==null?{maxFeePerGas:fees.maxFeePerGas,maxPriorityFeePerGas:fees.maxPriorityFeePerGas??0n}:{gasPrice:fees.gasPrice})});
  evidence.transactions.push({label:"gas_topup",hash:tx.hash});save();console.log("Top-up tx:",tx.hash);
  const confirmed=await tx.wait(1,120000);check(confirmed?.status===1,"Top-up not confirmed; inspect hash");
  evidence.transactions[0].feeWei=(confirmed.gasUsed*confirmed.gasPrice).toString();
  evidence.status="topup_confirmed_delivery_unverified";save();await status();return;
 }
 if(process.env.MODE==="ping"){
  check(current.state===0&&!current.received&&!current.replied,"PING already sent or inconsistent; use status");
  stage("estimate_ping");
  const amount=await quote("ethereum-sepolia",CHAIN,ethers.parseEther("0.02"));
  const key=process.env.SEPOLIA_PRIVATE_KEY?.trim();check(key,"Missing EVM signer");
  const signer=new ethers.Wallet(key.startsWith("0x")?key:"0x"+key,provider);
  check(signer.address.toLowerCase()===ETH_OWNER,"Wrong EVM signer");
  const signedApp=app.connect(signer);
  const gas=await signedApp.sendPing.estimateGas(ID,{value:amount});
  const fees=await provider.getFeeData();
  const fee=fees.maxFeePerGas??fees.gasPrice;
  check(fee!==null&&gas*fee*2n<=ethers.parseEther("0.005"),"EVM execution fee exceeds budget");
  check(await provider.getBalance(signer.address)>=amount+gas*fee*2n,"Insufficient test ETH");
  stage("send_ping");
  const tx=await signedApp.sendPing(ID,{value:amount,gasLimit:gas*12n/10n,...(fees.maxFeePerGas!==null?{maxFeePerGas:fees.maxFeePerGas,maxPriorityFeePerGas:fees.maxPriorityFeePerGas??0n}:{gasPrice:fees.gasPrice})});
  evidence.transactions.push({label:"ping",hash:tx.hash});save();console.log("PING tx:",tx.hash);
  const receipt=await tx.wait(1,120000);check(receipt?.status===1,"PING source transaction not confirmed");evidence.transactions[0].feeWei=(receipt.gasUsed*receipt.gasPrice).toString();save();
 } else {
  check(current.state===1&&current.received&&!current.replied,"PONG requires received PING and no previous reply");
  stage("estimate_pong");
  const amount=await quote(CHAIN,"ethereum-sepolia",1000000000n);
  const kp=Keypair.fromSecret(process.env.STELLAR_SECRET_KEY);
  check(kp.publicKey()===XLM_OWNER,"Wrong Stellar signer");
  const native=Asset.native().contractId(Networks.TESTNET);
  const op=contract.call("send_pong",id,Address.fromString(native).toScVal(),nativeToScVal(amount,{type:"i128"}));
  const {tx,result}=await sim(op);
  const prepared=rpc.assembleTransaction(tx,result).build();
  check(BigInt(prepared.fee)<=1000000000n,"Stellar execution fee exceeds 100 XLM test cap");
  prepared.sign(kp);
  const hash=prepared.hash().toString("hex");
  evidence.transactions.push({label:"pong",hash,feeCapStroops:prepared.fee});save();console.log("PONG tx:",hash);
  stage("send_pong");
  const sent=await server.sendTransaction(prepared);
  check(sent.hash===hash&&["PENDING","DUPLICATE"].includes(sent.status),"PONG submission not confirmed");
  let confirmed=false;
  for(let n=0;n<60;n++){const r=await server.getTransaction(hash);if(r.status==="SUCCESS"){confirmed=true;break;}check(r.status!=="FAILED","PONG source transaction failed");await sleep(2000);}
  check(confirmed,"PONG pending; inspect hash before retry");
 }
 stage("observe_delivery");
 for(let n=0;n<12;n++){current=await status();if(process.env.MODE==="ping"?current.received:current.state===2&&current.received&&current.replied){evidence.status=process.env.MODE==="ping"?"ping_received":"round_trip_observed";save();return;}await sleep(10000);}
 evidence.status="delivery_pending";save();console.log("Delivery pending; use status, not a fresh send.");
}
main().catch(e=>{evidence.status="failed";evidence.error=e.safe??String(e.code??e.name);save();console.error("Stopped:",evidence.stage,evidence.error);process.exitCode=1;}).finally(()=>provider?.destroy());
