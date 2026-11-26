#!/usr/bin/env bash
# Generate → download → cut out → optimise, for one batch of assets.
#
#   ./scripts/fetch-assets.sh <args.json> <target-dir> [cutout ...]
#
# Every name listed in <args.json> requests[].output_file that also appears in
# the cutout list gets a transparent background.
set -euo pipefail

ARGS_FILE="$1"
TARGET_DIR="$2"
shift 2
CUTOUTS=("$@")

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
mkdir -p "$TARGET_DIR"

jq() { python3 -c "import sys,json;d=json.load(sys.stdin);print($1)"; }

echo "→ generating"
RESULT=$(mcode-tools connector call connector__matrix__generate_image --args-file "$ARGS_FILE" 2>/dev/null)
echo "$RESULT" | jq 'd["summary"]'

RAW_DIR="$(mktemp -d)"
trap 'rm -rf "$RAW_DIR"' EXIT

# map file_name → node_id
echo "$RESULT" | python3 -c '
import sys, json
d = json.load(sys.stdin)
for it in d.get("success_items", []):
    print(it["file_name"], it["node_id"])
' > "$RAW_DIR/index.txt"

is_cutout() {
  local name="$1"
  for c in "${CUTOUTS[@]:-}"; do
    [ "$c" = "$name" ] && return 0
  done
  return 1
}

while read -r fname nid; do
  [ -z "$fname" ] && continue
  echo "→ $fname"
  url=$(mcode-tools get_asset_url "$nid" 2>/dev/null | jq 'd["download_url"]')
  raw="$RAW_DIR/$fname"
  curl -sL "$url" -o "$raw"

  if is_cutout "$fname"; then
    tmp=$(mcode-tools upload_temp_url "$raw" 2>/dev/null | jq 'd["temp_url"]')
    cnid=$(mcode-tools connector call connector__matrix__remove_image_background \
      --args "{\"image_url\":\"$tmp\"}" 2>/dev/null | jq 'd["node_id"]')
    curl_url=$(mcode-tools get_asset_url "$cnid" 2>/dev/null | jq 'd["download_url"]')
    curl -sL "$curl_url" -o "$TARGET_DIR/$fname"
  else
    cp "$raw" "$TARGET_DIR/$fname"
  fi
done < "$RAW_DIR/index.txt"

echo "→ done"
ls -la "$TARGET_DIR"
