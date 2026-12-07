#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"
mkdir -p lib

install_source() {
    local dependency=$1 repository=$2 revision=$3
    if [[ ! -d "$dependency/.git" ]]; then
        git init -q "$dependency"
        git -C "$dependency" remote add origin "$repository"
    fi

    if [[ "$(git -C "$dependency" rev-parse --verify HEAD 2>/dev/null || true)" != "$revision" ]]; then
        git -C "$dependency" fetch --depth 1 origin "$revision"
        git -C "$dependency" checkout --detach "$revision"
    fi
    if [[ -n "$(git -C "$dependency" status --porcelain)" ]]; then
        printf '%s\n' "Expected a clean pinned checkout in $dependency" >&2
        exit 1
    fi
}

install_source lib/openzeppelin-contracts https://github.com/OpenZeppelin/openzeppelin-contracts.git c64a1edb67b6e3f4a15cca8909c9482ad33a02b0
install_source lib/axelar-gmp-sdk-solidity https://github.com/axelarnetwork/axelar-gmp-sdk-solidity.git 30196ca7cb9479fd5f79f0668523bd2a488093ed
