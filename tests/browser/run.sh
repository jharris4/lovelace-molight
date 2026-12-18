#!/usr/bin/env bash
# The browser test against a temporary Home Assistant. Needs Docker, and npm ci and npm run build first.
# With SCREENSHOTS set, it takes the README's pictures instead of testing.
# HA_VERSION picks the Home Assistant release; "minimum" is the one hacs.json declares, and "beta"
# the next release while it is in beta.
set -Eeuo pipefail
cd "$(dirname "$0")/../.."

HA_VERSION="${HA_VERSION:-2026.12.2}"
if [ "$HA_VERSION" = minimum ]; then
    HA_VERSION="$(node -p 'require("./hacs.json").homeassistant')"
fi
PLAYWRIGHT_VERSION="$(node -p 'require("./package.json").devDependencies["@playwright/test"]')"
NAME="lovelace-molight-test-$$"
RUN="$(mktemp -d "${TMPDIR:-/tmp}/lovelace-molight-test.XXXXXX")"
OUT="$PWD/test-results"

cleanup() {
    status=$?
    set +e
    if [ "$status" -ne 0 ]; then
        mkdir -p "$OUT"
        docker logs "$NAME" > "$OUT/home-assistant.log" 2>&1
        echo "Failure screenshots and logs are in $OUT"
    fi
    # Home Assistant writes its files as root on a Linux host.
    docker exec "$NAME" find /config -mindepth 1 -delete >/dev/null 2>&1
    docker rm -f "$NAME" >/dev/null 2>&1
    rm -rf "${RUN:?}"
    exit "$status"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

rm -rf "${OUT:?}"
mkdir -p "$OUT"
cp -R tests/browser/config "$RUN/config"
mkdir "$RUN/config/www"
cp dist/molight.js "$RUN/config/www/"

IMAGE="ghcr.io/home-assistant/home-assistant:$HA_VERSION"
# "beta" moves, so a copy from an earlier run can be an old release.
if [ "$HA_VERSION" = beta ]; then
    docker pull -q "$IMAGE" >/dev/null
fi

echo "Starting Home Assistant $HA_VERSION..."
docker run -d --name "$NAME" -v "$RUN/config:/config" "$IMAGE" >/dev/null
docker run --rm --network "container:$NAME" -v "$PWD:/work:ro" -v "$OUT:/out" -w /work \
    -e SCREENSHOTS="${SCREENSHOTS:-}" \
    "mcr.microsoft.com/playwright:v$PLAYWRIGHT_VERSION-noble" bash -c '
        for _ in $(seq 1 90); do
            curl -sf -o /dev/null http://127.0.0.1:8123/manifest.json && break
            sleep 2
        done
        npx playwright test --config tests/browser/playwright.config.ts'
if [ -n "${SCREENSHOTS:-}" ]; then
    cp "$OUT"/*.png images/
    echo "The pictures are in images/."
fi
rm -rf "${OUT:?}"
echo "Passed on Home Assistant $HA_VERSION."
