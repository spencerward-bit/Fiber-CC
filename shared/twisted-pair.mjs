/** North American PIC / even-count twisted pair color code. */

export const PAIR_MAJOR_COLORS = ["White", "Red", "Black", "Yellow", "Violet"];
export const PAIR_MINOR_COLORS = ["Blue", "Orange", "Green", "Brown", "Slate"];
export const PAIRS_PER_BINDER = 25;
export const BINDERS_PER_SUPER_UNIT = 24;
export const PAIRS_PER_SUPER_UNIT = PAIRS_PER_BINDER * BINDERS_PER_SUPER_UNIT;

/**
 * Super-binder colors for 600-pair super-units.
 * Binder 25 (Violet/Slate) is not used inside a standard 600-pair super-unit.
 */
export const SUPER_UNIT_COLORS = ["White", "Red", "Black", "Yellow", "Violet", "Blue"];

export const BLOCK_110_GROUPS = ["White", "Red", "Black", "Yellow", "Violet"];

export const BLOCK_66_NOTES = [
  "M1-50 is a split 66 block: 50 rows, one pair on every two rows. Tip is the odd row and Ring is the even row, in standard 25-pair order.",
  "On a split block the left clips stay isolated from the right clips until a bridging clip is seated. Pull the clip to open the pair for testing.",
  "A non-split 66 block already connects every clip on the row, so the cable and the cross-connect are common without a bridging clip."
];

export const BLOCK_110_NOTES = [
  "A 110 row holds 25 pairs as 50 slots, left to right, Tip then Ring, in five groups of five pairs: White, Red, Black, Yellow, and Violet.",
  "C-4 connecting blocks cover 4 pairs and are the usual choice for data and Ethernet.",
  "C-5 connecting blocks cover 5 pairs and line up with one voice group on a 25-pair cable."
];

function colorAt(index) {
  const safeIndex = ((index % PAIRS_PER_BINDER) + PAIRS_PER_BINDER) % PAIRS_PER_BINDER;
  const major = PAIR_MAJOR_COLORS[Math.floor(safeIndex / PAIR_MINOR_COLORS.length)];
  const minor = PAIR_MINOR_COLORS[safeIndex % PAIR_MINOR_COLORS.length];
  return { major, minor };
}

/**
 * Tip is Major/Minor (base Major, stripe Minor).
 * Ring is Minor/Major (base Minor, stripe Major).
 */
export function getPairColors(pairNumber) {
  const pair = Number(pairNumber);
  const index = Number.isInteger(pair) && pair > 0 ? pair - 1 : 0;
  const { major, minor } = colorAt(index);

  return {
    major,
    minor,
    tipLabel: `${major}/${minor}`,
    ringLabel: `${minor}/${major}`,
    tipBase: major,
    tipStripe: minor,
    ringBase: minor,
    ringStripe: major
  };
}

/** Binder color within a super-unit. Binders 1–24 are White/Blue through Violet/Brown. */
export function getBinderColors(binderInSuper) {
  const binder = Number(binderInSuper);
  const index = Number.isInteger(binder) && binder > 0 ? binder - 1 : 0;
  const { major, minor } = colorAt(index);

  return {
    major,
    minor,
    label: `${major}/${minor}`
  };
}

export function locatePair(totalPair) {
  const total = Number(totalPair);

  if (!Number.isInteger(total) || total < 1) {
    return null;
  }

  const superUnitIndex = Math.floor((total - 1) / PAIRS_PER_SUPER_UNIT);
  const indexInSuper = (total - 1) % PAIRS_PER_SUPER_UNIT;
  const binderInSuper = Math.floor(indexInSuper / PAIRS_PER_BINDER) + 1;
  const pair = (indexInSuper % PAIRS_PER_BINDER) + 1;
  const overallBinder = superUnitIndex * BINDERS_PER_SUPER_UNIT + binderInSuper;
  const colors = getPairColors(pair);
  const binder = getBinderColors(binderInSuper);

  return {
    total,
    superUnitNumber: superUnitIndex + 1,
    superUnitColor: SUPER_UNIT_COLORS[superUnitIndex] || "",
    binderInSuper,
    overallBinder,
    pair,
    binderLabel: binder.label,
    binderMajor: binder.major,
    binderMinor: binder.minor,
    tipLabel: colors.tipLabel,
    ringLabel: colors.ringLabel,
    tipBase: colors.tipBase,
    tipStripe: colors.tipStripe,
    ringBase: colors.ringBase,
    ringStripe: colors.ringStripe
  };
}

export function superUnitsForPairs(totalPairs) {
  const total = Number(totalPairs);

  if (!Number.isInteger(total) || total < 1) {
    return [];
  }

  const binderTotal = Math.ceil(total / PAIRS_PER_BINDER);
  const units = [];
  let accounted = 0;
  let unitNumber = 1;

  while (accounted < binderTotal) {
    const binderCount = Math.min(BINDERS_PER_SUPER_UNIT, binderTotal - accounted);
    const pairStart = accounted * PAIRS_PER_BINDER + 1;
    const pairEnd = Math.min(total, (accounted + binderCount) * PAIRS_PER_BINDER);

    units.push({
      number: unitNumber,
      color: SUPER_UNIT_COLORS[unitNumber - 1] || "",
      binderStart: accounted + 1,
      binderCount,
      pairStart,
      pairEnd
    });

    accounted += binderCount;
    unitNumber += 1;
  }

  return units;
}

export function describePicPairDetail(location, { showSuperUnit = false } = {}) {
  if (!location) {
    return null;
  }

  const rows = [];

  if (showSuperUnit) {
    rows.push({
      label: "Super-Unit",
      value: `${location.superUnitNumber} · ${location.superUnitColor}`
    });
    rows.push({
      label: "Binder",
      value: `${location.binderInSuper} in super-unit · ${location.overallBinder} overall · ${location.binderLabel}`
    });
  } else {
    rows.push({
      label: "Binder",
      value: `${location.overallBinder} · ${location.binderLabel}`
    });
  }

  rows.push(
    { label: "Pair #", value: String(location.pair) },
    { label: "Total Pair #", value: String(location.total) },
    { label: "Tip", value: location.tipLabel },
    { label: "Ring", value: location.ringLabel }
  );

  return {
    title: `Pair ${location.total}`,
    rows
  };
}

export function getBlock66Pairs() {
  return Array.from({ length: PAIRS_PER_BINDER }, (_, index) => {
    const pair = index + 1;
    const colors = getPairColors(pair);

    return {
      pair,
      tipRow: pair * 2 - 1,
      ringRow: pair * 2,
      ...colors
    };
  });
}

export function getBlock110Pairs() {
  return Array.from({ length: PAIRS_PER_BINDER }, (_, index) => {
    const pair = index + 1;
    const colors = getPairColors(pair);
    const groupIndex = Math.floor(index / 5);

    return {
      pair,
      group: BLOCK_110_GROUPS[groupIndex],
      groupNumber: groupIndex + 1,
      positionInGroup: (index % 5) + 1,
      tipSlot: pair * 2 - 1,
      ringSlot: pair * 2,
      ...colors
    };
  });
}
