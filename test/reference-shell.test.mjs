import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CACHE_NAME, STATIC_FILES } from "../shared/offline-cache.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("new reference modules are precached and the pages expose their switchers", () => {
  assert.equal(CACHE_NAME, "color-optics-v10");
  for (const file of [
    "shared/modular-jacks.mjs",
    "shared/fiber-link.mjs",
    "shared/low-voltage.mjs",
    "shared/reference-ui.mjs",
    "low-voltage-reference.html"
  ]) {
    assert.equal(STATIC_FILES.includes(`./${file}`), true, file);
  }

  const html = read("index.html");
  assert.match(html, /id="fiber-mode-color"/);
  assert.match(html, /id="fiber-mode-connectors"/);
  assert.match(html, /id="fiber-mode-loss"/);
  assert.match(html, /id="eth-mode-specs"/);
  assert.match(html, /id="eth-mode-rj45"/);
  assert.match(html, /id="eth-mode-rj11"/);
  assert.match(html, /id="page-7"/);
  assert.match(html, /id="lv-mode-access"/);
  assert.match(html, /id="lv-mode-drop"/);
  assert.match(html, /data-home-target="page-7"/);
  assert.match(html, /aria-label="Low Voltage"/);

  const script = read("script.js");
  const limits = script.slice(script.indexOf("const FREE_ACCESS_LIMITS"), script.indexOf("let currentAuthMode"));
  assert.match(limits, /freeReferenceSections:\s*\[[^\]]*rj45/);
  assert.match(limits, /wiegand/);
  assert.match(limits, /thermostat-basic/);
  assert.doesNotMatch(limits, /poe/);
  assert.match(script, /from "\.\/shared\/reference-ui\.mjs"/);
  assert.match(read("shared/offline-cache.mjs"), /shared\/reference-ui\.mjs/);
  assert.match(read("service-worker.js"), /offline-cache\.mjs/);
});
