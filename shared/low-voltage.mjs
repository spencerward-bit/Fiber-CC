/** Low-voltage field reference and copper voltage drop. */

export const WIEGAND_CONDUCTORS = [
  { color: "Red", hex: "#E10600", ink: "#FFFFFF", role: "+12 VDC (5–16 VDC)", note: "Reader power. Confirm the panel voltage before you land it." },
  { color: "Black", hex: "#161616", ink: "#FFFFFF", role: "Ground", note: "DC common." },
  { color: "Green", hex: "#009E49", ink: "#FFFFFF", role: "DATA0", note: "Wiegand D0." },
  { color: "White", hex: "#F4F4F4", ink: "#111111", role: "DATA1", note: "Wiegand D1." },
  { color: "Brown", hex: "#6E3B1E", ink: "#FFFFFF", role: "Red LED", note: "Often the red LED, or the only LED lead. HID and others move this." },
  { color: "Orange", hex: "#FF7A00", ink: "#111111", role: "Green LED", note: "Often the green LED. Some readers use orange for the beeper instead." },
  { color: "Yellow", hex: "#FFD500", ink: "#111111", role: "Beeper or Hold", note: "Not on every 6-conductor reader." },
  { color: "Blue", hex: "#0057B8", ink: "#FFFFFF", role: "Beeper or Hold", note: "Alternate beeper or hold lead. Match the reader sheet." }
];

export const WIEGAND_NOTES = [
  "A common 6-conductor reader is red, black, green, white, brown, and orange. Yellow and blue show up when the reader has a separate beeper or hold lead.",
  "HID and other makers swap the LED and beeper colors. The cut sheet wins over this chart.",
  "Wiegand is one-way and not addressed. Keep most runs under about 500 ft. OSDP is the long, multi-drop bus."
];

export const OSDP_WIRING = {
  name: "OSDP (RS-485)",
  power: "Power positive and power negative, usually 12 or 24 VDC, on their own pair.",
  data: "One shielded twisted pair: A/B, or Data+ and Data−. Vendors do not agree which letter is positive. Swap A and B if the reader stays silent.",
  termination: "120 Ω at both ends of the RS-485 bus.",
  distance: "About 4,000 ft / 1,200 m on a proper twisted pair, at the baud the panel allows.",
  shield: "Land the drain at one end, usually the panel. Do not ground both ends.",
  note: "OSDP readers are addressed and bidirectional. Do not treat the data pair like Wiegand D0 and D1."
};

export const FIRE_CABLES = [
  {
    id: "FPL",
    name: "FPL",
    article: "NEC Article 760",
    rating: "Power-limited fire alarm, general use.",
    substitution: "Use only where the listing allows general-purpose cable. It does not replace riser or plenum."
  },
  {
    id: "FPLR",
    name: "FPLR",
    article: "NEC Article 760",
    rating: "Riser. Vertical runs between floors.",
    substitution: "FPLR can be used where FPL is required. FPL cannot replace FPLR."
  },
  {
    id: "FPLP",
    name: "FPLP",
    article: "NEC Article 760",
    rating: "Plenum. Air-handling spaces.",
    substitution: "FPLP can be used where FPLR or FPL is required. Nothing else on this list replaces FPLP."
  }
];

export const FIRE_NOTES = [
  "Red jacket is the field convention so the cable is easy to spot. The rating is the printed legend: FPL, FPLR, or FPLP. Color alone is not the listing.",
  "2-conductor is usually red positive and black negative for conventional zones, initiating devices, and 24 V power.",
  "4-conductor is often red/black for power and yellow/green or white/green for data, SLC, or aux. Notifier, Edwards, Fire-Lite, and Siemens do not share one color code.",
  "Use the shield only when the panel sheet calls for it. Land the drain where that sheet says, one end. Do not substitute CL2 or CM for a circuit that requires FPL, FPLR, or FPLP."
];

export const RS232_PINS = [
  { pin: 1, name: "DCD", role: "Data carrier detect" },
  { pin: 2, name: "RX", role: "Receive data into the DTE" },
  { pin: 3, name: "TX", role: "Transmit data out of the DTE" },
  { pin: 4, name: "DTR", role: "Data terminal ready" },
  { pin: 5, name: "GND", role: "Signal ground" },
  { pin: 6, name: "DSR", role: "Data set ready" },
  { pin: 7, name: "RTS", role: "Request to send" },
  { pin: 8, name: "CTS", role: "Clear to send" },
  { pin: 9, name: "RI", role: "Ring indicator" }
];

export const RS232_NOTES = [
  "DB9 shown as a PC-style DTE. Pin 2 is RX, pin 3 is TX, pin 5 is ground.",
  "A null modem swaps pin 2 and pin 3 and joins pin 5 to pin 5. Control leads are often looped back locally.",
  "Levels are typically ±3 V to ±15 V, not differential. Keep control runs short."
];

export const RS485_NOTES = [
  "Differential pair. A/B and Data+/Data− are not labeled the same way by every vendor.",
  "Two-wire half-duplex is the common control bus. Four-wire full-duplex exists.",
  "Terminate both ends with 120 Ω. Bias the pair only where the master sheet says to.",
  "About 4,000 ft at lower baud on shielded twisted pair. Give the bus a ground reference."
];

export const XLR_PINS = [
  { pin: 1, audio: "Shield / ground", dmx: "Shield / common" },
  { pin: 2, audio: "Hot / +", dmx: "Data−" },
  { pin: 3, audio: "Cold / −", dmx: "Data+" }
];

export const DMX_EXTRA_PINS = [
  { pin: 4, role: "Data 2− (optional second universe)" },
  { pin: 5, role: "Data 2+ (optional second universe)" }
];

export const DMX_WARNING = "Audio XLR pin 2 is hot. DMX512 pin 2 is Data−. They are not the same polarity. DMX wants about 120 Ω cable and a 120 Ω terminator on the last fixture. Do not feed DMX into a mic input that has phantom power.";

export const SPEAKER_TAPS_WATTS = [0.5, 1, 2, 4, 7.5, 10, 15, 30, 60];
export const SPEAKER_LINE_VOLTS = 70.7;
export const SPEAKER_HEADROOM = 0.2;
export const SPEAKER_LOSS_DB = 0.5;
export const SPEAKER_CHART_LOADS = [10, 30, 60, 100];
export const SPEAKER_CHART_GAUGES = [18, 16, 14, 12];

export const SPEAKER_NOTES = [
  "Add the tap wattages, then add 20% headroom for the amplifier.",
  "70.7 V is the nominal line voltage. Do not mix 70 V taps with an 8 Ω direct output.",
  "The distance chart is one-way copper for about 0.5 dB of loss, roughly 11% of the power. Confirm it against the amplifier manual."
];

/** Annealed copper DC resistance at 20°C, ohms per 1,000 ft, one conductor. */
export const COPPER_OHMS_PER_KFT = {
  12: 1.588,
  14: 2.525,
  16: 4.016,
  18: 6.385,
  20: 10.15,
  22: 16.14,
  24: 25.67
};

export const WIRE_GAUGES = [12, 14, 16, 18, 20, 22, 24];

export const SYSTEM_VOLTAGES = [
  { id: "12dc", label: "12V DC", volts: 12, ac: false },
  { id: "24dc", label: "24V DC", volts: 24, ac: false },
  { id: "24ac", label: "24V AC", volts: 24, ac: true },
  { id: "48dc", label: "48V DC", volts: 48, ac: false }
];

export const THERMOSTAT_TERMINALS = [
  { id: "R", letters: "R", color: "Red", hex: "#E10600", ink: "#FFFFFF", group: "basic", conventional: "24 VAC hot.", heatPump: "24 VAC hot, often jumpered to Rc." },
  { id: "Rc", letters: "Rc", color: "Red", hex: "#E10600", ink: "#FFFFFF", group: "basic", conventional: "Cooling transformer hot. Jumper to Rh when there is one transformer.", heatPump: "Usually jumpered to R." },
  { id: "Rh", letters: "Rh", color: "Red", hex: "#E10600", ink: "#FFFFFF", group: "basic", conventional: "Heating transformer hot. Jumper to Rc on a single transformer.", heatPump: "Usually the same hot as R." },
  { id: "C", letters: "C", color: "Blue", hex: "#0057B8", ink: "#FFFFFF", group: "basic", conventional: "24 VAC common. Smart stats need it. Black is also used as common.", heatPump: "Common for the stat and accessories." },
  { id: "W", letters: "W", color: "White", hex: "#F4F4F4", ink: "#111111", group: "basic", conventional: "Heat, stage 1.", heatPump: "Often unused, or tied to auxiliary heat. Read the board." },
  { id: "Y", letters: "Y", color: "Yellow", hex: "#FFD500", ink: "#111111", group: "basic", conventional: "Compressor or cool, stage 1.", heatPump: "Compressor contactor." },
  { id: "G", letters: "G", color: "Green", hex: "#009E49", ink: "#FFFFFF", group: "basic", conventional: "Fan.", heatPump: "Fan." },
  { id: "W2", letters: "W2", color: "Brown", hex: "#6E3B1E", ink: "#FFFFFF", group: "full", conventional: "Heat stage 2.", heatPump: "Often auxiliary or stage 2 heat. Colors vary." },
  { id: "Y2", letters: "Y2", color: "Yellow", hex: "#C9A600", ink: "#111111", group: "full", conventional: "Cool stage 2.", heatPump: "Second-stage compressor, when the system has one." },
  { id: "OB", letters: "O/B", color: "Orange", hex: "#FF7A00", ink: "#111111", group: "full", conventional: "Not used on a conventional furnace and condenser.", heatPump: "Reversing valve. O is energized in cool on most brands. B is energized in heat on some Rheem and Ruud." },
  { id: "E", letters: "E", color: "Brown", hex: "#8A5A32", ink: "#FFFFFF", group: "full", conventional: "Not a conventional terminal.", heatPump: "Emergency heat. Forces the strips and locks out the compressor." },
  { id: "Aux", letters: "Aux", color: "Black", hex: "#222222", ink: "#FFFFFF", group: "full", conventional: "Not a conventional terminal.", heatPump: "Auxiliary heat strips. Often shares a conductor with E." }
];

export const THERMOSTAT_DISCLAIMER = "Colors are a common convention, not a code. Installers swap them. Trace each conductor at the air handler or control board before you land the thermostat.";

export const VOLTAGE_DROP_NOTE = "Round trip is included. Doubled means two copper conductors in parallel on each leg. 24 V AC is treated as a resistive load. Check the device's minimum voltage before you call a run good.";

const METERS_TO_FEET = 3.280839895;

export function ampSizeWatts(tapWatts) {
  const taps = Number(tapWatts);
  if (!Number.isFinite(taps) || taps < 0) return null;
  return taps * (1 + SPEAKER_HEADROOM);
}

export function max70vDistanceFeet(awg, loadWatts, maxDb = SPEAKER_LOSS_DB) {
  const ohmsPerFoot = COPPER_OHMS_PER_KFT[awg];
  const watts = Number(loadWatts);
  const loss = Number(maxDb);
  if (!ohmsPerFoot || !Number.isFinite(watts) || watts <= 0 || !Number.isFinite(loss) || loss <= 0) {
    return null;
  }
  const fraction = 1 - 10 ** (-loss / 20);
  const ohms = ohmsPerFoot / 1000;
  return (SPEAKER_LINE_VOLTS ** 2 / watts) * fraction / (2 * ohms);
}

export function speakerDistanceChart() {
  return SPEAKER_CHART_GAUGES.map(awg => ({
    awg,
    distances: SPEAKER_CHART_LOADS.map(watts => ({
      watts,
      feet: max70vDistanceFeet(awg, watts)
    }))
  }));
}

export function dropBadge(percent) {
  if (percent <= 3) return { id: "pass", label: "Pass", detail: "Within 3%" };
  if (percent <= 5) return { id: "caution", label: "Caution", detail: "Within 5%" };
  if (percent > 10) return { id: "high", label: "High drop", detail: "Over 10%" };
  return { id: "warning", label: "Warning", detail: "Over 5%" };
}

function roundTripDrop({ volts, amps, feet, awg, parallel }) {
  const ohmsPerKft = COPPER_OHMS_PER_KFT[awg];
  const ohmsPerFoot = ohmsPerKft / 1000;
  const conductorsPerLeg = parallel ? 2 : 1;
  const roundTripOhms = (2 * feet * ohmsPerFoot) / conductorsPerLeg;
  const drop = amps * roundTripOhms;
  const percent = volts === 0 ? 0 : (drop / volts) * 100;
  return { ohmsPerFoot, roundTripOhms, drop, percent, atDevice: volts - drop };
}

export function minimumAwg({ volts, amps, feet, parallel, limitPercent }) {
  const thinFirst = [...WIRE_GAUGES].sort((a, b) => b - a);
  for (const awg of thinFirst) {
    const result = roundTripDrop({ volts, amps, feet, awg, parallel });
    if (result.percent <= limitPercent + 1e-9) {
      return { awg, ...result };
    }
  }
  return null;
}

export function voltageDrop(input = {}) {
  const system = SYSTEM_VOLTAGES.find(entry => entry.id === input.system);
  if (!system) return { ok: false, error: "Choose a system voltage." };

  const load = Number(input.load);
  if (!Number.isFinite(load) || load < 0) return { ok: false, error: "Enter a load of 0 or more." };

  const distance = Number(input.distance);
  if (!Number.isFinite(distance) || distance < 0) return { ok: false, error: "Enter a distance of 0 or more." };

  const distanceUnit = input.distanceUnit === "m" ? "m" : input.distanceUnit === "ft" ? "ft" : null;
  if (!distanceUnit) return { ok: false, error: "Choose feet or meters." };

  const awg = Number(input.awg);
  if (!COPPER_OHMS_PER_KFT[awg]) return { ok: false, error: "Choose a copper gauge from 12 through 24 AWG." };

  const loadUnit = input.loadUnit === "W" ? "W" : input.loadUnit === "A" ? "A" : null;
  if (!loadUnit) return { ok: false, error: "Choose amps or watts." };

  const parallel = input.parallel === true;
  const amps = loadUnit === "W" ? load / system.volts : load;
  const feet = distanceUnit === "m" ? distance * METERS_TO_FEET : distance;
  const result = roundTripDrop({ volts: system.volts, amps, feet, awg, parallel });
  const gaugeInput = { volts: system.volts, amps, feet, parallel };

  return {
    ok: true,
    system,
    loadUnit,
    load,
    amps,
    distance,
    distanceUnit,
    feet,
    awg,
    parallel,
    ...result,
    badge: dropBadge(result.percent),
    minAwg3: minimumAwg({ ...gaugeInput, limitPercent: 3 }),
    minAwg5: minimumAwg({ ...gaugeInput, limitPercent: 5 }),
    note: VOLTAGE_DROP_NOTE
  };
}
