#!/usr/bin/env bash
# Builds dist/vetro-home-<version>.vplugin (the Shard, with Vetro's own packer) and dist/VetroHome.wgt (unsigned:
# Apps2Samsung signs it while installing).
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT=$PWD
SHARD=shard/vetro-home
VETRO_SRC=${VETRO_SRC:-$HOME/.cache/vetro-src}
mkdir -p dist

# fonts.css: the subset WOFF2 files inlined, since a Shard bundle holds text files only
{
  for spec in "Outfit 300 Outfit-Light" "Outfit 400 Outfit-Regular" "Manrope 400 Manrope-Regular" "Manrope 600 Manrope-SemiBold"; do
    set -- $spec
    printf "@font-face{font-family:'%s';font-weight:%s;font-style:normal;src:url(data:font/woff2;base64,%s) format('woff2')}\n" "$1" "$2" "$(base64 -w0 assets/fonts/$3.woff2)"
  done
} > $SHARD/fonts.css

if [ ! -d "$VETRO_SRC/.git" ]; then git clone -q --depth 1 https://github.com/andrearicci93/vetro.git "$VETRO_SRC"; fi
node "$VETRO_SRC/app/scripts/vetro-plugin.cjs" check "$SHARD"
node "$VETRO_SRC/app/scripts/vetro-plugin.cjs" pack "$SHARD" dist

# The TV app. VETRO_HOME_TV_IP adds one fixed address to try, for a TV whose Tizen does not report its own.
rm -rf dist/wgt dist/VetroHome.wgt; cp -r wgt dist/wgt
if [ -n "${VETRO_HOME_TV_IP:-}" ]; then
  [[ $VETRO_HOME_TV_IP =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "VETRO_HOME_TV_IP is not an IPv4 address"; exit 1; }
  sed -i "s/FALLBACK_IP = ''/FALLBACK_IP = '$VETRO_HOME_TV_IP'/" dist/wgt/loader.js
fi
sed -i "s/version=\"[0-9.]*\" viewmodes/version=\"$(python3 -c 'import json;print(json.load(open("shard/vetro-home/manifest.json"))["version"])')\" viewmodes/" dist/wgt/config.xml
(cd dist/wgt && zip -q -X -r "$ROOT/dist/VetroHome.wgt" config.xml index.html loader.js loader.css icon.png)
rm -rf dist/wgt
ls -la dist
