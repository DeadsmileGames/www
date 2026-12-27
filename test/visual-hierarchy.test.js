import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("global visual hierarchy uses shared responsive type and spacing tokens", async () => {
  const [entry, styles, menuStyles, brandStyles] = await Promise.all([
    readFile(new URL("../src/main.jsx", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/hierarchy.css", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/header-utility-width.css", import.meta.url), "utf8"),
    readFile(new URL("../src/styles/brand-colors.css", import.meta.url), "utf8"),
  ]);

  assert.match(entry, /\.\/styles\/hierarchy\.css/);
  assert.match(entry, /\.\/styles\/header-utility-width\.css/);
  assert.match(styles, /--ds-type-h1:/);
  assert.match(styles, /--ds-type-h2:/);
  assert.match(styles, /--ds-section-space:/);
  assert.match(styles, /@media \(max-width: 760px\)/);
  assert.match(styles, /text-wrap: balance/);
  assert.match(styles, /max-width: var\(--ds-reading-width\)/);
  assert.match(menuStyles, /width: 100%/);
  assert.match(menuStyles, /max-width: none/);
  assert.match(entry, /\.\/styles\/brand-colors\.css/);
  assert.match(brandStyles, /--ds-color-red:/);
  assert.match(brandStyles, /--ds-color-wine:/);
  assert.match(brandStyles, /\.btn--primary/);
  assert.match(brandStyles, /\.section-heading h2::after/);
});
