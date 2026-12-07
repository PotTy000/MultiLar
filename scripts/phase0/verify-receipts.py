"""Reconcile the original Phase 0 round trip using public read-only endpoints."""

import json
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from urllib.request import Request, urlopen

SEPOLIA = "https://ethereum-sepolia-rpc.publicnode.com"
HORIZON = "https://horizon-testnet.stellar.org"
EVM_TRANSACTIONS = {
    "ping_send": "0x4a0615c1d186a5f2217de480df77ef99675cc7ffcd7116383467579e4a8bafd5",
    "ping_top_up": "0x6e6b220c94d26463b2895d712e0ea19350c7602e83e5b7a00b84d489e5bf1e7a",
    "pong_execute": "0x89d33151f21881df87b839a6fba054cb34079028230e14a2a20181b988e8fd89",
    "fixture_ping_send": "0x4ae6f40318bf477a0e3863a663596c6ad89ed429db643dc73172c6eea28d0439",
}
STELLAR_TRANSACTIONS = {
    "ping_execute": "3e13e9b9b3581676e6fc73b647a4a541fefcbc102d0468573a471785ef1fb06f",
    "pong_send": "d01c00ebbd49cabea1048f008cb2ea31553468a7037526b4bbcae8bc88814ef7",
    "fixture_ping_approve": "a5f07c9f850a10057a70f4888bcff1301251452d56c8d75d72c05fc0d3e8e0ed",
    "fixture_ping_execute": "ce32ca30cb2abdfa4edaf52fcf0713f234bbb814336c3b2de5f2b7edcf43806b",
}


def read_json(url, body=None):
    payload = None if body is None else json.dumps(body).encode()
    request = Request(url, data=payload, headers={"Content-Type": "application/json"})
    with urlopen(request, timeout=20) as response:
        return json.load(response)


def sepolia(method, *params):
    response = read_json(SEPOLIA, {
        "jsonrpc": "2.0", "id": 1, "method": method, "params": params,
    })
    if response.get("result") is None:
        raise RuntimeError(f"Missing Sepolia result for {method}: {params[0]}")
    return response["result"]


def evm_receipt(tx_hash, include_value=False):
    receipt = sepolia("eth_getTransactionReceipt", tx_hash)
    if receipt["transactionHash"] != tx_hash or receipt["status"] != "0x1":
        raise RuntimeError(f"Unexpected Sepolia receipt: {tx_hash}")
    block = sepolia("eth_getBlockByHash", receipt["blockHash"], False)
    gas_used = int(receipt["gasUsed"], 16)
    gas_price = int(receipt["effectiveGasPrice"], 16)
    result = {
        "hash": tx_hash,
        "block": int(receipt["blockNumber"], 16),
        "closed_at": datetime.fromtimestamp(int(block["timestamp"], 16), timezone.utc).isoformat(),
        "gas_used": gas_used,
        "effective_gas_price_wei": gas_price,
        "fee_wei": gas_used * gas_price,
    }
    if include_value:
        result["transaction_value_wei"] = int(sepolia("eth_getTransactionByHash", tx_hash)["value"], 16)
    return result


def stellar_receipt(tx_hash):
    tx = read_json(f"{HORIZON}/transactions/{tx_hash}")
    if tx["hash"] != tx_hash or tx["successful"] is not True:
        raise RuntimeError(f"Unexpected Stellar receipt: {tx_hash}")
    charged, maximum = int(tx["fee_charged"]), int(tx["max_fee"])
    if not 0 < charged <= maximum:
        raise RuntimeError(f"Invalid Stellar fee data: {tx_hash}")
    return {
        "hash": tx_hash,
        "ledger": tx["ledger"],
        "closed_at": tx["created_at"],
        "fee_charged_stroops": charged,
        "max_fee_stroops": maximum,
        "max_minus_charged_stroops": maximum - charged,
    }


def elapsed(source, destination):
    seconds = (datetime.fromisoformat(destination["closed_at"])
               - datetime.fromisoformat(source["closed_at"])).total_seconds()
    if seconds < 0:
        raise RuntimeError("Destination timestamp precedes source timestamp")
    return int(seconds)


def main():
    if int(sepolia("eth_chainId"), 16) != 11155111:
        raise RuntimeError("Unexpected EVM chain")
    with ThreadPoolExecutor() as pool:
        jobs = {name: pool.submit(evm_receipt, tx_hash, name != "pong_execute")
                for name, tx_hash in EVM_TRANSACTIONS.items()}
        jobs.update({name: pool.submit(stellar_receipt, tx_hash)
                     for name, tx_hash in STELLAR_TRANSACTIONS.items()})
        receipts = {name: job.result() for name, job in jobs.items()}
    print(json.dumps({
        "transactions": receipts,
        "observed_chain_timestamp_deltas_seconds": {
            "ping": elapsed(receipts["ping_send"], receipts["ping_execute"]),
            "pong": elapsed(receipts["pong_send"], receipts["pong_execute"]),
            "fixture_ping": elapsed(receipts["fixture_ping_send"], receipts["fixture_ping_execute"]),
        },
    }, indent=2))


if __name__ == "__main__":
    main()
