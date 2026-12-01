/** 8P8C T568 pinouts, PoE, and 6-position USOC jacks. */

export const WIRE_COLORS = {
  "White/Orange": { hex: "#F4F4F4", ink: "#111111", short: "W/Or" },
  Orange: { hex: "#FFAA00", ink: "#111111", short: "Or" },
  "White/Green": { hex: "#F4F4F4", ink: "#111111", short: "W/Gr" },
  Green: { hex: "#39FF14", ink: "#111111", short: "Gr" },
  Blue: { hex: "#1F3CFF", ink: "#FFFFFF", short: "Bl" },
  "White/Blue": { hex: "#F4F4F4", ink: "#111111", short: "W/Bl" },
  "White/Brown": { hex: "#F4F4F4", ink: "#111111", short: "W/Br" },
  Brown: { hex: "#A23A32", ink: "#FFFFFF", short: "Br" }
};

/**
 * 10/100 roles are MDI (NIC) direction. MDI-X swaps transmit and receive.
 * 1000BASE-T is bidirectional on every pair.
 */
export const PIN_ROLES = {
  1: { tenHundred: "TX+", gigabit: "BI_DA+" },
  2: { tenHundred: "TX−", gigabit: "BI_DA−" },
  3: { tenHundred: "RX+", gigabit: "BI_DB+" },
  4: { tenHundred: "Unused", gigabit: "BI_DC+" },
  5: { tenHundred: "Unused", gigabit: "BI_DC−" },
  6: { tenHundred: "RX−", gigabit: "BI_DB−" },
  7: { tenHundred: "Unused", gigabit: "BI_DD+" },
  8: { tenHundred: "Unused", gigabit: "BI_DD−" }
};

const COLOR_PAIRS = {
  "White/Blue": 1,
  Blue: 1,
  "White/Orange": 2,
  Orange: 2,
  "White/Green": 3,
  Green: 3,
  "White/Brown": 4,
  Brown: 4
};

const T568B_COLORS = [
  "White/Orange",
  "Orange",
  "White/Green",
  "Blue",
  "White/Blue",
  "Green",
  "White/Brown",
  "Brown"
];

const T568A_COLORS = [
  "White/Green",
  "Green",
  "White/Orange",
  "Blue",
  "White/Blue",
  "Orange",
  "White/Brown",
  "Brown"
];

function pinRow(colors) {
  return colors.map((color, index) => {
    const pin = index + 1;
    const role = PIN_ROLES[pin];
    const swatch = WIRE_COLORS[color];
    return {
      pin,
      color,
      short: swatch.short,
      hex: swatch.hex,
      ink: swatch.ink,
      pair: COLOR_PAIRS[color],
      tenHundred: role.tenHundred,
      gigabit: role.gigabit
    };
  });
}

export const T568B = pinRow(T568B_COLORS);
export const T568A = pinRow(T568A_COLORS);

export const T568_STANDARDS = {
  A: { id: "A", name: "T568A", pins: T568A },
  B: { id: "B", name: "T568B", pins: T568B }
};

/** Pins whose conductors move between T568A and T568B. */
export const T568_SWAPPED_PINS = [1, 2, 3, 6];

/**
 * 10/100 crossover made by terminating one end T568B and the other T568A.
 * Key is the T568B pin. Value is the T568A pin that same conductor lands on.
 * Pins 4, 5, 7, and 8 stay straight. A gigabit crossover also swaps those.
 */
export const AB_CROSSOVER = {
  1: 3,
  2: 6,
  3: 1,
  4: 4,
  5: 5,
  6: 2,
  7: 7,
  8: 8
};

export const GIGABIT_CROSSOVER = {
  1: 3,
  2: 6,
  3: 1,
  4: 7,
  5: 8,
  6: 2,
  7: 4,
  8: 5
};

export function standardPins(standard) {
  return standard === "A" ? T568A : T568B;
}

export function pinByNumber(standard, pin) {
  return standardPins(standard).find(entry => entry.pin === Number(pin)) ?? null;
}

export function crossoverLanding(nearPin, map = AB_CROSSOVER) {
  const near = Number(nearPin);
  const far = map[near];
  if (!far) return null;
  return {
    nearPin: near,
    farPin: far,
    straight: near === far
  };
}

export const POE_STANDARDS = [
  {
    id: "af",
    standard: "IEEE 802.3af",
    name: "PoE",
    type: "Type 1",
    pseWatts: "15.4 W",
    pdWatts: "12.95 W",
    pairs: "2-pair",
    pairCount: 2,
    voltage: "44–57 V",
    cable: "Cat 5e minimum"
  },
  {
    id: "at",
    standard: "IEEE 802.3at",
    name: "PoE+",
    type: "Type 2",
    pseWatts: "30 W",
    pdWatts: "25.5 W",
    pairs: "2-pair",
    pairCount: 2,
    voltage: "50–57 V",
    cable: "Cat 5e minimum"
  },
  {
    id: "bt3",
    standard: "IEEE 802.3bt",
    name: "PoE++",
    type: "Type 3",
    pseWatts: "60 W",
    pdWatts: "51 W",
    pairs: "4-pair",
    pairCount: 4,
    voltage: "50–57 V",
    cable: "Cat 5e minimum, Cat 6A for heat"
  },
  {
    id: "bt4",
    standard: "IEEE 802.3bt",
    name: "PoE++",
    type: "Type 4",
    pseWatts: "90 W (up to 99.9 W)",
    pseNote: "90 W is the standard Type 4 PSE output. Some gear is listed up to 99.9 W.",
    pdWatts: "71.3 W",
    pairs: "4-pair",
    pairCount: 4,
    voltage: "52–57 V",
    cable: "Cat 5e minimum, Cat 6A for heat"
  }
];

export const POE_MODES = [
  {
    id: "A",
    name: "Mode A (Alt A)",
    pins: "Pins 1/2 and 3/6",
    pairs: "Pairs 2 and 3",
    note: "Phantom power on the data pairs. Used by 2-pair 802.3af and 802.3at."
  },
  {
    id: "B",
    name: "Mode B (Alt B)",
    pins: "Pins 4/5 and 7/8",
    pairs: "Pairs 1 and 4",
    note: "Power on the pairs that 10/100 leaves idle. Gigabit still uses those pairs for data."
  },
  {
    id: "4P",
    name: "4-pair",
    pins: "Pins 1/2, 3/6, 4/5, and 7/8",
    pairs: "All four pairs",
    note: "802.3bt Type 3 and Type 4. All four pairs carry power."
  }
];

export const POE_CHANNEL_NOTE = "The powered channel is still 100 m maximum, patch cords included. Type 3 and Type 4 put current on all four pairs, so the bundle runs warmer. Cat 5e is the usual minimum. Cat 6A is the better choice when Type 3 or Type 4 gear shares a pathway.";

export const LEGACY_JACK_COLORS = {
  White: { hex: "#F4F4F4", ink: "#111111" },
  Black: { hex: "#1A1A1A", ink: "#FFFFFF" },
  Red: { hex: "#D50000", ink: "#FFFFFF" },
  Green: { hex: "#0E8A3D", ink: "#FFFFFF" },
  Yellow: { hex: "#FFD500", ink: "#111111" },
  Blue: { hex: "#0057B8", ink: "#FFFFFF" }
};

/**
 * 6-position USOC, latch down, pins left to right.
 * Legacy quad colors and 25-pair colors are both shown.
 * Pair 1 tip is green / white-blue on pin 4. Pair 1 ring is red / blue on pin 3.
 */
export const USOC_PINS = [
  { pin: 1, pair: 3, polarity: "Tip", legacy: "White", pic: "White/Green", jacks: ["RJ25"] },
  { pin: 2, pair: 2, polarity: "Tip", legacy: "Black", pic: "White/Orange", jacks: ["RJ14", "RJ25"] },
  { pin: 3, pair: 1, polarity: "Ring", legacy: "Red", pic: "Blue", jacks: ["RJ11", "RJ14", "RJ25"] },
  { pin: 4, pair: 1, polarity: "Tip", legacy: "Green", pic: "White/Blue", jacks: ["RJ11", "RJ14", "RJ25"] },
  { pin: 5, pair: 2, polarity: "Ring", legacy: "Yellow", pic: "Orange", jacks: ["RJ14", "RJ25"] },
  { pin: 6, pair: 3, polarity: "Ring", legacy: "Blue", pic: "Green", jacks: ["RJ25"] }
];

export const MODULAR_JACKS = [
  {
    id: "RJ11",
    name: "RJ11",
    positions: "6P2C",
    pairs: [1],
    pins: [3, 4],
    note: "One line. Only the center pair, pins 3 and 4, is present."
  },
  {
    id: "RJ14",
    name: "RJ14",
    positions: "6P4C",
    pairs: [1, 2],
    pins: [2, 3, 4, 5],
    note: "Two lines. Pins 2 through 5."
  },
  {
    id: "RJ25",
    name: "RJ25",
    positions: "6P6C",
    pairs: [1, 2, 3],
    pins: [1, 2, 3, 4, 5, 6],
    note: "Three lines. All six positions are wired."
  }
];

export const USOC_NOTES = [
  "Line 1 is the center pair. A single-line phone or a DSL modem uses pins 3 and 4.",
  "RJ14 adds line 2 on pins 2 and 5 (black/yellow or white-orange/orange). RJ25 adds line 3 on pins 1 and 6 (white/blue or white-green/green).",
  "Quad station wire is usually red, green, yellow, and black. The same jack fed with CAT cable is usually the 25-pair colors.",
  "Some drawings swap the words tip and ring. The center pair is still red and green, or blue and white/blue. Check polarity with a butt set when it matters.",
  "An alarm RJ31X is an 8-position jack that series the phone line through the panel. It is not this 6-position pinout."
];

export function usocPinsFor(jackId) {
  const jack = MODULAR_JACKS.find(entry => entry.id === jackId) ?? MODULAR_JACKS[0];
  return USOC_PINS.map(pin => ({
    ...pin,
    active: jack.pins.includes(pin.pin),
    hex: LEGACY_JACK_COLORS[pin.legacy].hex,
    ink: LEGACY_JACK_COLORS[pin.legacy].ink
  }));
}
