import test from "node:test";
import assert from "node:assert/strict";
import {
  COPPER_OHMS_PER_KFT,
  DMX_WARNING,
  FIRE_CABLES,
  FIRE_NOTES,
  OSDP_WIRING,
  RS232_PINS,
  SPEAKER_HEADROOM,
  THERMOSTAT_DISCLAIMER,
  THERMOSTAT_TERMINALS,
  WIEGAND_CONDUCTORS,
  XLR_PINS,
  ampSizeWatts,
  dropBadge,
  max70vDistanceFeet,
  minimumAwg,
  speakerDistanceChart,
  voltageDrop
} from "../shared/low-voltage.mjs";

test("Wiegand, OSDP, and fire-alarm tables keep the field conventions", () => {
  const byColor = Object.fromEntries(WIEGAND_CONDUCTORS.map(entry => [entry.color, entry]));
  assert.match(byColor.Red.role, /\+12 VDC/);
  assert.match(byColor.Red.role, /5–16 VDC/);
  assert.match(byColor.Black.role, /Ground/);
  assert.equal(byColor.Green.role, "DATA0");
  assert.equal(byColor.White.role, "DATA1");
  assert.match(byColor.Brown.role, /Red LED/);
  assert.match(byColor.Orange.role, /Green LED/);
  assert.match(byColor.Yellow.role, /Beeper/);
  assert.match(byColor.Blue.role, /Beeper/);

  assert.match(OSDP_WIRING.termination, /120 Ω/);
  assert.match(OSDP_WIRING.distance, /4,000 ft/);
  assert.match(OSDP_WIRING.distance, /1,200 m/);
  assert.match(OSDP_WIRING.data, /A\/B/);

  const fire = Object.fromEntries(FIRE_CABLES.map(entry => [entry.id, entry]));
  assert.match(fire.FPL.article, /760/);
  assert.match(fire.FPLR.rating, /Riser/);
  assert.match(fire.FPL.substitution, /does not replace riser/);
  assert.match(fire.FPLP.substitution, /FPLR or FPL/);
  assert.match(FIRE_NOTES.join(" "), /Red jacket/);
  assert.match(FIRE_NOTES.join(" "), /red positive and black negative/);
  assert.match(FIRE_NOTES.join(" "), /yellow\/green or white\/green/);
});

test("RS-232, XLR, and DMX pinouts call out the polarity difference", () => {
  const rs232 = Object.fromEntries(RS232_PINS.map(entry => [entry.pin, entry.name]));
  assert.equal(rs232[2], "RX");
  assert.equal(rs232[3], "TX");
  assert.equal(rs232[5], "GND");
  assert.equal(XLR_PINS[0].audio, "Shield / ground");
  assert.equal(XLR_PINS[1].audio, "Hot / +");
  assert.equal(XLR_PINS[1].dmx, "Data−");
  assert.equal(XLR_PINS[2].audio, "Cold / −");
  assert.equal(XLR_PINS[2].dmx, "Data+");
  assert.match(DMX_WARNING, /pin 2 is hot/);
  assert.match(DMX_WARNING, /pin 2 is Data−/);
  assert.match(DMX_WARNING, /120 Ω/);
});

test("70 V headroom is 20 percent and the distance chart shrinks as the load grows", () => {
  assert.equal(SPEAKER_HEADROOM, 0.2);
  assert.equal(ampSizeWatts(100), 120);
  assert.equal(ampSizeWatts(-1), null);

  const light = max70vDistanceFeet(12, 10);
  const heavy = max70vDistanceFeet(12, 100);
  const thin = max70vDistanceFeet(18, 100);
  assert.ok(light > heavy);
  assert.ok(heavy > thin);
  assert.ok(heavy > 0);

  const chart = speakerDistanceChart();
  assert.deepEqual(chart.map(row => row.awg), [18, 16, 14, 12]);
  assert.equal(chart[0].distances.length, 4);
  assert.ok(chart[3].distances[0].feet > chart[0].distances[0].feet);
});

test("thermostat terminals separate the conventional set from heat-pump extras", () => {
  const byId = Object.fromEntries(THERMOSTAT_TERMINALS.map(entry => [entry.id, entry]));
  for (const id of ["R", "Rc", "Rh", "C", "W", "Y", "G"]) {
    assert.equal(byId[id].group, "basic", id);
  }
  for (const id of ["W2", "Y2", "OB", "E", "Aux"]) {
    assert.equal(byId[id].group, "full", id);
  }
  assert.equal(byId.R.color, "Red");
  assert.equal(byId.C.color, "Blue");
  assert.equal(byId.W.color, "White");
  assert.equal(byId.Y.color, "Yellow");
  assert.equal(byId.G.color, "Green");
  assert.equal(byId.OB.letters, "O/B");
  assert.match(byId.OB.heatPump, /Reversing valve/);
  assert.match(THERMOSTAT_DISCLAIMER, /control board/);
});

test("voltage drop uses the round trip and recommends the thinnest gauge that passes", () => {
  const drop = voltageDrop({
    system: "12dc",
    load: 1,
    loadUnit: "A",
    distance: 100,
    distanceUnit: "ft",
    awg: 18,
    parallel: false
  });
  const expectedOhms = (2 * 100 * (COPPER_OHMS_PER_KFT[18] / 1000));
  assert.equal(drop.ok, true);
  assert.ok(Math.abs(drop.drop - expectedOhms) < 0.000001);
  assert.ok(Math.abs(drop.percent - (expectedOhms / 12) * 100) < 0.000001);
  assert.ok(Math.abs(drop.atDevice - (12 - expectedOhms)) < 0.000001);
  assert.equal(drop.badge.id, "high");

  const doubled = voltageDrop({
    system: "12dc",
    load: 1,
    loadUnit: "A",
    distance: 100,
    distanceUnit: "ft",
    awg: 18,
    parallel: true
  });
  assert.ok(Math.abs(doubled.drop - drop.drop / 2) < 0.000001);

  const fromWatts = voltageDrop({
    system: "24dc",
    load: 24,
    loadUnit: "W",
    distance: 0,
    distanceUnit: "ft",
    awg: 16,
    parallel: false
  });
  assert.equal(fromWatts.amps, 1);
  assert.equal(fromWatts.drop, 0);
  assert.equal(fromWatts.badge.id, "pass");

  const meters = voltageDrop({
    system: "48dc",
    load: 1,
    loadUnit: "A",
    distance: 30.48,
    distanceUnit: "m",
    awg: 12,
    parallel: false
  });
  assert.ok(Math.abs(meters.feet - 100) < 0.01);

  assert.equal(dropBadge(3).id, "pass");
  assert.equal(dropBadge(3.01).id, "caution");
  assert.equal(dropBadge(5).id, "caution");
  assert.equal(dropBadge(5.01).id, "warning");
  assert.equal(dropBadge(10).id, "warning");
  assert.equal(dropBadge(10.01).id, "high");

  const recommendation = minimumAwg({
    volts: 12,
    amps: 1,
    feet: 100,
    parallel: false,
    limitPercent: 5
  });
  assert.equal(recommendation.awg <= 16, true);
  const thinner = voltageDrop({
    system: "12dc",
    load: 1,
    loadUnit: "A",
    distance: 100,
    distanceUnit: "ft",
    awg: recommendation.awg + 2,
    parallel: false
  });
  if (COPPER_OHMS_PER_KFT[recommendation.awg + 2]) {
    assert.equal(thinner.percent > 5, true);
  }

  assert.equal(voltageDrop({ system: "9dc", load: 1, loadUnit: "A", distance: 1, distanceUnit: "ft", awg: 18 }).ok, false);
  assert.equal(voltageDrop({ system: "24ac", load: -1, loadUnit: "A", distance: 1, distanceUnit: "ft", awg: 18 }).ok, false);
  assert.equal(voltageDrop({ system: "24ac", load: 1, loadUnit: "A", distance: 10, distanceUnit: "yd", awg: 18 }).ok, false);
  const ac = voltageDrop({
    system: "24ac",
    load: 1,
    loadUnit: "A",
    distance: 50,
    distanceUnit: "ft",
    awg: 18,
    parallel: false
  });
  assert.equal(ac.system.ac, true);
  assert.match(ac.note, /Round trip/);
});
