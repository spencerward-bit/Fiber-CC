import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  BINDERS_PER_SUPER_UNIT,
  BLOCK_110_NOTES,
  BLOCK_66_NOTES,
  describePicPairDetail,
  getBinderColors,
  getBlock110Pairs,
  getBlock66Pairs,
  getPairColors,
  locatePair,
  superUnitsForPairs,
} from "../shared/twisted-pair.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("ring wires are banded Minor/Major, not a plain solid color", () => {
  const first = getPairColors(1);
  assert.equal(first.tipLabel, "White/Blue");
  assert.equal(first.ringLabel, "Blue/White");
  assert.equal(first.tipBase, "White");
  assert.equal(first.tipStripe, "Blue");
  assert.equal(first.ringBase, "Blue");
  assert.equal(first.ringStripe, "White");

  const sixth = getPairColors(6);
  assert.equal(sixth.tipLabel, "Red/Blue");
  assert.equal(sixth.ringLabel, "Blue/Red");

  const last = getPairColors(25);
  assert.equal(last.tipLabel, "Violet/Slate");
  assert.equal(last.ringLabel, "Slate/Violet");

  for (let pair = 1; pair <= 25; pair += 1) {
    const colors = getPairColors(pair);
    assert.equal(colors.tipLabel, `${colors.major}/${colors.minor}`);
    assert.equal(colors.ringLabel, `${colors.minor}/${colors.major}`);
    assert.equal(colors.tipBase, colors.major);
    assert.equal(colors.tipStripe, colors.minor);
    assert.equal(colors.ringBase, colors.minor);
    assert.equal(colors.ringStripe, colors.major);
    assert.notEqual(colors.ringLabel, colors.minor);
    assert.doesNotMatch(`${colors.tipLabel} ${colors.ringLabel}`, /solid/i);
  }
});

test("600-pair super-units skip Violet/Slate and restart each 600 pairs", () => {
  assert.equal(getBinderColors(1).label, "White/Blue");
  assert.equal(getBinderColors(24).label, "Violet/Brown");
  assert.equal(getBinderColors(25).label, "Violet/Slate");
  assert.equal(BINDERS_PER_SUPER_UNIT, 24);

  const pair600 = locatePair(600);
  assert.equal(pair600.superUnitNumber, 1);
  assert.equal(pair600.superUnitColor, "White");
  assert.equal(pair600.binderInSuper, 24);
  assert.equal(pair600.overallBinder, 24);
  assert.equal(pair600.binderLabel, "Violet/Brown");
  assert.equal(pair600.pair, 25);

  const pair601 = locatePair(601);
  assert.equal(pair601.superUnitNumber, 2);
  assert.equal(pair601.superUnitColor, "Red");
  assert.equal(pair601.binderInSuper, 1);
  assert.equal(pair601.overallBinder, 25);
  assert.equal(pair601.binderLabel, "White/Blue");
  assert.equal(pair601.pair, 1);
  assert.equal(pair601.tipLabel, "White/Blue");
  assert.equal(pair601.ringLabel, "Blue/White");

  const pair900 = locatePair(900);
  assert.equal(pair900.superUnitNumber, 2);
  assert.equal(pair900.superUnitColor, "Red");
  assert.equal(pair900.binderInSuper, 12);
  assert.equal(pair900.overallBinder, 36);
  assert.equal(pair900.binderLabel, "Black/Orange");
  assert.equal(pair900.pair, 25);
  assert.equal(pair900.tipLabel, "Violet/Slate");
  assert.equal(pair900.ringLabel, "Slate/Violet");

  const pair1201 = locatePair(1201);
  assert.equal(pair1201.superUnitNumber, 3);
  assert.equal(pair1201.superUnitColor, "Black");
  assert.equal(pair1201.binderInSuper, 1);
  assert.equal(pair1201.overallBinder, 49);
  assert.equal(pair1201.binderLabel, "White/Blue");
  assert.equal(pair1201.pair, 1);
  assert.equal(pair1201.tipLabel, "White/Blue");
  assert.equal(pair1201.ringLabel, "Blue/White");

  const pair3600 = locatePair(3600);
  assert.equal(pair3600.superUnitNumber, 6);
  assert.equal(pair3600.superUnitColor, "Blue");
  assert.equal(pair3600.binderInSuper, 24);
  assert.equal(pair3600.overallBinder, 144);
  assert.equal(pair3600.binderLabel, "Violet/Brown");
  assert.equal(pair3600.pair, 25);
  assert.equal(pair3600.tipLabel, "Violet/Slate");
  assert.equal(pair3600.ringLabel, "Slate/Violet");

  for (let total = 25; total <= 3600; total += 25) {
    const location = locatePair(total);
    assert.notEqual(location.binderLabel, "Violet/Slate");
    assert.ok(location.binderInSuper >= 1 && location.binderInSuper <= 24);
  }
});

test("cable sizes group binders into the standard super-units", () => {
  assert.deepEqual(superUnitsForPairs(900), [
    {
      number: 1,
      color: "White",
      binderStart: 1,
      binderCount: 24,
      pairStart: 1,
      pairEnd: 600,
    },
    {
      number: 2,
      color: "Red",
      binderStart: 25,
      binderCount: 12,
      pairStart: 601,
      pairEnd: 900,
    },
  ]);

  assert.deepEqual(
    superUnitsForPairs(3600).map(unit => [unit.number, unit.color, unit.binderCount, unit.pairStart, unit.pairEnd]),
    [
      [1, "White", 24, 1, 600],
      [2, "Red", 24, 601, 1200],
      [3, "Black", 24, 1201, 1800],
      [4, "Yellow", 24, 1801, 2400],
      [5, "Violet", 24, 2401, 3000],
      [6, "Blue", 24, 3001, 3600],
    ],
  );
  assert.equal(superUnitsForPairs(1200).length, 2);
  assert.equal(superUnitsForPairs(1800).length, 3);
  assert.equal(superUnitsForPairs(2400).length, 4);
  assert.equal(superUnitsForPairs(50).length, 1);
  assert.equal(superUnitsForPairs(50)[0].binderCount, 2);
});

test("pair lookup copy names the super-unit, both binder numbers, and banded tip and ring", () => {
  const detail = describePicPairDetail(locatePair(1201), { showSuperUnit: true });
  assert.equal(detail.title, "Pair 1201");
  assert.equal(detail.rows.find(row => row.label === "Super-Unit").value, "3 · Black");
  assert.equal(
    detail.rows.find(row => row.label === "Binder").value,
    "1 in super-unit · 49 overall · White/Blue",
  );
  assert.equal(detail.rows.find(row => row.label === "Pair #").value, "1");
  assert.equal(detail.rows.find(row => row.label === "Total Pair #").value, "1201");
  assert.equal(detail.rows.find(row => row.label === "Tip").value, "White/Blue");
  assert.equal(detail.rows.find(row => row.label === "Ring").value, "Blue/White");
  assert.doesNotMatch(detail.rows.map(row => row.value).join(" "), /solid/i);

  const small = describePicPairDetail(locatePair(26), { showSuperUnit: false });
  assert.equal(small.rows.find(row => row.label === "Binder").value, "2 · White/Orange");
  assert.equal(small.rows.find(row => row.label === "Tip").value, "White/Blue");
  assert.equal(small.rows.find(row => row.label === "Ring").value, "Blue/White");
  assert.equal(small.rows.some(row => row.label === "Super-Unit"), false);
});

test("66 block puts tip on odd rows and ring on even rows", () => {
  const pairs = getBlock66Pairs();
  assert.equal(pairs.length, 25);
  assert.equal(pairs[0].tipRow, 1);
  assert.equal(pairs[0].ringRow, 2);
  assert.equal(pairs[0].tipLabel, "White/Blue");
  assert.equal(pairs[0].ringLabel, "Blue/White");
  assert.equal(pairs[24].pair, 25);
  assert.equal(pairs[24].tipRow, 49);
  assert.equal(pairs[24].ringRow, 50);
  assert.equal(pairs[24].tipLabel, "Violet/Slate");
  assert.equal(pairs[24].ringLabel, "Slate/Violet");

  for (const entry of pairs) {
    assert.equal(entry.tipRow % 2, 1);
    assert.equal(entry.ringRow, entry.tipRow + 1);
    assert.equal(entry.ringLabel, `${entry.minor}/${entry.major}`);
  }

  const notes = BLOCK_66_NOTES.join(" ");
  assert.match(notes, /M1-50/);
  assert.match(notes, /split/i);
  assert.match(notes, /non-split/i);
  assert.match(notes, /bridging clip/i);
});

test("110 block lays 25 pairs out as five groups of tip then ring", () => {
  const pairs = getBlock110Pairs();
  assert.equal(pairs.length, 25);
  assert.deepEqual(
    [...new Set(pairs.map(entry => entry.group))],
    ["White", "Red", "Black", "Yellow", "Violet"],
  );
  assert.equal(pairs.filter(entry => entry.group === "White").length, 5);
  assert.equal(pairs[0].tipSlot, 1);
  assert.equal(pairs[0].ringSlot, 2);
  assert.equal(pairs[4].group, "White");
  assert.equal(pairs[5].group, "Red");
  assert.equal(pairs[5].tipLabel, "Red/Blue");
  assert.equal(pairs[5].ringLabel, "Blue/Red");
  assert.equal(pairs[10].group, "Black");
  assert.equal(pairs[15].group, "Yellow");
  assert.equal(pairs[20].group, "Violet");
  assert.equal(pairs[24].tipSlot, 49);
  assert.equal(pairs[24].ringSlot, 50);
  assert.equal(pairs[24].positionInGroup, 5);

  for (const entry of pairs) {
    assert.equal(entry.ringSlot, entry.tipSlot + 1);
    assert.equal(entry.tipSlot, entry.pair * 2 - 1);
  }

  const notes = BLOCK_110_NOTES.join(" ");
  assert.match(notes, /C-4/);
  assert.match(notes, /Ethernet/);
  assert.match(notes, /C-5/);
  assert.match(notes, /voice/i);
});

test("the page keeps the free pair limit and renders banded copper without a solid tracer badge", () => {
  const html = read("index.html");
  const script = read("script.js");
  const limits = script.slice(script.indexOf("const FREE_ACCESS_LIMITS"), script.indexOf("let currentAuthMode"));

  assert.match(limits, /maxPairCount:\s*50/);
  assert.match(html, /value="900"/);
  assert.match(html, /value="1200"/);
  assert.match(html, /value="1800"/);
  assert.match(html, /value="2400"/);
  assert.match(html, /value="3600"/);
  assert.match(html, /3,600-pair/);
  assert.doesNotMatch(html, /(?<![0-9,])600-pair/);
  assert.doesNotMatch(html, /up to 600 pair/);
  assert.match(html, /id="pair-mode-cable"/);
  assert.match(html, /id="pair-mode-66"/);
  assert.match(html, /id="pair-mode-110"/);
  assert.match(html, /id="pair-count"/);
  assert.match(html, /id="jump-binder"/);
  assert.match(html, /id="pair-map"/);
  assert.match(html, /id="pair-info-bar"/);
  assert.match(html, /data-native-app/);
  assert.match(html, /web-billing-only/);

  assert.match(script, /pair-wire left pair-wire-striped/);
  assert.match(script, /pair-wire right pair-wire-striped/);
  assert.match(script, /binder-ribbon/);
  assert.doesNotMatch(script, /pair-wire-solid/);
  assert.doesNotMatch(script, /Ring \$\{[^}]+\} solid/);
  assert.match(script, /from "\.\/shared\/twisted-pair\.mjs"/);
  assert.match(read("shared/offline-cache.mjs"), /shared\/twisted-pair\.mjs/);
});
