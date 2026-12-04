import test from "node:test";
import assert from "node:assert/strict";
import { resolveSitePageKey } from "../src/utils/sitePageAccess.js";

test("all public page routes map to the admin page registry keys", () => {
  const cases = [
    ["/", "home"],
    ["/launcher", "launcher"],
    ["/games", "games"],
    ["/games/averna", "games"],
    ["/newswire", "newswire"],
    ["/newswire/an-update", "newswire"],
    ["/news", "newswire"],
    ["/videos", "videos"],
    ["/soundtracks", "soundtracks"],
    ["/new", "whatsnew"],
    ["/whatsnew", "whatsnew"],
    ["/whatsnew/1.1.0", "whatsnew"],
    ["/careers", "careers"],
    ["/careers/engineer", "careers"],
    ["/support", "support"],
    ["/about", "about"],
    ["/specialthanks", "specialthanks"],
    ["/search", "search"],
    ["/presskit", "presskit"],
    ["/privacy", "privacy"],
    ["/terms", "terms"],
    ["/cookies", "cookies"],
    ["/accessibility", "accessibility"],
    ["/wishlist", "wishlist"],
    ["/library", "library"],
    ["/account", "account"],
    ["/profile/player-one", "publicProfile"],
  ];
  for (const [path, expected] of cases) {
    assert.equal(resolveSitePageKey(path), expected, path);
  }
});

test("authentication and administrator routes are not treated as public content pages", () => {
  for (const path of [
    "/admin",
    "/admin/careers",
    "/login",
    "/register",
    "/verify-email",
    "/forgot-password",
    "/reset-password",
    "/itch-callback",
    "/newsletter/confirm",
    "/unknown",
  ]) {
    assert.equal(resolveSitePageKey(path), null, path);
  }
});

test("page paths are normalized without changing dynamic content routes", () => {
  assert.equal(resolveSitePageKey("/whatsnew/1.2.0/"), "whatsnew");
  assert.equal(resolveSitePageKey("/games/averna/"), "games");
  assert.equal(resolveSitePageKey("/profile/player-one/"), "publicProfile");
});
