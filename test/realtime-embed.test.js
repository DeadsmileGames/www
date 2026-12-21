import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

test("YouTube background player waits for both iframe and API readiness", async () => {
  const source = await readFile(
    new URL("../src/components/games/FeaturedHero.jsx", import.meta.url),
    "utf8",
  );

  assert.match(source, /function supportsPermissionPolicyFeature\(feature\)/);
  assert.match(source, /supportsPermissionPolicyFeature\("autoplay"\)/);
  assert.doesNotMatch(source, /iframe\.allow\s*=\s*["']autoplay;\s*encrypted-media/);
  assert.match(source, /iframe\.addEventListener\("load", onIframeLoad, \{ once: true \}\)/);
  assert.match(source, /!apiReady\s*\|\|\s*!iframeLoaded\s*\|\|\s*playerCreated/);
  assert.match(source, /origin: window\.location\.origin/);
});

test("RealtimeBridge does not reconnect on language changes or handle stale sockets", async () => {
  const source = await readFile(
    new URL("../src/services/RealtimeBridge.jsx", import.meta.url),
    "utf8",
  );

  assert.match(source, /const pushRef = useRef\(push\)/);
  assert.match(source, /const tRef = useRef\(t\)/);
  assert.match(source, /\}, \[status, user\?\.id\]\);/);
  assert.match(source, /const connection = new WebSocket\(apiUrl\.toString\(\)\)/);
  assert.match(source, /if \(socket !== connection\) return;/);
  assert.match(source, /if \(socket === connection\) connection\.close\(\)/);
});

test("API availability checks use only lightweight liveness and skip database-backed route probes", async () => {
  const source = await readFile(
    new URL("../src/app/ApiAvailabilityGate.jsx", import.meta.url),
    "utf8",
  );

  assert.match(source, /HEALTH_CHECK_INTERVAL = 5 \* 60_000/);
  assert.match(source, /API_BASE_URL\}\/health/);
  assert.doesNotMatch(source, /PUBLIC_API_PROBE_PATHS|PUBLIC_API_PROBE_INTERVAL/);
  assert.doesNotMatch(source, /games\?limit=1|platform\/events\?after=0/);
});

test("RealtimeBridge uses a lower-frequency fallback when WebSocket is unavailable", async () => {
  const source = await readFile(
    new URL("../src/services/RealtimeBridge.jsx", import.meta.url),
    "utf8",
  );

  assert.match(source, /const EVENT_POLL_INTERVAL = 60_000/);
  assert.match(source, /window\.setInterval\(\(\) => \{/);
  assert.match(source, /\}, EVENT_POLL_INTERVAL\)/);
});
