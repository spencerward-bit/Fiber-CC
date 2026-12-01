/** Fiber connectors, jacket colors, MPO-12 polarity, and link loss. */

export const FERRULES = {
  lc: "1.25 mm ceramic",
  sc: "2.5 mm ceramic",
  mt: "MT multi-fiber"
};

export const FIBER_CONNECTORS = [
  {
    id: "LC",
    name: "LC",
    ferrule: FERRULES.lc,
    use: "Current patching, SFPs, and high-density panels.",
    mating: "Push-pull latch. Clean with a 1.25 mm stick or a one-click cleaner made for LC. Cap it when it is out."
  },
  {
    id: "SC",
    name: "SC",
    ferrule: FERRULES.sc,
    use: "FTTH, older panels, and a lot of single-mode OSP.",
    mating: "Square push-pull. Clean with a 2.5 mm cleaner. Do not mate it to an FC or ST without the right adapter."
  },
  {
    id: "ST",
    name: "ST",
    ferrule: FERRULES.sc,
    use: "Legacy multimode and some security or industrial gear.",
    mating: "Bayonet. Seat the key, then twist until it locks. Clean with a 2.5 mm cleaner."
  },
  {
    id: "FC",
    name: "FC",
    ferrule: FERRULES.sc,
    use: "Test sets and some single-mode patches.",
    mating: "Threaded and keyed. Align the key, then tighten. Do not force a key into the wrong slot. Clean with a 2.5 mm cleaner."
  },
  {
    id: "MPO12",
    name: "MPO/MTP-12",
    ferrule: FERRULES.mt,
    use: "Trunks, cassettes, and 40/100G links that use 4 of the 12 fibers.",
    mating: "The key sets the polarity. Clean with an MPO cleaner, not a single-fiber stick. Keep the dust cap on."
  },
  {
    id: "MPO24",
    name: "MPO/MTP-24",
    ferrule: FERRULES.mt,
    use: "High-density trunks. Two rows of 12.",
    mating: "Same key rule as MPO-12, with two rows. Do not clean a row with a 1.25 mm stick."
  }
];

export const POLISH_TYPES = [
  {
    id: "UPC",
    name: "UPC",
    color: "Blue",
    hex: "#2F6BFF",
    angle: "0° dome",
    returnLoss: "about −50 dB",
    note: "Flat/domed end face. Common on data patch cords."
  },
  {
    id: "APC",
    name: "APC",
    color: "Green",
    hex: "#1F8A3B",
    angle: "8° angled",
    returnLoss: "about −60 dB or better",
    note: "Angled end face. Common on PON, RF-over-glass, and outside plant."
  }
];

export const UPC_APC_WARNING = "Never mate UPC to APC. Blue to blue, green to green. The 8° angle will damage both end faces, and the loss will be unusable.";

export const FIBER_JACKETS = [
  { id: "OS1", name: "OS1 / OS2", mode: "Single-mode", color: "Yellow", hex: "#F5D90A", ink: "#16191D", core: "9 µm", note: "OS1 and OS2 share the yellow jacket. Read the print for the grade." },
  { id: "OS2", name: "OS2", mode: "Single-mode", color: "Yellow", hex: "#F5D90A", ink: "#16191D", core: "9 µm", note: "Low-water-peak single-mode. Same yellow jacket as OS1." },
  { id: "OM1", name: "OM1", mode: "Multimode", color: "Orange", hex: "#FF7A00", ink: "#16191D", core: "62.5 µm", note: "Orange, 62.5/125 µm. Not laser-optimized." },
  { id: "OM2", name: "OM2", mode: "Multimode", color: "Orange", hex: "#FF7A00", ink: "#16191D", core: "50 µm", note: "Also orange. The legend says 50/125 µm, not 62.5." },
  { id: "OM3", name: "OM3", mode: "Multimode", color: "Aqua", hex: "#3EC6C6", ink: "#16191D", core: "50 µm", note: "Aqua, 50 µm, laser-optimized." },
  { id: "OM4", name: "OM4", mode: "Multimode", color: "Aqua or Erika Violet", hex: "#3EC6C6", altHex: "#C7438B", altInk: "#FFFFFF", ink: "#16191D", core: "50 µm", note: "Aqua, or Erika violet when the plant uses violet to mark OM4." },
  { id: "OM5", name: "OM5", mode: "Multimode", color: "Lime green", hex: "#B6E23A", ink: "#16191D", core: "50 µm", note: "Lime green wideband multimode." }
];

export const MPO_FIBER_COLORS = [
  { position: 1, name: "Blue", hex: "#0057B8", ink: "#FFFFFF" },
  { position: 2, name: "Orange", hex: "#FF7A00", ink: "#16191D" },
  { position: 3, name: "Green", hex: "#009E49", ink: "#FFFFFF" },
  { position: 4, name: "Brown", hex: "#6E3B1E", ink: "#FFFFFF" },
  { position: 5, name: "Slate", hex: "#7A7A7A", ink: "#FFFFFF" },
  { position: 6, name: "White", hex: "#F4F4F4", ink: "#16191D" },
  { position: 7, name: "Red", hex: "#D50000", ink: "#FFFFFF" },
  { position: 8, name: "Black", hex: "#111111", ink: "#FFFFFF" },
  { position: 9, name: "Yellow", hex: "#FFD500", ink: "#16191D" },
  { position: 10, name: "Violet", hex: "#8A2BE2", ink: "#FFFFFF" },
  { position: 11, name: "Rose", hex: "#FF4F9A", ink: "#16191D" },
  { position: 12, name: "Aqua", hex: "#00B3B8", ink: "#16191D" }
];

export const MPO_TYPES = {
  A: {
    id: "A",
    name: "Type A",
    summary: "Straight. Key-up to key-down.",
    nearKey: "up",
    farKey: "down",
    pattern: "straight"
  },
  B: {
    id: "B",
    name: "Type B",
    summary: "Flipped. Key-up to key-up.",
    nearKey: "up",
    farKey: "up",
    pattern: "flipped"
  },
  C: {
    id: "C",
    name: "Type C",
    summary: "Pair-flipped. Key-up to key-down.",
    nearKey: "up",
    farKey: "down",
    pattern: "pair-flipped"
  }
};

export const MPO_POLARITY_NOTE = "These are MPO-12 trunk types, not the duplex polarity methods that reuse the names A, B, and C. Read each row left to right the way the field posters do. Type B flips the whole row. Type C flips each pair.";

/** Far-end fiber position for a near-end position, 1 through 12. */
export function mpo12Map(type, position) {
  const pos = Number(position);
  const kind = String(type || "").toUpperCase();
  if (!Number.isInteger(pos) || pos < 1 || pos > 12) return null;
  if (kind === "A") return pos;
  if (kind === "B") return 13 - pos;
  if (kind === "C") return pos % 2 === 1 ? pos + 1 : pos - 1;
  return null;
}

/** Fiber numbers left to right on the far end, matching the usual field poster. */
export function mpo12FarOrder(type) {
  const order = new Array(12);
  for (let near = 1; near <= 12; near += 1) {
    const far = mpo12Map(type, near);
    if (!far) return null;
    order[far - 1] = near;
  }
  return order;
}

export function mpo12Polarity(type) {
  const meta = MPO_TYPES[String(type || "").toUpperCase()];
  if (!meta) return null;
  const farOrder = mpo12FarOrder(meta.id);
  return {
    ...meta,
    nearOrder: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    farOrder,
    fibers: farOrder.map((fiber, index) => ({
      farPosition: index + 1,
      fiber,
      color: MPO_FIBER_COLORS[fiber - 1]
    }))
  };
}

export const FIBER_CHANNELS = {
  sm1310: { id: "sm1310", label: "Single-mode 1310 nm", mode: "Single-mode", wavelengthNm: 1310 },
  sm1550: { id: "sm1550", label: "Single-mode 1550 nm", mode: "Single-mode", wavelengthNm: 1550 },
  mm850: { id: "mm850", label: "Multimode 850 nm", mode: "Multimode", wavelengthNm: 850 },
  mm1300: { id: "mm1300", label: "Multimode 1300 nm", mode: "Multimode", wavelengthNm: 1300 }
};

export const LOSS_PRESETS = {
  tia: {
    id: "tia",
    label: "TIA-568 premises limits",
    fiberDbPerKm: { sm1310: 1.0, sm1550: 1.0, mm850: 3.5, mm1300: 1.5 },
    connectorDb: 0.75,
    fusionDb: 0.3,
    mechanicalDb: 0.3
  },
  field: {
    id: "field",
    label: "Typical field values",
    fiberDbPerKm: { sm1310: 0.35, sm1550: 0.22, mm850: 3.0, mm1300: 1.0 },
    connectorDb: 0.3,
    fusionDb: 0.1,
    mechanicalDb: 0.3
  }
};

/** Typical maximum PLC splitter loss, connectors not included. */
export const SPLITTER_LOSS_DB = {
  "1x2": 4.0,
  "1x4": 7.4,
  "1x8": 10.7,
  "1x16": 13.9,
  "1x32": 17.2,
  "1x64": 20.5
};

export const LINK_MARGIN_NOTE = "This is a planning estimate. Accept the link with a light source and power meter, or an OTDR. Hold 1 to 3 dB under the transceiver budget for dirty connectors, temperature, and aging.";

const FEET_PER_KM = 1 / 0.0003048;

export function lengthToKm(distance, unit) {
  const value = Number(distance);
  if (!Number.isFinite(value) || value < 0) return null;
  if (unit === "km") return value;
  if (unit === "m") return value / 1000;
  if (unit === "ft") return value / FEET_PER_KM;
  return null;
}

function wholeCount(value, label) {
  const count = Number(value);
  if (!Number.isInteger(count) || count < 0) {
    return { error: `${label} must be a whole number, 0 or more.` };
  }
  return { value: count };
}

function nonNegative(value, fallback) {
  if (value == null || value === "") return fallback;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) return null;
  return number;
}

export function resolveLossCoefficients(channelId, presetId, overrides = {}) {
  const preset = LOSS_PRESETS[presetId] || LOSS_PRESETS.tia;
  const baseFiber = preset.fiberDbPerKm[channelId];
  if (baseFiber == null) return null;
  const fiberDbPerKm = nonNegative(overrides.fiberDbPerKm, baseFiber);
  const connectorDb = nonNegative(overrides.connectorDb, preset.connectorDb);
  const fusionDb = nonNegative(overrides.fusionDb, preset.fusionDb);
  const mechanicalDb = nonNegative(overrides.mechanicalDb, preset.mechanicalDb);
  if ([fiberDbPerKm, connectorDb, fusionDb, mechanicalDb].some(value => value == null)) {
    return null;
  }
  return {
    presetId: preset.id,
    presetLabel: preset.label,
    fiberDbPerKm,
    connectorDb,
    fusionDb,
    mechanicalDb
  };
}

export function estimateLinkLoss(input = {}) {
  const channel = FIBER_CHANNELS[input.channel];
  if (!channel) return { ok: false, error: "Choose a fiber type and wavelength." };

  const lengthKm = lengthToKm(input.distance, input.distanceUnit || "km");
  if (lengthKm == null) return { ok: false, error: "Enter a distance of 0 or more." };

  const connectors = wholeCount(input.connectorPairs ?? 0, "Mated connector pairs");
  if (connectors.error) return { ok: false, error: connectors.error };
  const fusion = wholeCount(input.fusionSplices ?? 0, "Fusion splices");
  if (fusion.error) return { ok: false, error: fusion.error };
  const mechanical = wholeCount(input.mechanicalSplices ?? 0, "Mechanical splices");
  if (mechanical.error) return { ok: false, error: mechanical.error };

  const splitterId = input.splitter || "";
  if (splitterId && !Object.hasOwn(SPLITTER_LOSS_DB, splitterId)) {
    return { ok: false, error: "Choose a splitter or leave it off." };
  }

  const coefficients = resolveLossCoefficients(channel.id, input.preset || "tia", input.coefficients || {});
  if (!coefficients) return { ok: false, error: "Loss values have to be 0 or more." };

  const splitterDb = splitterId ? SPLITTER_LOSS_DB[splitterId] : 0;
  const fiberLossDb = lengthKm * coefficients.fiberDbPerKm;
  const connectorLossDb = connectors.value * coefficients.connectorDb;
  const fusionLossDb = fusion.value * coefficients.fusionDb;
  const mechanicalLossDb = mechanical.value * coefficients.mechanicalDb;
  const totalDb = fiberLossDb + connectorLossDb + fusionLossDb + mechanicalLossDb + splitterDb;

  return {
    ok: true,
    channel,
    lengthKm,
    distance: Number(input.distance),
    distanceUnit: input.distanceUnit || "km",
    connectorPairs: connectors.value,
    fusionSplices: fusion.value,
    mechanicalSplices: mechanical.value,
    splitter: splitterId || null,
    coefficients: { ...coefficients, splitterDb },
    fiberLossDb,
    connectorLossDb,
    fusionLossDb,
    mechanicalLossDb,
    splitterLossDb: splitterDb,
    totalDb,
    marginNote: LINK_MARGIN_NOTE
  };
}
