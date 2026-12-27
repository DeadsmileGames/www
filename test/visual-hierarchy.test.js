import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("global visual hierarchy and brand system use shared responsive tokens", async () => {
  const [entry, hierarchy, menuStyles, brandStyles] = await Promise.all([
    readFile(new URL("../src/main.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/hierarchy.css", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/header-utility-width.css", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/brand-colors.css", import.meta.url), "utf8"),
  ]);

  assert.match(entry, /\.\/styles\/hierarchy\.css/);
  assert.match(entry, /\.\/styles\/header-utility-width\.css/);
  assert.match(entry, /\.\/styles\/brand-colors\.css/);
  assert.match(hierarchy, /--ds-type-h1:/);
  assert.match(hierarchy, /--ds-type-h2:/);
  assert.match(hierarchy, /--ds-section-space:/);
  assert.match(hierarchy, /@media \(max-width: 760px\)/);
  assert.match(hierarchy, /text-wrap: balance/);
  assert.match(hierarchy, /max-width: var\(--ds-reading-width\)/);
  assert.match(menuStyles, /width: 100%/);
  assert.match(menuStyles, /max-width: none/);

  // The brand palette must feed the legacy semantic tokens used across existing pages.
  assert.match(brandStyles, /--color-background-alt: var\(--ds-charcoal\)/);
  assert.match(brandStyles, /--color-surface: var\(--ds-surface\)/);
  assert.match(brandStyles, /--color-accent: var\(--ds-red\)/);
  assert.match(brandStyles, /--ds-wine:/);
  assert.match(brandStyles, /--ds-red-hover:/);

  // Global component coverage and explicit component specificity prevent regressions
  // caused by :where() zero-specificity overrides.
  assert.match(brandStyles, /\.site-header__link\.is-active/);
  assert.match(brandStyles, /\.btn--primary:hover/);
  assert.match(brandStyles, /\.studio-game-strip/);
  assert.match(brandStyles, /\.game-meta/);
  assert.match(brandStyles, /input\[type="checkbox"\]/);
  assert.match(brandStyles, /:focus-visible/);
  assert.match(brandStyles, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(brandStyles, /:where\(/);
});
