#!/usr/bin/env bash
# Installs (or updates) the Vetro Home Shard on the TV through Vetro's API and switches it on.
#   scripts/deploy.sh <tv-ip>            (or VETRO_TV=<tv-ip>)
# Needs Vetro's pairing off. The first time it also turns on Vetro's Developer mode, which unsigned Shards need.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f local.env ] && . ./local.env       # your own TV, kept out of git: VETRO_TV=… VETRO_HOME_TV_IP=…
TV=${1:-${VETRO_TV:-}}; [ -n "$TV" ] || { echo "usage: scripts/deploy.sh <tv-ip>"; exit 2; }; V=http://$TV:8099; J='content-type: application/json'
./scripts/build.sh >/dev/null
B=$(ls -t dist/vetro-home-*.vplugin | head -1); SHA=$(sha256sum "$B" | cut -d' ' -f1)
curl -fsS -m 10 "$V/plugins" >/dev/null || { echo "Vetro does not answer on $V (TV off?)"; exit 1; }
dev=$(curl -fsS "$V/plugins" | python3 -c 'import json,sys; print(json.load(sys.stdin).get("developer"))')
[ "$dev" = True ] || curl -fsS -X POST -H "$J" -d '{"on":true}' "$V/plugins/developer" >/dev/null
curl -sS -X POST -H "$J" -d '{}' "$V/plugins/vetro-home/disable" >/dev/null || true     # an update needs it off
curl -fsS -X POST -H "X-Vetro-Sha256: $SHA" --data-binary @"$B" "$V/plugins/install" >/dev/null
curl -fsS -X POST -H "$J" -d '{}' "$V/plugins/vetro-home/enable" >/dev/null
sleep 2
curl -fsS "$V/plugins/vetro-home" | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d["version"], d["state"], d["detail"])'
