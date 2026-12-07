"""Check the published Blend testnet instances without credentials or transactions."""

import base64
import binascii
import json
import struct
import subprocess
from urllib.request import urlopen

RPC = "https://soroban-testnet.stellar.org"
PASSPHRASE = "Test SDF Network ; September 2015"
# blend-capital/blend-utils b05242df30b6b6caf9d317646f754541824a5a8b
CONFIG_URL = ("https://raw.githubusercontent.com/blend-capital/blend-utils/"
              "b05242df30b6b6caf9d317646f754541824a5a8b/testnet.contracts.json")
WASM_NAMES = {
    "poolFactoryV2": "poolFactoryV2",
    "backstopV2": "backstopV2",
    "TestnetV2": "lendingPoolV2",
    "comet": "comet",
    "oraclemock": "oraclemock",
}
NAMES = (*WASM_NAMES, "BLND", "USDC")


def read_json(request):
    with urlopen(request, timeout=20) as response:
        return json.load(response)


def rpc(method, params=None):
    body = {"jsonrpc": "2.0", "id": 1, "method": method}
    if params is not None:
        body["params"] = params
    response = subprocess.run(
        ["curl", "--fail", "--silent", "--show-error", "--max-time", "20",
         "--header", "Content-Type: application/json", "--data-binary", "@-", RPC],
        input=json.dumps(body),
        capture_output=True,
        text=True,
        check=False,
    )
    if response.returncode:
        raise RuntimeError(f"{method}: {response.stderr.strip()}")
    result = json.loads(response.stdout)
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


def instance_executable(entry, key):
    data = base64.b64decode(entry["xdr"], validate=True)
    encoded_key = base64.b64decode(key, validate=True)
    # LedgerEntryData inserts a reserved ExtensionPoint after the type.
    prefix = encoded_key[:4] + struct.pack(">I", 0) + encoded_key[4:] + struct.pack(">I", 19)
    if not data.startswith(prefix):
        raise ValueError("Unexpected contract instance XDR")
    kind, = struct.unpack_from(">I", data, len(prefix))
    if kind == 0:
        code_hash = data[len(prefix) + 4:len(prefix) + 36]
        if len(code_hash) != 32:
            raise ValueError("Incomplete Wasm executable hash")
        return "wasm", code_hash.hex()
    if kind == 1:
        return "stellar_asset", None
    raise ValueError(f"Unknown executable kind: {kind}")


def main():
    if rpc("getNetwork")["passphrase"] != PASSPHRASE:
        raise RuntimeError("Expected the SDF test network")
    config = read_json(CONFIG_URL)
    published = config["ids"]
    keys = {name: instance_key(published[name]) for name in NAMES}
    results = rpc("getLedgerEntries", {"keys": list(keys.values())})
    ledger = results["latestLedger"]
    received = {entry["key"]: entry for entry in results.get("entries", [])}
    instances = {}
    for name, key in keys.items():
        entry = received.get(key, {})
        live_until = entry.get("liveUntilLedgerSeq")
        instances[name] = {
            "id": published[name],
            "live_until_ledger": live_until,
            "live": isinstance(live_until, int) and live_until >= ledger,
        }
        if instances[name]["live"]:
            executable, code_hash = instance_executable(entry, key)
            expected = config["hashes"][WASM_NAMES[name]] if name in WASM_NAMES else None
            instances[name].update(
                executable=executable,
                wasm_hash=code_hash,
                matches_published=(executable == "wasm" and code_hash == expected)
                if expected else executable == "stellar_asset",
            )
    print(json.dumps({"ledger": ledger, "instances": instances}, indent=2))
    if not all(item["live"] and item.get("matches_published") for item in instances.values()):
        raise SystemExit("At least one published instance is missing, archived, or differs from the manifest.")


if __name__ == "__main__":
    main()
