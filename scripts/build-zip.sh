#!/usr/bin/env bash
# Produces dist/ai-is-dark-magic.zip, ready to upload to the Chrome Web Store.
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
root="$(cd "$here/.." && pwd)"
cd "$root"

dist="$root/dist"
zip_path="$dist/ai-is-dark-magic.zip"

mkdir -p "$dist"
rm -f "$zip_path"

# Verify icons exist — hitting the Web Store without them is a common mistake.
for size in 16 48 128; do
  if [[ ! -f "icons/icon${size}.png" ]]; then
    echo "error: icons/icon${size}.png is missing. Run 'npm run icons' first." >&2
    exit 1
  fi
done

zip -r "$zip_path" \
  manifest.json \
  src \
  icons \
  LICENSE \
  README.md \
  -x "*.DS_Store" \
  -x "*/.*" >/dev/null

echo "wrote $zip_path"
unzip -l "$zip_path"
