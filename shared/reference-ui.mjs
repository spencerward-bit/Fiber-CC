import {
  AB_CROSSOVER,
  GIGABIT_CROSSOVER,
  MODULAR_JACKS,
  POE_CHANNEL_NOTE,
  POE_MODES,
  POE_STANDARDS,
  T568_SWAPPED_PINS,
  USOC_NOTES,
  crossoverLanding,
  pinByNumber,
  standardPins,
  usocPinsFor
} from "./modular-jacks.mjs";
import {
  FIBER_CHANNELS,
  FIBER_CONNECTORS,
  FIBER_JACKETS,
  LOSS_PRESETS,
  MPO_FIBER_COLORS,
  MPO_POLARITY_NOTE,
  MPO_TYPES,
  POLISH_TYPES,
  SPLITTER_LOSS_DB,
  UPC_APC_WARNING,
  estimateLinkLoss,
  mpo12Polarity
} from "./fiber-link.mjs";
import {
  COPPER_OHMS_PER_KFT,
  DMX_EXTRA_PINS,
  DMX_WARNING,
  FIRE_CABLES,
  FIRE_NOTES,
  OSDP_WIRING,
  RS232_NOTES,
  RS232_PINS,
  RS485_NOTES,
  SPEAKER_CHART_LOADS,
  SPEAKER_NOTES,
  SPEAKER_TAPS_WATTS,
  SYSTEM_VOLTAGES,
  THERMOSTAT_DISCLAIMER,
  THERMOSTAT_TERMINALS,
  WIEGAND_CONDUCTORS,
  WIEGAND_NOTES,
  WIRE_GAUGES,
  XLR_PINS,
  ampSizeWatts,
  speakerDistanceChart,
  voltageDrop
} from "./low-voltage.mjs";

let openAccount = () => {};
let sectionIsOpen = () => false;
const accessRefreshers = [];

function h(tag, attrs, ...children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null || value === false) continue;
      if (key === "class") node.className = value;
      else if (key.startsWith("on") && typeof value === "function") {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else {
        node.setAttribute(key, value === true ? "" : String(value));
      }
    }
  }
  for (const child of children) {
    if (child == null || child === false) continue;
    if (Array.isArray(child)) node.append(...child.filter(item => item != null && item !== false));
    else node.append(child);
  }
  return node;
}

function text(tag, className, value) {
  return h(tag, { class: className }, String(value));
}

function panel(kicker, title, ...children) {
  return h("section", { class: "ethernet-panel ref-card" },
    kicker ? text("p", "hero-eyebrow", kicker) : null,
    title ? text("h2", "ref-title", title) : null,
    ...children
  );
}

function noteList(items) {
  return h("div", { class: "ref-notes" }, items.map(item => text("p", "", item)));
}

function lockCard(section, title, message) {
  return h("div", { class: "premium-locked-panel", "data-premium-kind": "lock", "data-premium-section": section },
    text("p", "hero-eyebrow", "Premium"),
    text("h2", "", title),
    text("p", "", message),
    h("button", { class: "home-link-btn", type: "button", onclick: () => openAccount() }, "View Premium Access")
  );
}

function premiumWrap(section, title, message, body) {
  body.setAttribute("data-premium-kind", "body");
  body.setAttribute("data-premium-section", section);
  body.classList.add("hidden");
  return h("div", { class: "ref-stack" }, lockCard(section, title, message), body);
}

function fill(id, node) {
  const root = document.getElementById(id);
  if (root) root.replaceChildren(node);
}

function formatNumber(value, digits) {
  if (!Number.isFinite(value)) return "—";
  return value.toFixed(digits);
}

function pinButton(pin, { selected, unused, onClick }) {
  return h("button", {
    type: "button",
    class: `plug-pin${selected ? " is-selected" : ""}${unused ? " is-unused" : ""}`,
    style: `--pin:${pin.hex};--ink:${pin.ink}`,
    "aria-pressed": selected ? "true" : "false",
    onclick: onClick
  },
    text("span", "plug-pin-num", pin.pin),
    text("span", "plug-pin-name", pin.short || pin.legacy || pin.color)
  );
}

function plugRow(label, pins, selected, onPick, unusedPins = []) {
  return h("div", { class: "plug-block" },
    text("p", "plug-label", label),
    h("span", { class: "plug-latch", "aria-label": "Latch", title: "Latch" }),
    h("div", { class: "plug-face", style: `--pins:${pins.length}` },
      pins.map(pin => pinButton(pin, {
        selected: selected === pin.pin && !unusedPins.includes(pin.pin),
        unused: unusedPins.includes(pin.pin) || pin.active === false,
        onClick: () => onPick(pin.pin)
      }))
    )
  );
}

function buildRj45() {
  let mode = "B";
  let selected = 1;
  const switcher = h("div", { class: "seg", role: "group", "aria-label": "Pinout standard" });
  const face = h("div", { class: "plug-stack" });
  const detail = h("div", { class: "ref-detail", "aria-live": "polite" });

  function paint() {
    switcher.replaceChildren(...["A", "B", "cross"].map(id => {
      const label = id === "cross" ? "Crossover" : `T568${id}`;
      return h("button", {
        type: "button",
        class: `pair-mode-btn${mode === id ? " is-active" : ""}`,
        "aria-pressed": mode === id ? "true" : "false",
        onclick: () => {
          mode = id;
          paint();
        }
      }, label);
    }));

    if (mode === "cross") {
      const near = standardPins("B").map(pin => ({ ...pin, pin: pin.pin }));
      const farPins = standardPins("B").map(pin => {
        const landing = crossoverLanding(pin.pin, AB_CROSSOVER);
        const far = pinByNumber("A", landing.farPin);
        return { ...pin, pin: landing.farPin, short: pin.short, hex: pin.hex, ink: pin.ink, color: pin.color };
      }).sort((a, b) => a.pin - b.pin);
      face.replaceChildren(
        plugRow("T568B end", near, selected, pin => {
          selected = pin;
          paint();
        }),
        plugRow("Same wire at the T568A end", farPins, crossoverLanding(selected).farPin, pin => {
          const match = Object.entries(AB_CROSSOVER).find(([, far]) => far === pin);
          selected = match ? Number(match[0]) : pin;
          paint();
        })
      );
      const landing = crossoverLanding(selected);
      const gigabit = crossoverLanding(selected, GIGABIT_CROSSOVER);
      const wire = pinByNumber("B", selected);
      const lines = [
        ["Wire", wire.color],
        ["Pair", `Pair ${wire.pair}`],
        ["T568B pin", String(landing.nearPin)],
        ["Lands on T568A pin", String(landing.farPin)],
        ["10/100", landing.straight ? "Stays on this pin" : "Transmit and receive swap"],
        ["Gigabit crossover pin", String(gigabit.farPin)]
      ];
      detail.replaceChildren(
        text("h3", "", `Pin ${selected} crossover`),
        factList(lines),
        text("p", "ref-fine", "An A-to-B cable crosses pairs 2 and 3 only. That is the 10/100 crossover. A gigabit crossover also swaps pins 4/5 with 7/8. Most current ports do this with Auto-MDI-X, so a crossover cable is rarely required.")
      );
      return;
    }

    const pins = standardPins(mode);
    face.replaceChildren(plugRow(`T568${mode}`, pins, selected, pin => {
      selected = pin;
      paint();
    }));
    const pin = pinByNumber(mode, selected);
    const moved = T568_SWAPPED_PINS.includes(pin.pin);
    detail.replaceChildren(
      text("h3", "", `Pin ${pin.pin} · ${pin.color}`),
      factList([
        ["Pair", `Pair ${pin.pair}`],
        ["10/100", pin.tenHundred],
        ["1000BASE-T", pin.gigabit],
        ["Other standard", moved ? "Green and orange pairs swap on this pin" : "Same color on T568A and T568B"]
      ]),
      text("p", "ref-fine", "10/100 TX and RX are the MDI, or NIC, direction. A switch port swaps them. 1000BASE-T is bidirectional on all four pairs. Pins 4/5 and 7/8 are idle on 10/100.")
    );
  }

  paint();
  return panel("8P8C", "RJ45 pinout",
    text("p", "ref-lead", "Tap a pin. T568B is the usual commercial end. T568A is common in homes and on government work. A crossover is one end of each."),
    switcher,
    face,
    detail
  );
}

function factList(rows) {
  const list = h("dl", { class: "info-facts" });
  rows.forEach(([label, value]) => {
    list.append(text("dt", "", label), text("dd", "", value));
  });
  return list;
}

function buildPoe() {
  const head = h("tr", {},
    ["Standard", "Name", "PSE", "PD", "Pairs", "Voltage", "Cable"].map(label => text("th", "", label))
  );
  const table = h("table", { class: "ref-table" },
    h("thead", {}, head),
    h("tbody", {}, POE_STANDARDS.map(row => h("tr", {},
      text("td", "", row.standard),
      text("td", "", `${row.name} · ${row.type}`),
      text("td", "", row.pseWatts),
      text("td", "", row.pdWatts),
      text("td", "", row.pairs),
      text("td", "", row.voltage),
      text("td", "", row.cable)
    )))
  );
  return panel("Power", "PoE standards",
    h("div", { class: "ref-table-wrap poe-table" }, table),
    h("div", { class: "poe-cards" }, POE_STANDARDS.map(row => h("article", { class: "ethernet-stat-card ref-mini" },
      text("span", "ethernet-stat-label", `${row.standard} · ${row.type}`),
      text("strong", "", row.name),
      text("p", "", `PSE ${row.pseWatts}`),
      text("p", "", `PD ${row.pdWatts} · ${row.pairs} · ${row.voltage}`),
      text("p", "ref-fine", row.cable)
    ))),
    text("p", "ref-fine", "Type 4 PSE power is 90 W in the standard, and some supplies are listed up to 99.9 W. The powered device still gets 71.3 W at the far end of a compliant channel."),
    h("div", { class: "ref-cards" }, POE_MODES.map(mode => h("article", { class: "ethernet-stat-card ref-mini" },
      text("span", "ethernet-stat-label", mode.name),
      text("strong", "", mode.pins),
      text("p", "", mode.note)
    ))),
    text("p", "ref-fine", POE_CHANNEL_NOTE)
  );
}

function buildRj11() {
  let jackId = "RJ11";
  let selected = 4;
  const switcher = h("div", { class: "seg", role: "group", "aria-label": "Modular jack" });
  const face = h("div", {});
  const detail = h("div", { class: "ref-detail", "aria-live": "polite" });

  function paint() {
    const jack = MODULAR_JACKS.find(entry => entry.id === jackId);
    switcher.replaceChildren(...MODULAR_JACKS.map(entry => h("button", {
      type: "button",
      class: `pair-mode-btn${entry.id === jackId ? " is-active" : ""}`,
      "aria-pressed": entry.id === jackId ? "true" : "false",
      onclick: () => {
        jackId = entry.id;
        paint();
      }
    }, `${entry.name} ${entry.positions}`)));
    const pins = usocPinsFor(jackId);
    face.replaceChildren(plugRow(`${jack.name} · ${jack.positions}`, pins, selected, pin => {
      selected = pin;
      paint();
    }));
    const pin = pins.find(entry => entry.pin === selected);
    detail.replaceChildren(
      text("h3", "", pin.active ? `Pin ${pin.pin} · Pair ${pin.pair}` : `Pin ${pin.pin} is not used on ${jack.name}`),
      factList([
        ["Legacy color", pin.legacy],
        ["25-pair color", pin.pic],
        ["Pair", `Pair ${pin.pair} · ${pin.polarity}`],
        ["Jack", jack.note]
      ])
    );
  }

  paint();
  return h("div", { class: "ref-stack" },
    panel("6-position", "RJ11, RJ14, and RJ25",
      text("p", "ref-lead", "Latch down, pins left to right. Dim pins are not present on the jack you picked. Pair 1 is the center, pins 3 and 4."),
      switcher,
      face,
      detail,
      noteList(USOC_NOTES)
    )
  );
}

function buildConnectors() {
  return h("div", { class: "ref-stack" },
    panel("Ferrules", "Connectors",
      h("div", { class: "ref-cards" }, FIBER_CONNECTORS.map(entry => h("article", { class: "ethernet-stat-card ref-mini" },
        text("span", "ethernet-stat-label", entry.ferrule),
        text("strong", "", entry.name),
        text("p", "", entry.use),
        text("p", "ref-fine", entry.mating)
      )))
    ),
    panel("End face", "UPC and APC",
      h("div", { class: "polish-grid" }, POLISH_TYPES.map(entry => h("article", { class: "polish-card", style: `--swatch:${entry.hex}` },
        text("span", "polish-color", entry.color),
        text("h3", "", entry.name),
        text("p", "", entry.angle),
        text("p", "", entry.returnLoss),
        text("p", "ref-fine", entry.note)
      ))),
      h("div", { class: "ref-warning" }, text("strong", "", UPC_APC_WARNING))
    ),
    panel("TIA-598", "Jacket colors",
      h("div", { class: "jacket-grid" }, FIBER_JACKETS.filter(entry => entry.id !== "OS2").map(entry => {
        const chip = h("article", { class: "jacket-chip" },
          h("span", { class: "jacket-swatch", style: `background:${entry.hex};color:${entry.ink}` }, entry.color.split(" or ")[0]),
          entry.altHex ? h("span", { class: "jacket-swatch", style: `background:${entry.altHex};color:${entry.altInk}` }, "Violet") : null,
          text("strong", "", entry.id === "OS1" ? "OS1 / OS2" : entry.name),
          text("span", "", `${entry.mode} · ${entry.core}`),
          text("p", "ref-fine", entry.note)
        );
        return chip;
      })),
      text("p", "ref-fine", "Orange covers both OM1 and OM2. Aqua covers OM3 and often OM4. Read the jacket print before you trust the color.")
    ),
    buildMpo()
  );
}

function buildMpo() {
  let type = "B";
  const switcher = h("div", { class: "seg", role: "group", "aria-label": "MPO-12 polarity" });
  const map = h("div", { class: "mpo-map" });
  const detail = h("p", { class: "ref-fine" });

  function row(label, key, fiberNumbers) {
    return h("div", { class: `mpo-end key-${key}` },
      text("p", "plug-label", `${label} · key ${key}`),
      key === "up" ? h("span", { class: "mpo-key", "aria-hidden": "true" }) : null,
      h("div", { class: "mpo-row" }, fiberNumbers.map(fiber => {
        const color = MPO_FIBER_COLORS[fiber - 1];
        return h("span", { class: "mpo-cell", style: `background:${color.hex};color:${color.ink}`, title: color.name }, String(fiber));
      })),
      key === "down" ? h("span", { class: "mpo-key", "aria-hidden": "true" }) : null
    );
  }

  function paint() {
    const polarity = mpo12Polarity(type);
    switcher.replaceChildren(...Object.values(MPO_TYPES).map(entry => h("button", {
      type: "button",
      class: `pair-mode-btn${entry.id === type ? " is-active" : ""}`,
      "aria-pressed": entry.id === type ? "true" : "false",
      onclick: () => {
        type = entry.id;
        paint();
      }
    }, entry.name)));
    map.replaceChildren(
      row("Near", polarity.nearKey, polarity.nearOrder),
      row("Far", polarity.farKey, polarity.farOrder)
    );
    detail.textContent = `${polarity.summary} ${MPO_POLARITY_NOTE}`;
  }

  paint();
  return panel("MPO-12", "Trunk polarity",
    text("p", "ref-lead", "Numbers are the fiber, colored in the TIA order. Type B is the flipped trunk you can check on the connector."),
    switcher,
    map,
    detail
  );
}

function unitSwitch(buttons, current, onPick) {
  return h("div", { class: "seg seg-tight", role: "group" },
    buttons.map(entry => h("button", {
      type: "button",
      class: `pair-mode-btn${entry.id === current ? " is-active" : ""}`,
      "aria-pressed": entry.id === current ? "true" : "false",
      onclick: () => onPick(entry.id)
    }, entry.label))
  );
}

function field(label, control) {
  return h("label", { class: "calc-field" }, text("span", "", label), control);
}

function numberInput(value, onInput, { min = "0", step = "1" } = {}) {
  return h("input", {
    class: "calc-input",
    type: "number",
    inputmode: "decimal",
    min,
    step,
    value,
    oninput: event => onInput(event.target.value)
  });
}

function buildLinkLoss() {
  const state = {
    channel: "sm1310",
    preset: "tia",
    distance: "1",
    distanceUnit: "km",
    connectorPairs: "2",
    fusionSplices: "2",
    mechanicalSplices: "0",
    splitter: "",
    coefficients: {}
  };
  const result = h("div", { class: "calc-result", "aria-live": "polite" });
  const custom = h("div", { class: "calc-custom hidden" });

  function syncCustom() {
    const preset = LOSS_PRESETS[state.preset];
    const values = state.preset === "custom" ? state.coefficients : {
      fiberDbPerKm: preset.fiberDbPerKm[state.channel],
      connectorDb: preset.connectorDb,
      fusionDb: preset.fusionDb,
      mechanicalDb: preset.mechanicalDb
    };
    custom.classList.toggle("hidden", state.preset !== "custom");
    custom.replaceChildren(
      field("Fiber dB/km", numberInput(String(values.fiberDbPerKm), value => {
        state.coefficients.fiberDbPerKm = value;
        paint();
      }, { step: "0.01" })),
      field("Connector pair dB", numberInput(String(values.connectorDb), value => {
        state.coefficients.connectorDb = value;
        paint();
      }, { step: "0.01" })),
      field("Fusion splice dB", numberInput(String(values.fusionDb), value => {
        state.coefficients.fusionDb = value;
        paint();
      }, { step: "0.01" })),
      field("Mechanical splice dB", numberInput(String(values.mechanicalDb), value => {
        state.coefficients.mechanicalDb = value;
        paint();
      }, { step: "0.01" }))
    );
  }

  function paint() {
    const estimate = estimateLinkLoss({
      ...state,
      preset: state.preset === "custom" ? "tia" : state.preset,
      coefficients: state.preset === "custom" ? state.coefficients : {}
    });
    if (!estimate.ok) {
      result.replaceChildren(text("p", "calc-error", estimate.error));
      return;
    }
    const coeff = estimate.coefficients;
    const rows = [
      ["Fiber", `${formatNumber(coeff.fiberDbPerKm, 2)} dB/km × ${formatNumber(estimate.lengthKm, 3)} km`, estimate.fiberLossDb],
      ["Connectors", `${formatNumber(coeff.connectorDb, 2)} dB × ${estimate.connectorPairs}`, estimate.connectorLossDb],
      ["Fusion splices", `${formatNumber(coeff.fusionDb, 2)} dB × ${estimate.fusionSplices}`, estimate.fusionLossDb],
      ["Mechanical splices", `${formatNumber(coeff.mechanicalDb, 2)} dB × ${estimate.mechanicalSplices}`, estimate.mechanicalLossDb],
      ["Splitter", estimate.splitter ? `${estimate.splitter} · ${formatNumber(coeff.splitterDb, 2)} dB` : "None", estimate.splitterLossDb]
    ];
    result.replaceChildren(
      text("p", "ethernet-stat-label", state.preset === "custom" ? "Custom values" : coeff.presetLabel),
      text("p", "calc-total", `${formatNumber(estimate.totalDb, 2)} dB`),
      text("p", "ref-lead", "Estimated link loss"),
      h("ul", { class: "calc-break" }, rows.map(([name, formula, loss]) => h("li", {},
        text("strong", "", name),
        text("span", "", formula),
        text("b", "", `${formatNumber(loss, 2)} dB`)
      ))),
      text("p", "ref-fine", estimate.marginNote)
    );
  }

  const form = h("form", { class: "calc-form", onsubmit: event => event.preventDefault() },
    field("Fiber and wavelength", h("select", {
      class: "calc-input",
      onchange: event => {
        state.channel = event.target.value;
        syncCustom();
        paint();
      }
    }, Object.values(FIBER_CHANNELS).map(channel => h("option", { value: channel.id }, channel.label)))),
    field("Loss values", h("select", {
      class: "calc-input",
      onchange: event => {
        state.preset = event.target.value;
        if (state.preset === "custom") {
          const preset = LOSS_PRESETS.tia;
          state.coefficients = {
            fiberDbPerKm: preset.fiberDbPerKm[state.channel],
            connectorDb: preset.connectorDb,
            fusionDb: preset.fusionDb,
            mechanicalDb: preset.mechanicalDb
          };
        } else {
          state.coefficients = {};
        }
        syncCustom();
        paint();
      }
    },
      ...Object.values(LOSS_PRESETS).map(preset => h("option", { value: preset.id }, preset.label)),
      h("option", { value: "custom" }, "Custom")
    )),
    h("div", { class: "calc-span" },
      field("Distance", numberInput(state.distance, value => {
        state.distance = value;
        paint();
      }, { step: "any" })),
      unitSwitch(
        [{ id: "km", label: "km" }, { id: "m", label: "m" }, { id: "ft", label: "ft" }],
        state.distanceUnit,
        unit => {
          state.distanceUnit = unit;
          form.querySelectorAll("[data-distance-unit]").forEach(button => {
            const active = button.getAttribute("data-distance-unit") === unit;
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", active ? "true" : "false");
          });
          paint();
        }
      )
    ),
    field("Mated connector pairs", numberInput(state.connectorPairs, value => {
      state.connectorPairs = value;
      paint();
    })),
    field("Fusion splices", numberInput(state.fusionSplices, value => {
      state.fusionSplices = value;
      paint();
    })),
    field("Mechanical splices", numberInput(state.mechanicalSplices, value => {
      state.mechanicalSplices = value;
      paint();
    })),
    field("Splitter", h("select", {
      class: "calc-input",
      onchange: event => {
        state.splitter = event.target.value;
        paint();
      }
    },
      h("option", { value: "" }, "None"),
      ...Object.keys(SPLITTER_LOSS_DB).map(id => h("option", { value: id }, `${id} · ${SPLITTER_LOSS_DB[id].toFixed(1)} dB`))
    )),
    custom
  );

  const distanceSwitch = form.querySelector(".seg");
  distanceSwitch.querySelectorAll("button").forEach(button => {
    const label = button.textContent;
    button.setAttribute("data-distance-unit", label);
  });

  syncCustom();
  paint();
  return panel("Offline", "Link loss",
    text("p", "ref-lead", "The numbers under the total are the per-unit values used for this estimate. Splitter loss is a typical maximum and does not include the connector pairs you counted above."),
    form,
    result
  );
}

function conductorRow(entry) {
  return h("li", { class: "wire-row" },
    h("span", { class: "wire-chip", style: `background:${entry.hex};color:${entry.ink}` }, entry.color),
    h("span", { class: "wire-copy" },
      text("strong", "", entry.role),
      text("span", "", entry.note || "")
    )
  );
}

function buildAccess() {
  return h("div", { class: "ref-stack" },
    panel("Readers", "Wiegand",
      text("p", "ref-lead", "Standard 6-conductor convention. Yellow and blue are the extra leads some readers add."),
      h("ul", { class: "wire-list" }, WIEGAND_CONDUCTORS.map(conductorRow)),
      noteList(WIEGAND_NOTES)
    ),
    premiumWrap("osdp", "OSDP", "OSDP reader wiring is included with Premium. The Wiegand colors above stay open.",
      panel("RS-485", OSDP_WIRING.name,
        factList([
          ["Power", OSDP_WIRING.power],
          ["Data", OSDP_WIRING.data],
          ["Termination", OSDP_WIRING.termination],
          ["Distance", OSDP_WIRING.distance],
          ["Shield", OSDP_WIRING.shield]
        ]),
        text("p", "ref-fine", OSDP_WIRING.note)
      )
    ),
    premiumWrap("fire", "Fire alarm cable", "FPL, FPLR, and FPLP jacket ratings are included with Premium.",
      panel("NEC 760", "Fire alarm wire",
        h("div", { class: "ref-cards" }, FIRE_CABLES.map(entry => h("article", { class: "ethernet-stat-card ref-mini" },
          text("span", "ethernet-stat-label", entry.article),
          text("strong", "", entry.name),
          text("p", "", entry.rating),
          text("p", "ref-fine", entry.substitution)
        ))),
        noteList(FIRE_NOTES)
      )
    )
  );
}

function db9() {
  const top = [1, 2, 3, 4, 5];
  const bottom = [6, 7, 8, 9];
  const cell = pin => {
    const entry = RS232_PINS.find(item => item.pin === pin);
    const hot = pin === 2 || pin === 3 || pin === 5;
    return h("span", { class: `db9-pin${hot ? " is-hot" : ""}` },
      text("b", "", String(pin)),
      text("span", "", entry.name)
    );
  };
  return h("div", { class: "db9" },
    h("div", { class: "db9-row" }, top.map(cell)),
    h("div", { class: "db9-row db9-row-low" }, bottom.map(cell))
  );
}

function buildAv() {
  const chart = speakerDistanceChart();
  let taps = "40";
  const ampOut = h("p", { class: "calc-total calc-total-small" });
  function paintAmp() {
    const watts = ampSizeWatts(taps);
    ampOut.textContent = watts == null ? "Enter the tap total." : `${formatNumber(watts, 1)} W amplifier`;
  }
  paintAmp();
  return h("div", { class: "ref-stack" },
    panel("Serial", "RS-232 DB9",
      text("p", "ref-lead", "Looking at the male DTE plug. Highlighted pins are the ones most control jobs use."),
      db9(),
      noteList(RS232_NOTES)
    ),
    panel("Differential", "RS-485", noteList(RS485_NOTES)),
    panel("Audio and lighting", "XLR and DMX512",
      h("div", { class: "ref-table-wrap" }, h("table", { class: "ref-table" },
        h("thead", {}, h("tr", {}, text("th", "", "Pin"), text("th", "", "Audio XLR"), text("th", "", "DMX512"))),
        h("tbody", {},
          XLR_PINS.map(pin => h("tr", {},
            text("td", "", String(pin.pin)),
            text("td", "", pin.audio),
            text("td", "", pin.dmx)
          )),
          DMX_EXTRA_PINS.map(pin => h("tr", {},
            text("td", "", String(pin.pin)),
            text("td", "", "—"),
            text("td", "", pin.role)
          ))
        )
      )),
      h("div", { class: "ref-warning" }, text("strong", "", DMX_WARNING)),
      text("p", "ref-fine", "DMX512's standard connector is the 5-pin XLR. 3-pin DMX uses pins 1, 2, and 3 the same way, and it is common, but it is not the standard connector.")
    ),
    panel("70 V", "Constant-voltage speakers",
      text("p", "ref-lead", "Common taps"),
      h("ul", { class: "tap-list" }, SPEAKER_TAPS_WATTS.map(watts => text("li", "", `${watts} W`))),
      field("Total of the taps", numberInput(taps, value => {
        taps = value;
        paintAmp();
      }, { step: "0.5" })),
      text("p", "ethernet-stat-label", "20% headroom"),
      ampOut,
      h("div", { class: "ref-table-wrap" }, h("table", { class: "ref-table" },
        h("thead", {}, h("tr", {},
          text("th", "", "AWG"),
          ...SPEAKER_CHART_LOADS.map(watts => text("th", "", `${watts} W`))
        )),
        h("tbody", {}, chart.map(row => h("tr", {},
          text("td", "", String(row.awg)),
          ...row.distances.map(entry => text("td", "", `${Math.round(entry.feet).toLocaleString("en-US")} ft`))
        )))
      )),
      noteList(SPEAKER_NOTES)
    )
  );
}

function buildThermostat() {
  let selected = "R";
  const board = h("div", { class: "term-grid", role: "group", "aria-label": "Thermostat terminals" });
  const detail = h("div", { class: "ref-detail", "aria-live": "polite" });

  function paint() {
    const openFull = sectionIsOpen("thermostat-full");
    board.replaceChildren(...THERMOSTAT_TERMINALS.map(entry => {
      const gated = entry.group === "full" && !openFull;
      return h("button", {
        type: "button",
        class: `term-key${selected === entry.id ? " is-selected" : ""}${gated ? " is-locked" : ""}`,
        style: gated ? "" : `--pin:${entry.hex};--ink:${entry.ink}`,
        "aria-pressed": selected === entry.id ? "true" : "false",
        onclick: () => {
          selected = entry.id;
          paint();
        }
      }, text("span", "", entry.letters), text("small", "", gated ? "Premium" : entry.color));
    }));
    const entry = THERMOSTAT_TERMINALS.find(item => item.id === selected);
    const facts = factList([
      ["Usual color", entry.color],
      ["Conventional", entry.conventional],
      ["Heat pump", entry.heatPump]
    ]);
    if (entry.group === "full") {
      const lock = h("div", { "data-premium-kind": "lock", "data-premium-section": "thermostat-full" },
        text("p", "", "Heat-pump and second-stage notes are included with Premium. Verify the conductor at the control board."),
        h("button", { class: "home-link-btn", type: "button", onclick: () => openAccount() }, "View Premium Access")
      );
      facts.setAttribute("data-premium-kind", "body");
      facts.setAttribute("data-premium-section", "thermostat-full");
      if (openFull) lock.classList.add("hidden");
      else facts.classList.add("hidden");
      detail.replaceChildren(text("h3", "", entry.letters), lock, facts);
      return;
    }
    detail.replaceChildren(text("h3", "", entry.letters), facts);
  }

  accessRefreshers.push(paint);
  paint();
  return panel("24 VAC", "Thermostat terminals",
    h("div", { class: "ref-warning" }, text("strong", "", THERMOSTAT_DISCLAIMER)),
    text("p", "ref-lead", "R, C, W, Y, and G are the conventional set. O/B, Aux, and E are the heat-pump set."),
    board,
    detail
  );
}

function gaugePhrase(result) {
  if (!result) return "None of 12–24 AWG holds this limit. Shorten the run, raise the voltage, or cut the load.";
  return `${result.awg} AWG or thicker`;
}

function buildVoltageDrop() {
  const state = {
    system: "24dc",
    load: "0.5",
    loadUnit: "A",
    distance: "150",
    distanceUnit: "ft",
    awg: "18",
    parallel: false
  };
  const result = h("div", { class: "calc-result", "aria-live": "polite" });
  const units = h("div", {});
  const distanceUnits = h("div", {});

  function paintUnits() {
    units.replaceChildren(unitSwitch(
      [{ id: "A", label: "Amps" }, { id: "W", label: "Watts" }],
      state.loadUnit,
      unit => {
        state.loadUnit = unit;
        paintUnits();
        paint();
      }
    ));
    distanceUnits.replaceChildren(unitSwitch(
      [{ id: "ft", label: "ft" }, { id: "m", label: "m" }],
      state.distanceUnit,
      unit => {
        state.distanceUnit = unit;
        paintUnits();
        paint();
      }
    ));
  }

  function paint() {
    const drop = voltageDrop(state);
    if (!drop.ok) {
      result.replaceChildren(text("p", "calc-error", drop.error));
      return;
    }
    result.replaceChildren(
      h("div", { class: "calc-headline" },
        text("p", "calc-total", `${formatNumber(drop.percent, 1)}%`),
        h("span", { class: `calc-badge badge-${drop.badge.id}` }, drop.badge.label)
      ),
      text("p", "ref-lead", drop.badge.detail),
      factList([
        ["Voltage drop", `${formatNumber(drop.drop, 2)} V`],
        ["Voltage at the device", drop.atDevice < 0 ? "Below 0 V" : `${formatNumber(drop.atDevice, 2)} V`],
        ["Current used", `${formatNumber(drop.amps, 2)} A`],
        ["Round-trip resistance", `${formatNumber(drop.roundTripOhms, 3)} Ω`],
        ["Under 3%", gaugePhrase(drop.minAwg3)],
        ["Under 5%", gaugePhrase(drop.minAwg5)]
      ]),
      text("p", "ref-fine", `${drop.note} Copper resistance is the 20°C value for ${drop.awg} AWG, ${formatNumber(COPPER_OHMS_PER_KFT[drop.awg], 3)} Ω per 1,000 ft.`)
    );
  }

  paintUnits();
  paint();
  return panel("Offline", "Voltage drop",
    text("p", "ref-lead", "One-way distance. The math uses the round trip. Pass is 3% or less. Caution is 5% or less. Over 10% is a high drop."),
    h("form", { class: "calc-form", onsubmit: event => event.preventDefault() },
      field("System voltage", h("select", {
        class: "calc-input",
        onchange: event => {
          state.system = event.target.value;
          paint();
        }
      }, SYSTEM_VOLTAGES.map(entry => h("option", { value: entry.id, selected: entry.id === state.system ? true : null }, entry.label)))),
      field("Copper gauge", h("select", {
        class: "calc-input",
        onchange: event => {
          state.awg = event.target.value;
          paint();
        }
      }, WIRE_GAUGES.map(awg => h("option", { value: String(awg), selected: String(awg) === state.awg ? true : null }, `${awg} AWG`)))),
      h("div", { class: "calc-span" },
        field("Load", numberInput(state.load, value => {
          state.load = value;
          paint();
        }, { step: "any" })),
        units
      ),
      h("div", { class: "calc-span" },
        field("One-way distance", numberInput(state.distance, value => {
          state.distance = value;
          paint();
        }, { step: "any" })),
        distanceUnits
      ),
      field("Conductors", h("select", {
        class: "calc-input",
        onchange: event => {
          state.parallel = event.target.value === "parallel";
          paint();
        }
      },
        h("option", { value: "pair" }, "Single pair"),
        h("option", { value: "parallel" }, "Doubled / parallel")
      ))
    ),
    result
  );
}

let viewsMounted = false;

export function mountReferenceViews({ onAccount } = {}) {
  if (viewsMounted) return;
  viewsMounted = true;
  openAccount = typeof onAccount === "function" ? onAccount : () => {};
  fill("rj45-mount", buildRj45());
  fill("poe-mount", premiumWrap(
    "poe",
    "PoE standards",
    "The PoE table, Mode A and Mode B, and the cable notes are included with Premium. T568A and T568B stay available above.",
    buildPoe()
  ));
  fill("rj11-mount", premiumWrap(
    "rj11",
    "RJ11, RJ14, and RJ25",
    "USOC pinouts for 6-position jacks are included with Premium. T568A and T568B stay on the RJ45 tab.",
    buildRj11()
  ));
  fill("fiber-connectors-mount", premiumWrap(
    "connectors",
    "Connectors and MPO",
    "Connector ferrules, UPC and APC, jacket colors, and MPO polarity are included with Premium. The color code stays on the first tab.",
    buildConnectors()
  ));
  fill("fiber-loss-mount", premiumWrap(
    "loss",
    "Link loss calculator",
    "The offline link loss calculator is included with Premium.",
    buildLinkLoss()
  ));
  fill("lv-access-mount", buildAccess());
  fill("lv-av-mount", premiumWrap(
    "av",
    "AV and control",
    "RS-232, RS-485, XLR, DMX512, and the 70 V speaker chart are included with Premium.",
    buildAv()
  ));
  fill("lv-thermostat-mount", buildThermostat());
  fill("lv-drop-mount", premiumWrap(
    "drop",
    "Voltage drop calculator",
    "The offline voltage drop calculator is included with Premium. Wiegand colors and the basic thermostat terminals stay open.",
    buildVoltageDrop()
  ));
}

export function applyReferenceAccess(isOpen) {
  sectionIsOpen = typeof isOpen === "function" ? isOpen : () => false;
  document.querySelectorAll("[data-premium-section]").forEach(node => {
    const open = sectionIsOpen(node.getAttribute("data-premium-section"));
    const kind = node.getAttribute("data-premium-kind");
    if (kind === "body") node.classList.toggle("hidden", !open);
    if (kind === "lock") node.classList.toggle("hidden", open);
    if (kind === "inline") node.classList.toggle("is-locked", !open);
  });
  accessRefreshers.forEach(refresh => refresh());
}
