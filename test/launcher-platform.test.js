import test from "node:test";
import assert from "node:assert/strict";
import { detectRuntimePlatform } from "../src/utils/launcherPlatform.js";

test("detects Windows from modern and legacy browser platform data", () => {
  assert.equal(detectRuntimePlatform({ userAgentDataPlatform: "Windows" }), "windows");
  assert.equal(detectRuntimePlatform({ platform: "Win32" }), "windows");
  assert.equal(detectRuntimePlatform({ userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" }), "windows");
});

test("detects Android before the Linux token in Android user agents", () => {
  assert.equal(detectRuntimePlatform({
    platform: "Linux armv8l",
    userAgent: "Mozilla/5.0 (Linux; Android 15; Pixel) AppleWebKit/537.36",
  }), "android");
  assert.equal(detectRuntimePlatform({ userAgentDataPlatform: "Android" }), "android");
});

test("detects macOS and Linux", () => {
  assert.equal(detectRuntimePlatform({ platform: "MacIntel" }), "macos");
  assert.equal(detectRuntimePlatform({ userAgentDataPlatform: "macOS" }), "macos");
  assert.equal(detectRuntimePlatform({ platform: "Linux x86_64" }), "linux");
});

test("returns unknown when browser platform information is unavailable", () => {
  assert.equal(detectRuntimePlatform(), "unknown");
  assert.equal(detectRuntimePlatform({ platform: "FreeBSD" }), "unknown");
});