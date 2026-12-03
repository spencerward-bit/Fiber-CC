import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { locateFiber } from "../shared/field-tools.mjs";
import { CACHE_NAME, STATIC_FILES } from "../shared/offline-cache.mjs";
import {
  DEFAULT_FIBER_STANDARD,
  FIBER_STANDARDS,
  FIBER_SWATCHES,
  colorForPosition,
  getFiberStandard,
  resolveFiberLookup,
} from "../shared/fiber-standards.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const SEQUENCES = {
  "tia-598": ["Blue", "Orange", "Green", "Brown", "Slate", "White", "Red", "Black", "Yellow", "Violet", "Rose", "Aqua"],
  "din-vde-0888": ["Red", "Green", "Blue", "Yellow", "White", "Grey", "Brown", "Violet", "Turquoise", "Black", "Orange", "Pink"],
  openreach: ["Blue", "Orange", "Green", "Red", "Grey", "Yellow", "Brown", "Violet", "Black", "White", "Pink", "Turquoise"],
  "ft-orange": ["Red", "Blue", "Green", "Yellow", "Violet", "White", "Orange", "Grey", "Brown", "Black", "Turquoise", "Pink"],
  swisscom: ["Red", "Green", "Yellow", "Blue", "White", "Violet", "Orange", "Black", "Grey", "Brown", "Pink", "Turquoise"],
  "fin-2012": ["Blue", "White", "Yellow", "Green", "Grey", "Orange", "Brown", "Turquoise", "Black", "Violet", "Pink", "Red"],
};

function channel(hex, index) {
  const value = parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16) / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  return (0.2126 * channel(hex, 0)) + (0.7152 * channel(hex, 1)) + (0.0722 * channel(hex, 2));
}

function contrast(foreground, background) {
  const lighter = Math.max(luminance(foreground), luminance(background));
  const darker = Math.min(luminance(foreground), luminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

test("six standards each use 12 unique accessible colors", () => {
  assert.equal(DEFAULT_FIBER_STANDARD, "tia-598");
  assert.equal(FIBER_STANDARDS.length, 6);
  assert.equal(getFiberStandard("missing").id, "tia-598");

  for (const standard of FIBER_STANDARDS) {
    assert.equal(standard.colors.length, 12, standard.id);
    assert.equal(new Set(standard.colors).size, 12, standard.id);
    assert.deepEqual(standard.colors, SEQUENCES[standard.id], standard.id);
    assert.match(standard.note, /\S/);
    assert.equal(standard.note.includes("\n"), false, standard.id);
    for (const name of standard.colors) {
      const swatch = FIBER_SWATCHES[name];
      assert.ok(swatch, name);
      assert.match(swatch.hex, /^#[0-9A-F]{6}$/);
      assert.ok(contrast(swatch.hex, swatch.ink) >= 4.5, `${name} ${contrast(swatch.hex, swatch.ink).toFixed(2)}`);
    }
  }
});

test("ring slots and tube colors follow the active standard", () => {
  const din = getFiberStandard("din-vde-0888");
  assert.equal(colorForPosition(din, 1, "fiber").name, "Red");
  assert.equal(colorForPosition(din, 13, "fiber").name, "Red");
  assert.equal(colorForPosition(din, 13, "fiber").cycle, 1);
  assert.equal(colorForPosition(din, 13, "tube").name, "Red");
  assert.equal(colorForPosition(din, 22, "fiber").name, "Natural");
  assert.equal(colorForPosition(din, 22, "tube").name, "Natural");
  assert.equal(colorForPosition(din, 25, "fiber").name, "Red");
  assert.equal(colorForPosition(din, 25, "fiber").cycle, 2);
  assert.equal(colorForPosition(din, 34, "fiber").name, "Natural");

  const swisscom = getFiberStandard("swisscom");
  assert.equal(colorForPosition(swisscom, 1, "tube").name, "Red");
  assert.equal(colorForPosition(swisscom, 20, "fiber").name, "Natural");
  assert.equal(colorForPosition(swisscom, 8, "fiber").name, "Black");

  const fin = getFiberStandard("fin-2012");
  assert.equal(colorForPosition(fin, 8, "fiber").name, "Turquoise");
  assert.equal(colorForPosition(fin, 21, "fiber").name, "Natural");
  assert.equal(colorForPosition(fin, 21, "tube").name, "Natural");

  const openreach = getFiberStandard("openreach");
  assert.equal(colorForPosition(openreach, 4, "fiber").name, "Red");
  assert.equal(colorForPosition(openreach, 21, "fiber").name, "Black");
  assert.equal(colorForPosition(openreach, 21, "fiber").cycle, 1);
  assert.equal(colorForPosition(openreach, 1, "tube").name, "Blue");

  const orange = getFiberStandard("ft-orange");
  assert.equal(colorForPosition(orange, 10, "fiber").name, "Black");
  assert.equal(colorForPosition(orange, 10, "tube").name, "Light Green");
  assert.equal(colorForPosition(orange, 22, "fiber").name, "Black");
  assert.equal(colorForPosition(orange, 22, "tube").name, "Light Green");
  assert.equal(colorForPosition(orange, 22, "tube").cycle, 1);
  assert.equal(colorForPosition(orange, 1, "fiber").name, "Red");

  const tia = getFiberStandard("tia-598");
  assert.equal(colorForPosition(tia, 1, "fiber").name, "Blue");
  assert.equal(colorForPosition(tia, 13, "tube").name, "Blue");
  assert.equal(colorForPosition(tia, 20, "fiber").name, "Black");
  assert.equal(colorForPosition(tia, 20, "fiber").cycle, 1);
  assert.equal(tia.allowsRibbon16, true);
  assert.equal(din.allowsRibbon16, false);
  assert.equal(colorForPosition(tia, 0, "fiber"), null);
});

test("fiber lookup resolves tubes and colors through 864", () => {
  for (const standard of FIBER_STANDARDS) {
    for (let total = 1; total <= 864; total += 1) {
      const hit = resolveFiberLookup(standard, total, 12);
      const located = locateFiber(total, 12);
      assert.equal(hit.tube, located.tube, `${standard.id} ${total}`);
      assert.equal(hit.fiber, located.fiber, `${standard.id} ${total}`);
      assert.equal(hit.tubeColor.name, colorForPosition(standard, hit.tube, "tube").name);
      assert.equal(hit.fiberColor.name, colorForPosition(standard, hit.fiber, "fiber").name);
      assert.ok(hit.tubeColor.hex);
      assert.ok(hit.fiberColor.hex);
    }
  }

  const packed = resolveFiberLookup("din-vde-0888", 13, 24);
  assert.deepEqual({ tube: packed.tube, fiber: packed.fiber, color: packed.fiberColor.name }, {
    tube: 1,
    fiber: 13,
    color: "Red",
  });
  assert.equal(packed.fiberColor.cycle, 1);
  assert.equal(packed.tubeColor.name, "Red");

  const last = resolveFiberLookup("openreach", 864, 12);
  assert.equal(last.tube, 72);
  assert.equal(last.fiber, 12);
  assert.equal(last.fiberColor.name, "Turquoise");
  assert.equal(resolveFiberLookup("tia-598", 0, 12), null);
});

test("standards are cached offline and stay inside the free 48ct cap", () => {
  assert.equal(CACHE_NAME, "color-optics-v10");
  assert.equal(STATIC_FILES.includes("./shared/fiber-standards.mjs"), true);
  assert.match(read("service-worker.js"), /offline-cache\.mjs/);
  assert.match(read("service-worker.js"), /color-optics-v10/);

  const html = read("index.html");
  const script = read("script.js");
  assert.match(html, /id="fiber-standard"/);
  assert.match(script, /from "\.\/shared\/fiber-standards\.mjs"/);
  assert.match(script, /fiberStandard/);
  assert.match(script, /maxFiberCable: 48/);
  assert.doesNotMatch(script, /standardRequiresPremium|premiumStandards/);
  assert.match(html, /European standards/);
  assert.match(read("shared/billing-policy.mjs"), /European standards/);
});
