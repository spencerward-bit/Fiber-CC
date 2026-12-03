import {
  allowsWebBilling,
  apiUrl,
  authRedirectUrl,
  isNativeCapacitor,
  nativeAccountCopy,
} from "./shared/billing-policy.mjs";
import { parseAuthCallbackUrl } from "./shared/native-auth.mjs";
import {
  FIBER_PRESETS,
  classifyFiberPreset,
  clearUnpinned,
  describeFiberDetail,
  describeRibbonMarks,
  fiberEdgeClass,
  locateFiber,
  rememberLookup,
  togglePin,
  tracerPattern
} from "./shared/field-tools.mjs";
import {
  BLOCK_110_NOTES,
  BLOCK_66_NOTES,
  describePicPairDetail,
  getBinderColors,
  getBlock110Pairs,
  getBlock66Pairs,
  getPairColors,
  locatePair,
  superUnitsForPairs
} from "./shared/twisted-pair.mjs";
import { applyReferenceAccess, mountReferenceViews } from "./shared/reference-ui.mjs";
import {
  DEFAULT_FIBER_STANDARD,
  FIBER_STANDARDS,
  FIBER_SWATCHES,
  TIA_RIBBON_EXTRAS,
  colorForPosition,
  getFiberStandard
} from "./shared/fiber-standards.mjs";

const tubeSizeSelect = document.getElementById("tube-size");
const fiberStandardSelect = document.getElementById("fiber-standard");
const fiberStandardSwatches = document.getElementById("fiber-standard-swatches");
let fibersPerTube = parseInt(tubeSizeSelect.value);
const STORAGE_KEY = "fiberColorMapState";

const map = document.getElementById("fiber-map");
const infoBar = document.getElementById("info-bar");
const fiberCountSelect = document.getElementById("fiber-count");
const jumpTubeInput = document.getElementById("jump-tube");
const jumpFiberInput = document.getElementById("jump-fiber");
const jumpTotalInput = document.getElementById("jump-total");
const resetBtn = document.getElementById("reset-btn");
const fiberTotalForm = document.getElementById("fiber-total-form");
const fiberTubeForm = document.getElementById("quick-jump");
const fiberLookupToggle = document.getElementById("fiber-lookup-toggle");
const fiberPresetMore = document.getElementById("fiber-preset-more");
const fiberCountWrap = document.getElementById("fiber-count-wrap");
const fiberPresetButtons = Array.from(document.querySelectorAll("[data-fiber-preset]"));
const themeToggle = document.getElementById("theme-toggle");
const offlineStatus = document.getElementById("offline-status");
const fiberSequenceButtons = Array.from(document.querySelectorAll("[data-fiber-sequence]"));
const fiberSequenceTitle = document.getElementById("fiber-sequence-title");
const fiberSequenceDescription = document.getElementById("fiber-sequence-description");
const fiberSequencePreview = document.getElementById("fiber-sequence-preview");
const pairCountSelect = document.getElementById("pair-count");
const jumpBinderInput = document.getElementById("jump-binder");
const jumpPairInput = document.getElementById("jump-pair");
const jumpTotalPairInput = document.getElementById("jump-total-pair");
const resetPairBtn = document.getElementById("reset-pair-btn");
const pairTotalForm = document.getElementById("pair-total-form");
const pairBinderForm = document.getElementById("pair-jump");
const pairLookupToggle = document.getElementById("pair-lookup-toggle");
const pairMap = document.getElementById("pair-map");
const pairInfoBar = document.getElementById("pair-info-bar");
const pairBinderHint = document.getElementById("pair-binder-hint");
const pairCableView = document.getElementById("pair-cable-view");
const pairBlock66 = document.getElementById("pair-block66");
const pairBlock110 = document.getElementById("pair-block110");
const pairModeButtons = Array.from(document.querySelectorAll("[data-pair-mode]"));
const block66Notes = document.getElementById("block66-notes");
const block66Detail = document.getElementById("block66-detail");
const block66Board = document.getElementById("block66-board");
const block110Notes = document.getElementById("block110-notes");
const block110Detail = document.getElementById("block110-detail");
const block110Board = document.getElementById("block110-board");
const ethernetCategorySelect = document.getElementById("ethernet-category");
const ethernetTitle = document.getElementById("ethernet-title");
const ethernetSummary = document.getElementById("ethernet-summary");
const ethernetDataRate = document.getElementById("ethernet-data-rate");
const ethernetBandwidth = document.getElementById("ethernet-bandwidth");
const ethernetDistance = document.getElementById("ethernet-distance");
const ethernetNote = document.getElementById("ethernet-note");
const ethernetDiagramTitle = document.getElementById("ethernet-diagram-title");
const ethernetDiagram = document.getElementById("ethernet-diagram");
const coaxTypeSelect = document.getElementById("coax-type");
const coaxTitle = document.getElementById("coax-title");
const coaxSummary = document.getElementById("coax-summary");
const coaxDataRate = document.getElementById("coax-data-rate");
const coaxBandwidth = document.getElementById("coax-bandwidth");
const coaxDistance = document.getElementById("coax-distance");
const coaxNote = document.getElementById("coax-note");
const coaxDiagramTitle = document.getElementById("coax-diagram-title");
const coaxDiagram = document.getElementById("coax-diagram");
const pageTitle = document.getElementById("page-title");
const authEntryBtn = document.getElementById("auth-entry-btn");
const authForm = document.getElementById("account-auth-form");
const authEmailInput = document.getElementById("account-auth-email");
const authPasswordInput = document.getElementById("account-auth-password");
const authSubmitBtn = document.getElementById("account-auth-submit-btn");
const authResetPasswordBtn = document.getElementById("account-reset-password-btn");
const authFeedback = document.getElementById("account-auth-feedback");
const authToggleBtn = document.getElementById("account-toggle-btn");
const authToggleCopy = document.getElementById("account-toggle-copy");
const authSessionCopy = document.getElementById("account-session-copy");
const authSignedInPanel = document.getElementById("account-signed-in-panel");
const authUserEmail = document.getElementById("account-user-email");
const authSignoutBtn = document.getElementById("account-signout-btn");
const accountAccessBadge = document.getElementById("account-access-badge");
const accountAccessCopy = document.getElementById("account-access-copy");
const accountAccessDetails = document.getElementById("account-access-details");
const accountPlanTitle = document.getElementById("account-plan-title");
const accountPlanCopy = document.getElementById("account-plan-copy");
const accountSubscribeBtn = document.getElementById("account-subscribe-btn");
const accountSubscribeNote = document.getElementById("account-subscribe-note");
const accountDeleteBtn = document.getElementById("account-delete-btn");
const accountDeletePanel = document.getElementById("account-delete-panel");
const accountDeleteConfirmInput = document.getElementById("account-delete-confirm");
const accountDeleteConfirmBtn = document.getElementById("account-delete-confirm-btn");
const accountDeleteCancelBtn = document.getElementById("account-delete-cancel-btn");
const fiberAccessNote = document.getElementById("fiber-access-note");
const fiberAccessCopy = document.getElementById("fiber-access-copy");
const pairAccessNote = document.getElementById("pair-access-note");
const pairAccessCopy = document.getElementById("pair-access-copy");
const ethernetAccessNote = document.getElementById("ethernet-access-note");
const ethernetAccessCopy = document.getElementById("ethernet-access-copy");
const coaxAccessNote = document.getElementById("coax-access-note");
const coaxAccessCopy = document.getElementById("coax-access-copy");
const coaxLockedPanel = document.getElementById("coax-locked-panel");
const coaxPremiumContent = document.getElementById("coax-premium-content");
const pages = Array.from(document.querySelectorAll(".page"));
const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
const homeLinkButtons = Array.from(document.querySelectorAll("[data-home-target]"));
const cableSizes = Array.from(fiberCountSelect.options).map(option => parseInt(option.value));
const pairCounts = Array.from(pairCountSelect.options).map(option => parseInt(option.value));
const ethernetViewButtons = Array.from(document.querySelectorAll("[data-ethernet-view]"));
const fiberViewButtons = Array.from(document.querySelectorAll("[data-fiber-view]"));
const lowVoltageViewButtons = Array.from(document.querySelectorAll("[data-lv-view]"));
const ethernetSpecsView = document.getElementById("ethernet-specs-view");
const ethernetRj45View = document.getElementById("ethernet-rj45-view");
const ethernetRj11View = document.getElementById("ethernet-rj11-view");
const fiberColorView = document.getElementById("fiber-color-view");
const fiberConnectorsView = document.getElementById("fiber-connectors-view");
const fiberLossView = document.getElementById("fiber-loss-view");
const lowVoltageAccessView = document.getElementById("lv-access-view");
const lowVoltageAvView = document.getElementById("lv-av-view");
const lowVoltageThermostatView = document.getElementById("lv-thermostat-view");
const lowVoltageDropView = document.getElementById("lv-drop-view");
const pageOrder = [
  { id: "page-1", title: "Color Optics" },
  { id: "page-2", title: "Fiber" },
  { id: "page-3", title: "Twisted Pair Color Code" },
  { id: "page-4", title: "Ethernet" },
  { id: "page-5", title: "Coax" },
  { id: "page-7", title: "Low Voltage" },
  { id: "page-6", title: "Account" }
];
const pageSlugMap = {
  home: "page-1",
  fiber: "page-2",
  "fiber-color-code": "page-2",
  "twisted-pair": "page-3",
  "twisted-pair-color-code": "page-3",
  ethernet: "page-4",
  coax: "page-5",
  "low-voltage": "page-7",
  account: "page-6"
};
const pageIdToSlug = {
  "page-1": "home",
  "page-2": "fiber",
  "page-3": "twisted-pair",
  "page-4": "ethernet",
  "page-5": "coax",
  "page-7": "low-voltage",
  "page-6": "account"
};
const SUPABASE_URL = "https://xekhxxodxprripdahwdr.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhla2h4eG9keHBycmlwZGFod2RyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU5MjMzOTgsImV4cCI6MjA5MTQ5OTM5OH0.buCrTi2vnG9JQYIwdtCA1jzs0wdocdT_ul4qLoPEoPQ";
const SUPABASE_PROJECT_REF = new URL(SUPABASE_URL).hostname.split(".")[0];

function isNativeApp() {
  return isNativeCapacitor(window.Capacitor);
}

function getAuthRedirectUrl() {
  return authRedirectUrl({
    isNative: isNativeApp(),
    hostname: window.location.hostname,
    origin: window.location.origin,
  });
}

function appApiUrl(path) {
  return apiUrl(path, { isNative: isNativeApp() });
}

if (isNativeApp()) {
  document.documentElement.dataset.nativeApp = "true";
}
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const fiberTubeCatalog = {
  "12": [
    { value: 12, label: "12ct tubes" },
    { value: 24, label: "24ct tubes" },
    { value: 36, label: "36ct tubes" },
    { value: 144, label: "144ct tubes" },
    { value: 288, label: "288ct tubes" }
  ],
  "16": [
    { value: 16, label: "1 ribbon (16ct)" },
    { value: 32, label: "2 ribbons (32ct)" },
    { value: 64, label: "4 ribbons (64ct)" },
    { value: 96, label: "6 ribbons (96ct)" },
    { value: 192, label: "12 ribbons (192ct)" },
    { value: 384, label: "24 ribbons (384ct)" },
    { value: 576, label: "36 ribbons (576ct)" }
  ]
};
const FREE_ACCESS_LIMITS = {
  maxFiberCable: 48,
  // TIA-598 and every European standard share this fiber-count cap.
  // The 16-color ribbon stays on TIA-598 and is still limited to 16ct when free.
  allowedTubeSizesBySequence: {
    "12": [12],
    "16": [16]
  },
  maxPairCount: 50,
  allowedEthernetCategories: ["cat1", "cat2"],
  coaxEnabled: false,
  freeReferenceSections: ["rj45", "wiegand", "thermostat-basic"]
};
let currentAuthMode = "signin";
let currentUser = null;
let isHydratingCloudState = false;
let isSigningOut = false;
let currentAccess = {
  tier: "free",
  status: "inactive",
  source: "none"
};
let pendingCheckoutAccessRefresh = false;
let pendingAuthCallbackType = "";
let accountDeletionInProgress = false;
let fiberJumpTimer = 0;
let pairJumpTimer = 0;
const THEME_STORAGE_KEY = "colorOpticsTheme";
const RECENT_KEYS = {
  fiber: "colorOpticsRecentFibers",
  pair: "colorOpticsRecentPairs"
};
const pageHistory = [];
const handledAuthUrls = new Set();

const lightPairHeaderColors = new Set(["White", "Yellow", "Violet"]);
const twistedPairColorMap = {
  White: "#F4F4F4",
  Blue: "#1F3CFF",
  Orange: "#FFAA00",
  Green: "#39FF14",
  Brown: "#A23A32",
  Slate: "#7E8A95",
  Red: "#FF2B2B",
  Black: "#121212",
  Yellow: "#FFF135",
  Violet: "#E88CFF"
};

const ethernetPinColorsB = [
  { pin: 1, label: "White/Orange", pair: "Pair 2", color: "#F4F4F4", text: "#111111" },
  { pin: 2, label: "Orange", pair: "Pair 2", color: "#FFAA00", text: "#111111" },
  { pin: 3, label: "White/Green", pair: "Pair 3", color: "#F4F4F4", text: "#111111" },
  { pin: 4, label: "Blue", pair: "Pair 1", color: "#1F3CFF", text: "#FFFFFF" },
  { pin: 5, label: "White/Blue", pair: "Pair 1", color: "#F4F4F4", text: "#111111" },
  { pin: 6, label: "Green", pair: "Pair 3", color: "#39FF14", text: "#111111" },
  { pin: 7, label: "White/Brown", pair: "Pair 4", color: "#F4F4F4", text: "#111111" },
  { pin: 8, label: "Brown", pair: "Pair 4", color: "#A23A32", text: "#FFFFFF" }
];

const ethernetPinColorsA = [
  { pin: 1, label: "White/Green", pair: "Pair 3", color: "#F4F4F4", text: "#111111" },
  { pin: 2, label: "Green", pair: "Pair 3", color: "#39FF14", text: "#111111" },
  { pin: 3, label: "White/Orange", pair: "Pair 2", color: "#F4F4F4", text: "#111111" },
  { pin: 4, label: "Blue", pair: "Pair 1", color: "#1F3CFF", text: "#FFFFFF" },
  { pin: 5, label: "White/Blue", pair: "Pair 1", color: "#F4F4F4", text: "#111111" },
  { pin: 6, label: "Orange", pair: "Pair 2", color: "#FFAA00", text: "#111111" },
  { pin: 7, label: "White/Brown", pair: "Pair 4", color: "#F4F4F4", text: "#111111" },
  { pin: 8, label: "Brown", pair: "Pair 4", color: "#A23A32", text: "#FFFFFF" }
];

const ethernetCatalog = {
  cat1: {
    title: "CAT 1",
    summary: "Informal legacy label for POTS voice wiring and very low speed signaling.",
    dataRate: "Up to 1 Mbps",
    bandwidth: "1 MHz",
    distance: "Voice runs extend well past 100 m",
    note: "CAT 1 was never an official TIA/EIA-568 data category and is not intended for modern Ethernet. This legacy diagram shows a simple single-pair voice path instead of an RJ45 Ethernet pinout.",
    diagramTitle: "Legacy Single-Pair Voice/Data",
    diagramType: "legacy",
    legacyPairs: [
      { title: "Pair A", text: "Tip: Green | Ring: Red" },
      { title: "Pair B", text: "Spare / station dependent" }
    ]
  },
  cat2: {
    title: "CAT 2",
    summary: "Early low-speed balanced pair cable used for Token Ring and other pre-fast-Ethernet data systems.",
    dataRate: "Up to 4 Mbps",
    bandwidth: "4 MHz",
    distance: "About 100 m in legacy low-speed use",
    note: "CAT 2 predates modern structured cabling. Use this as a simple legacy pair reference, not a modern Ethernet recommendation.",
    diagramTitle: "Legacy Two-Pair Reference",
    diagramType: "legacy",
    legacyPairs: [
      { title: "Pair 1", text: "Tip: White/Blue | Ring: Blue" },
      { title: "Pair 2", text: "Tip: White/Orange | Ring: Orange" }
    ]
  },
  cat3: {
    title: "CAT 3",
    summary: "10BASE-T era cable that can support early Ethernet and voice on structured cabling runs.",
    dataRate: "10 Mbps",
    bandwidth: "16 MHz",
    distance: "100 m",
    note: "Shown with a simple T568B-style 8P8C pinout for field reference.",
    diagramTitle: "T568B 8P8C Pinout",
    diagramType: "pinout"
  },
  cat4: {
    title: "CAT 4",
    summary: "Legacy structured cabling primarily associated with 16 Mbps Token Ring installations.",
    dataRate: "16 Mbps",
    bandwidth: "20 MHz",
    distance: "100 m",
    note: "Not common in current Ethernet work, but often referenced in older building cabling.",
    diagramTitle: "T568B 8P8C Pinout",
    diagramType: "pinout"
  },
  cat5: {
    title: "CAT 5",
    summary: "Structured cabling for early Fast Ethernet deployments and voice/data cross-connects.",
    dataRate: "100 Mbps",
    bandwidth: "100 MHz",
    distance: "100 m",
    note: "This reference uses the common T568B pin order.",
    diagramTitle: "T568B 8P8C Pinout",
    diagramType: "pinout"
  },
  cat5e: {
    title: "CAT 5e",
    summary: "Enhanced Category 5 cable commonly used for Gigabit and 2.5GBASE-T Ethernet in homes and commercial spaces.",
    dataRate: "1 Gbps and 2.5GBASE-T up to 100 m",
    bandwidth: "100 MHz",
    distance: "100 m",
    note: "Still one of the most common Ethernet categories in the field.",
    diagramTitle: "T568B 8P8C Pinout",
    diagramType: "pinout"
  },
  cat6: {
    title: "CAT 6",
    summary: "Higher-performance copper cabling used for Gigabit, 5GBASE-T, and short-run 10 Gigabit Ethernet.",
    dataRate: "1 Gbps and 5GBASE-T at 100 m, 10 Gbps to about 55 m",
    bandwidth: "250 MHz",
    distance: "100 m typical, 55 m at 10 Gbps",
    note: "Shielding is optional; termination quality matters more at higher speeds.",
    diagramTitle: "T568B 8P8C Pinout",
    diagramType: "pinout"
  },
  cat6a: {
    title: "CAT 6a",
    summary: "Augmented Category 6 cable designed for full-distance 10 Gigabit Ethernet.",
    dataRate: "10 Gbps",
    bandwidth: "500 MHz",
    distance: "100 m",
    note: "A common enterprise choice when 10 Gig copper is required over full channel length.",
    diagramTitle: "T568B 8P8C Pinout",
    diagramType: "pinout"
  },
  cat7: {
    title: "CAT 7",
    summary: "Heavily shielded cable class used in specialty installations with higher frequency performance.",
    dataRate: "10 Gbps",
    bandwidth: "600 MHz",
    distance: "100 m",
    note: "Often discussed with GG45/TERA-style systems even though field use varies by region.",
    diagramTitle: "Shielded 4-Pair Reference",
    diagramType: "pinout"
  },
  cat7a: {
    title: "CAT 7a",
    summary: "Extended shielded twisted-pair class intended for higher frequency headroom than CAT 7.",
    dataRate: "10 Gbps",
    bandwidth: "1000 MHz",
    distance: "100 m",
    note: "Usually referenced in specialized shielded systems rather than mainstream office copper.",
    diagramTitle: "Shielded 4-Pair Reference",
    diagramType: "pinout"
  },
  cat8: {
    title: "CAT 8",
    summary: "Short-reach data center copper for high-speed 25G and 40G Ethernet channels.",
    dataRate: "25/40 Gbps",
    bandwidth: "2000 MHz",
    distance: "30 m",
    note: "CAT 8 is intended for short links, typically top-of-rack to switch/server runs.",
    diagramTitle: "Shielded 4-Pair RJ45 Reference",
    diagramType: "pinout"
  },
  "cat8.1": {
    title: "CAT 8.1",
    summary: "Class I implementation of CAT 8 using RJ45-compatible connectivity and short high-speed links.",
    dataRate: "25/40 Gbps",
    bandwidth: "2000 MHz",
    distance: "30 m",
    note: "CAT 8.1 is the RJ45-oriented flavor of CAT 8 for short data center channels.",
    diagramTitle: "Shielded 4-Pair RJ45 Reference",
    diagramType: "pinout"
  },
  "cat8.2": {
    title: "CAT 8.2",
    summary: "Class II implementation of CAT 8 typically associated with specialty shielded connectors and short 25/40G channels.",
    dataRate: "25/40 Gbps",
    bandwidth: "2000 MHz",
    distance: "30 m",
    note: "CAT 8.2 is a shielded high-frequency short-link system, usually not used for standard office patching.",
    diagramTitle: "Shielded 4-Pair Reference",
    diagramType: "pinout"
  }
};

const coaxCatalog = {
  rg59: {
    title: "RG-59",
    summary: "Smaller 75 ohm coax for legacy CCTV, analog/composite video, and short baseband or SDI runs.",
    dataRate: "Legacy CCTV, analog/composite video, and short baseband/SDI runs",
    bandwidth: "Up to about 1 GHz",
    distance: "Best on shorter runs, often under 225 ft",
    note: "Use for legacy video where flexibility matters. Modern DOCSIS plants require RG-6 minimum, and RG-59 loss climbs faster on longer runs.",
    diagramTitle: "75 Ohm Legacy Drop Layout",
    impedance: "75 ohm",
    connectors: "BNC or F-type",
    center: "Copper-clad steel or solid copper center conductor",
    dielectric: "Foam dielectric",
    shield: "Single braid with foil on many builds",
    jacket: "PVC indoor jacket"
  },
  rg6: {
    title: "RG-6",
    summary: "The most common 75 ohm residential coax for cable TV, satellite, and broadband modem drops.",
    dataRate: "Common for DOCSIS broadband, TV, and MoCA home networking",
    bandwidth: "Up to about 3 GHz",
    distance: "Often 150 to 300 ft before loss becomes a bigger design concern",
    note: "This is the usual field choice for indoor and outdoor house drops and structured residential coax runs.",
    diagramTitle: "75 Ohm Broadband Drop Layout",
    impedance: "75 ohm",
    connectors: "F-type compression",
    center: "Copper-clad steel (standard for CATV/DOCSIS) or solid bare copper (required for DC power such as satellite LNBs or PoC cameras)",
    dielectric: "Gas-injected foam dielectric",
    shield: "Foil plus braid shield",
    jacket: "PVC or PE jacket"
  },
  rg6qs: {
    title: "RG-6 Quad Shield",
    summary: "RG-6 with extra shielding layers for noisier environments, stronger ingress rejection, and cleaner modem/video performance.",
    dataRate: "Broadband, satellite, TV, and MoCA in higher-noise environments",
    bandwidth: "Up to about 3 GHz",
    distance: "Similar to RG-6, often 150 to 300 ft depending on frequency and splitters",
    note: "Quad shield helps when interference is a problem, but it is a little stiffer to terminate.",
    diagramTitle: "Quad Shield 75 Ohm Layout",
    impedance: "75 ohm",
    connectors: "F-type compression",
    center: "Copper-clad steel (standard for CATV/DOCSIS) or solid bare copper (required for DC power such as satellite LNBs or PoC cameras)",
    dielectric: "Gas-injected foam dielectric",
    shield: "Dual foil plus dual braid",
    jacket: "PVC or PE jacket"
  },
  rg11: {
    title: "RG-11",
    summary: "Larger 75 ohm coax used when lower loss is needed over longer outdoor or building-entry runs.",
    dataRate: "Broadband, TV, and long-feed distribution where lower attenuation matters",
    bandwidth: "Up to about 3 GHz",
    distance: "Often chosen for 300 to 500+ ft runs before active equipment",
    note: "Better long-run performance than RG-6, but it is bulkier and less forgiving to bend and terminate.",
    diagramTitle: "Long-Reach 75 Ohm Layout",
    impedance: "75 ohm",
    connectors: "F-type or hardline transition fittings",
    center: "Copper-clad steel or solid copper center conductor",
    dielectric: "Foam dielectric",
    shield: "Foil plus heavy braid",
    jacket: "UV-rated PE or PVC jacket"
  },
  rg58: {
    title: "RG-58",
    summary: "Flexible 50 ohm coax used for legacy radio, instrumentation, and lighter-duty RF patching.",
    dataRate: "Lower-speed RF/data links and bench or instrument connections",
    bandwidth: "Up to about 1 GHz",
    distance: "Usually kept short, often under 50 to 100 ft at higher frequencies",
    note: "This is a 50 ohm cable, so it is not the same use case as CATV-style 75 ohm coax.",
    diagramTitle: "50 Ohm Flexible RF Layout",
    impedance: "50 ohm",
    connectors: "BNC, PL-259, SMA, or N-type",
    center: "Stranded or solid copper center conductor",
    dielectric: "Solid polyethylene dielectric",
    shield: "Single braid shield",
    jacket: "PVC jacket"
  },
  rg8: {
    title: "RG-8",
    summary: "Larger 50 ohm coax used for radio systems and longer RF feeds than RG-58 can support comfortably.",
    dataRate: "RF feedline for radio systems and higher-power applications",
    bandwidth: "Up to about 2 GHz",
    distance: "Commonly used on medium-length RF runs, often 100 to 200+ ft",
    note: "Lower loss than RG-58, but heavier and less convenient in tight spaces.",
    diagramTitle: "50 Ohm Medium Feedline Layout",
    impedance: "50 ohm",
    connectors: "PL-259 (UHF) or N-type",
    center: "Stranded or solid copper center conductor",
    dielectric: "Foam or solid dielectric",
    shield: "Heavy braid or braid plus foil",
    jacket: "PVC or PE jacket"
  },
  rg174: {
    title: "RG-174",
    summary: "Very small 50 ohm coax for short pigtails, compact RF devices, and tight-space internal routing.",
    dataRate: "Short patch leads, antennas, GPS, and compact RF devices",
    bandwidth: "Up to about 1 GHz",
    distance: "Short jumpers and pigtails of a few feet (high attenuation, especially at UHF/1 GHz)",
    note: "Useful where size matters, but attenuation is high, especially at UHF and 1 GHz.",
    diagramTitle: "Miniature 50 Ohm Pigtail Layout",
    impedance: "50 ohm",
    connectors: "SMA, SMB, MCX, or custom pigtails",
    center: "Stranded center conductor",
    dielectric: "Solid dielectric",
    shield: "Single braid shield",
    jacket: "Thin PVC jacket"
  },
  hardline500: {
    title: "0.500 Hardline",
    summary: "Rigid low-loss trunk or feeder coax used in outside plant, headend, and distribution systems where attenuation must stay low.",
    dataRate: "High-capacity broadband RF distribution and plant transport",
    bandwidth: "Up to 1.2–1.8 GHz (DOCSIS 3.1 / 4.0 plant design)",
    distance: "Hundreds to thousands of feet with proper amplification design",
    note: "This is plant cable rather than a quick patch lead. Connector prep and bonding are more specialized.",
    diagramTitle: "Hardline Trunk Cable Layout",
    impedance: "75 ohm",
    connectors: "Pin-type hardline connectors (5/8\"-24) and splice blocks",
    center: "Solid copper-clad aluminum center conductor",
    dielectric: "Air-spaced or foam dielectric",
    shield: "Smooth, seamless extruded aluminum outer conductor",
    jacket: "Flooded or UV-rated PE jacket"
  }
};

let currentPageId = "page-1";
let ethernetView = "specs";
let fiberView = "color";
let lvView = "access";
let activeFiberSequence = "12";
let activeFiberStandard = DEFAULT_FIBER_STANDARD;

const defaultState = {
  currentPage: "page-1",
  theme: "dark",
  fiberStandard: DEFAULT_FIBER_STANDARD,
  fiberSequence: "12",
  fiberCount: fiberCountSelect.value,
  tubeSize: tubeSizeSelect.value,
  jumpTube: "",
  jumpFiber: "",
  jumpTotal: "",
  selectedTotal: null,
  pairCount: pairCountSelect.value,
  jumpBinder: "",
  jumpPair: "",
  jumpTotalPair: "",
  selectedTotalPair: null,
  ethernetCategory: ethernetCategorySelect.value,
  ethernetView: "specs",
  fiberView: "color",
  lvView: "access",
  coaxType: coaxTypeSelect.value
};

function getCurrentState() {
  const activeFiber = document.querySelector(".fiber.active");
  const activePair = document.querySelector(".pair-card.active");

  return {
    currentPage: currentPageId,
    theme: document.documentElement.dataset.theme === "sunlight" ? "sunlight" : "dark",
    fiberStandard: activeFiberStandard,
    fiberSequence: activeFiberSequence,
    fiberCount: fiberCountSelect.value,
    tubeSize: tubeSizeSelect.value,
    jumpTube: jumpTubeInput.value,
    jumpFiber: jumpFiberInput.value,
    jumpTotal: jumpTotalInput.value,
    selectedTotal: activeFiber ? activeFiber.dataset.total : null,
    pairCount: pairCountSelect.value,
    jumpBinder: jumpBinderInput.value,
    jumpPair: jumpPairInput.value,
    jumpTotalPair: jumpTotalPairInput.value,
    selectedTotalPair: activePair ? activePair.dataset.totalPair : null,
    ethernetCategory: ethernetCategorySelect.value,
    ethernetView,
    fiberView,
    lvView,
    coaxType: coaxTypeSelect.value
  };
}

function getTubeOptionDefinitions(sequence = activeFiberSequence) {
  return fiberTubeCatalog[sequence] ?? fiberTubeCatalog["12"];
}

function getTubeSizesForSequence(sequence = activeFiberSequence) {
  return getTubeOptionDefinitions(sequence).map(option => option.value);
}

function getFreeAllowedTubeSizes(sequence = activeFiberSequence) {
  return FREE_ACCESS_LIMITS.allowedTubeSizesBySequence[sequence]
    ?? FREE_ACCESS_LIMITS.allowedTubeSizesBySequence["12"];
}

function getFiberRowSize(sequence = activeFiberSequence) {
  return sequence === "16" ? 16 : 12;
}

function rebuildTubeSizeOptions(sequence = activeFiberSequence) {
  const selectedValue = tubeSizeSelect.value;
  const optionsMarkup = getTubeOptionDefinitions(sequence).map(option =>
    `<option value="${option.value}">${option.label}</option>`
  ).join("");

  tubeSizeSelect.innerHTML = optionsMarkup;

  Array.from(tubeSizeSelect.options).forEach(option => {
    option.dataset.baseLabel = option.textContent;
  });

  if (Array.from(tubeSizeSelect.options).some(option => option.value === selectedValue)) {
    tubeSizeSelect.value = selectedValue;
  }
}

function saveLocalState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

async function saveCloudState(state) {
  if (!currentUser || isHydratingCloudState) {
    return;
  }

  const { error } = await supabaseClient
    .from("user_settings")
    .upsert(
      {
        user_id: currentUser.id,
        state,
        updated_at: new Date().toISOString()
      },
      { onConflict: "user_id" }
    );

  if (error) {
    console.error("Cloud save failed:", error.message);
  }
}

function saveState() {
  const state = getCurrentState();
  saveLocalState(state);
  void saveCloudState(state);
}

function currentStandard() {
  return getFiberStandard(activeFiberStandard);
}

function paletteFor(role) {
  const standard = currentStandard();

  if (activeFiberSequence === "16" && standard.allowsRibbon16) {
    return [...getFiberStandard(DEFAULT_FIBER_STANDARD).colors, ...TIA_RIBBON_EXTRAS];
  }

  if (role === "tube" && standard.tubeColors) {
    return standard.tubeColors;
  }

  return standard.colors;
}

function paintColor(position, role) {
  return colorForPosition(currentStandard(), position, role, {
    palette: paletteFor(role),
    clearRepeatBlack: activeFiberSequence === "16" ? false : currentStandard().clearRepeatBlack
  });
}

function colorClassName(name) {
  return `color-${String(name).toLowerCase().replace(/\s+/g, "-")}`;
}

function edgeForColor(name) {
  return FIBER_SWATCHES[name]?.ink === "#FFFFFF" ? "edge-paper" : "edge-ink";
}

function getActiveFiberSequence() {
  return paletteFor("fiber");
}

function getFiberColorName(tubeNumber, fiberNumber) {
  return {
    tubeColor: paintColor(tubeNumber, "tube")?.name,
    fiberColor: paintColor(fiberNumber, "fiber")?.name
  };
}

function renderStandardSwatches(colorNames) {
  if (!fiberStandardSwatches) {
    return;
  }

  fiberStandardSwatches.replaceChildren();
  colorNames.forEach(name => {
    const swatch = FIBER_SWATCHES[name];
    const dot = document.createElement("span");
    dot.className = "fiber-standard-swatch";
    dot.title = name;
    if (swatch) {
      dot.style.background = swatch.hex;
    }
    fiberStandardSwatches.append(dot);
  });
}

function rebuildFiberStandardOptions() {
  if (!fiberStandardSelect) {
    return;
  }

  const selected = fiberStandardSelect.value;
  fiberStandardSelect.replaceChildren();
  FIBER_STANDARDS.forEach(standard => {
    const option = document.createElement("option");
    option.value = standard.id;
    option.textContent = standard.name;
    fiberStandardSelect.append(option);
  });

  if (FIBER_STANDARDS.some(standard => standard.id === selected)) {
    fiberStandardSelect.value = selected;
  }
}

function updateFiberSequenceCopy() {
  if (!fiberSequenceTitle || !fiberSequenceDescription || !fiberSequencePreview) {
    return;
  }

  const standard = currentStandard();
  const colors = getActiveFiberSequence();

  if (activeFiberSequence === "16") {
    fiberSequenceTitle.textContent = "TIA-598 16-color ribbon";
    fiberSequenceDescription.textContent = "Ribbon order for 16-fiber ribbons. International standards stay on the 12-color sequence and use ring marks past 12.";
  } else {
    fiberSequenceTitle.textContent = standard.name;
    fiberSequenceDescription.textContent = standard.note;
  }

  fiberSequencePreview.textContent = colors.join(", ");
  renderStandardSwatches(colors);
  if (fiberColorView) {
    fiberColorView.dataset.fiberStandard = standard.id;
  }
}

function updateFiberSequenceButtons() {
  const ribbonAllowed = currentStandard().allowsRibbon16;
  fiberSequenceButtons.forEach(button => {
    const isActive = button.dataset.fiberSequence === activeFiberSequence;
    const blocked = button.dataset.fiberSequence === "16" && !ribbonAllowed;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", isActive ? "true" : "false");
    button.disabled = blocked;
    button.title = blocked ? "The 16-color ribbon is part of TIA-598." : "";
  });

  updateFiberSequenceCopy();
}

function ensureFiberSequenceVisibility(sequence) {
  if (sequence !== "16") {
    return false;
  }

  const currentFiberCount = parseInt(fiberCountSelect.value);
  const currentTubeSize = parseInt(tubeSizeSelect.value);
  const minimumTubeSize = getTubeSizesForSequence(sequence)[0] ?? 16;

  if (currentFiberCount >= minimumTubeSize && currentTubeSize >= minimumTubeSize) {
    return false;
  }

  const allowedFiberSizes = getAllowedFiberSizes();
  const expandedFiberOptions = allowedFiberSizes.filter(size => size >= minimumTubeSize);
  const nextFiberCount = expandedFiberOptions[0] ?? allowedFiberSizes[allowedFiberSizes.length - 1] ?? currentFiberCount;

  fiberCountSelect.value = String(nextFiberCount);

  const allowedTubeSizes = getAllowedTubeSizes(nextFiberCount);
  const nextTubeSize = findSmallestSizeAtLeast(allowedTubeSizes, minimumTubeSize)
    ?? allowedTubeSizes[allowedTubeSizes.length - 1]
    ?? currentTubeSize;

  syncTubeSizeOptions(nextFiberCount, String(nextTubeSize));
  return true;
}

function setFiberSequence(nextSequence, options = {}) {
  if (nextSequence === "16" && !currentStandard().allowsRibbon16) {
    return;
  }

  const normalizedSequence = nextSequence === "16" ? "16" : "12";
  const { preserveSelection = true, shouldSave = true } = options;
  const selectedTotal = preserveSelection
    ? document.querySelector(".fiber.active")?.dataset.total ?? null
    : null;

  activeFiberSequence = normalizedSequence;
  rebuildTubeSizeOptions(normalizedSequence);
  ensureFiberSequenceVisibility(normalizedSequence);
  syncTubeSizeOptions(parseInt(fiberCountSelect.value), tubeSizeSelect.value);
  updateFiberSequenceButtons();
  renderMap(parseInt(fiberCountSelect.value));

  if (selectedTotal) {
    restoreSavedSelection(selectedTotal);
  } else if (normalizedSequence === "16") {
    restoreSavedSelection("13");
  } else {
    updateInfoBar();
  }

  updateFiberPresetUI();

  if (shouldSave) {
    saveState();
  }
}

function setFiberStandard(nextId, options = {}) {
  const { preserveSelection = true, shouldSave = true } = options;
  const next = getFiberStandard(nextId).id;
  const selectedTotal = preserveSelection
    ? document.querySelector(".fiber.active")?.dataset.total ?? null
    : null;

  activeFiberStandard = next;
  if (fiberStandardSelect) {
    fiberStandardSelect.value = next;
  }

  if (activeFiberSequence === "16" && !currentStandard().allowsRibbon16) {
    activeFiberSequence = "12";
  }

  rebuildTubeSizeOptions(activeFiberSequence);
  ensureFiberSequenceVisibility(activeFiberSequence);
  syncTubeSizeOptions(parseInt(fiberCountSelect.value), tubeSizeSelect.value);
  updateFiberSequenceButtons();
  renderMap(parseInt(fiberCountSelect.value));

  if (selectedTotal) {
    restoreSavedSelection(selectedTotal);
  } else {
    updateInfoBar();
  }

  updateFiberPresetUI();
  renderRecentList("fiber");

  if (shouldSave) {
    saveState();
  }
}

function loadState() {
  const savedState = localStorage.getItem(STORAGE_KEY);

  if (!savedState) {
    return { ...defaultState };
  }

  try {
    return { ...defaultState, ...JSON.parse(savedState) };
  } catch (error) {
    localStorage.removeItem(STORAGE_KEY);
    return { ...defaultState };
  }
}

function fillInfoBar(bar, detail, emptyLabel) {
  if (!bar) {
    return;
  }

  bar.replaceChildren();

  if (!detail) {
    bar.textContent = emptyLabel;
    return;
  }

  const title = document.createElement("p");
  title.className = "info-title";
  title.textContent = detail.title;

  const list = document.createElement("dl");
  list.className = "info-facts";
  detail.rows.forEach(row => {
    const term = document.createElement("dt");
    term.textContent = row.label;
    const value = document.createElement("dd");
    value.textContent = row.value;
    list.append(term, value);
  });

  bar.append(title, list);
}

function updateInfoBar(message = "Tap a fiber") {
  fillInfoBar(infoBar, null, message);
}

function updatePairInfoBar(message = "Tap a pair") {
  fillInfoBar(pairInfoBar, null, message);
}

function getRequestedPageFromUrl() {
  const currentUrl = new URL(window.location.href);
  const requestedPage = currentUrl.searchParams.get("page");

  if (!requestedPage) {
    return null;
  }

  return pageSlugMap[requestedPage.toLowerCase()] ?? null;
}

function syncUrlForPage(pageId) {
  const currentUrl = new URL(window.location.href);
  const nextSlug = pageIdToSlug[pageId];

  if (!nextSlug || nextSlug === "home") {
    currentUrl.searchParams.delete("page");
  } else {
    currentUrl.searchParams.set("page", nextSlug);
  }

  window.history.replaceState({}, "", currentUrl.toString());
}

function setAuthFeedback(message = "", type = "") {
  authFeedback.textContent = message;
  authFeedback.className = "auth-feedback";

  if (type) {
    authFeedback.classList.add(type);
  }
}

async function loadCloudStateForUser(user) {
  if (!user) {
    return null;
  }

  const { data, error } = await supabaseClient
    .from("user_settings")
    .select("state")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Cloud load failed:", error.message);
    return null;
  }

  return data?.state ?? null;
}

function isPremiumAccess(access = currentAccess) {
  return access.tier === "premium";
}

function formatAccessDate(value) {
  if (!value) {
    return "";
  }

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return parsedDate.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function parseAccessRecord(record) {
  const status = String(record?.status || "inactive").trim().toLowerCase();
  const currentPeriodEnd = record?.current_period_end || null;
  const currentPeriodEndTimestamp = currentPeriodEnd ? Date.parse(currentPeriodEnd) : null;
  const periodIsCurrent = !currentPeriodEnd
    || (!Number.isNaN(currentPeriodEndTimestamp) && currentPeriodEndTimestamp > Date.now());
  const premium = record?.tier === "premium"
    && ["active", "trialing"].includes(status)
    && periodIsCurrent;

  return {
    tier: premium ? "premium" : "free",
    status,
    source: String(record?.source || "account access"),
    currentPeriodEnd
  };
}

async function loadAccessForUser(user) {
  if (!user) {
    return { tier: "free", status: "inactive", source: "default", currentPeriodEnd: null };
  }

  try {
    const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();
    const accessToken = sessionData.session?.access_token;
    if (sessionError || !accessToken) {
      throw new Error("The signed-in session is unavailable.");
    }

    const response = await fetch(appApiUrl("/api/account-access"), {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store"
    });
    if (!response.ok) {
      throw new Error(`The account access service returned ${response.status}.`);
    }

    const payload = await response.json();
    return parseAccessRecord(payload.access);
  } catch (error) {
    console.error("Unable to check server account access:", error.message);
    return { tier: "free", status: "unavailable", source: "account access", currentPeriodEnd: null };
  }
}

function wait(ms) {
  return new Promise(resolve => {
    window.setTimeout(resolve, ms);
  });
}

async function refreshAccessForUser(user) {
  if (!user) {
    return false;
  }

  currentAccess = await loadAccessForUser(user);
  applyAccessRules();
  return isPremiumAccess();
}

function getAllowedFiberSizes() {
  return isPremiumAccess() ? cableSizes : cableSizes.filter(size => size <= FREE_ACCESS_LIMITS.maxFiberCable);
}

function getAllowedTubeSizes(totalFibers) {
  const tubeSizes = getTubeSizesForSequence();
  const allowedByCable = tubeSizes.filter(size => size <= totalFibers);
  return isPremiumAccess()
    ? allowedByCable
    : allowedByCable.filter(size => getFreeAllowedTubeSizes().includes(size));
}

function getAllowedPairCounts() {
  return isPremiumAccess() ? pairCounts : pairCounts.filter(count => count <= FREE_ACCESS_LIMITS.maxPairCount);
}

function getAllowedEthernetCategories() {
  return isPremiumAccess() ? Object.keys(ethernetCatalog) : FREE_ACCESS_LIMITS.allowedEthernetCategories;
}

function pickClosestAllowedValue(allowedValues, desiredValue) {
  if (!allowedValues.length) {
    return desiredValue;
  }

  const desiredNumber = parseInt(desiredValue);

  if (Number.isNaN(desiredNumber)) {
    return allowedValues[allowedValues.length - 1];
  }

  const exactMatch = allowedValues.find(value => value === desiredNumber);

  if (exactMatch) {
    return exactMatch;
  }

  const lowerMatch = [...allowedValues].reverse().find(value => value <= desiredNumber);
  return lowerMatch ?? allowedValues[0];
}

function setOptionAvailability(option, allowed, unavailableLabel = "Premium") {
  if (!option.dataset.baseLabel) {
    option.dataset.baseLabel = option.textContent;
  }

  option.disabled = !allowed;
  option.textContent = allowed
    ? option.dataset.baseLabel
    : `${option.dataset.baseLabel} (${unavailableLabel})`;
}

function getTubeSizeRestrictionLabel(tubeSize, totalFibers) {
  if (tubeSize > totalFibers) {
    return "Requires larger cable";
  }

  if (!isPremiumAccess() && !getFreeAllowedTubeSizes().includes(tubeSize)) {
    return "Premium";
  }

  return "Unavailable";
}

function refreshAccountAccessUI() {
  const premium = isPremiumAccess();

  if (!allowsWebBilling(isNativeApp())) {
    const copy = nativeAccountCopy({
      isPremium: premium,
      status: currentAccess.status,
      periodLabel: formatAccessDate(currentAccess.currentPeriodEnd),
    });
    accountAccessBadge.textContent = copy.badge;
    accountAccessBadge.classList.toggle("premium", premium);
    accountAccessCopy.textContent = copy.accessCopy;
    accountAccessDetails.textContent = copy.details;
    accountPlanTitle.textContent = copy.planTitle;
    accountPlanCopy.textContent = copy.planCopy;
    accountSubscribeBtn.disabled = true;
    accountSubscribeBtn.textContent = "";
    accountSubscribeNote.textContent = "";
    return;
  }

  const premiumSource = currentAccess.source === "stripe" ? "Managed through Stripe." : "Premium access is active on this account.";
  const trialEndsOn = formatAccessDate(currentAccess.currentPeriodEnd);
  const premiumDetails = currentAccess.status === "trialing" && trialEndsOn
    ? `Trial active through ${trialEndsOn}. ${premiumSource}`
    : premiumSource;

  accountAccessBadge.textContent = premium ? "Premium Access" : "Free Access";
  accountAccessBadge.classList.toggle("premium", premium);
  accountAccessCopy.textContent = premium
    ? "This account can open the full Color Optics library across supported devices."
    : "Sign in with a premium-enabled account to unlock the full Color Optics library.";
  accountAccessDetails.textContent = premium
    ? premiumDetails
    : "Free access includes Fiber up to 48ct on TIA-598 and European standards, with 12ct tubes and the TIA 16-color ribbon, Twisted Pair up to 50 pair, Ethernet CAT 1 and CAT 2 plus T568A and T568B pinouts, Wiegand and basic thermostat colors, and no Coax access.";
  accountPlanTitle.textContent = premium ? "Premium Active" : "Color Optics Premium";
  accountPlanCopy.textContent = premium
    ? "This account is already unlocked for the full reference library across supported devices when signed in."
    : "Unlock the full Fiber, Twisted Pair, Ethernet, Coax, and Low Voltage library across the web app and future mobile apps when signed in.";
  accountSubscribeBtn.textContent = premium ? "Manage Subscription" : "Subscribe with Stripe";
  accountSubscribeBtn.disabled = false;
  accountSubscribeNote.textContent = premium
    ? "Open Stripe's secure billing portal to view invoices, update payment details, or manage renewal."
    : "Secure Stripe checkout will open here for web subscriptions.";
}

function refreshFiberControls(accessMessage = "") {
  const allowedFiberSizes = getAllowedFiberSizes();
  const clampedFiberCount = pickClosestAllowedValue(allowedFiberSizes, fiberCountSelect.value);

  Array.from(fiberCountSelect.options).forEach(option => {
    const value = parseInt(option.value);
    const allowed = allowedFiberSizes.includes(value);
    setOptionAvailability(option, allowed);
  });

  fiberCountSelect.value = String(clampedFiberCount);
  syncTubeSizeOptions(clampedFiberCount, tubeSizeSelect.value);
  updateFiberPresetUI();

  if (isPremiumAccess()) {
    fiberAccessNote.classList.add("hidden");
    fiberAccessCopy.textContent = "";
    return;
  }

  fiberAccessNote.classList.remove("hidden");
  fiberAccessCopy.textContent = accessMessage || "Free access includes every color standard up to 48ct, with 12ct tubes. The 16-color ribbon is included on TIA-598. Sign in with premium access to unlock larger cable and tube sizes.";
}

function refreshPairControls(accessMessage = "") {
  const allowedPairCounts = getAllowedPairCounts();
  const clampedPairCount = pickClosestAllowedValue(allowedPairCounts, pairCountSelect.value);

  Array.from(pairCountSelect.options).forEach(option => {
    const value = parseInt(option.value);
    const allowed = allowedPairCounts.includes(value);
    setOptionAvailability(option, allowed);
  });

  pairCountSelect.value = String(clampedPairCount);

  if (isPremiumAccess()) {
    pairAccessNote.classList.add("hidden");
    pairAccessCopy.textContent = "";
    return;
  }

  pairAccessNote.classList.remove("hidden");
  pairAccessCopy.textContent = accessMessage || "Free access includes Twisted Pair references up to 50 pair. Premium unlocks the larger binder groups.";
}

function refreshEthernetControls(accessMessage = "") {
  const allowedCategories = getAllowedEthernetCategories();
  const currentCategory = allowedCategories.includes(ethernetCategorySelect.value)
    ? ethernetCategorySelect.value
    : allowedCategories[0];

  Array.from(ethernetCategorySelect.options).forEach(option => {
    const allowed = allowedCategories.includes(option.value);
    setOptionAvailability(option, allowed);
  });

  ethernetCategorySelect.value = currentCategory;

  if (isPremiumAccess()) {
    ethernetAccessNote.classList.add("hidden");
    ethernetAccessCopy.textContent = "";
    return;
  }

  ethernetAccessNote.classList.remove("hidden");
  ethernetAccessCopy.textContent = accessMessage || "Free access includes CAT 1 and CAT 2, plus T568A and T568B pinouts. Premium unlocks the full category library, PoE, and RJ11.";
}

function refreshCoaxAccessUI() {
  const premium = isPremiumAccess();
  coaxTypeSelect.disabled = !premium;
  coaxLockedPanel.classList.toggle("hidden", premium);
  coaxPremiumContent.classList.toggle("hidden", !premium);

  if (premium) {
    coaxAccessNote.classList.add("hidden");
    coaxAccessCopy.textContent = "";
    return;
  }

  coaxAccessNote.classList.remove("hidden");
  coaxAccessCopy.textContent = "Free access does not include Coax. The cable menu is visible here so you can preview the premium library before unlocking it.";
}

function applyAccessRules() {
  refreshAccountAccessUI();
  refreshFiberControls();
  refreshPairControls();
  refreshEthernetControls();
  refreshCoaxAccessUI();

  renderMap(parseInt(fiberCountSelect.value));
  updateInfoBar();
  renderPairMap(parseInt(pairCountSelect.value));
  updatePairInfoBar();
  renderEthernetDiagram(ethernetCatalog[ethernetCategorySelect.value] ?? ethernetCatalog.cat1);
  renderCoaxDiagram(coaxCatalog[coaxTypeSelect.value] ?? coaxCatalog.rg59);
  applyReferenceAccess(referenceSectionOpen);
}

function clearSupabaseSessionStorage() {
  const exactKeys = [
    `sb-${SUPABASE_PROJECT_REF}-auth-token`,
    `sb-${SUPABASE_PROJECT_REF}-auth-token-code-verifier`
  ];

  [window.localStorage, window.sessionStorage].forEach(storage => {
    exactKeys.forEach(key => {
      try {
        storage.removeItem(key);
      } catch (error) {
        console.error(`Unable to remove ${key}:`, error.message);
      }
    });

    try {
      Object.keys(storage).forEach(key => {
        if (key.startsWith(`sb-${SUPABASE_PROJECT_REF}-`)) {
          storage.removeItem(key);
        }
      });
    } catch (error) {
      console.error("Unable to sweep Supabase auth storage:", error.message);
    }
  });
}

function finalizeSignOutUI(message = "Signed out successfully.", nextMode = "register") {
  isSigningOut = false;
  currentAccess = { tier: "free", status: "inactive", source: "default" };
  clearSupabaseSessionStorage();
  authForm.reset();
  closeAccountDeletionPrompt();
  setAuthMode(nextMode);
  updateAuthUI(null);
  applyAccessRules();
  setCurrentPage("page-6", false);
  setAuthFeedback(message, "success");
  authSignoutBtn.disabled = false;
  authSignoutBtn.textContent = "Sign Out";
}

function handleCheckoutReturn() {
  const currentUrl = new URL(window.location.href);
  const checkoutStatus = currentUrl.searchParams.get("checkout");
  const billingStatus = currentUrl.searchParams.get("billing");

  if (!checkoutStatus && !billingStatus) {
    return;
  }

  if (!allowsWebBilling(isNativeApp())) {
    currentUrl.searchParams.delete("checkout");
    currentUrl.searchParams.delete("billing");
    window.history.replaceState({}, "", currentUrl.toString());
    return;
  }

  currentUrl.searchParams.delete("checkout");
  currentUrl.searchParams.delete("billing");
  window.history.replaceState({}, "", currentUrl.toString());
  setCurrentPage("page-6", false);

  if (billingStatus === "return") {
    setAuthFeedback("Your Stripe billing portal session is complete. Account access is refreshing.", "success");
    return;
  }

  if (checkoutStatus === "success") {
    pendingCheckoutAccessRefresh = true;
    sessionStorage.setItem("colorOpticsCheckoutPending", "true");
    setAuthFeedback("Stripe checkout completed. Your Premium access will update shortly.", "success");
    return;
  }

  if (checkoutStatus === "cancel") {
    setAuthFeedback("Stripe checkout was canceled. Your account has not been charged.", "error");
  }
}

async function refreshCheckoutAccessWhenReady(user) {
  const hasPendingCheckout = pendingCheckoutAccessRefresh || sessionStorage.getItem("colorOpticsCheckoutPending") === "true";

  if (!hasPendingCheckout || !user) {
    return;
  }

  for (let attempt = 0; attempt < 8; attempt++) {
    if (attempt > 0) {
      await wait(2000);
    }

    const premiumReady = await refreshAccessForUser(user);

    if (premiumReady) {
      pendingCheckoutAccessRefresh = false;
      sessionStorage.removeItem("colorOpticsCheckoutPending");
      setAuthFeedback("Premium access is active. Your account is unlocked.", "success");
      return;
    }
  }

  setAuthFeedback("Stripe checkout completed. Premium access is still updating. Refresh this page in a moment.", "success");
}

function setAuthMode(mode) {
  currentAuthMode = mode;
  const isRegister = mode === "register";
  const isRecovery = mode === "recovery";

  authSubmitBtn.textContent = isRecovery ? "Update Password" : isRegister ? "Register" : "Sign In";
  authToggleCopy.textContent = isRegister ? "Already have an account?" : "Need an account?";
  authToggleBtn.textContent = isRegister ? "Sign In" : "Register";
  authSessionCopy.textContent = isRecovery
    ? "Enter a new password to finish resetting your Color Optics account."
    : isRegister
      ? "Create an account or sign in to start saving your Color Optics data across devices."
      : "Sign in to access your Color Optics account and saved settings.";
  authPasswordInput.autocomplete = isRegister || isRecovery ? "new-password" : "current-password";
  authResetPasswordBtn.classList.toggle("hidden", mode !== "signin");
  setAuthFeedback();
}

function updateAuthUI(user) {
  currentUser = user;
  const isSignedIn = Boolean(user);
  const isRecovery = currentAuthMode === "recovery";
  authEntryBtn.textContent = isSignedIn ? "Account" : "Login / Register";
  authForm.classList.toggle("hidden", isSignedIn && !isRecovery);
  authToggleBtn.classList.toggle("hidden", isSignedIn || isRecovery);
  authToggleCopy.classList.toggle("hidden", isSignedIn || isRecovery);
  authSignedInPanel.classList.toggle("hidden", !isSignedIn || isRecovery);

  if (isSignedIn && !isRecovery) {
    authUserEmail.textContent = user.email ?? "Signed-in user";
    authSessionCopy.textContent = "Your account is connected. Your settings can now sync with Supabase.";
  } else if (!isRecovery) {
    authUserEmail.textContent = "";
    setAuthMode(currentAuthMode);
  }
}

function setCurrentPage(pageId, shouldSave = true, options = {}) {
  const recordHistory = options.recordHistory !== false;
  const activePage = pageOrder.find(page => page.id === pageId) ?? pageOrder[0];

  if (recordHistory && currentPageId && currentPageId !== activePage.id) {
    pageHistory.push(currentPageId);
    if (pageHistory.length > 30) {
      pageHistory.shift();
    }
  }

  currentPageId = activePage.id;

  pages.forEach(page => {
    page.classList.toggle("active", page.id === activePage.id);
  });

  tabButtons.forEach(button => {
    button.classList.toggle("active", button.dataset.pageTarget === activePage.id);
  });

  pageTitle.textContent = activePage.title;
  document.title = activePage.id === "page-1"
    ? "Color Optics | Fiber, Twisted Pair, Ethernet, Coax, and Low Voltage"
    : `${activePage.title} | Color Optics`;
  syncUrlForPage(activePage.id);
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });

  if (shouldSave) {
    saveState();
  }
}

function findSmallestSizeAtLeast(sizes, minimum) {
  return sizes.find(size => size >= minimum) ?? null;
}

function toRomanNumeral(value) {
  const numerals = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"]
  ];

  let remaining = value;
  let result = "";

  numerals.forEach(([amount, numeral]) => {
    while (remaining >= amount) {
      result += numeral;
      remaining -= amount;
    }
  });

  return result;
}

function getTubeRibbonMarkup(tubeNumber) {
  const boxCount = Math.floor(tubeNumber / 5);
  const lineCount = tubeNumber % 5;
  const boxMarkup = Array.from({ length: boxCount }, () =>
    '<span class="tube-ribbon-box" aria-hidden="true"></span>'
  ).join("");
  const lineMarkup = Array.from({ length: lineCount }, () =>
    '<span class="tube-ribbon-line" aria-hidden="true"></span>'
  ).join("");

  return boxMarkup + lineMarkup;
}

function syncTubeSizeOptions(totalFibers, preferredTubeSize = tubeSizeSelect.value) {
  rebuildTubeSizeOptions();
  const options = Array.from(tubeSizeSelect.options);
  const allowedTubeSizes = getAllowedTubeSizes(totalFibers);
  let fallbackValue = String(allowedTubeSizes[0] ?? options[0].value);

  options.forEach(option => {
    const optionValue = parseInt(option.value);
    const isValid = allowedTubeSizes.includes(optionValue);
    const unavailableLabel = getTubeSizeRestrictionLabel(optionValue, totalFibers);

    setOptionAvailability(option, isValid, unavailableLabel);

    if (isValid) {
      fallbackValue = option.value;
    }
  });

  const preferredOption = options.find(option =>
    option.value === String(preferredTubeSize) && !option.disabled
  );

  tubeSizeSelect.value = preferredOption ? preferredOption.value : fallbackValue;
  fibersPerTube = parseInt(tubeSizeSelect.value);
}

function closeAllTubes() {
  document.querySelectorAll(".tube.open").forEach(tube =>
    tube.classList.remove("open")
  );
}

function clearActiveFibers() {
  document.querySelectorAll(".fiber").forEach(fiber =>
    fiber.classList.remove("active")
  );
}

function selectFiber(target, options = {}) {
  if (!target) {
    return null;
  }

  const shouldRecord = options.recordRecent !== false;
  const tubeDiv = target.closest(".tube");
  const tube = target.dataset.tube;
  const fiber = target.dataset.fiber;
  const total = target.dataset.total;
  const tubeNumber = parseInt(tube, 10);
  const fiberNumber = parseInt(fiber, 10);
  const unitLabel = activeFiberSequence === "16" ? "Ribbon" : "Tube";
  const standard = currentStandard();
  const { tubeColor, fiberColor } = getFiberColorName(tubeNumber, fiberNumber);
  const detail = describeFiberDetail({
    total,
    tube: tubeNumber,
    fiber: fiberNumber,
    tubeColor,
    fiberColor,
    tubePattern: tracerPattern(tubeNumber, paletteFor("tube").length).label,
    fiberPattern: tracerPattern(fiberNumber, getFiberRowSize()).label,
    ribbonMarks: describeRibbonMarks(tubeNumber),
    unitLabel
  });
  detail.rows.unshift({ label: "Standard", value: standard.short });

  clearActiveFibers();
  closeAllTubes();
  tubeDiv.classList.add("open");
  target.classList.add("active");
  jumpTubeInput.value = tube;
  jumpFiberInput.value = fiber;
  jumpTotalInput.value = total;
  fillInfoBar(infoBar, detail, "Tap a fiber");

  if (shouldRecord) {
    const recentId = standard.id === DEFAULT_FIBER_STANDARD
      ? `fiber:${total}`
      : `fiber:${standard.id}:${total}`;
    recordRecent("fiber", {
      id: recentId,
      total: Number(total),
      standard: standard.id,
      label: String(total),
      detail: detail.rows.map(row => `${row.label} ${row.value}`).join(" · ")
    });
  }

  scrollFieldTargetIntoView(target);
  saveState();
  return target;
}

function renderEthernetDiagram(entry) {
  ethernetTitle.textContent = entry.title;
  ethernetSummary.textContent = entry.summary;
  ethernetDataRate.textContent = entry.dataRate;
  ethernetBandwidth.textContent = entry.bandwidth;
  ethernetDistance.textContent = entry.distance;
  ethernetNote.textContent = entry.note;
  ethernetDiagramTitle.textContent = entry.diagramTitle;

  if (entry.diagramType === "legacy") {
    ethernetDiagram.innerHTML = `
      <div class="ethernet-legacy">
        ${entry.legacyPairs.map(pair => `
          <article class="ethernet-legacy-pair">
            <strong>${pair.title}</strong>
            <span>${pair.text}</span>
          </article>
        `).join("")}
      </div>
    `;
    return;
  }

  ethernetDiagram.innerHTML = `
    <div class="ethernet-pinout-compare">
      <section class="ethernet-pinout-block">
        <h4>T568A</h4>
        <div class="ethernet-pinout">
          ${ethernetPinColorsA.map(pin => `
            <article class="ethernet-pin" style="background:${pin.color};color:${pin.text}">
              <span class="ethernet-pin-number">Pin ${pin.pin}</span>
              <span class="ethernet-pin-color">${pin.label}</span>
              <span class="ethernet-pin-pair">${pin.pair}</span>
            </article>
          `).join("")}
        </div>
      </section>
      <section class="ethernet-pinout-block">
        <h4>T568B</h4>
        <div class="ethernet-pinout">
          ${ethernetPinColorsB.map(pin => `
            <article class="ethernet-pin" style="background:${pin.color};color:${pin.text}">
              <span class="ethernet-pin-number">Pin ${pin.pin}</span>
              <span class="ethernet-pin-color">${pin.label}</span>
              <span class="ethernet-pin-pair">${pin.pair}</span>
            </article>
          `).join("")}
        </div>
      </section>
    </div>
  `;
}

function renderCoaxDiagram(entry) {
  coaxTitle.textContent = entry.title;
  coaxSummary.textContent = entry.summary;
  coaxDataRate.textContent = entry.dataRate;
  coaxBandwidth.textContent = entry.bandwidth;
  coaxDistance.textContent = entry.distance;
  coaxNote.textContent = entry.note;
  coaxDiagramTitle.textContent = entry.diagramTitle;

  coaxDiagram.innerHTML = `
    <div class="coax-stack">
      <article class="coax-layer coax-jacket">
        <span class="coax-layer-name">Outer Jacket</span>
        <strong>${entry.jacket}</strong>
      </article>
      <article class="coax-layer coax-shield">
        <span class="coax-layer-name">Shield</span>
        <strong>${entry.shield}</strong>
      </article>
      <article class="coax-layer coax-dielectric">
        <span class="coax-layer-name">Dielectric</span>
        <strong>${entry.dielectric}</strong>
      </article>
      <article class="coax-layer coax-center">
        <span class="coax-layer-name">Center Conductor</span>
        <strong>${entry.center}</strong>
      </article>
    </div>
    <div class="coax-meta-grid">
      <article class="coax-meta-card">
        <span class="coax-layer-name">Impedance</span>
        <strong>${entry.impedance}</strong>
      </article>
      <article class="coax-meta-card">
        <span class="coax-layer-name">Common Connectors</span>
        <strong>${entry.connectors}</strong>
      </article>
    </div>
  `;
}

function pairHeaderInk(colorName) {
  return lightPairHeaderColors.has(colorName) ? "#111111" : "#FFFFFF";
}

function ribbonVars(major, minor) {
  return `--ribbon-major:${twistedPairColorMap[major]};--ribbon-minor:${twistedPairColorMap[minor]}`;
}

function clearBinderPairs(binderDiv) {
  const grid = binderDiv.querySelector(".pair-grid");
  if (grid) {
    grid.replaceChildren();
  }
  binderDiv.dataset.ready = "false";
}

function closeAllBinders(except) {
  document.querySelectorAll(".binder.open").forEach(binder => {
    if (binder === except) {
      return;
    }
    binder.classList.remove("open");
    clearBinderPairs(binder);
  });
}

function clearActivePairs() {
  document.querySelectorAll(".pair-card").forEach(pair =>
    pair.classList.remove("active")
  );
}

function updateBinderHint(totalPairs) {
  if (!pairBinderHint) {
    return;
  }

  if (totalPairs > 600) {
    const binderTotal = Math.ceil(totalPairs / 25);
    pairBinderHint.textContent = `Binder is the overall number, 1–${binderTotal}. The info bar also shows the super-unit and the binder inside it.`;
    pairBinderHint.classList.remove("hidden");
    return;
  }

  pairBinderHint.textContent = "";
  pairBinderHint.classList.add("hidden");
}

function ensureBinderPairs(binderDiv) {
  if (!binderDiv || binderDiv.dataset.ready === "true") {
    return;
  }

  const grid = binderDiv.querySelector(".pair-grid");
  const overallBinder = parseInt(binderDiv.dataset.binder, 10);
  const binderInSuper = parseInt(binderDiv.dataset.binderInSuper, 10);
  const pairsInBinder = parseInt(binderDiv.dataset.pairCount, 10);
  const binderColors = getBinderColors(binderInSuper);

  for (let pairNumber = 1; pairNumber <= pairsInBinder; pairNumber += 1) {
    const totalPair = (overallBinder - 1) * 25 + pairNumber;
    const colors = getPairColors(pairNumber);
    const pairCard = document.createElement("button");
    pairCard.type = "button";
    pairCard.className = "pair-card";
    pairCard.dataset.binder = String(overallBinder);
    pairCard.dataset.pair = String(pairNumber);
    pairCard.dataset.totalPair = String(totalPair);
    pairCard.innerHTML = `
      <span class="binder-ribbon" style="${ribbonVars(binderColors.major, binderColors.minor)}" aria-hidden="true"></span>
      <span class="pair-number">${pairNumber}</span>
      <span class="pair-wire-wrap">
        <span class="pair-wire left pair-wire-striped" style="background-color:${twistedPairColorMap[colors.tipBase]};--stripe:${twistedPairColorMap[colors.tipStripe]}">
          <span class="wire-label">1</span>
        </span>
        <span class="pair-wire right pair-wire-striped" style="background-color:${twistedPairColorMap[colors.ringBase]};--stripe:${twistedPairColorMap[colors.ringStripe]}">
          <span class="wire-label">2</span>
        </span>
      </span>
      <span class="pair-meta">
        <strong>Tip</strong>
        <span>${colors.tipLabel}</span>
        <strong>Ring</strong>
        <span>${colors.ringLabel}</span>
      </span>
    `;
    pairCard.addEventListener("click", () => {
      selectPair(pairCard);
    });
    grid.appendChild(pairCard);
  }

  binderDiv.dataset.ready = "true";
}

function selectPair(target, options = {}) {
  if (!target) {
    return null;
  }

  const shouldRecord = options.recordRecent !== false;
  const binder = target.dataset.binder;
  const pair = target.dataset.pair;
  const totalPair = target.dataset.totalPair;
  const binderDiv = pairMap.querySelector(`.binder[data-binder="${binder}"]`);

  if (!binderDiv) {
    return null;
  }

  clearActivePairs();
  closeAllBinders(binderDiv);
  ensureBinderPairs(binderDiv);
  binderDiv.classList.add("open");

  const card = binderDiv.querySelector(`.pair-card[data-pair="${pair}"]`);
  if (!card) {
    return null;
  }

  card.classList.add("active");
  const location = locatePair(Number(totalPair));
  const detail = describePicPairDetail(location, {
    showSuperUnit: parseInt(pairCountSelect.value, 10) > 600
  });
  jumpBinderInput.value = binder;
  jumpPairInput.value = pair;
  jumpTotalPairInput.value = totalPair;
  fillInfoBar(pairInfoBar, detail, "Tap a pair");

  if (shouldRecord) {
    recordRecent("pair", {
      id: `pair:${totalPair}`,
      total: Number(totalPair),
      label: String(totalPair),
      detail: detail.rows.map(row => `${row.label} ${row.value}`).join(" · ")
    });
  }

  scrollFieldTargetIntoView(card);
  saveState();
  return card;
}

function renderPairMap(totalPairs) {
  pairMap.replaceChildren();
  updateBinderHint(totalPairs);
  const showSuperUnit = totalPairs > 600;

  superUnitsForPairs(totalPairs).forEach(unit => {
    const parent = document.createElement(showSuperUnit ? "section" : "div");

    if (showSuperUnit) {
      parent.className = "super-unit";
      parent.dataset.superUnit = String(unit.number);
      const heading = document.createElement("h3");
      heading.className = `super-unit-title ${lightPairHeaderColors.has(unit.color) ? "edge-ink" : "edge-paper"}`;
      heading.style.background = twistedPairColorMap[unit.color];
      heading.style.color = pairHeaderInk(unit.color);
      heading.innerHTML = `
        <span>Super-Unit ${unit.number} · ${unit.color}</span>
        <span class="super-unit-range">Pairs ${unit.pairStart}–${unit.pairEnd}</span>
      `;
      parent.appendChild(heading);
    }

    for (let offset = 0; offset < unit.binderCount; offset += 1) {
      const binderInSuper = offset + 1;
      const overallBinder = unit.binderStart + offset;
      const binderColors = getBinderColors(binderInSuper);
      const pairStart = (overallBinder - 1) * 25 + 1;
      const pairsInBinder = Math.min(25, totalPairs - pairStart + 1);
      const binderDiv = document.createElement("div");
      binderDiv.className = "binder";
      binderDiv.dataset.binder = String(overallBinder);
      binderDiv.dataset.binderInSuper = String(binderInSuper);
      binderDiv.dataset.superUnit = String(unit.number);
      binderDiv.dataset.pairCount = String(pairsInBinder);
      binderDiv.dataset.ready = "false";
      binderDiv.style.borderColor = twistedPairColorMap[binderColors.major];

      const title = document.createElement("div");
      title.className = `binder-title ${fiberEdgeClass(binderColors.major)}`;
      title.style.background = twistedPairColorMap[binderColors.major];
      title.style.color = pairHeaderInk(binderColors.major);
      const superLine = showSuperUnit
        ? `<span class="binder-title-sub">Super-unit ${unit.number} binder ${binderInSuper}</span>`
        : "";
      title.innerHTML = `
        <span class="binder-title-main">
          <span class="binder-ribbon" style="${ribbonVars(binderColors.major, binderColors.minor)}" role="img" aria-label="${binderColors.label} binder ribbon"></span>
          <span class="binder-title-copy">
            <span class="binder-title-label">Binder ${overallBinder} · ${binderColors.label}</span>
            ${superLine}
          </span>
        </span>
      `;
      title.addEventListener("click", () => {
        const isOpen = binderDiv.classList.contains("open");
        closeAllBinders();
        if (!isOpen) {
          ensureBinderPairs(binderDiv);
          binderDiv.classList.add("open");
        }
      });

      const grid = document.createElement("div");
      grid.className = "pair-grid";
      binderDiv.append(title, grid);
      parent.appendChild(binderDiv);
    }

    pairMap.appendChild(parent);
  });
}

function restoreSavedPairSelection(selectedTotalPair) {
  if (!selectedTotalPair) {
    updatePairInfoBar();
    return;
  }

  const location = locatePair(Number(selectedTotalPair));
  const binderDiv = location
    ? pairMap.querySelector(`.binder[data-binder="${location.overallBinder}"]`)
    : null;

  if (!binderDiv) {
    updatePairInfoBar();
    saveState();
    return;
  }

  ensureBinderPairs(binderDiv);
  const target = binderDiv.querySelector(`.pair-card[data-total-pair="${selectedTotalPair}"]`);

  if (!target) {
    updatePairInfoBar();
    saveState();
    return;
  }

  selectPair(target, { recordRecent: false });
}

function renderMap(totalFibers) {
  map.innerHTML = "";

  const tubeCount = Math.ceil(totalFibers / fibersPerTube);
  const rowSize = getFiberRowSize();
  const tubeCycle = paletteFor("tube").length;

  for (let tubeIndex = 0; tubeIndex < tubeCount; tubeIndex++) {
    const tubeNumber = tubeIndex + 1;
    const tubePaint = paintColor(tubeNumber, "tube");
    const tubeColor = tubePaint?.name || "Blue";
    const tubeTextColor = tubePaint?.ink || "#16191D";
    const tubePattern = tracerPattern(tubeNumber, tubeCycle);
    const unitLabel = activeFiberSequence === "16" ? "Ribbon" : "Tube";

    const tubeDiv = document.createElement("div");
    tubeDiv.className = "tube";
    tubeDiv.dataset.color = tubeColor;
    tubeDiv.style.borderColor = tubePaint?.hex || "#0057B8";

    const title = document.createElement("div");
    title.className = `tube-title ${edgeForColor(tubeColor)}`;
    title.style.background = tubePaint?.hex || "#0057B8";
    title.style.color = tubeTextColor;
    title.innerHTML = `
      <span class="tube-title-label">${unitLabel} ${tubeNumber} - ${tubeColor}</span>
      <span class="tube-title-right">
        <span class="tracer-chip tracer-${tubePattern.id}" title="${tubePattern.label}" aria-hidden="true"></span>
        <span class="tracer-chip-label">${tubePattern.short}</span>
        <span class="tube-ribbon-set">${getTubeRibbonMarkup(tubeNumber)}</span>
        <span class="tube-title-chevron" aria-hidden="true"></span>
      </span>
    `;

    title.onclick = () => {
      const isOpen = tubeDiv.classList.contains("open");
      closeAllTubes();
      if (!isOpen) tubeDiv.classList.add("open");
    };

    tubeDiv.appendChild(title);

    let row = null;

    const fibersInThisTube = Math.min(
      fibersPerTube,
      totalFibers - tubeIndex * fibersPerTube
    );

    for (let fiberIndex = 0; fiberIndex < fibersInThisTube; fiberIndex++) {
      if (fiberIndex % rowSize === 0) {
        row = document.createElement("div");
        row.className = "fiber-row";
        tubeDiv.appendChild(row);
      }

      const fiberNumberInTube = fiberIndex + 1;
      const fiberPaint = paintColor(fiberNumberInTube, "fiber");
      const fiberColor = fiberPaint?.name || "Blue";
      const fiberPattern = tracerPattern(fiberNumberInTube, rowSize);

      const fiber = document.createElement("div");
      fiber.className = `fiber ${colorClassName(fiberColor)} ${edgeForColor(fiberColor)} tracer-${fiberPattern.id}`;
      fiber.dataset.tube = tubeIndex + 1;
      fiber.dataset.fiber = fiberIndex + 1;
      fiber.dataset.total =
        tubeIndex * fibersPerTube + fiberIndex + 1;
      fiber.dataset.color = fiberColor;
      fiber.dataset.tracer = fiberPattern.label;
      fiber.title = `${fiberColor} · ${fiberPattern.label}`;

      fiber.style.background = fiberPaint?.hex || "#0057B8";
      fiber.style.color = fiberPaint?.ink || "#16191D";
      fiber.textContent = fiberIndex + 1;

      if (fiberNumberInTube > rowSize * 3) {
        const rowNumber = Math.ceil(fiberNumberInTube / rowSize);
        fiber.classList.add("roman-marker");
        fiber.dataset.rowMarker = toRomanNumeral(rowNumber);
      }

      fiber.onclick = () => {
        selectFiber(fiber);
      };

      row.appendChild(fiber);
    }

    map.appendChild(tubeDiv);
  }
}

function restoreSavedSelection(selectedTotal) {
  if (!selectedTotal) {
    updateInfoBar();
    return;
  }

  const target = document.querySelector(`.fiber[data-total="${selectedTotal}"]`);

  if (!target) {
    updateInfoBar();
    saveState();
    return;
  }

  selectFiber(target, { recordRecent: false });
}

function referenceSectionOpen(section) {
  return isPremiumAccess() || FREE_ACCESS_LIMITS.freeReferenceSections.includes(section);
}

function setSegmentedView(buttons, current, nextValue, panels) {
  const datasetValue = (button) => button.dataset.ethernetView || button.dataset.fiberView || button.dataset.lvView;
  const values = buttons.map(datasetValue);
  const next = values.includes(nextValue) ? nextValue : values[0];
  buttons.forEach(button => {
    const active = datasetValue(button) === next;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  });
  Object.entries(panels).forEach(([key, panel]) => {
    panel?.classList.toggle("hidden", key !== next);
  });
  return next || current;
}

function setEthernetView(view) {
  ethernetView = setSegmentedView(ethernetViewButtons, ethernetView, view, {
    specs: ethernetSpecsView,
    rj45: ethernetRj45View,
    rj11: ethernetRj11View
  });
}

function setFiberView(view) {
  fiberView = setSegmentedView(fiberViewButtons, fiberView, view, {
    color: fiberColorView,
    connectors: fiberConnectorsView,
    loss: fiberLossView
  });
}

function setLowVoltageView(view) {
  lvView = setSegmentedView(lowVoltageViewButtons, lvView, view, {
    access: lowVoltageAccessView,
    av: lowVoltageAvView,
    thermostat: lowVoltageThermostatView,
    drop: lowVoltageDropView
  });
}

function applyState(state) {
  const allowedFiberSizes = getAllowedFiberSizes();
  const allowedPairOptions = getAllowedPairCounts();
  const allowedEthernetCategories = getAllowedEthernetCategories();
  const nextFiberSequence = state.fiberSequence === "16" ? "16" : "12";
  const totalFibers = pickClosestAllowedValue(allowedFiberSizes, state.fiberCount);
  const totalPairs = pickClosestAllowedValue(allowedPairOptions, state.pairCount);
  const ethernetCategory = allowedEthernetCategories.includes(state.ethernetCategory)
    ? state.ethernetCategory
    : allowedEthernetCategories[0];
  const nextCoaxType = coaxCatalog[state.coaxType] ? state.coaxType : defaultState.coaxType;

  applyTheme(state.theme, { shouldSave: false });
  setCurrentPage(state.currentPage, false, { recordHistory: false });
  activeFiberStandard = getFiberStandard(state.fiberStandard).id;
  activeFiberSequence = nextFiberSequence;
  if (activeFiberSequence === "16" && !currentStandard().allowsRibbon16) {
    activeFiberSequence = "12";
  }
  rebuildFiberStandardOptions();
  if (fiberStandardSelect) {
    fiberStandardSelect.value = activeFiberStandard;
  }
  rebuildTubeSizeOptions(activeFiberSequence);
  updateFiberSequenceButtons();
  fiberCountSelect.value = String(totalFibers);
  jumpTubeInput.value = state.jumpTube;
  jumpFiberInput.value = state.jumpFiber;
  jumpTotalInput.value = state.jumpTotal;
  pairCountSelect.value = String(totalPairs);
  jumpBinderInput.value = state.jumpBinder;
  jumpPairInput.value = state.jumpPair;
  jumpTotalPairInput.value = state.jumpTotalPair;
  ethernetCategorySelect.value = ethernetCategory;
  coaxTypeSelect.value = nextCoaxType;
  setEthernetView(state.ethernetView);
  setFiberView(state.fiberView);
  setLowVoltageView(state.lvView);

  syncTubeSizeOptions(totalFibers, state.tubeSize);
  if (!FIBER_PRESETS.includes(totalFibers)) {
    fiberCountWrap.classList.remove("hidden");
  }
  refreshFiberControls();
  refreshPairControls();
  refreshEthernetControls();
  refreshCoaxAccessUI();
  renderMap(totalFibers);
  restoreSavedSelection(state.selectedTotal);
  renderPairMap(totalPairs);
  restoreSavedPairSelection(state.selectedTotalPair);
  renderEthernetDiagram(ethernetCatalog[ethernetCategory] ?? ethernetCatalog.cat1);
  renderCoaxDiagram(coaxCatalog[nextCoaxType] ?? coaxCatalog.rg59);
  applyReferenceAccess(referenceSectionOpen);
  renderRecentList("fiber");
  renderRecentList("pair");
}

function configureMap(totalFibers, preferredTubeSize) {
  const clampedFiberCount = pickClosestAllowedValue(getAllowedFiberSizes(), totalFibers);
  fiberCountSelect.value = String(clampedFiberCount);
  syncTubeSizeOptions(clampedFiberCount, preferredTubeSize);
  renderMap(clampedFiberCount);
}

function configurePairMap(totalPairs) {
  const clampedPairCount = pickClosestAllowedValue(getAllowedPairCounts(), totalPairs);
  pairCountSelect.value = String(clampedPairCount);
  renderPairMap(clampedPairCount);
}

function resetFiberPage() {
  activeFiberSequence = defaultState.fiberSequence;
  rebuildTubeSizeOptions(defaultState.fiberSequence);
  updateFiberSequenceButtons();
  configureMap(parseInt(defaultState.fiberCount), defaultState.tubeSize);
  jumpTubeInput.value = "";
  jumpFiberInput.value = "";
  jumpTotalInput.value = "";
  updateInfoBar();
  window.scrollTo({ top: 0, behavior: "smooth" });
  saveState();
}

function resetTwistedPairPage() {
  configurePairMap(parseInt(defaultState.pairCount));
  jumpBinderInput.value = "";
  jumpPairInput.value = "";
  jumpTotalPairInput.value = "";
  updatePairInfoBar();
  window.scrollTo({ top: 0, behavior: "smooth" });
  saveState();
}

mountReferenceViews({
  onAccount() {
    setCurrentPage("page-6");
  }
});

const initialState = loadState();
const requestedPage = getRequestedPageFromUrl();

if (requestedPage) {
  initialState.currentPage = requestedPage;
}

applyState(initialState);
setAuthMode("signin");
refreshAccountAccessUI();
handleCheckoutReturn();

supabaseClient.auth.getSession().then(async ({ data, error }) => {
  if (error) {
    setAuthFeedback(error.message, "error");
    return;
  }

  const user = data.session?.user ?? null;
  updateAuthUI(user);
  currentAccess = user
    ? await loadAccessForUser(user)
    : { tier: "free", status: "inactive", source: "default" };
  applyAccessRules();
  await refreshCheckoutAccessWhenReady(user);

  if (user) {
    const cloudState = await loadCloudStateForUser(user);

    if (cloudState) {
      isHydratingCloudState = true;
      applyState({ ...defaultState, ...cloudState });
      saveLocalState({ ...defaultState, ...cloudState });
      isHydratingCloudState = false;
    }
  }
});

supabaseClient.auth.onAuthStateChange(async (event, session) => {
  const user = session?.user ?? null;

  if (event === "PASSWORD_RECOVERY") {
    setCurrentPage("page-6", false);
    setAuthMode("recovery");
    updateAuthUI(user);
    authPasswordInput.value = "";
    setAuthFeedback("Enter a new password, then select Update Password.", "success");
    return;
  }

  updateAuthUI(user);
  currentAccess = user
    ? await loadAccessForUser(user)
    : { tier: "free", status: "inactive", source: "default" };
  applyAccessRules();

  if (event === "SIGNED_IN" && user && pendingAuthCallbackType !== "recovery") {
    const cloudState = await loadCloudStateForUser(user);

    if (cloudState) {
      isHydratingCloudState = true;
      applyState({ ...defaultState, ...cloudState });
      saveLocalState({ ...defaultState, ...cloudState });
      isHydratingCloudState = false;
      setAuthFeedback("Signed in and loaded your saved settings.", "success");
    } else {
      await saveCloudState(getCurrentState());
      setAuthFeedback("Signed in. A new cloud save profile is ready.", "success");
    }
  }

  if (event === "SIGNED_OUT" && !accountDeletionInProgress) {
    finalizeSignOutUI("Signed out successfully.");
  }
});

tabButtons.forEach(button => {
  button.addEventListener("click", () => {
    setCurrentPage(button.dataset.pageTarget);
  });
});

homeLinkButtons.forEach(button => {
  button.addEventListener("click", () => {
    setCurrentPage(button.dataset.homeTarget);
  });
});

authEntryBtn.addEventListener("click", () => {
  setCurrentPage("page-6");
});

accountSubscribeBtn.addEventListener("click", async () => {
  if (!allowsWebBilling(isNativeApp())) {
    return;
  }

  if (!currentUser) {
    setAuthFeedback("Sign in before managing a subscription.", "error");
    return;
  }

  const openingPortal = isPremiumAccess();
  const endpoint = openingPortal ? "/api/create-billing-portal" : "/api/create-checkout-session";
  const destinationName = openingPortal ? "Stripe Billing Portal" : "Stripe Checkout";
  accountSubscribeBtn.disabled = true;
  accountSubscribeBtn.textContent = `Opening ${destinationName}...`;
  setAuthFeedback(`Preparing secure ${destinationName}...`);

  let timeoutId;
  try {
    const controller = new AbortController();
    timeoutId = window.setTimeout(() => controller.abort(), 12000);
    const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();

    if (sessionError || !sessionData.session?.access_token) {
      throw new Error("Your session could not be verified. Please sign in again.");
    }

    const checkoutRequestId = typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessionData.session.access_token}`,
        "X-Checkout-Request-Id": checkoutRequestId
      },
      signal: controller.signal
    });

    let payload;

    try {
      payload = await response.json();
    } catch (error) {
      throw new Error(`The ${destinationName} service returned an unexpected response.`);
    }

    if (!response.ok) {
      if (response.status === 409 && payload.code === "already_subscribed") {
        await refreshAccessForUser(currentUser);
        setAuthFeedback(payload.error, "success");
        return;
      }
      throw new Error(payload.error || `Unable to open ${destinationName}.`);
    }

    if (!payload.url) {
      throw new Error(`${destinationName} did not return a redirect URL.`);
    }

    window.location.assign(payload.url);
  } catch (error) {
    const message = error.name === "AbortError"
      ? `${destinationName} timed out. Please try again.`
      : error.message || `Unable to open ${destinationName}.`;
    setAuthFeedback(message, "error");
  } finally {
    window.clearTimeout(timeoutId);
    accountSubscribeBtn.disabled = false;
    refreshAccountAccessUI();
  }
});

authToggleBtn.addEventListener("click", () => {
  setAuthMode(currentAuthMode === "register" ? "signin" : "register");
});

authForm.addEventListener("submit", async event => {
  event.preventDefault();
  const email = authEmailInput.value.trim();
  const password = authPasswordInput.value;

  if (currentAuthMode !== "recovery" && (!email || !password)) {
    setAuthFeedback("Enter an email and password.", "error");
    return;
  }

  if (currentAuthMode === "recovery" && !password) {
    setAuthFeedback("Enter a new password.", "error");
    return;
  }

  authSubmitBtn.disabled = true;
  setAuthFeedback(
    currentAuthMode === "register"
      ? "Creating account..."
      : currentAuthMode === "recovery"
        ? "Updating password..."
        : "Signing in..."
  );

  let result;

  if (currentAuthMode === "register") {
    result = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: getAuthRedirectUrl()
      }
    });
  } else if (currentAuthMode === "recovery") {
    result = await supabaseClient.auth.updateUser({ password });
  } else {
    result = await supabaseClient.auth.signInWithPassword({ email, password });
  }

  authSubmitBtn.disabled = false;

  if (result.error) {
    if (
      currentAuthMode === "register" &&
      /already registered|already been registered|user already exists/i.test(result.error.message || "")
    ) {
      setAuthMode("signin");
      authEmailInput.value = email;
      authPasswordInput.value = "";
      setAuthFeedback("That email is already registered. Sign in instead.", "error");
      return;
    }

    setAuthFeedback(result.error.message, "error");
    return;
  }

  if (currentAuthMode === "recovery") {
    authPasswordInput.value = "";
    setAuthMode("signin");
    updateAuthUI(result.data.user ?? currentUser);
    setAuthFeedback("Password updated successfully.", "success");
    return;
  }

  if (currentAuthMode === "register" && !result.data.session) {
    const identities = result.data.user?.identities || [];

    if (identities.length === 0) {
      setAuthMode("signin");
      authEmailInput.value = email;
      authPasswordInput.value = "";
      setAuthFeedback("That email is already registered. Sign in instead.", "error");
      return;
    }

    setAuthFeedback("Account created. Check your email to confirm your account if prompted.", "success");
    return;
  }

  authForm.reset();
  setAuthFeedback(currentAuthMode === "register" ? "Account created and signed in." : "Signed in successfully.", "success");
  updateAuthUI(result.data.user ?? result.data.session?.user ?? null);
});

authResetPasswordBtn.addEventListener("click", async () => {
  const email = authEmailInput.value.trim();

  if (!email) {
    setAuthFeedback("Enter your email first so we know where to send the reset link.", "error");
    return;
  }

  authResetPasswordBtn.disabled = true;
  setAuthFeedback("Sending reset email...");

  const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
    redirectTo: getAuthRedirectUrl()
  });

  authResetPasswordBtn.disabled = false;

  if (error) {
    setAuthFeedback(error.message, "error");
    return;
  }

  setAuthFeedback(
    isNativeApp()
      ? "Password reset email sent. Open the link on this device to choose a new password."
      : "Password reset email sent. Open the link in your email to choose a new password.",
    "success"
  );
});

authSignoutBtn.addEventListener("click", async event => {
  event.preventDefault();
  if (isSigningOut) {
    return;
  }

  isSigningOut = true;
  authSignoutBtn.disabled = true;
  authSignoutBtn.textContent = "Signing Out...";
  setAuthFeedback("Signing out...");

  try {
    const signOutResult = await Promise.race([
      supabaseClient.auth.signOut({ scope: "local" }),
      new Promise(resolve => {
        window.setTimeout(() => resolve({ timeout: true }), 5000);
      })
    ]);

    if (signOutResult?.timeout) {
      clearSupabaseSessionStorage();
      finalizeSignOutUI("Signed out locally. If the session reappears, refresh the page once.");
      return;
    }

    if (signOutResult?.error) {
      throw signOutResult.error;
    }

    if (!isSigningOut) {
      return;
    }

    const { data: sessionData } = await supabaseClient.auth.getSession();

    if (!sessionData.session) {
      finalizeSignOutUI("Signed out successfully.");
      return;
    }

    const { error } = await supabaseClient.auth.signOut({ scope: "global" });

    if (error) {
      throw error;
    }
  } catch (error) {
    isSigningOut = false;
    setAuthFeedback(error.message || "Unable to sign out right now.", "error");
    authSignoutBtn.disabled = false;
    authSignoutBtn.textContent = "Sign Out";
  }
});

fiberCountSelect.addEventListener("change", () => {
  const totalFibers = parseInt(fiberCountSelect.value);

  syncTubeSizeOptions(totalFibers);
  renderMap(totalFibers);
  updateInfoBar();
  if (!FIBER_PRESETS.includes(totalFibers)) {
    fiberCountWrap.classList.remove("hidden");
  }
  updateFiberPresetUI();
  saveState();
});

tubeSizeSelect.addEventListener("change", () => {
  syncTubeSizeOptions(parseInt(fiberCountSelect.value), tubeSizeSelect.value);
  renderMap(parseInt(fiberCountSelect.value));
  updateInfoBar();
  saveState();
});

fiberStandardSelect?.addEventListener("change", () => {
  setFiberStandard(fiberStandardSelect.value);
});

fiberSequenceButtons.forEach(button => {
  button.addEventListener("click", () => {
    setFiberSequence(button.dataset.fiberSequence);
  });
});

jumpTubeInput.addEventListener("input", saveState);
jumpFiberInput.addEventListener("input", saveState);
jumpBinderInput.addEventListener("input", saveState);
jumpPairInput.addEventListener("input", saveState);

jumpTotalInput.addEventListener("input", () => {
  saveState();
  window.clearTimeout(fiberJumpTimer);
  fiberJumpTimer = window.setTimeout(() => {
    jumpToTotalFiber({ notify: false });
  }, 320);
});

jumpTotalPairInput.addEventListener("input", () => {
  saveState();
  window.clearTimeout(pairJumpTimer);
  pairJumpTimer = window.setTimeout(() => {
    jumpToTotalPair({ notify: false });
  }, 320);
});

fiberTotalForm.addEventListener("submit", event => {
  event.preventDefault();
  window.clearTimeout(fiberJumpTimer);
  jumpToTotalFiber({ notify: true });
});

fiberTubeForm.addEventListener("submit", event => {
  event.preventDefault();
  jumpToTubeFiber();
});

pairTotalForm.addEventListener("submit", event => {
  event.preventDefault();
  window.clearTimeout(pairJumpTimer);
  jumpToTotalPair({ notify: true });
});

pairBinderForm.addEventListener("submit", event => {
  event.preventDefault();
  jumpToBinderPair();
});

bindLookupToggle(fiberLookupToggle, fiberTubeForm);
bindLookupToggle(pairLookupToggle, pairBinderForm);

resetBtn.addEventListener("click", resetFiberPage);

pairCountSelect.addEventListener("change", () => {
  configurePairMap(parseInt(pairCountSelect.value));
  updatePairInfoBar();
  saveState();
});

resetPairBtn.addEventListener("click", resetTwistedPairPage);

pairModeButtons.forEach(button => {
  button.addEventListener("click", () => {
    setPairMode(button.dataset.pairMode);
  });
});

ethernetViewButtons.forEach(button => {
  button.addEventListener("click", () => {
    setEthernetView(button.dataset.ethernetView);
    saveState();
  });
});

fiberViewButtons.forEach(button => {
  button.addEventListener("click", () => {
    setFiberView(button.dataset.fiberView);
    saveState();
  });
});

lowVoltageViewButtons.forEach(button => {
  button.addEventListener("click", () => {
    setLowVoltageView(button.dataset.lvView);
    saveState();
  });
});

render66Block();
render110Block();

fiberPresetButtons.forEach(button => {
  button.addEventListener("click", () => {
    onFiberPreset(parseInt(button.dataset.fiberPreset, 10));
  });
});

fiberPresetMore.addEventListener("click", () => {
  fiberCountWrap.classList.toggle("hidden");
  updateFiberPresetUI();
});

themeToggle.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "sunlight" ? "dark" : "sunlight";
  applyTheme(next, { shouldSave: true });
  syncHeaderOffset();
});

document.getElementById("fiber-recent-clear").addEventListener("click", () => {
  writeRecents("fiber", clearUnpinned(readRecents("fiber")));
});

document.getElementById("pair-recent-clear").addEventListener("click", () => {
  writeRecents("pair", clearUnpinned(readRecents("pair")));
});

window.addEventListener("resize", syncHeaderOffset);
window.addEventListener("online", renderOfflineStatus);
window.addEventListener("offline", renderOfflineStatus);

if (navigator.serviceWorker) {
  navigator.serviceWorker.ready.then(() => {
    renderOfflineStatus();
  }).catch(() => {
    renderOfflineStatus();
  });
  navigator.serviceWorker.addEventListener("controllerchange", renderOfflineStatus);
}

syncHeaderOffset();
renderOfflineStatus();

ethernetCategorySelect.addEventListener("change", () => {
  renderEthernetDiagram(ethernetCatalog[ethernetCategorySelect.value]);
  saveState();
});

coaxTypeSelect.addEventListener("change", () => {
  renderCoaxDiagram(coaxCatalog[coaxTypeSelect.value]);
  saveState();
});

function showFiberLimit(message) {
  fiberAccessNote.classList.remove("hidden");
  fiberAccessCopy.textContent = message;
}

function showPairLimit(message) {
  pairAccessNote.classList.remove("hidden");
  pairAccessCopy.textContent = message;
}

function jumpToTotalFiber({ notify }) {
  const total = parseInt(jumpTotalInput.value, 10);
  const nextCableSize = findSmallestSizeAtLeast(cableSizes, total);
  const tubeSizes = getTubeSizesForSequence();
  const selectedTubeSize = parseInt(tubeSizeSelect.value, 10);
  const defaultTubeSize = tubeSizes[0] ?? (activeFiberSequence === "16" ? 16 : 12);

  if (!total || total < 1) {
    if (notify) {
      alert("Enter a valid total fiber number.");
    }
    return false;
  }

  if (!nextCableSize) {
    if (notify) {
      alert("That total fiber number is larger than the available cable sizes.");
    }
    return false;
  }

  if (!isPremiumAccess() && total > FREE_ACCESS_LIMITS.maxFiberCable) {
    showFiberLimit(`Free access includes Fiber cables up to ${FREE_ACCESS_LIMITS.maxFiberCable}ct. Premium unlocks larger cable counts.`);
    if (notify) {
      alert("That total fiber number requires premium Fiber access.");
    }
    return false;
  }

  configureMap(nextCableSize, selectedTubeSize || defaultTubeSize);
  updateFiberPresetUI();

  const { tube, fiber } = locateFiber(total, fibersPerTube);
  const target = document.querySelector(`.fiber[data-tube="${tube}"][data-fiber="${fiber}"]`);

  if (!target) {
    if (notify) {
      alert("That fiber does not exist");
    }
    return false;
  }

  selectFiber(target);
  return true;
}

function jumpToTubeFiber() {
  const tube = parseInt(jumpTubeInput.value, 10);
  const fiber = parseInt(jumpFiberInput.value, 10);
  const tubeSizes = getTubeSizesForSequence();
  const freeTubeLimit = getFreeAllowedTubeSizes()[0] ?? tubeSizes[0] ?? 12;

  if (!tube || !fiber || tube < 1 || fiber < 1) {
    alert("Enter a valid tube number and fiber number.");
    return;
  }

  if (!isPremiumAccess() && fiber > freeTubeLimit) {
    showFiberLimit(`Free access only includes ${freeTubeLimit}ct ${activeFiberSequence === "16" ? "ribbons" : "tubes"}. Premium unlocks larger tube sizes.`);
    alert(`Free access only includes ${freeTubeLimit}ct ${activeFiberSequence === "16" ? "ribbons" : "tubes"}.`);
    return;
  }

  const nextTubeSize = findSmallestSizeAtLeast(tubeSizes, fiber);

  if (!nextTubeSize) {
    alert("That fiber number is larger than the available tube sizes.");
    return;
  }

  if (!isPremiumAccess() && !getFreeAllowedTubeSizes().includes(nextTubeSize)) {
    showFiberLimit("Free access only includes the base tube size for each sequence. Premium unlocks larger tube sizes.");
    alert("That jump requires a premium tube size.");
    return;
  }

  const requiredTotal = (tube - 1) * nextTubeSize + fiber;
  const nextCableSize = findSmallestSizeAtLeast(cableSizes, requiredTotal);

  if (!nextCableSize) {
    alert("That tube and fiber combination is larger than the available cable sizes.");
    return;
  }

  if (!isPremiumAccess() && requiredTotal > FREE_ACCESS_LIMITS.maxFiberCable) {
    showFiberLimit(`Free access includes Fiber cables up to ${FREE_ACCESS_LIMITS.maxFiberCable}ct. Premium unlocks larger cable counts.`);
    alert("That jump requires premium Fiber access.");
    return;
  }

  configureMap(nextCableSize, nextTubeSize);
  updateFiberPresetUI();

  const target = document.querySelector(`.fiber[data-tube="${tube}"][data-fiber="${fiber}"]`);

  if (!target) {
    alert("That fiber does not exist");
    return;
  }

  jumpTotalInput.value = target.dataset.total;
  selectFiber(target);
}

function jumpToTotalPair({ notify }) {
  const totalPair = parseInt(jumpTotalPairInput.value, 10);

  if (!totalPair || totalPair < 1) {
    if (notify) {
      alert("Enter a valid total pair number.");
    }
    return false;
  }

  const nextPairCount = findSmallestSizeAtLeast(pairCounts, totalPair);

  if (!nextPairCount) {
    if (notify) {
      alert("That total pair number is larger than the available pair counts.");
    }
    return false;
  }

  if (!isPremiumAccess() && totalPair > FREE_ACCESS_LIMITS.maxPairCount) {
    showPairLimit("Free access includes Twisted Pair references up to 50 pair. Premium unlocks the larger binder groups.");
    if (notify) {
      alert("That total pair number requires premium Twisted Pair access.");
    }
    return false;
  }

  configurePairMap(nextPairCount);
  setPairMode("cable");

  const location = locatePair(totalPair);
  const target = pairCardForLocation(location);

  if (!target) {
    if (notify) {
      alert("That pair does not exist.");
    }
    return false;
  }

  selectPair(target);
  return true;
}

function jumpToBinderPair() {
  const binder = parseInt(jumpBinderInput.value, 10);
  const pair = parseInt(jumpPairInput.value, 10);

  if (!binder || !pair || binder < 1 || pair < 1 || pair > 25) {
    alert("Enter a valid binder number and a pair number between 1 and 25.");
    return;
  }

  const totalPair = (binder - 1) * 25 + pair;
  const nextPairCount = findSmallestSizeAtLeast(pairCounts, totalPair);

  if (!nextPairCount) {
    alert("That binder and pair combination is larger than the available pair counts.");
    return;
  }

  if (!isPremiumAccess() && totalPair > FREE_ACCESS_LIMITS.maxPairCount) {
    showPairLimit("Free access includes Twisted Pair references up to 50 pair. Premium unlocks the larger binder groups.");
    alert("That jump requires premium Twisted Pair access.");
    return;
  }

  configurePairMap(nextPairCount);
  setPairMode("cable");

  const target = pairCardForLocation(locatePair(totalPair));

  if (!target) {
    alert("That pair does not exist.");
    return;
  }

  selectPair(target);
}

function pairCardForLocation(location) {
  if (!location) {
    return null;
  }

  const binderDiv = pairMap.querySelector(`.binder[data-binder="${location.overallBinder}"]`);
  if (!binderDiv) {
    return null;
  }

  ensureBinderPairs(binderDiv);
  return binderDiv.querySelector(`.pair-card[data-pair="${location.pair}"]`);
}

function setPairMode(mode) {
  const next = mode === "block66" || mode === "block110" ? mode : "cable";
  if (pairCableView) {
    pairCableView.classList.toggle("hidden", next !== "cable");
  }
  if (pairBlock66) {
    pairBlock66.classList.toggle("hidden", next !== "block66");
  }
  if (pairBlock110) {
    pairBlock110.classList.toggle("hidden", next !== "block110");
  }
  pairModeButtons.forEach(button => {
    const active = button.dataset.pairMode === next;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  });
}

function renderBlockNotes(container, notes) {
  if (!container) {
    return;
  }

  container.replaceChildren();
  const title = document.createElement("p");
  title.className = "block-notes-title";
  title.textContent = "Field notes";
  container.appendChild(title);
  notes.forEach(text => {
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    container.appendChild(paragraph);
  });
}

function fillBlockDetail(container, rows) {
  if (!container) {
    return;
  }

  container.replaceChildren();
  const list = document.createElement("dl");
  list.className = "info-facts";
  rows.forEach(row => {
    const term = document.createElement("dt");
    term.textContent = row.label;
    const value = document.createElement("dd");
    value.textContent = row.value;
    list.append(term, value);
  });
  container.appendChild(list);
}

function wireSwatch(base, stripe) {
  const swatch = document.createElement("span");
  swatch.className = "wire-swatch";
  swatch.style.backgroundColor = twistedPairColorMap[base];
  swatch.style.setProperty("--stripe", twistedPairColorMap[stripe]);
  swatch.setAttribute("aria-hidden", "true");
  return swatch;
}

function render66Block() {
  if (!block66Board) {
    return;
  }

  renderBlockNotes(block66Notes, BLOCK_66_NOTES);
  block66Board.replaceChildren();

  getBlock66Pairs().forEach(entry => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "block66-pair";
    button.dataset.pair = String(entry.pair);

    const label = document.createElement("span");
    label.className = "block66-pair-label";
    label.textContent = `Pair ${entry.pair}`;

    const tipRow = document.createElement("span");
    tipRow.className = "block66-row";
    const tipPos = document.createElement("span");
    tipPos.className = "block66-pos";
    tipPos.textContent = `Row ${entry.tipRow}`;
    const tipName = document.createElement("span");
    tipName.className = "block66-name";
    tipName.textContent = `Tip ${entry.tipLabel}`;
    tipRow.append(tipPos, wireSwatch(entry.tipBase, entry.tipStripe), tipName);

    const ringRow = document.createElement("span");
    ringRow.className = "block66-row";
    const ringPos = document.createElement("span");
    ringPos.className = "block66-pos";
    ringPos.textContent = `Row ${entry.ringRow}`;
    const ringName = document.createElement("span");
    ringName.className = "block66-name";
    ringName.textContent = `Ring ${entry.ringLabel}`;
    ringRow.append(ringPos, wireSwatch(entry.ringBase, entry.ringStripe), ringName);

    button.append(label, tipRow, ringRow);
    button.addEventListener("click", () => select66Pair(entry.pair));
    block66Board.appendChild(button);
  });
}

function select66Pair(pairNumber) {
  const entry = getBlock66Pairs().find(item => item.pair === pairNumber);
  if (!entry) {
    return;
  }

  block66Board.querySelectorAll(".block66-pair").forEach(node => {
    node.classList.toggle("is-selected", Number(node.dataset.pair) === pairNumber);
  });
  fillBlockDetail(block66Detail, [
    { label: "Pair #", value: String(entry.pair) },
    { label: "Rows", value: `${entry.tipRow} and ${entry.ringRow}` },
    { label: "Tip", value: entry.tipLabel },
    { label: "Ring", value: entry.ringLabel }
  ]);
  block66Board.querySelector(".block66-pair.is-selected")?.scrollIntoView({ block: "nearest", inline: "nearest" });
}

function render110Block() {
  if (!block110Board) {
    return;
  }

  renderBlockNotes(block110Notes, BLOCK_110_NOTES);
  block110Board.replaceChildren();
  const groups = new Map();

  getBlock110Pairs().forEach(entry => {
    if (!groups.has(entry.group)) {
      groups.set(entry.group, []);
    }
    groups.get(entry.group).push(entry);
  });

  groups.forEach((pairs, group) => {
    const section = document.createElement("section");
    section.className = "block110-group";
    const title = document.createElement("h3");
    title.className = "block110-group-title";
    title.textContent = group;
    title.style.borderBottomColor = twistedPairColorMap[group];
    title.style.color = pairHeaderInk(group);
    title.style.background = twistedPairColorMap[group];
    const row = document.createElement("div");
    row.className = "block110-pairs";

    pairs.forEach(entry => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "block110-pair";
      button.dataset.pair = String(entry.pair);
      const number = document.createElement("span");
      number.className = "block110-pair-no";
      number.textContent = String(entry.pair);
      const slots = document.createElement("span");
      slots.className = "block110-slots";

      const tipSlot = document.createElement("span");
      tipSlot.className = "block110-slot";
      const tipIndex = document.createElement("span");
      tipIndex.textContent = String(entry.tipSlot);
      tipSlot.append(wireSwatch(entry.tipBase, entry.tipStripe), tipIndex);

      const ringSlot = document.createElement("span");
      ringSlot.className = "block110-slot";
      const ringIndex = document.createElement("span");
      ringIndex.textContent = String(entry.ringSlot);
      ringSlot.append(wireSwatch(entry.ringBase, entry.ringStripe), ringIndex);

      slots.append(tipSlot, ringSlot);
      button.append(number, slots);
      button.addEventListener("click", () => select110Pair(entry.pair));
      row.appendChild(button);
    });

    section.append(title, row);
    block110Board.appendChild(section);
  });
}

function select110Pair(pairNumber) {
  const entry = getBlock110Pairs().find(item => item.pair === pairNumber);
  if (!entry) {
    return;
  }

  block110Board.querySelectorAll(".block110-pair").forEach(node => {
    node.classList.toggle("is-selected", Number(node.dataset.pair) === pairNumber);
  });
  fillBlockDetail(block110Detail, [
    { label: "Pair #", value: String(entry.pair) },
    { label: "Group", value: entry.group },
    { label: "Slots", value: `${entry.tipSlot} and ${entry.ringSlot}` },
    { label: "Tip", value: entry.tipLabel },
    { label: "Ring", value: entry.ringLabel }
  ]);
  block110Board.querySelector(".block110-pair.is-selected")?.scrollIntoView({ block: "nearest", inline: "nearest" });
}

function bindLookupToggle(button, panel) {
  if (!button || !panel) {
    return;
  }

  button.addEventListener("click", () => {
    panel.classList.toggle("hidden");
    const open = !panel.classList.contains("hidden");
    button.setAttribute("aria-expanded", String(open));
    button.classList.toggle("is-open", open);
  });
}

function updateFiberPresetUI() {
  const current = parseInt(fiberCountSelect.value, 10);
  const allowedSizes = getAllowedFiberSizes();
  const unusualCount = !FIBER_PRESETS.includes(current);

  fiberPresetButtons.forEach(button => {
    const size = parseInt(button.dataset.fiberPreset, 10);
    const state = classifyFiberPreset(size, {
      allowedSizes,
      sequenceFits: getTubeSizesForSequence().some(tubeSize => tubeSize <= size)
    });
    const lockLabel = state.premiumLocked ? "Premium" : state.sequenceLocked ? "Too small" : "";

    button.classList.toggle("is-locked", !state.allowed);
    button.classList.toggle("is-active", state.allowed && size === current);
    button.setAttribute("aria-disabled", state.allowed ? "false" : "true");
    button.replaceChildren(document.createTextNode(String(size)));

    if (lockLabel) {
      const tag = document.createElement("span");
      tag.className = "preset-tag";
      tag.textContent = lockLabel;
      button.append(tag);
    }
  });

  if (!fiberPresetMore || !fiberCountWrap) {
    return;
  }

  const open = !fiberCountWrap.classList.contains("hidden");
  fiberPresetMore.textContent = open ? "Less" : "More";
  fiberPresetMore.setAttribute("aria-expanded", String(open));
  fiberPresetMore.classList.toggle("is-active", unusualCount);
}

function onFiberPreset(size) {
  const state = classifyFiberPreset(size, {
    allowedSizes: getAllowedFiberSizes(),
    sequenceFits: getTubeSizesForSequence().some(tubeSize => tubeSize <= size)
  });

  if (state.premiumLocked) {
    showFiberLimit(`Free access includes Fiber cables up to ${FREE_ACCESS_LIMITS.maxFiberCable}ct. Premium unlocks ${size}ct and the other larger cable counts.`);
    return;
  }

  if (state.sequenceLocked) {
    showFiberLimit("That cable count is smaller than the 16-color ribbon. Choose 24ct or larger, or switch to the 12-color sequence.");
    return;
  }

  fiberCountSelect.value = String(size);
  fiberCountSelect.dispatchEvent(new Event("change"));
}

function applyTheme(theme, options = {}) {
  const next = theme === "sunlight" ? "sunlight" : "dark";
  document.documentElement.dataset.theme = next;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", next === "sunlight" ? "#f4f0e6" : "#081116");
  }

  if (themeToggle) {
    const sunlight = next === "sunlight";
    themeToggle.setAttribute("aria-pressed", String(sunlight));
    themeToggle.textContent = sunlight ? "Dark" : "Light";
    themeToggle.setAttribute("aria-label", sunlight ? "Switch to dark mode" : "Switch to high-contrast sunlight mode");
  }

  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch (error) {
    console.error("Unable to store the theme:", error.message);
  }

  if (options.shouldSave) {
    saveState();
  }
}

function readRecents(kind) {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_KEYS[kind]) || "[]");
    return Array.isArray(parsed) ? parsed.filter(item => item && item.id) : [];
  } catch (error) {
    return [];
  }
}

function writeRecents(kind, entries) {
  localStorage.setItem(RECENT_KEYS[kind], JSON.stringify(entries));
  renderRecentList(kind);
}

function recordRecent(kind, entry) {
  writeRecents(kind, rememberLookup(readRecents(kind), entry));
}

function renderRecentList(kind) {
  const entries = readRecents(kind);
  const row = document.getElementById(kind === "fiber" ? "fiber-recent" : "pair-recent");
  const list = document.getElementById(kind === "fiber" ? "fiber-recent-list" : "pair-recent-list");

  if (!row || !list) {
    return;
  }

  row.classList.toggle("hidden", entries.length === 0);
  list.replaceChildren();

  entries.forEach(entry => {
    const chip = document.createElement("span");
    chip.className = `recent-chip${entry.pinned ? " is-pinned" : ""}`;

    const open = document.createElement("button");
    open.type = "button";
    open.className = "recent-open";
    open.title = entry.detail || entry.label;
    const openLabel = document.createElement("span");
    openLabel.textContent = entry.label;
    open.append(openLabel);
    if (kind === "fiber" && entry.standard && entry.standard !== DEFAULT_FIBER_STANDARD) {
      const badge = document.createElement("span");
      badge.className = "recent-standard";
      badge.textContent = getFiberStandard(entry.standard).short;
      open.append(badge);
    }
    const standardLabel = kind === "fiber" && entry.standard && entry.standard !== DEFAULT_FIBER_STANDARD
      ? `${getFiberStandard(entry.standard).short} `
      : "";
    open.setAttribute("aria-label", `${kind === "fiber" ? "Jump to fiber" : "Jump to pair"} ${standardLabel}${entry.label}`);
    open.addEventListener("click", () => {
      openRecent(kind, entry);
    });

    const pin = document.createElement("button");
    pin.type = "button";
    pin.className = "recent-pin";
    pin.textContent = entry.pinned ? "Pinned" : "Pin";
    pin.setAttribute("aria-pressed", entry.pinned ? "true" : "false");
    pin.setAttribute("aria-label", `${entry.pinned ? "Unpin" : "Pin"} ${kind === "fiber" ? "fiber" : "pair"} ${entry.label}`);
    pin.addEventListener("click", () => {
      writeRecents(kind, togglePin(readRecents(kind), entry.id));
    });

    chip.append(open, pin);
    list.append(chip);
  });
}

function openRecent(kind, entry) {
  if (kind === "fiber") {
    const standardId = entry.standard || DEFAULT_FIBER_STANDARD;
    if (standardId !== activeFiberStandard) {
      setFiberStandard(standardId, { preserveSelection: false, shouldSave: false });
    }
    jumpTotalInput.value = String(entry.total);
    jumpToTotalFiber({ notify: true });
    return;
  }

  jumpTotalPairInput.value = String(entry.total);
  jumpToTotalPair({ notify: true });
}

function renderOfflineStatus() {
  if (!offlineStatus) {
    return;
  }

  if (navigator.onLine === false) {
    offlineStatus.textContent = "Offline";
    offlineStatus.dataset.state = "offline";
    return;
  }

  const ready = Boolean(navigator.serviceWorker?.controller);
  offlineStatus.textContent = ready ? "Ready offline" : "Online";
  offlineStatus.dataset.state = ready ? "ready" : "online";
}

function scrollFieldTargetIntoView(target) {
  const page = target.closest(".page");
  const lookup = page?.querySelector(".lookup-stack");
  const info = page?.querySelector(".info-bar");
  const lookupBottom = lookup ? lookup.getBoundingClientRect().bottom : 64;
  const infoRect = info?.getBoundingClientRect();
  const infoTop = Math.min(
    infoRect && infoRect.top < window.innerHeight ? infoRect.top : window.innerHeight,
    window.innerHeight - 150
  );
  const freeSpace = Math.max(infoTop - lookupBottom, target.offsetHeight + 24);
  const targetTop = lookupBottom + Math.max(8, (freeSpace - target.offsetHeight) / 2);
  const scrollTop = target.getBoundingClientRect().top + window.scrollY - targetTop;
  window.scrollTo({ top: Math.max(0, scrollTop), behavior: "auto" });
}

function syncHeaderOffset() {
  const header = document.querySelector(".app-header");
  if (!header) {
    return;
  }

  document.documentElement.style.setProperty("--header-offset", `${header.offsetHeight}px`);
}

function closeAccountDeletionPrompt() {
  if (!accountDeletePanel || accountDeletePanel.classList.contains("hidden")) {
    return false;
  }

  accountDeletePanel.classList.add("hidden");
  accountDeleteBtn?.classList.remove("hidden");
  if (accountDeleteConfirmInput) {
    accountDeleteConfirmInput.value = "";
  }
  return true;
}

function handleNativeBack(appPlugin) {
  if (closeAccountDeletionPrompt()) {
    return;
  }

  if (pageHistory.length) {
    const previousPageId = pageHistory.pop();
    setCurrentPage(previousPageId, true, { recordHistory: false });
    return;
  }

  if (currentPageId !== "page-1") {
    setCurrentPage("page-1", true, { recordHistory: false });
    return;
  }

  void appPlugin.exitApp();
}

async function completeNativeAuthCallback(url) {
  if (!url || handledAuthUrls.has(url)) {
    return;
  }

  const parsed = parseAuthCallbackUrl(url);
  if (!parsed) {
    return;
  }

  handledAuthUrls.add(url);
  pendingAuthCallbackType = parsed.type || "";
  setCurrentPage("page-6", false);

  if (parsed.error) {
    pendingAuthCallbackType = "";
    setAuthFeedback(parsed.error, "error");
    return;
  }

  if (pendingAuthCallbackType === "recovery") {
    setAuthMode("recovery");
  }

  const result = parsed.code
    ? await supabaseClient.auth.exchangeCodeForSession(parsed.code)
    : await supabaseClient.auth.setSession({
      access_token: parsed.accessToken,
      refresh_token: parsed.refreshToken
    });

  if (result.error) {
    pendingAuthCallbackType = "";
    setAuthFeedback(result.error.message || "The email link could not be opened in the app.", "error");
    return;
  }

  const user = result.data?.user ?? result.data?.session?.user ?? null;

  if (pendingAuthCallbackType === "recovery") {
    setAuthMode("recovery");
    updateAuthUI(user);
    authPasswordInput.value = "";
    setAuthFeedback("Enter a new password, then select Update Password.", "success");
    return;
  }

  pendingAuthCallbackType = "";
  updateAuthUI(user);
  setAuthFeedback("Email link confirmed. You are signed in.", "success");
}

function initNativeShell() {
  if (!isNativeApp() || typeof window.Capacitor?.registerPlugin !== "function") {
    return;
  }

  try {
    const appPlugin = window.Capacitor.registerPlugin("App");
    void appPlugin.addListener("backButton", () => {
      handleNativeBack(appPlugin);
    });
    void appPlugin.addListener("appUrlOpen", event => {
      void completeNativeAuthCallback(event?.url);
    });

    void appPlugin.getLaunchUrl()
      .then(result => {
        if (result?.url) {
          return completeNativeAuthCallback(result.url);
        }
        return null;
      })
      .catch(error => {
        console.error("Unable to read the launch URL:", error?.message || error);
      });
  } catch (error) {
    console.error("Native shell controls are unavailable:", error?.message || error);
  }
}

accountDeleteBtn?.addEventListener("click", () => {
  accountDeletePanel.classList.remove("hidden");
  accountDeleteBtn.classList.add("hidden");
  accountDeleteConfirmInput.value = "";
  accountDeleteConfirmInput.focus();
  setAuthFeedback();
});

accountDeleteCancelBtn?.addEventListener("click", () => {
  closeAccountDeletionPrompt();
  setAuthFeedback();
});

accountDeleteConfirmBtn?.addEventListener("click", async () => {
  if (!currentUser) {
    setAuthFeedback("Sign in before deleting your account.", "error");
    return;
  }

  if (accountDeleteConfirmInput.value.trim() !== "DELETE") {
    setAuthFeedback("Type DELETE to confirm account deletion.", "error");
    return;
  }

  accountDeleteConfirmBtn.disabled = true;
  setAuthFeedback("Deleting account...");

  try {
    const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();
    const accessToken = sessionData.session?.access_token;
    if (sessionError || !accessToken) {
      throw new Error("Your session could not be verified. Please sign in again.");
    }

    const response = await fetch(appApiUrl("/api/delete-account"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify({ confirm: "DELETE" })
    });

    let payload = {};
    try {
      payload = await response.json();
    } catch (error) {
      payload = {};
    }

    if (!response.ok) {
      throw new Error(payload.error || "Account deletion could not be finished.");
    }

    localStorage.removeItem(STORAGE_KEY);
    accountDeletionInProgress = true;
    try {
      await supabaseClient.auth.signOut({ scope: "local" });
    } catch (error) {
      clearSupabaseSessionStorage();
    }
    finalizeSignOutUI("Your account and its saved data were deleted.", "signin");
    accountDeletionInProgress = false;
  } catch (error) {
    setAuthFeedback(error.message || "Account deletion could not be finished.", "error");
    accountDeleteConfirmBtn.disabled = false;
  }
});

initNativeShell();

