#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"
mkdir -p lib

dependency="lib/openzeppelin-contracts"
revision="c64a1edb67b6e3f4a15cca8909c9482ad33a02b0"
if [[ ! -d "$dependency/.git" ]]; then
    git init -q "$dependency"
    git -C "$dependency" remote add origin https://github.com/OpenZeppelin/openzeppelin-contracts.git
fi

if [[ "$(git -C "$dependency" rev-parse --verify HEAD 2>/dev/null || true)" != "$revision" ]]; then
    git -C "$dependency" fetch --depth 1 origin "$revision"
    git -C "$dependency" checkout --detach "$revision"
fi
if [[ -n "$(git -C "$dependency" status --porcelain)" ]]; then
    printf '%s\n' "Expected a clean OpenZeppelin checkout in $dependency" >&2
    exit 1
fi
