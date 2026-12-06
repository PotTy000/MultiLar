import { ethers } from "ethers";
import { Networks, Contract, Address, Asset, TransactionBuilder, BASE_FEE, nativeToScVal, rpc } from "@stellar/stellar-sdk";
import { writeFileSync } from "node:fs";

const EVM="0x7474fB32e5bBCb74530Ecc91cDf2C54Be4c54CBc";
const STELLAR="CAN3J7XBTGYWKD72BDIZ7JZXMUNHAH5EIU74QRFIBVE3KYWHJ5QCBXXU";
const OWNER="0x21bc37b9ef5e3f8eec4f0e3ede30091a15c98fe7";
const ACCOUNT="GC2D5NTQMKBABV3FP67J6TAACS6POWRVXT4VWDAVIZEDGSAP3ZYOIAHA";
const OTHER="0x10b281a6fF954d623061951C79a51f261684e6A6";
const CHAIN="stellar-2026-q1-2";
const ID=ethers.id("MultiLar Phase 0 testnet round trip 001");
const PING="0x4a0615c1d186a5f2217de480df77ef99675cc7ffcd7116383467579e4a8bafd5";
const MESSAGE=PING+"-3";
const e={status:"started",mode:"read_only_live_rpc_simulations",id:ID,tests:[],limitations:["Wrong peer and malformed payload after genuine gateway approval require separate approved messages; mock tests only at present","Stellar unauthorized admin requires enforced authorization rather than recording simulation; not tested here","Business replay via distinct approved GMP ID remains mock-only"]};
const save=()=>writeFileSync("phase0-security-evidence.json",JSON.stringify(e,null,2));
function check(v,msg){if(!v)throw new Error(msg);}
function pass(name,detail){e.tests.push({name,status:"PASS",detail});save();console.log("PASS:",name,detail);}
let provider;
async function main(){
 for(const url of ["https://ethereum-sepolia-rpc.publicnode.com","https://rpc.sepolia.org"]){
  let p;try{p=new ethers.JsonRpcProvider(url,undefined,{batchMaxCount:1});check(BigInt(await p.send("eth_chainId",[]))===11155111n,"Wrong network");await p.getBlockNumber();provider=p;break;}catch{p?.destroy();}
 }
 check(provider,"Sepolia RPC unavailable");
 const server=new rpc.Server("https://soroban-testnet.stellar.org");
 check((await server.getNetwork()).passphrase===Networks.TESTNET,"Wrong Stellar network");
 const abi=["function owner() view returns(address)","function configured() view returns(bool)","function stellarChain() view returns(string)","function stellarPeer() view returns(string)","function state(bytes32) view returns(uint8)","function configure(string,string)","function sendPing(bytes32) payable","function execute(bytes32,string,string,bytes)","event PongReceived(bytes32 indexed id,bytes32 indexed commandId)","error Unauthorized()","error InvalidState()","error InvalidConfig()","error NotApprovedByGateway()"];
 const app=new ethers.Contract(EVM,abi,provider), sc=new Contract(STELLAR);
 const str=v=>nativeToScVal(v,{type:"string"}), bytes=v=>nativeToScVal(Buffer.from(v.slice(2),"hex"),{type:"bytes"});
 const id=bytes(ID);
 async function sim(op){const account=await server.getAccount(ACCOUNT);const tx=new TransactionBuilder(account,{fee:BASE_FEE,networkPassphrase:Networks.TESTNET}).addOperation(op).setTimeout(120).build();return server.simulateTransaction(tx);}
 async function read(op){const r=await sim(op);check(!rpc.Api.isSimulationError(r)&&r.result,"Positive Stellar simulation failed");return r.result.retval;}
 async function state(){return {state:Number(await app.state(ID)),received:(await read(sc.call("received",id))).b(),replied:(await read(sc.call("replied",id))).b()};}
 check((await app.owner()).toLowerCase()===OWNER&&await app.configured()&&await app.stellarChain()===CHAIN&&await app.stellarPeer()===STELLAR,"Peer config mismatch");
 const before=await state();check(before.state===2&&before.received&&before.replied,"Round trip not complete");
 e.before=before;save();
 const receipt=await provider.getTransactionReceipt(PING);check(receipt?.status===1,"PING receipt missing");
 const latest=await provider.getBlockNumber();check(latest-receipt.blockNumber<=20000,"Event search range too large; inspect manually");
 const matches=[];
 for(let start=receipt.blockNumber;start<=latest;start+=500){matches.push(...await app.queryFilter(app.filters.PongReceived(ID),start,Math.min(latest,start+499)));}
 check(matches.length===1,"Expected exactly one PongReceived event");
 const pong=matches[0];const pongReceipt=await provider.getTransactionReceipt(pong.transactionHash);check(pongReceipt?.status===1,"PONG execution receipt missing");
 e.pongExecution={hash:pong.transactionHash,block:pong.blockNumber,commandId:pong.args.commandId,feeWei:(pongReceipt.gasUsed*pongReceipt.gasPrice).toString()};save();console.log("PONG execution:",JSON.stringify(e.pongExecution));
 pass("round_trip_and_unique_event",pong.transactionHash);
 const stellarGateway=Address.fromScVal(await read(sc.call("gateway"))).toString();
 check(stellarGateway==="CB2JYOOZPHO43R57TC5PXV22QICKIDC5NKRF62BZG2J6JYFUIQPIAYY3","Gateway mismatch");
 const gw=new Contract(stellarGateway);
 check((await read(gw.call("is_message_executed",str("ethereum-sepolia"),str(MESSAGE)))).b(),"Original message not executed");
 pass("stellar_gateway_executed",MESSAGE);
 async function evmReject(name,fn,expected){let err;try{await fn();}catch(x){err=x;}check(err?.code==="CALL_EXCEPTION"&&typeof err.data==="string"&&err.data.slice(0,10)===ethers.id(expected+"()").slice(0,10),name+" did not return expected contract error");pass(name,expected);}
 const caller=(from)=>({from});
 await evmReject("evm_unauthorized_config",()=>app.configure.staticCall(CHAIN,STELLAR,caller(OTHER)),"Unauthorized");
 await evmReject("evm_unauthorized_send",()=>app.sendPing.staticCall(ID,{from:OTHER,value:1n}),"Unauthorized");
 await evmReject("evm_duplicate_send",()=>app.sendPing.staticCall(ID,{from:OWNER,value:1n}),"InvalidState");
 await evmReject("evm_reconfigure",()=>app.configure.staticCall(CHAIN,STELLAR,caller(OWNER)),"InvalidConfig");
 const payload=(kind)=>ethers.AbiCoder.defaultAbiCoder().encode(["uint8","uint8","bytes32"],[1,kind,ID]);
 await evmReject("evm_unapproved_execute",()=>app.execute.staticCall(ethers.id("MultiLar unapproved security probe"),CHAIN,STELLAR,payload(2),caller(OWNER)),"NotApprovedByGateway");
 await evmReject("evm_transport_replay",()=>app.execute.staticCall(pong.args.commandId,CHAIN,STELLAR,payload(2),caller(OWNER)),"NotApprovedByGateway");
 async function stellarReject(name,op,code){const r=await sim(op);check(rpc.Api.isSimulationError(r),name+" unexpectedly succeeded");const error=String(r.error);check(new RegExp("Error\\(Contract, #"+code+"\\)").test(error),name+" unexpected simulation error: "+error.slice(0,250));pass(name,"Contract error #"+code);}
 await stellarReject("stellar_transport_replay",sc.call("execute",str("ethereum-sepolia"),str(MESSAGE),str(EVM),bytes(payload(1))),1);
 await stellarReject("stellar_unapproved_execute",sc.call("execute",str("ethereum-sepolia"),str("multilar-unapproved-probe"),str(EVM),bytes(payload(1))),1);
 const token=Address.fromString(Asset.native().contractId(Networks.TESTNET)).toScVal();
 await stellarReject("stellar_duplicate_pong",sc.call("send_pong",id,token,nativeToScVal(1n,{type:"i128"})),5);
 const after=await state();e.after=after;check(JSON.stringify(before)===JSON.stringify(after),"Round-trip state changed");pass("state_unchanged",JSON.stringify(after));
 e.status="simulation_subset_pass";save();
}
main().catch(x=>{e.status="failed";e.error=String(x.message).slice(0,500);save();console.error(e.error);process.exitCode=1;}).finally(()=>provider?.destroy());
