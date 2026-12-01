import test from "node:test";
import assert from "node:assert/strict";
import {
  FIBER_CONNECTORS,
  FIBER_JACKETS,
  LINK_MARGIN_NOTE,
  LOSS_PRESETS,
  MPO_POLARITY_NOTE,
  POLISH_TYPES,
  SPLITTER_LOSS_DB,
  UPC_APC_WARNING,
  estimateLinkLoss,
  lengthToKm,
  mpo12FarOrder,
  mpo12Map,
  mpo12Polarity
} from "../shared/fiber-link.mjs";

test("connector ferrules, polish, and jacket colors stay specific", () => {
  const byId = Object.fromEntries(FIBER_CONNECTORS.map(entry => [entry.id, entry]));
  assert.match(byId.LC.ferrule, /1\.25 mm/);
  assert.match(byId.SC.ferrule, /2\.5 mm/);
  assert.match(byId.ST.ferrule, /2\.5 mm/);
  assert.match(byId.FC.ferrule, /2\.5 mm/);
  assert.match(byId.MPO12.ferrule, /MT/);
  assert.match(byId.MPO24.ferrule, /MT/);

  const upc = POLISH_TYPES.find(entry => entry.id === "UPC");
  const apc = POLISH_TYPES.find(entry => entry.id === "APC");
  assert.equal(upc.color, "Blue");
  assert.match(upc.angle, /0°/);
  assert.match(upc.returnLoss, /50 dB/);
  assert.equal(apc.color, "Green");
  assert.match(apc.angle, /8°/);
  assert.match(apc.returnLoss, /60 dB/);
  assert.match(UPC_APC_WARNING, /Never mate UPC to APC/);

  const jacket = Object.fromEntries(FIBER_JACKETS.map(entry => [entry.id, entry]));
  assert.equal(jacket.OS1.color, "Yellow");
  assert.equal(jacket.OS2.color, "Yellow");
  assert.equal(jacket.OM1.color, "Orange");
  assert.match(jacket.OM1.core, /62\.5/);
  assert.equal(jacket.OM2.color, "Orange");
  assert.match(jacket.OM2.core, /50/);
  assert.equal(jacket.OM3.color, "Aqua");
  assert.match(jacket.OM3.note, /laser-optimized/);
  assert.match(jacket.OM4.color, /Aqua/);
  assert.match(jacket.OM4.color, /Erika Violet/);
  assert.match(jacket.OM5.color, /Lime/);
});

test("MPO-12 type A is straight, type B flips, and type C flips pairs", () => {
  assert.equal(mpo12Map("A", 1), 1);
  assert.equal(mpo12Map("A", 12), 12);
  assert.deepEqual(mpo12FarOrder("A"), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  const typeA = mpo12Polarity("A");
  assert.equal(typeA.nearKey, "up");
  assert.equal(typeA.farKey, "down");
  assert.equal(typeA.pattern, "straight");

  assert.equal(mpo12Map("B", 1), 12);
  assert.equal(mpo12Map("B", 7), 6);
  assert.equal(mpo12Map("B", 12), 1);
  assert.deepEqual(mpo12FarOrder("B"), [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
  const typeB = mpo12Polarity("b");
  assert.equal(typeB.nearKey, "up");
  assert.equal(typeB.farKey, "up");
  assert.equal(typeB.pattern, "flipped");

  assert.equal(mpo12Map("C", 1), 2);
  assert.equal(mpo12Map("C", 2), 1);
  assert.equal(mpo12Map("C", 11), 12);
  assert.equal(mpo12Map("C", 12), 11);
  assert.deepEqual(mpo12FarOrder("C"), [2, 1, 4, 3, 6, 5, 8, 7, 10, 9, 12, 11]);
  const typeC = mpo12Polarity("C");
  assert.equal(typeC.farKey, "down");
  assert.equal(typeC.pattern, "pair-flipped");

  assert.equal(mpo12Map("A", 0), null);
  assert.equal(mpo12Map("A", 13), null);
  assert.equal(mpo12Polarity("D"), null);
  assert.match(MPO_POLARITY_NOTE, /not the duplex polarity methods/);
});

test("link loss uses the shown coefficients and converts distance", () => {
  assert.equal(lengthToKm(1, "km"), 1);
  assert.equal(lengthToKm(1000, "m"), 1);
  assert.ok(Math.abs(lengthToKm(3280.839895, "ft") - 1) < 0.000001);

  const loss = estimateLinkLoss({
    channel: "sm1310",
    preset: "tia",
    distance: 2,
    distanceUnit: "km",
    connectorPairs: 2,
    fusionSplices: 1,
    mechanicalSplices: 1,
    splitter: "1x8"
  });
  assert.equal(loss.ok, true);
  assert.equal(loss.coefficients.fiberDbPerKm, 1);
  assert.equal(loss.coefficients.connectorDb, 0.75);
  assert.equal(loss.coefficients.fusionDb, 0.3);
  assert.equal(loss.coefficients.mechanicalDb, 0.3);
  assert.equal(loss.splitterLossDb, SPLITTER_LOSS_DB["1x8"]);
  assert.equal(loss.fiberLossDb, 2);
  assert.equal(loss.connectorLossDb, 1.5);
  assert.equal(loss.fusionLossDb, 0.3);
  assert.equal(loss.mechanicalLossDb, 0.3);
  assert.ok(Math.abs(loss.totalDb - (2 + 1.5 + 0.3 + 0.3 + 10.7)) < 0.000001);
  assert.equal(loss.marginNote, LINK_MARGIN_NOTE);

  const field = estimateLinkLoss({
    channel: "sm1550",
    preset: "field",
    distance: 1000,
    distanceUnit: "ft",
    connectorPairs: 0,
    fusionSplices: 0,
    mechanicalSplices: 0
  });
  assert.equal(field.coefficients.fiberDbPerKm, LOSS_PRESETS.field.fiberDbPerKm.sm1550);
  assert.ok(Math.abs(field.fiberLossDb - (field.lengthKm * 0.22)) < 0.000001);
  assert.equal(field.splitterLossDb, 0);

  const custom = estimateLinkLoss({
    channel: "mm850",
    preset: "tia",
    distance: 1,
    distanceUnit: "km",
    connectorPairs: 1,
    fusionSplices: 0,
    mechanicalSplices: 0,
    coefficients: { fiberDbPerKm: 2.5, connectorDb: 0.2 }
  });
  assert.equal(custom.fiberLossDb, 2.5);
  assert.equal(custom.connectorLossDb, 0.2);
  assert.equal(custom.coefficients.fusionDb, LOSS_PRESETS.tia.fusionDb);

  assert.equal(estimateLinkLoss({ channel: "sm1310", distance: -1, distanceUnit: "km" }).ok, false);
  assert.equal(estimateLinkLoss({ channel: "nope", distance: 1, distanceUnit: "km" }).ok, false);
  assert.equal(estimateLinkLoss({
    channel: "mm1300",
    distance: 1,
    distanceUnit: "km",
    connectorPairs: 1.5
  }).ok, false);
  assert.equal(estimateLinkLoss({
    channel: "mm1300",
    distance: 1,
    distanceUnit: "km",
    splitter: "1x3"
  }).ok, false);
  assert.equal(LOSS_PRESETS.tia.fiberDbPerKm.mm850, 3.5);
  assert.equal(LOSS_PRESETS.tia.fiberDbPerKm.mm1300, 1.5);
  assert.equal(LOSS_PRESETS.field.fiberDbPerKm.sm1310, 0.35);
  assert.equal(SPLITTER_LOSS_DB["1x2"], 4);
  assert.equal(SPLITTER_LOSS_DB["1x64"], 20.5);
});
