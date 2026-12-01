import test from "node:test";
import assert from "node:assert/strict";
import {
  AB_CROSSOVER,
  GIGABIT_CROSSOVER,
  MODULAR_JACKS,
  POE_CHANNEL_NOTE,
  POE_MODES,
  POE_STANDARDS,
  T568A,
  T568B,
  T568_SWAPPED_PINS,
  USOC_PINS,
  crossoverLanding,
  pinByNumber,
  usocPinsFor
} from "../shared/modular-jacks.mjs";

test("T568B and T568A keep pair 1 in the center and swap the green and orange pairs", () => {
  assert.equal(T568B[0].color, "White/Orange");
  assert.equal(T568B[0].pair, 2);
  assert.equal(T568B[0].tenHundred, "TX+");
  assert.equal(T568B[0].gigabit, "BI_DA+");
  assert.equal(T568A[0].color, "White/Green");
  assert.equal(T568A[0].pair, 3);
  assert.equal(T568A[0].tenHundred, "TX+");

  for (const pin of [4, 5, 7, 8]) {
    assert.equal(pinByNumber("A", pin).color, pinByNumber("B", pin).color);
    assert.equal(pinByNumber("A", pin).pair, pinByNumber("B", pin).pair);
  }

  assert.deepEqual(T568_SWAPPED_PINS, [1, 2, 3, 6]);
  assert.equal(pinByNumber("B", 3).color, "White/Green");
  assert.equal(pinByNumber("A", 3).color, "White/Orange");
  assert.equal(pinByNumber("B", 4).tenHundred, "Unused");
  assert.equal(pinByNumber("B", 4).gigabit, "BI_DC+");
  assert.equal(pinByNumber("B", 6).tenHundred, "RX−");
  assert.equal(pinByNumber("A", 8).color, "Brown");
  assert.equal(T568A.length, 8);
  assert.equal(T568B.length, 8);
});

test("an A-to-B crossover swaps the 10/100 pairs and leaves the other pairs straight", () => {
  assert.equal(crossoverLanding(1).farPin, 3);
  assert.equal(crossoverLanding(2).farPin, 6);
  assert.equal(crossoverLanding(3).farPin, 1);
  assert.equal(crossoverLanding(6).farPin, 2);
  assert.equal(crossoverLanding(4).straight, true);
  assert.equal(crossoverLanding(5).farPin, 5);
  assert.equal(crossoverLanding(8).farPin, 8);
  assert.equal(AB_CROSSOVER[7], 7);
  assert.equal(crossoverLanding(4, GIGABIT_CROSSOVER).farPin, 7);
  assert.equal(crossoverLanding(5, GIGABIT_CROSSOVER).farPin, 8);
  assert.equal(crossoverLanding(7, GIGABIT_CROSSOVER).farPin, 4);
  assert.equal(crossoverLanding(8, GIGABIT_CROSSOVER).farPin, 5);
  assert.equal(crossoverLanding(1, GIGABIT_CROSSOVER).farPin, 3);
});

test("PoE types keep the PSE, PD, pair, and voltage figures", () => {
  const [type1, type2, type3, type4] = POE_STANDARDS;
  assert.equal(type1.standard, "IEEE 802.3af");
  assert.equal(type1.pseWatts, "15.4 W");
  assert.equal(type1.pdWatts, "12.95 W");
  assert.equal(type1.pairCount, 2);
  assert.equal(type1.voltage, "44–57 V");

  assert.equal(type2.standard, "IEEE 802.3at");
  assert.equal(type2.name, "PoE+");
  assert.equal(type2.pseWatts, "30 W");
  assert.equal(type2.pdWatts, "25.5 W");
  assert.equal(type2.voltage, "50–57 V");

  assert.equal(type3.standard, "IEEE 802.3bt");
  assert.equal(type3.type, "Type 3");
  assert.equal(type3.pseWatts, "60 W");
  assert.equal(type3.pdWatts, "51 W");
  assert.equal(type3.pairCount, 4);
  assert.match(type3.cable, /Cat 6A/);

  assert.equal(type4.type, "Type 4");
  assert.match(type4.pseWatts, /90 W/);
  assert.match(type4.pseWatts, /99\.9 W/);
  assert.equal(type4.pdWatts, "71.3 W");
  assert.equal(type4.voltage, "52–57 V");
  assert.equal(type4.pairCount, 4);

  assert.match(POE_MODES[0].pins, /1\/2 and 3\/6/);
  assert.match(POE_MODES[1].pins, /4\/5 and 7\/8/);
  assert.match(POE_MODES[2].name, /4-pair/);
  assert.match(POE_CHANNEL_NOTE, /100 m/);
  assert.match(POE_CHANNEL_NOTE, /Cat 6A/);
});

test("USOC jacks light only the pairs that jack actually has", () => {
  const rj11 = usocPinsFor("RJ11");
  assert.deepEqual(rj11.filter(pin => pin.active).map(pin => pin.pin), [3, 4]);
  const rj14 = usocPinsFor("RJ14");
  assert.deepEqual(rj14.filter(pin => pin.active).map(pin => pin.pin), [2, 3, 4, 5]);
  const rj25 = usocPinsFor("RJ25");
  assert.equal(rj25.every(pin => pin.active), true);

  const centerRing = USOC_PINS.find(pin => pin.pin === 3);
  const centerTip = USOC_PINS.find(pin => pin.pin === 4);
  assert.equal(centerRing.legacy, "Red");
  assert.equal(centerRing.pic, "Blue");
  assert.equal(centerRing.pair, 1);
  assert.equal(centerRing.polarity, "Ring");
  assert.equal(centerTip.legacy, "Green");
  assert.equal(centerTip.pic, "White/Blue");
  assert.equal(centerTip.polarity, "Tip");

  const pair2 = USOC_PINS.find(pin => pin.pin === 2);
  const pair3 = USOC_PINS.find(pin => pin.pin === 1);
  const pair3Ring = USOC_PINS.find(pin => pin.pin === 6);
  assert.equal(pair2.legacy, "Black");
  assert.equal(pair2.pic, "White/Orange");
  assert.equal(USOC_PINS.find(pin => pin.pin === 5).legacy, "Yellow");
  assert.equal(pair3.legacy, "White");
  assert.equal(pair3.pic, "White/Green");
  assert.equal(pair3Ring.legacy, "Blue");
  assert.equal(pair3Ring.pic, "Green");
  assert.equal(MODULAR_JACKS.map(jack => jack.positions).join(","), "6P2C,6P4C,6P6C");
});
