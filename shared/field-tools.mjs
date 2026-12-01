export const FIBER_PRESETS = [12, 24, 48, 96, 144, 288, 432, 864];
export const RECENT_LIMIT = 5;

const PAPER_EDGE_COLORS = new Set([
  "Blue",
  "Brown",
  "Slate",
  "Red",
  "Black",
  "Violet",
  "Olive",
  "Magenta"
]);

export function fiberEdgeClass(colorName) {
  return PAPER_EDGE_COLORS.has(colorName) ? "edge-paper" : "edge-ink";
}

/**
 * Color-cycle tracer used on tubes, fibers, and binder groups.
 * Cycle 0 is solid, then a single ring, a double ring, and a dashed stripe.
 */
export function tracerPattern(index, cycleLength) {
  const safeIndex = Number(index);
  const safeCycle = Number(cycleLength);
  const solid = { id: "solid", label: "Solid", short: "Solid", cycle: 0 };

  if (!Number.isInteger(safeIndex) || safeIndex < 1 || !Number.isInteger(safeCycle) || safeCycle < 1) {
    return solid;
  }

  const cycle = Math.floor((safeIndex - 1) / safeCycle);

  if (cycle <= 0) {
    return { ...solid, cycle };
  }

  if (cycle === 1) {
    return { id: "ring", label: "Single ring", short: "Ring", cycle };
  }

  if (cycle === 2) {
    return { id: "double-ring", label: "Double ring", short: "Double", cycle };
  }

  return { id: "dashed", label: "Dashed stripe", short: "Dashed", cycle };
}

export function describeRibbonMarks(tubeNumber) {
  const count = Number(tubeNumber);

  if (!Number.isInteger(count) || count < 1) {
    return "No ribbon marks";
  }

  const blocks = Math.floor(count / 5);
  const lines = count % 5;
  const parts = [];

  if (blocks) {
    parts.push(`${blocks} block${blocks === 1 ? "" : "s"}`);
  }

  if (lines) {
    parts.push(`${lines} line${lines === 1 ? "" : "s"}`);
  }

  return parts.length ? parts.join(" · ") : "No ribbon marks";
}

export function locateFiber(total, fibersPerTube) {
  const fiberTotal = Number(total);
  const perTube = Number(fibersPerTube);
  const tube = Math.ceil(fiberTotal / perTube);
  const fiber = ((fiberTotal - 1) % perTube) + 1;
  return { tube, fiber };
}

export function describeFiberDetail({
  total,
  tube,
  fiber,
  tubeColor,
  fiberColor,
  tubePattern,
  fiberPattern,
  ribbonMarks,
  unitLabel = "Tube"
}) {
  return {
    title: `Fiber ${total}`,
    rows: [
      { label: unitLabel, value: `${tube} · ${tubeColor} · ${tubePattern}` },
      { label: "Position", value: `${fiber} · ${fiberColor} · ${fiberPattern}` },
      {
        label: unitLabel === "Ribbon" ? "Ribbon ID" : "Ribbon marks",
        value: ribbonMarks
      }
    ]
  };
}

export function describePairDetail({
  total,
  binder,
  pair,
  binderLabel,
  binderPattern,
  tipLabel,
  ringLabel
}) {
  return {
    title: `Pair ${total}`,
    rows: [
      { label: "Binder", value: `${binder} · ${binderLabel} · ${binderPattern}` },
      { label: "Position", value: `${pair} · Tip ${tipLabel} · Ring ${ringLabel}` }
    ]
  };
}

export function classifyFiberPreset(size, { allowedSizes, sequenceFits }) {
  const inTier = allowedSizes.includes(size);
  const fits = sequenceFits !== false;

  return {
    allowed: inTier && fits,
    premiumLocked: !inTier,
    sequenceLocked: inTier && !fits
  };
}

export function rememberLookup(entries, entry, limit = RECENT_LIMIT) {
  const source = Array.isArray(entries) ? entries.filter(item => item && item.id) : [];
  const existing = source.find(item => item.id === entry.id);
  const merged = {
    ...entry,
    pinned: Boolean(existing?.pinned)
  };
  const next = [merged, ...source.filter(item => item.id !== entry.id)];

  while (next.length > limit) {
    let removable = -1;

    for (let index = next.length - 1; index >= 0; index -= 1) {
      if (!next[index].pinned) {
        removable = index;
        break;
      }
    }

    if (removable === -1) {
      return source;
    }

    next.splice(removable, 1);
  }

  return next;
}

export function togglePin(entries, id) {
  return entries.map(item => (
    item.id === id ? { ...item, pinned: !item.pinned } : item
  ));
}

export function clearUnpinned(entries) {
  return entries.filter(item => item.pinned);
}
