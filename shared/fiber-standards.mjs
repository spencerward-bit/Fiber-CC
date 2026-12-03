/**
 * Fiber color standards for the Color Optics field reference.
 *
 * Sequences were checked against published charts:
 * - TIA-598: ANSI/TIA-598 12-color order (Blue … Aqua).
 * - DIN VDE 0888: Deutsche Telekom / IEC 60304 order. Fibers 13–24 repeat
 *   with a black ring. The black slot (22, 34, …) is natural so the ring shows
 *   (Hexatronic DIN-0888, Belcom VDE 0888).
 * - Openreach / BT: TKF STC ULW colour code used on PIA-approved Openreach plant
 *   (Blue, Orange, Green, Red, Grey, Yellow, Brown, Violet, Black, White, Pink, Turquoise).
 *   No separate ring chart was found, so black keeps a contrasting ring.
 * - FT / Orange: France Telecom fiber order (Rouge, Bleu, Vert, Jaune, Violet,
 *   Blanc, Orange, Gris, Marron, Noir, Turquoise, Rose). Micromodule 10 is
 *   light green instead of black (Eduscol Orange code).
 * - Swisscom: Rot, Grün, Gelb, Blau, Weiss, Violett, Orange, Schwarz, Grau,
 *   Braun, Rosa, Türkis. Fiber 20 is transparent and ring-marked (R&M Swisscom).
 * - FIN2012 / SFS: Nexans and Hexatronic FIN2012. Position 8 is turquoise
 *   (the aqua/cyan fiber). Fiber 21 is clear because a ring does not show on black.
 */

export const DEFAULT_FIBER_STANDARD = "tia-598";

export const FIBER_SWATCHES = {
  Blue: { hex: "#0057B8", ink: "#FFFFFF" },
  Orange: { hex: "#FF7A00", ink: "#16191D" },
  Green: { hex: "#009E49", ink: "#16191D" },
  Brown: { hex: "#6E3B1E", ink: "#FFFFFF" },
  Slate: { hex: "#666666", ink: "#FFFFFF" },
  Grey: { hex: "#5C6772", ink: "#FFFFFF" },
  White: { hex: "#F2F2F2", ink: "#16191D" },
  Red: { hex: "#D50000", ink: "#FFFFFF" },
  Black: { hex: "#000000", ink: "#FFFFFF" },
  Yellow: { hex: "#FFD500", ink: "#16191D" },
  Violet: { hex: "#8A2BE2", ink: "#FFFFFF" },
  Rose: { hex: "#FF4F9A", ink: "#16191D" },
  Pink: { hex: "#FF4F9A", ink: "#16191D" },
  Aqua: { hex: "#00B3B8", ink: "#16191D" },
  Turquoise: { hex: "#006270", ink: "#FFFFFF" },
  Natural: { hex: "#F4EFE4", ink: "#16191D" },
  "Light Green": { hex: "#8FCE4A", ink: "#16191D" },
  Olive: { hex: "#556B2F", ink: "#FFFFFF" },
  Magenta: { hex: "#D0008F", ink: "#FFFFFF" },
  Tan: { hex: "#C79A63", ink: "#16191D" },
  Lime: { hex: "#9BE000", ink: "#16191D" }
};

/** Four extra ribbon colors used only by the TIA-598 16-fiber ribbon. */
export const TIA_RIBBON_EXTRAS = ["Olive", "Magenta", "Tan", "Lime"];

export const FIBER_STANDARDS = [
  {
    id: "tia-598",
    name: "TIA-598 (US / Int'l)",
    short: "TIA-598",
    allowsRibbon16: true,
    clearRepeatBlack: false,
    colors: [
      "Blue", "Orange", "Green", "Brown", "Slate", "White",
      "Red", "Black", "Yellow", "Violet", "Rose", "Aqua"
    ],
    note: "US and international. Fibers and tubes 13–24 repeat with a black ring, 25–36 with a double ring, and black keeps a contrasting ring."
  },
  {
    id: "din-vde-0888",
    name: "DIN VDE 0888 (Germany / Central Europe)",
    short: "DIN VDE",
    allowsRibbon16: false,
    clearRepeatBlack: true,
    colors: [
      "Red", "Green", "Blue", "Yellow", "White", "Grey",
      "Brown", "Violet", "Turquoise", "Black", "Orange", "Pink"
    ],
    note: "Germany and Central Europe. Fibers and tubes 13–24 repeat with a black ring, 25–36 with a double ring, and the black slot (22, 34, …) is natural."
  },
  {
    id: "openreach",
    name: "Openreach / BT (UK)",
    short: "Openreach",
    allowsRibbon16: false,
    clearRepeatBlack: false,
    colors: [
      "Blue", "Orange", "Green", "Red", "Grey", "Yellow",
      "Brown", "Violet", "Black", "White", "Pink", "Turquoise"
    ],
    note: "United Kingdom. Fibers and tubes 13–24 repeat with a black ring, 25–36 with a double ring, and black keeps a contrasting ring."
  },
  {
    id: "ft-orange",
    name: "FT / Orange (France)",
    short: "Orange",
    allowsRibbon16: false,
    clearRepeatBlack: false,
    colors: [
      "Red", "Blue", "Green", "Yellow", "Violet", "White",
      "Orange", "Grey", "Brown", "Black", "Turquoise", "Pink"
    ],
    tubeColors: [
      "Red", "Blue", "Green", "Yellow", "Violet", "White",
      "Orange", "Grey", "Brown", "Light Green", "Turquoise", "Pink"
    ],
    note: "France. Fiber 10 is black and tube 10 is light green. Tubes 13–24 repeat with one black ring, and 25–36 with two."
  },
  {
    id: "swisscom",
    name: "Swisscom (Switzerland)",
    short: "Swisscom",
    allowsRibbon16: false,
    clearRepeatBlack: true,
    colors: [
      "Red", "Green", "Yellow", "Blue", "White", "Violet",
      "Orange", "Black", "Grey", "Brown", "Pink", "Turquoise"
    ],
    note: "Switzerland. Fibers and tubes 13–24 repeat with a black ring, 25–36 with a double ring, and the black slot (20, 32, …) is natural."
  },
  {
    id: "fin-2012",
    name: "FIN 2012 / SFS (Finland / Nordics)",
    short: "FIN2012",
    allowsRibbon16: false,
    clearRepeatBlack: true,
    colors: [
      "Blue", "White", "Yellow", "Green", "Grey", "Orange",
      "Brown", "Turquoise", "Black", "Violet", "Pink", "Red"
    ],
    note: "Finland and the Nordics. Fibers and tubes 13–24 repeat with a black ring, 25–36 with a double ring, and the black slot (21, 33, …) is natural."
  }
];

export function getFiberStandard(id) {
  return FIBER_STANDARDS.find(standard => standard.id === id) || FIBER_STANDARDS[0];
}

export function swatchFor(name) {
  return FIBER_SWATCHES[name] || null;
}

/**
 * Color at a 1-based fiber or tube position, including repeat cycles.
 * `palette` overrides the standard list (used for the TIA 16-color ribbon).
 */
export function colorForPosition(standardOrId, position, role = "fiber", options = {}) {
  const standard = typeof standardOrId === "string" ? getFiberStandard(standardOrId) : standardOrId;
  const index = Number(position);

  if (!standard || !Number.isInteger(index) || index < 1) {
    return null;
  }

  const fallback = role === "tube" && standard.tubeColors ? standard.tubeColors : standard.colors;
  const palette = Array.isArray(options.palette) && options.palette.length ? options.palette : fallback;
  const cycle = Math.floor((index - 1) / palette.length);
  const slot = (index - 1) % palette.length;
  let name = palette[slot];
  const clearRepeat = options.clearRepeatBlack ?? standard.clearRepeatBlack;

  if (cycle > 0 && clearRepeat && name === "Black") {
    name = "Natural";
  }

  const swatch = swatchFor(name);

  if (!swatch) {
    return null;
  }

  return {
    name,
    hex: swatch.hex,
    ink: swatch.ink,
    cycle,
    slot: slot + 1
  };
}

/** Tube and fiber colors for a 1-based fiber number inside a cable. */
export function resolveFiberLookup(standardOrId, total, fibersPerTube) {
  const standard = typeof standardOrId === "string" ? getFiberStandard(standardOrId) : standardOrId;
  const fiberTotal = Number(total);
  const perTube = Number(fibersPerTube);

  if (!standard || !Number.isInteger(fiberTotal) || fiberTotal < 1 || !Number.isInteger(perTube) || perTube < 1) {
    return null;
  }

  const tube = Math.ceil(fiberTotal / perTube);
  const fiber = ((fiberTotal - 1) % perTube) + 1;

  return {
    total: fiberTotal,
    tube,
    fiber,
    tubeColor: colorForPosition(standard, tube, "tube"),
    fiberColor: colorForPosition(standard, fiber, "fiber")
  };
}
