import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

test("mobile navigation exposes its control relationship and current route", async () => {
  const [header, menu, styles] = await Promise.all([
    readFile(new URL("../src/components/layout/Header.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/components/navigation/MobileMenu.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/global.css", import.meta.url), "utf8"),
  ]);

  assert.ok(header.includes('aria-label={t(mobileOpen ? "Close menu" : "Open menu")}'));
  assert.ok(header.includes('aria-controls="mobile-navigation"'));
  assert.ok(header.includes("aria-expanded={mobileOpen}"));
  assert.ok(header.includes("onClick={() => setMobileOpen((open) => !open)}"));
  assert.ok(menu.includes('id="mobile-navigation"'));
  assert.ok(menu.includes("<NavLink"));
  assert.ok(menu.includes('end={to === "/"}'));
  assert.ok(menu.includes("<CaretRight"));
  assert.ok(!menu.includes("ArrowUpRight"));
  assert.ok(!menu.includes("--menu-delay"));
  assert.match(styles, /\.mobile-menu__link\[aria-current="page"\][\s\S]*?font-weight:\s*600;/);
});

test("mobile navigation stays usable at short viewport heights and on narrow screens", async () => {
  const styles = await readFile(new URL("../src/styles/global.css", import.meta.url), "utf8");

  assert.match(styles, /height: 100dvh;/);
  assert.match(styles, /padding-right: max\(24px, env\(safe-area-inset-right\)\);/);
  assert.match(styles, /padding-left: max\(24px, env\(safe-area-inset-left\)\);/);
  assert.match(styles, /\.mobile-menu__panel\s*\{[^}]*display:\s*flex;[^}]*overflow:\s*hidden;/s);
  assert.match(styles, /\.mobile-menu__nav\s*\{[^}]*overflow-y:\s*auto;/s);
  assert.match(styles, /overscroll-behavior: contain;/);
  assert.match(styles, /@media \(max-width: 360px\)[\s\S]*?\.site-header__actions \{\s*gap: 4px;/);
  assert.match(styles, /\.site-header__menu-toggle,[\s\S]*?min-width: 44px/);
});

test("mobile navigation expands below the header using the same surface and is not a modal drawer", async () => {
  const [menu, styles, header] = await Promise.all([
    readFile(new URL("../src/components/navigation/MobileMenu.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/global.css", import.meta.url), "utf8"),
    readFile(new URL("../src/components/layout/Header.jsx", import.meta.url), "utf8"),
  ]);
  assert.ok(menu.includes('id="mobile-navigation"'));
  assert.ok(menu.includes("aria-hidden={!open}"));
  assert.ok(!menu.includes('role="dialog"'));
  assert.ok(!menu.includes("MC_mobileMenuDS_backdrop"));
  assert.match(styles, /\.MC_mobileMenuDS\s*\{[^}]*top:\s*80px;[^}]*background:\s*#151515;/s);
  assert.match(styles, /\.MC_mobileMenuDS--open\s*\{[^}]*max-height:\s*calc\(100dvh - 80px\);/s);
  assert.match(styles, /prefers-reduced-motion:\s*reduce/);
  assert.ok(header.includes('aria-label={t(mobileOpen ? "Close menu" : "Open menu")}'));
});

test("mobile layout defines consistent gutters, readable type, and touch-sized controls", async () => {
  const css = await readFile(new URL("../src/styles/global.css", import.meta.url), "utf8");
  assert.match(css, /--mobile-page-gutter:\s*clamp\(16px, 4\.5vw, 24px\)/);
  assert.match(css, /min-height:\s*var\(--mobile-control-size\)/);
  assert.match(css, /font-size:\s*16px/);
  assert.match(css, /width:\s*calc\(100% - \(var\(--mobile-page-gutter\) \* 2\)\)/);
  assert.match(css, /\.page-transition > \.container,[\s\S]*?box-sizing:\s*border-box;/);
  const mobilePassStart = css.indexOf("/* Mobile layout pass — scoped spacing; preserve page-specific layout and rhythm. */");
  const mobilePassEnd = css.indexOf("/* The mobile navigation is a continuation of the header, not a modal drawer. */", mobilePassStart);
  assert.ok(mobilePassStart >= 0 && mobilePassEnd > mobilePassStart);
  const mobilePass = css.slice(mobilePassStart, mobilePassEnd);
  assert.doesNotMatch(mobilePass, /\.container\s*\{[^}]*display:\s*block;[^}]*padding:\s*0;/s);
  assert.match(css, /\.studio-section\s*\{\s*padding-block:\s*clamp\(48px, 12vw, 56px\);/);
});


test("mobile home hero keeps full-screen artwork with compact game controls", async () => {
  const styles = await readFile(new URL("../src/styles/global.css", import.meta.url), "utf8");
  assert.match(styles, /\.home > \.studio-landing\.rs-hero\s*\{[^}]*min-height:\s*100svh;[^}]*height:\s*100svh;/s);
  assert.match(styles, /\.home > \.studio-landing\.rs-hero \.support-card\.support-contact-panel\s*\{[^}]*padding:\s*16px 18px;/s);
  assert.match(styles, /\.home > \.studio-landing\.rs-hero \.rs-hero__title\s*\{[^}]*font-size:\s*clamp\(24px, 6\.4vw, 30px\);/s);
  assert.match(styles, /\.home > \.studio-landing\.rs-hero \.game-hero__description\s*\{[^}]*-webkit-line-clamp:\s*2;/s);
  assert.match(styles, /\.home > \.studio-landing\.rs-hero \.support-card \.btn\s*\{[^}]*min-height:\s*38px;/s);
});


test("mobile account, language, and search panels share the navigation menu motion", async () => {
  const [header, search, styles] = await Promise.all([
    readFile(new URL("../src/components/layout/Header.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/components/search/SearchOverlay.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/global.css", import.meta.url), "utf8"),
  ]);

  assert.match(header, /MC_mobileUtilityMenu\$\{accountOpen \?/);
  assert.match(header, /MC_mobileUtilityMenu\$\{languageOpen \?/);
  assert.match(header, /aria-hidden=\{!accountOpen\}/);
  assert.match(header, /aria-hidden=\{!languageOpen\}/);
  assert.match(header, /inert=\{accountOpen \? undefined : ""\}/);
  assert.match(header, /inert=\{languageOpen \? undefined : ""\}/);
  assert.match(search, /search-overlay--closing/);
  assert.match(search, /setTimeout\(\(\) => setClosing\(false\), 240\)/);
  assert.match(styles, /\.site-header__account-wrap \.MC_mobileUtilityMenu--open\s*\{[^}]*max-height:\s*min\(560px, calc\(100dvh - 80px\)\);/s);
  assert.match(styles, /\.site-header__account-wrap \.MC_mobileUtilityMenu--open > a,[\s\S]*?animation:\s*ds-mobile-link-in 220ms both;/);
  assert.match(styles, /\.search-overlay\.search-overlay--closing\s*\{[^}]*animation:\s*ds-mobile-panel-exit 220ms ease-in both;/s);
  assert.match(styles, /@media \(min-width: 761px\)\s*\{[^}]*\.MC_mobileUtilityMenu:not\(\.MC_mobileUtilityMenu--open\)\s*\{[^}]*display:\s*none;/s);
});
