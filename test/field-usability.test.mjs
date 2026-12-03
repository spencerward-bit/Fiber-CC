import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { CACHE_NAME, STATIC_FILES } from "../shared/offline-cache.mjs";
import {
  FIBER_PRESETS,
  classifyFiberPreset,
  clearUnpinned,
  describeFiberDetail,
  describePairDetail,
  describeRibbonMarks,
  fiberEdgeClass,
  locateFiber,
  rememberLookup,
  togglePin,
  tracerPattern,
} from "../shared/field-tools.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("offline cache lists the field shell and bumps the version", () => {
  assert.equal(CACHE_NAME, "color-optics-v10");
  assert.equal(read("service-worker.js").includes("color-optics-v7"), false);
  assert.match(read("service-worker.js"), /from "\.\/shared\/offline-cache\.mjs"/);
  assert.match(read("index.html"), /type: "module"/);

  const required = [
    "index.html",
    "style.css",
    "script.js",
    "shared/billing-policy.mjs",
    "shared/native-auth.mjs",
    "shared/field-tools.mjs",
    "shared/twisted-pair.mjs",
    "shared/modular-jacks.mjs",
    "shared/fiber-link.mjs",
    "shared/fiber-standards.mjs",
    "shared/low-voltage.mjs",
    "shared/reference-ui.mjs",
    "shared/offline-cache.mjs",
    "manifest.json",
    "icon-192.png",
    "icon-512.png",
    "icon-maskable-192.png",
    "icon-maskable-512.png",
    "fiber-color-code.html",
    "twisted-pair-color-code.html",
    "ethernet-reference.html",
    "coax-reference.html",
    "low-voltage-reference.html",
    "terms.html",
    "privacy.html",
    "delete-account.html",
  ];

  for (const file of required) {
    assert.equal(STATIC_FILES.includes(`./${file}`), true, file);
    assert.equal(existsSync(new URL(`../${file}`, import.meta.url)), true, file);
  }
});

test("account screen is the only login form and reset sits with sign in", () => {
  const html = read("index.html");
  assert.equal(html.includes('id="auth-modal"'), false);
  assert.equal(html.includes('id="auth-form"'), false);
  assert.equal((html.match(/id="account-auth-form"/g) || []).length, 1);

  const formStart = html.indexOf('<form id="account-auth-form"');
  const form = html.slice(formStart, html.indexOf("</form>", formStart));
  const signIn = form.indexOf('id="account-auth-submit-btn"');
  const forgot = form.indexOf('id="account-reset-password-btn"');
  assert.ok(signIn > -1 && forgot > signIn);
  assert.match(form, /Forgot password/);
  assert.match(form, /class="auth-submit-row"/);

  const account = html.slice(html.indexOf('id="page-6"'), html.indexOf('id="page-1"'));
  assert.match(account, /class="account-subscription-actions web-billing-only"/);
  assert.match(account, /id="account-delete-panel"/);
  assert.match(html, /data-native-app/);
  assert.match(read("script.js"), /setCurrentPage\("page-6"\)/);
  assert.doesNotMatch(read("script.js"), /getElementById\("auth-modal"\)/);
});

test("free cable presets stay inside FREE_ACCESS_LIMITS", () => {
  const html = read("index.html");
  const found = [...html.matchAll(/data-fiber-preset="(\d+)"/g)].map(match => Number(match[1]));
  assert.deepEqual(found, FIBER_PRESETS);

  const freeAllowed = [12, 24, 48];
  for (const size of FIBER_PRESETS) {
    const state = classifyFiberPreset(size, { allowedSizes: freeAllowed, sequenceFits: true });
    assert.equal(state.allowed, size <= 48, String(size));
    assert.equal(state.premiumLocked, size > 48, String(size));
  }

  const tooSmallForRibbon = classifyFiberPreset(12, {
    allowedSizes: freeAllowed,
    sequenceFits: false,
  });
  assert.equal(tooSmallForRibbon.allowed, false);
  assert.equal(tooSmallForRibbon.sequenceLocked, true);
  assert.equal(tooSmallForRibbon.premiumLocked, false);

  const client = read("script.js");
  assert.match(client, /classifyFiberPreset\(/);
  assert.match(client, /FREE_ACCESS_LIMITS\.maxFiberCable/);
  assert.match(client, /showFiberLimit\(/);
});

test("tracers, ribbon marks, and info details stay explicit", () => {
  assert.equal(tracerPattern(1, 12).label, "Solid");
  assert.equal(tracerPattern(13, 12).id, "ring");
  assert.equal(tracerPattern(25, 12).label, "Double ring");
  assert.equal(tracerPattern(37, 12).id, "dashed");
  assert.equal(tracerPattern(2, 25).label, "Solid");
  assert.equal(fiberEdgeClass("White"), "edge-ink");
  assert.equal(fiberEdgeClass("Yellow"), "edge-ink");
  assert.equal(fiberEdgeClass("Aqua"), "edge-ink");
  assert.equal(fiberEdgeClass("Slate"), "edge-paper");
  assert.equal(fiberEdgeClass("Black"), "edge-paper");
  assert.deepEqual(locateFiber(157, 12), { tube: 14, fiber: 1 });

  const fiber = describeFiberDetail({
    total: 157,
    tube: 14,
    fiber: 1,
    tubeColor: "Orange",
    fiberColor: "Blue",
    tubePattern: tracerPattern(14, 12).label,
    fiberPattern: tracerPattern(1, 12).label,
    ribbonMarks: describeRibbonMarks(14),
    unitLabel: "Tube",
  });
  assert.equal(fiber.title, "Fiber 157");
  assert.equal(fiber.rows[0].value, "14 · Orange · Single ring");
  assert.equal(fiber.rows[1].value, "1 · Blue · Solid");
  assert.equal(fiber.rows[2].label, "Ribbon marks");
  assert.equal(fiber.rows[2].value, "2 blocks · 4 lines");

  const pair = describePairDetail({
    total: 26,
    binder: 2,
    pair: 1,
    binderLabel: "White/Orange",
    binderPattern: tracerPattern(2, 25).label,
    tipLabel: "White/Blue stripe",
    ringLabel: "Blue solid",
  });
  assert.equal(pair.title, "Pair 26");
  assert.equal(pair.rows[0].value, "2 · White/Orange · Solid");
  assert.match(pair.rows[1].value, /Tip White\/Blue stripe/);
  assert.match(pair.rows[1].value, /Ring Blue solid/);
});

test("recent lookups keep pins and stay within five", () => {
  let items = [];
  for (const total of [1, 2, 3, 4, 5, 6]) {
    items = rememberLookup(items, { id: `fiber:${total}`, total, label: String(total) }, 5);
  }
  assert.deepEqual(items.map(item => item.total), [6, 5, 4, 3, 2]);

  items = togglePin(items, "fiber:2");
  items = rememberLookup(items, { id: "fiber:7", total: 7, label: "7" }, 5);
  assert.equal(items.length, 5);
  assert.equal(items.some(item => item.id === "fiber:2" && item.pinned), true);

  const pinned = [1, 2, 3, 4, 5].map(total => ({ id: `fiber:${total}`, total, pinned: true }));
  assert.deepEqual(
    rememberLookup(pinned, { id: "fiber:9", total: 9, label: "9" }, 5).map(item => item.id),
    pinned.map(item => item.id),
  );
  const revisited = rememberLookup(pinned, { id: "fiber:1", total: 1, pinned: false }, 5);
  assert.equal(revisited[0].id, "fiber:1");
  assert.equal(revisited[0].pinned, true);
  assert.deepEqual(clearUnpinned(revisited).map(item => item.id), ["fiber:1", "fiber:2", "fiber:3", "fiber:4", "fiber:5"]);
});

test("sunlight theme is stored locally without a new user_settings column", () => {
  const client = read("script.js");
  const schema = read("supabase-schema.sql");
  assert.match(client, /colorOpticsTheme/);
  assert.match(client, /theme: document\.documentElement\.dataset\.theme === "sunlight" \? "sunlight" : "dark"/);
  assert.match(client, /\.from\("user_settings"\)\s*\.upsert/);
  assert.match(schema, /state jsonb not null default '\{\}'::jsonb/);
  assert.doesNotMatch(schema, /add column[^\n]*theme/i);
  assert.match(read("style.css"), /html\[data-theme="sunlight"\]/);
  assert.match(read("index.html"), /id="theme-toggle"/);
  assert.match(read("index.html"), /id="offline-status"/);
  assert.match(client, /Ready offline/);
});
