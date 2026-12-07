"""Check the published Blend testnet instances without credentials or transactions."""

import base64
import binascii
import json
import struct
from urllib.request import Request, urlopen

RPC = "https://soroban-testnet.stellar.org"
PASSPHRASE = "Test SDF Network ; September 2015"
# blend-capital/blend-utils b05242df30b6b6caf9d317646f754541824a5a8b
CONFIG_URL = ("https://raw.githubusercontent.com/blend-capital/blend-utils/"
              "b05242df30b6b6caf9d317646f754541824a5a8b/testnet.contracts.json")
NAMES = ("poolFactoryV2", "backstopV2", "TestnetV2", "BLND", "USDC", "comet", "oraclemock")


def read_json(request):
    with urlopen(request, timeout=20) as response:
        return json.load(response)


def rpc(method, params=None):
    body = {"jsonrpc": "2.0", "id": 1, "method": method}
    if params is not None:
        body["params"] = params
    result = read_json(Request(RPC, json.dumps(body).encode(), {"Content-Type": "application/json"}))
    if "error" in result:
        raise RuntimeError(f"{method}: {result['error']}")
    return result["result"]


def instance_key(contract_id):
    raw = base64.b32decode(contract_id)
    if (len(raw) != 35 or raw[0] != 16
            or int.from_bytes(raw[-2:], "little") != binascii.crc_hqx(raw[:-2], 0)):
        raise ValueError(f"Invalid contract StrKey: {contract_id}")
    # LedgerKey::CONTRACT_DATA, SCAddress::CONTRACT, hash, instance key, PERSISTENT.
    xdr = struct.pack(">II32sII", 6, 1, raw[1:33], 20, 1)
    return base64.b64encode(xdr).decode()


def main():
    if rpc("getNetwork")["passphrase"] != PASSPHRASE:
        raise RuntimeError("Expected the SDF test network")
    published = read_json(CONFIG_URL)["ids"]
    keys = {name: instance_key(published[name]) for name in NAMES}
    results = rpc("getLedgerEntries", {"keys": list(keys.values())})
    ledger = results["latestLedger"]
    received = {entry["key"]: entry for entry in results.get("entries", [])}
    instances = {}
    for name, key in keys.items():
        live_until = received.get(key, {}).get("liveUntilLedgerSeq")
        instances[name] = {
            "id": published[name],
            "live_until_ledger": live_until,
            "live": isinstance(live_until, int) and live_until >= ledger,
        }
    print(json.dumps({"ledger": ledger, "instances": instances}, indent=2))
    if not all(item["live"] for item in instances.values()):
        raise SystemExit("At least one published instance is missing, archived, or unconfirmed.")


if __name__ == "__main__":
    main()
