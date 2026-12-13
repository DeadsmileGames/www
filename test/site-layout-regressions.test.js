import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

test("the main content area fills at least the viewport height", async () => {
  const css = await readFile(new URL("../src/styles/global.css", import.meta.url), "utf8");
  assert.match(css, /main\s*\{\s*min-height:\s*100vh;\s*min-height:\s*100svh;/);
});

test("the About hero uses the requested neutral near-black background", async () => {
  const css = await readFile(new URL("../src/styles/global.css", import.meta.url), "utf8");
  const heroRules = css.match(/\.studio-page__hero\s*\{[^}]*\}/g) || [];
  assert.ok(heroRules.some((rule) => /background:\s*#090909\s*;/.test(rule)));
});

test("the launcher download action has platform-specific destinations and safe external-link attributes", async () => {
  const source = await readFile(new URL("../src/pages/Launcher.jsx", import.meta.url), "utf8");
  assert.match(source, /runtimePlatform === "windows"/);
  assert.match(source, /runtimePlatform === "android"/);
  assert.match(source, /runtimePlatform === "macos"/);
  assert.match(source, /runtimePlatform === "linux"/);
  assert.match(source, /https:\/\/github\.com\/DeadsmileGames\/mobile-app\/releases\/latest/);
  assert.match(source, /target="_blank"\s+rel="noopener noreferrer"/);
});

test("Minecraft adaptation uses Minecraft green and the shared login background", async () => {
  const css = await readFile(new URL("../src/styles/minecraft-site.css", import.meta.url), "utf8");
  assert.match(css, /--ds-brand-red:\s*#3c8527/);
  assert.match(css, /--mc-vanilla-green-5:\s*var\(--ds-brand-red\)/);
  assert.match(css, /--mc-core-green-1:\s*#a0e081/);
  assert.match(css, /backgroundLogin\.png/);
});

test("admin keeps its original design and uses the Minecraft main grid area", async () => {
  const source = await readFile(new URL("../src/components/admin/AdminComposer.jsx", import.meta.url), "utf8");
  assert.match(source, /className="account-page container"/);
  assert.match(source, /className="account-page__layout layout__main-container"/);
  assert.match(source, /className="account-page__content"/);
  assert.doesNotMatch(source, /admin-page__/);
});

test("support page exposes topic filtering and keeps the existing support endpoint", async () => {
  const source = await readFile(new URL("../src/pages/Support.jsx", import.meta.url), "utf8");
  assert.match(source, /api\.post\("\/support", form\)/);
  assert.match(source, /support-center__search/);
  assert.match(source, /support-center__topic-list/);
  assert.match(source, /support-center__accordion/);
});


test("Videos hero forces square Minecraft surfaces", async () => {
  const css = await readFile(new URL("../src/styles/minecraft-site.css", import.meta.url), "utf8");
  assert.match(css, /\.MC_appPage \.videos-rockstar-hero__layout \{[^}]*border-radius: 0;/s);
  assert.match(css, /\.MC_appPage \.videos-rockstar-hero__media \{[^}]*border-radius: 0;/s);
  assert.match(css, /\.MC_appPage \.videos-rockstar-hero__panel \{[^}]*border-radius: 0;/s);
});

test("Games listing uses the Minecraft listingF card layout with aligned actions", async () => {
  const css = await readFile(new URL("../src/styles/minecraft-site.css", import.meta.url), "utf8");
  assert.ok(css.includes(".MC_appPage.games-page .MC_listingF_container {"));
  assert.ok(css.includes(".MC_appPage.games-page .MC_listingF_dsActions {"));
  assert.ok(css.includes("grid-template-columns:repeat(2,minmax(0,1fr))"));
});

test("the Home videos section uses the off-black Minecraft surface", async () => {
  const css = await readFile(new URL("../src/styles/minecraft-site.css", import.meta.url), "utf8");
  assert.ok(css.includes(".MC_appPage .studio-videos { background: var(--mc-core-off-black); }"));
});

test("Account and Library use the Minecraft page frame and semantic listing structure", async () => {
  const account = await readFile(new URL("../src/pages/Account.jsx", import.meta.url), "utf8");
  const library = await readFile(new URL("../src/pages/Library.jsx", import.meta.url), "utf8");
  assert.ok(account.includes('className="account-page MC_Account_Page MC_appPage"'));
  assert.ok(account.includes('className="account-page__navigation"'));
  assert.ok(library.includes('className="library-page MC_appPage"'));
  assert.ok(library.includes('<ul className="library-page__grid MC_listingF MC_Deadsmile_MainGrid">'));
});

test("Soundtracks use grouped Minecraft sections and the off-black page surface", async () => {
  const source = await readFile(new URL("../src/pages/Soundtracks.jsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../src/styles/minecraft-site.css", import.meta.url), "utf8");
  assert.ok(source.includes('className="videos-page MC_appPage MC_SoundtracksPage"'));
  assert.ok(source.includes('className="soundtracks-game"'));
  assert.ok(css.includes(".MC_appPage.MC_SoundtracksPage .soundtracks-game"));
  assert.ok(css.includes("background:var(--mc-core-off-black)"));
});

test("Header account controls and menus have dedicated Minecraft styles", async () => {
  const css = await readFile(new URL("../src/styles/minecraft-site.css", import.meta.url), "utf8");
  assert.ok(css.includes(".MC_globalHeaderA .MC_globalHeaderA_accountGlyph {"));
  assert.ok(css.includes(".MC_globalHeaderA_accountMenu {"));
  assert.ok(css.includes(".MC_globalHeaderA_accountMenu[hidden]"));
});

test("Premiere and video player overlays use square Minecraft panels", async () => {
  const css = await readFile(new URL("../src/styles/minecraft-site.css", import.meta.url), "utf8");
  assert.ok(css.includes(".premiere-banner--fullscreen {"));
  assert.ok(css.includes(".video-overlay__player {"));
  assert.ok(css.includes(".video-overlay__related-tile {"));
});

test("Homepage editorial cards use consistent image proportions", async () => {
  const css = await readFile(new URL("../src/styles/minecraft-site.css", import.meta.url), "utf8");
  assert.ok(css.includes(".MC_Home_News .news-grid {"));
  assert.ok(css.includes(".MC_Home_News .news-tile>a:first-child img {"));
});


test("Beta loads its UX refinement sheet after the Minecraft site adapter", async () => {
  const source = await readFile(new URL("../src/main.jsx", import.meta.url), "utf8");
  assert.ok(source.indexOf("./styles/minecraft-site.css") < source.indexOf("./styles/beta-ux.css"));
});

test("Games catalogue uses wider cards and retains preorder countdown logic", async () => {
  const cover = await readFile(new URL("../src/components/games/GameCoverPanel.jsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../src/styles/beta-ux.css", import.meta.url), "utf8");
  assert.ok(cover.includes("MC_listingF_dsNewsLink"));
  assert.ok(cover.includes("preorderLocked"));
  assert.ok(css.includes(".MC_appPage.games-page .games-page__catalogue"));
  assert.ok(css.includes("grid-template-columns:repeat(3,minmax(0,1fr))"));
});

test("Game Details and Launcher share the structured Minecraft product hero", async () => {
  const product = await readFile(new URL("../src/components/games/ProductHero.jsx", import.meta.url), "utf8");
  const detail = await readFile(new URL("../src/pages/GameDetails.jsx", import.meta.url), "utf8");
  const launcher = await readFile(new URL("../src/pages/Launcher.jsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../src/styles/beta-ux.css", import.meta.url), "utf8");
  assert.ok(product.includes("MC_productHeroB_dsIdentity"));
  assert.ok(product.includes("MC_productHeroB_dsActions"));
  assert.ok(detail.includes("meta={game.genres || []}"));
  assert.ok(launcher.includes("launcher-page MC_Layout_PDP MC_appPage"));
  assert.ok(css.includes(".MC_productHeroB.MC_Deadsmile_Product"));
});

test("Account settings reuses the Admin navigation and section-panel layout", async () => {
  const account = await readFile(new URL("../src/pages/Account.jsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../src/styles/beta-ux.css", import.meta.url), "utf8");
  assert.ok(account.includes('className="account-page__header"'));
  assert.ok(account.includes('className="account-page__navigation"'));
  assert.ok(account.includes('className="account-page__panel"'));
  assert.ok(!account.includes("side-navigation"));
  assert.ok(css.includes("grid-template-columns: 205px minmax(0, 1fr)"));
  assert.ok(css.includes(".MC_appPage.account-page .account-page__navigation .account-nav-item.is-active"));
  assert.ok(css.includes(".MC_appPage.account-page .account-page__panel .account-block"));
  assert.ok(css.includes("position: static;"));
});

test("Support uses compact topic filters and removes duplicate quick-link cards", async () => {
  const source = await readFile(new URL("../src/pages/Support.jsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../src/styles/beta-ux.css", import.meta.url), "utf8");
  assert.ok(source.includes("support-center__emailLink"));
  assert.ok(source.includes("support-center__topic-list"));
  assert.ok(!source.includes("support-center__quick-links"));
  assert.ok(css.includes(".MC_appPage .support-center__columns"));
});

test("Home cards and mobile grids have dedicated proportions and breakpoints", async () => {
  const css = await readFile(new URL("../src/styles/beta-ux.css", import.meta.url), "utf8");
  assert.ok(css.includes(".MC_Home_Page .MC_Home_News .news-grid"));
  assert.ok(css.includes("@media(max-width:600px)"));
  assert.ok(css.includes("#root{min-width:0;overflow-x:clip}"));
});

test("Premiere and video drawers retain their existing content flow with Minecraft styling", async () => {
  const css = await readFile(new URL("../src/styles/beta-ux.css", import.meta.url), "utf8");
  assert.ok(css.includes(".premiere-banner--fullscreen .premiere-banner__expanded-content"));
  assert.ok(css.includes(".video-overlay__content"));
  assert.ok(css.includes(".video-overlay__description-layout--live"));
});
