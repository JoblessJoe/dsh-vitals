// dsh-vitals client bundle (esbuild CJS + __ModuleLoader__ banner). Do not edit.
window.__ModuleLoader__.load({id:"dsh-vitals",factory:Pt=>{
var module={exports:{}},exports=module.exports,require=Pt;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);

// src/client/locales/zh.ts
var zh = {
  "tab.title": "\u786C\u4EF6",
  "section.cpu": "CPU",
  "section.mem": "\u5185\u5B58",
  "section.temp": "CPU \u6E29\u5EA6",
  "section.gpu": "GPU",
  "cpu.overall": "\u603B\u4F53",
  "cpu.cores": "\u6BCF\u6838",
  "mem.used": "\u5DF2\u7528",
  "temp.max": "\u6700\u9AD8",
  "gpu.none": "\u672A\u68C0\u6D4B\u5230 NVIDIA/AMD GPU",
  "gpu.util": "\u8D1F\u8F7D",
  "gpu.power": "\u529F\u8017",
  "gpu.mem": "\u663E\u5B58",
  "gpu.temp": "\u6E29\u5EA6",
  "gpu.rename": "\u547D\u540D",
  "loading": "\u8BFB\u53D6\u4E2D\u2026",
  "error": "\u8BFB\u53D6\u5931\u8D25",
  "stale": "\u8BFB\u53D6\u5931\u8D25 \u2014 \u663E\u793A\u4E0A\u6B21\u6570\u636E",
  "retry": "\u91CD\u8BD5",
  "mini.open": "\u6253\u5F00\u786C\u4EF6\u76D1\u63A7"
};

// src/client/locales/en.ts
var en = {
  "tab.title": "Hardware",
  "section.cpu": "CPU",
  "section.mem": "Memory",
  "section.temp": "CPU Temp",
  "section.gpu": "GPU",
  "cpu.overall": "Overall",
  "cpu.cores": "Per-core",
  "mem.used": "Used",
  "temp.max": "Max",
  "gpu.none": "No NVIDIA/AMD GPU detected",
  "gpu.util": "Load",
  "gpu.power": "Power",
  "gpu.mem": "VRAM",
  "gpu.temp": "Temp",
  "gpu.rename": "rename",
  "loading": "Loading\u2026",
  "error": "Read failed",
  "stale": "read failed \u2014 showing last data",
  "retry": "Retry",
  "mini.open": "Open hardware monitor"
};

// src/client/theme/format.ts
var gb = (kb) => (kb / 1024 / 1024).toFixed(1);
var pct1 = (n) => n == null ? "\u2014" : `${Math.round(n)}%`;
var n1 = (n) => n == null ? "\u2014" : n.toFixed(1);
var mb = (mbv) => mbv == null ? "\u2014" : `${Math.round(mbv)} MB`;
var TEMP_LO = 30;
var TEMP_HI = 95;
var tempPct = (c) => Math.max(0, Math.min(100, (c - TEMP_LO) / (TEMP_HI - TEMP_LO) * 100));

// src/client/theme/palette.ts
var C = {
  bg: "transparent",
  panel: "rgba(127,127,127,0.12)",
  border: "rgba(127,127,127,0.35)",
  text: "inherit",
  dim: "rgba(127,127,127,0.95)",
  track: "rgba(127,127,127,0.25)",
  ok: "#3fb950",
  warn: "#d29922",
  bad: "#f85149",
  accent: "#58a6ff"
};
function barColor(pct) {
  if (pct >= 85) return C.bad;
  if (pct >= 60) return C.warn;
  return C.ok;
}

// src/client/theme/styles.ts
var S = {
  root: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    height: "100%",
    padding: 12,
    boxSizing: "border-box",
    overflowY: "auto",
    background: C.bg,
    color: C.text,
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
    fontSize: 13,
    lineHeight: 1.4
  },
  box: {
    background: C.panel,
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    padding: "10px 12px",
    display: "flex",
    flexDirection: "column",
    gap: 8
  },
  head: { display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 },
  title: { fontSize: 11, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", color: C.dim },
  big: { fontSize: 26, fontWeight: 700, lineHeight: 1 },
  row: { display: "flex", alignItems: "center", gap: 8, fontSize: 12 },
  dim: { color: C.dim, fontSize: 11 },
  track: { flex: 1, height: 8, background: C.track, borderRadius: 4, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 4, transition: "width 0.3s ease" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 12px" },
  chip: { display: "inline-block", minWidth: 18, textAlign: "right", color: C.dim, fontSize: 11 },
  nickBtn: {
    display: "inline-flex",
    alignItems: "baseline",
    gap: 0,
    background: "transparent",
    border: "none",
    borderRadius: 6,
    padding: "1px 4px",
    color: C.text,
    cursor: "text",
    fontFamily: "inherit",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    maxWidth: 220,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap"
  },
  nickInput: {
    background: C.panel,
    border: `1px solid ${C.accent}`,
    borderRadius: 6,
    color: C.text,
    fontSize: 11,
    padding: "1px 8px",
    width: 160,
    fontFamily: "inherit",
    outline: "none"
  },
  model: { minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }
};

// src/client/components/Bar.tsx
var import_jsx_runtime = require("react/jsx-runtime");
function Bar({ pct, color }) {
  const c = color != null ? color : barColor(pct);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: S.track, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { ...S.fill, width: `${Math.max(0, Math.min(100, pct))}%`, background: c } }) });
}

// src/client/components/CoreBar.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
function CoreBar({ idx, v }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: S.row, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: S.chip, children: idx }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Bar, { pct: v }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { ...S.chip, minWidth: 34 }, children: [
      Math.round(v),
      "%"
    ] })
  ] });
}

// src/client/store/constants.ts
var DATA_URL = "/plugins/dsh-vitals/data";
var HISTORY = 120;
var POLL_MS = 500;
var AVG_SAMPLES = Math.round(1e4 / POLL_MS);

// src/client/components/Sparkline.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var W = 100;
var H = 40;
function sparkPoints(samples) {
  const step = W / (HISTORY - 1);
  const n = samples.length;
  return samples.map((v, i) => {
    const x = W - (n - 1 - i) * step;
    const y = H - Math.max(0, Math.min(100, v)) / 100 * (H - 2) - 1;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
}
function Sparkline({ samples }) {
  if (samples.length < 2) return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { style: { height: H } });
  const pts = sparkPoints(samples);
  const line = pts.join(" ");
  const firstX = pts[0].split(",")[0];
  const lastX = pts[pts.length - 1].split(",")[0];
  const area = `${firstX},${H} ${line} ${lastX},${H}`;
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("svg", { width: "100%", height: H, viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none", style: { display: "block" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("polygon", { points: area, fill: C.accent, fillOpacity: 0.15, stroke: "none" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("polyline", { points: line, fill: "none", stroke: C.accent, strokeWidth: 1.5, vectorEffect: "non-scaling-stroke" })
  ] });
}

// src/client/components/TempZones.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
function TempZones({ temp, t }) {
  if (temp.zones.length <= 1) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { ...S.row, marginTop: 4 }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { style: S.dim, children: [
      t("section.temp"),
      " \xB7 ",
      temp.zones.length
    ] }) }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: S.grid, children: temp.zones.map((z, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: S.row, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { ...S.dim, minWidth: 80, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: z.name }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Bar, { pct: tempPct(z.temp) }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { style: { ...S.chip, minWidth: 40 }, children: `${Math.round(z.temp)}\xB0` })
    ] }, i)) })
  ] });
}

// src/client/components/CpuBox.tsx
var import_jsx_runtime5 = require("react/jsx-runtime");
function CpuBox({ cpu, temp, cpuPct, history, corePcts, t }) {
  var _a;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: S.box, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: S.head, children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { style: S.title, children: t("section.cpu") }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { style: { ...S.dim, ...S.model }, children: (_a = cpu.model) != null ? _a : "" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: { display: "flex", gap: 16, alignItems: "flex-end" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { style: { ...S.big, color: barColor(cpuPct) }, children: [
          Math.round(cpuPct),
          "%"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: S.dim, children: t("cpu.overall") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { style: { ...S.big, fontSize: 20, color: temp.overall == null ? C.dim : barColor(tempPct(temp.overall)) }, children: temp.overall == null ? "\u2014" : `${Math.round(temp.overall)}\xB0` }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: S.dim, children: t("temp.max") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { flex: 1 }, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Sparkline, { samples: history }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { ...S.row, marginTop: 4 }, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { style: S.dim, children: [
      t("cpu.cores"),
      " \xB7 ",
      cpu.cores.length
    ] }) }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: S.grid, children: corePcts.map((v, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(CoreBar, { idx: i, v }, i)) }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(TempZones, { temp, t })
  ] });
}

// src/client/components/GpuNickname.tsx
var import_react2 = require("react");

// src/client/names/gpu-names.ts
var import_react = require("react");

// src/client/names/storage.ts
var KEY = "dsh-vitals.gpu-names";
function readStorage() {
  var _a;
  try {
    const raw = (_a = globalThis.localStorage) == null ? void 0 : _a.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === "string" && v.trim()) out[k] = v.trim();
    }
    return out;
  } catch {
    return {};
  }
}
function writeStorage(names2) {
  var _a;
  try {
    (_a = globalThis.localStorage) == null ? void 0 : _a.setItem(KEY, JSON.stringify(names2));
  } catch {
  }
}

// src/client/names/gpu-names.ts
var names = readStorage();
var listeners = /* @__PURE__ */ new Set();
function publish(next) {
  names = next;
  writeStorage(names);
  for (const cb of listeners) cb();
}
function subscribe(cb) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
function useGpuNames() {
  return (0, import_react.useSyncExternalStore)(subscribe, () => names, () => names);
}
function setGpuName(index, name) {
  const next = { ...names };
  const trimmed = name.trim();
  if (trimmed) next[String(index)] = trimmed;
  else delete next[String(index)];
  publish(next);
}

// src/client/components/GpuNickname.tsx
var import_jsx_runtime6 = require("react/jsx-runtime");
function GpuNickname({ g, t }) {
  const names2 = useGpuNames();
  const name = names2[String(g.index)];
  const [editing, setEditing] = (0, import_react2.useState)(false);
  const [draft, setDraft] = (0, import_react2.useState)("");
  const [hover, setHover] = (0, import_react2.useState)(false);
  const inputRef = (0, import_react2.useRef)(null);
  (0, import_react2.useEffect)(() => {
    var _a;
    if (editing) (_a = inputRef.current) == null ? void 0 : _a.focus();
  }, [editing]);
  const save = () => {
    setGpuName(g.index, draft);
    setEditing(false);
  };
  if (editing) {
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      "input",
      {
        ref: inputRef,
        style: S.nickInput,
        value: draft,
        maxLength: 40,
        placeholder: `GPU ${g.index}`,
        "aria-label": `${t("gpu.rename")}: GPU ${g.index}`,
        onChange: (e) => setDraft(e.target.value),
        onBlur: save,
        onKeyDown: (e) => {
          if (e.key === "Enter") save();
          if (e.key === "Escape") setEditing(false);
        }
      }
    );
  }
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
    "button",
    {
      type: "button",
      style: S.nickBtn,
      title: `${name != null ? name : `GPU ${g.index}`} \u2014 ${t("gpu.rename")}`,
      "aria-label": `${t("gpu.rename")}: GPU ${g.index}${name ? ` (${name})` : ""}`,
      onMouseEnter: () => setHover(true),
      onMouseLeave: () => setHover(false),
      onClick: () => {
        setDraft(name != null ? name : "");
        setEditing(true);
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: name != null ? name : `GPU ${g.index}` }),
        name != null && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { style: { marginLeft: 6, fontWeight: 400, opacity: 0.55, fontSize: 10, letterSpacing: 0 }, children: [
          "GPU ",
          g.index
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { marginLeft: 6, opacity: hover ? 1 : 0.45, fontSize: 10 }, "aria-hidden": "true", children: "\u270E" })
      ]
    }
  );
}

// src/client/components/GpuBox.tsx
var import_jsx_runtime7 = require("react/jsx-runtime");
function GpuBox({ g, t }) {
  var _a;
  const memPct = g.memTotalMb && g.memUsedMb != null ? g.memUsedMb / g.memTotalMb * 100 : 0;
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: S.box, children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: S.head, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: { display: "inline-flex", alignItems: "baseline", gap: 8, minWidth: 0 }, children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(GpuNickname, { g, t }) }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: { ...S.dim, ...S.model }, title: g.name, children: g.name })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: S.row, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: S.dim, children: t("gpu.temp") }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: g.temp == null ? "\u2014" : `${Math.round(g.temp)} \xB0C` })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: S.row, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: { ...S.dim, minWidth: 40 }, children: t("gpu.util") }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Bar, { pct: (_a = g.util) != null ? _a : 0 }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: { ...S.chip, minWidth: 30 }, children: pct1(g.util) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: S.row, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: { ...S.dim, minWidth: 40 }, children: t("gpu.power") }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: g.powerW == null ? "\u2014" : `${n1(g.powerW)} W` })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { style: S.row, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: { ...S.dim, minWidth: 40 }, children: t("gpu.mem") }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Bar, { pct: memPct, color: C.accent }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { style: { ...S.chip, minWidth: 70 }, children: `${mb(g.memUsedMb)} / ${mb(g.memTotalMb)}` })
    ] })
  ] });
}

// src/client/components/GpuSection.tsx
var import_jsx_runtime8 = require("react/jsx-runtime");
function GpuSection({ gpus, t }) {
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: S.head, children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: S.title, children: t("section.gpu") }) }),
    gpus.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { style: S.box, children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { style: S.dim, children: t("gpu.none") }) }) : gpus.map((g) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(GpuBox, { g, t }, g.index))
  ] });
}

// src/client/components/MemBox.tsx
var import_jsx_runtime9 = require("react/jsx-runtime");
function MemBox({ mem, t }) {
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: S.box, children: [
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: S.head, children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: S.title, children: t("section.mem") }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { style: { ...S.big, fontSize: 18, color: barColor(mem.usedPct) }, children: [
        Math.round(mem.usedPct),
        "%"
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: S.row, children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: S.dim, children: t("mem.used") }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Bar, { pct: mem.usedPct, color: C.accent }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { style: { ...S.chip, minWidth: 90 }, children: `${gb(mem.usedKb)} / ${gb(mem.totalKb)} GB` })
    ] })
  ] });
}

// src/client/components/Notice.tsx
var import_jsx_runtime10 = require("react/jsx-runtime");
function Notice({ children }) {
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { style: S.box, children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { style: { ...S.dim, color: C.warn }, children }) });
}

// src/client/store/hardware-store.ts
var import_react3 = require("react");

// src/client/store/smoothing.ts
var avg = (xs) => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
function createSmoother() {
  let totalHist = [];
  let coreHist = [];
  return {
    /** Feed one payload; returns the new smoothed history and per-core %. */
    push(json, prevHistory) {
      totalHist = [...totalHist.slice(-(HISTORY - 1)), json.cpu.total];
      const history = [...prevHistory.slice(-(HISTORY - 1)), avg(totalHist.slice(-AVG_SAMPLES))];
      coreHist = [...coreHist.slice(-(AVG_SAMPLES - 1)), json.cpu.cores];
      const corePcts = json.cpu.cores.map((_, i) => avg(coreHist.map((snap) => {
        var _a;
        return (_a = snap[i]) != null ? _a : 0;
      })));
      return { history, corePcts };
    }
  };
}

// src/client/store/hardware-store.ts
var state = { data: null, err: null, history: [], corePcts: [] };
var smoother = createSmoother();
var listeners2 = /* @__PURE__ */ new Set();
var timer = null;
var subs = 0;
var inFlight = false;
function publish2(next) {
  state = { ...state, ...next };
  for (const cb of listeners2) cb();
}
async function poll() {
  if (inFlight) return;
  inFlight = true;
  try {
    const res = await fetch(DATA_URL, { headers: { accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    publish2({ data: json, err: null, ...smoother.push(json, state.history) });
  } catch (e) {
    publish2({ err: e.message });
  } finally {
    inFlight = false;
  }
}
function subscribe2(cb) {
  listeners2.add(cb);
  subs += 1;
  if (timer === null) {
    timer = setInterval(() => {
      void poll();
    }, POLL_MS);
    void poll();
  }
  return () => {
    listeners2.delete(cb);
    subs -= 1;
    if (subs === 0 && timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  };
}
function retryHardware() {
  void poll();
}
function useHardwareData() {
  return (0, import_react3.useSyncExternalStore)(subscribe2, () => state, () => state);
}

// src/client/views/hardware-body.tsx
var import_jsx_runtime11 = require("react/jsx-runtime");
function ErrorState({ err, t }) {
  return /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { style: S.root, children: /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { style: S.box, children: [
    /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("span", { style: S.dim, children: [
      t("error"),
      "\uFF1A",
      err
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
      "button",
      {
        style: { alignSelf: "flex-start", background: C.track, color: C.text, border: `1px solid ${C.border}`, borderRadius: 6, padding: "4px 10px", cursor: "pointer" },
        onClick: retryHardware,
        children: t("retry")
      }
    )
  ] }) });
}
function HardwareBody({ t }) {
  const { data, err, history, corePcts } = useHardwareData();
  if (err && !data) return /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(ErrorState, { err, t });
  if (!data) {
    return /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { style: S.root, children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { style: S.dim, children: t("loading") }) });
  }
  const { cpu, mem, temp, gpus } = data;
  const problems = [
    ...data.gpuError ? [data.gpuError] : [],
    ...data.errors
  ];
  const cpuPct = history.length ? history[history.length - 1] : 0;
  return /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { style: S.root, children: [
    err && /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(Notice, { children: [
      t("stale"),
      "\uFF1A",
      err
    ] }),
    problems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Notice, { children: problems.join(" \xB7 ") }),
    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(CpuBox, { cpu, temp, cpuPct, history, corePcts, t }),
    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(MemBox, { mem, t }),
    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(GpuSection, { gpus, t })
  ] });
}

// src/client/components/MiniCell.tsx
var import_jsx_runtime12 = require("react/jsx-runtime");
var S2 = {
  cell: { display: "inline-flex", alignItems: "center", gap: 5 },
  label: { opacity: 0.6 },
  track: { width: 28, height: 5, borderRadius: 3, background: "rgba(127,127,127,0.25)", overflow: "hidden" },
  value: { minWidth: 28, textAlign: "right" }
};
function MiniCell({ label, pct }) {
  const p = Math.max(0, Math.min(100, pct));
  return /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { style: S2.cell, children: [
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { style: S2.label, children: label }),
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { style: S2.track, children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { style: { display: "block", height: "100%", width: `${p}%`, background: barColor(p), transition: "width 0.3s ease" } }) }),
    /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { style: S2.value, children: [
      Math.round(p),
      "%"
    ] })
  ] });
}

// src/client/views/header-tooltip.ts
function gpuLine(g, names2) {
  var _a;
  const nick = names2[String(g.index)];
  return `GPU ${g.index}${nick ? ` ${nick}` : ""} ${g.name}: ${(_a = g.util) != null ? _a : "\u2014"}%${g.temp == null ? "" : ` \xB7 ${Math.round(g.temp)}\xB0C`}` + (g.memUsedMb == null || g.memTotalMb == null ? "" : ` \xB7 ${Math.round(g.memUsedMb)} / ${Math.round(g.memTotalMb)} MB`);
}
function headerTooltip(data, cpuPct, names2, t) {
  return [
    `CPU ${Math.round(cpuPct)}%${data.temp.overall == null ? "" : ` \xB7 ${Math.round(data.temp.overall)}\xB0C`}`,
    `${t("section.mem")} ${Math.round(data.mem.usedPct)}%`,
    ...data.gpus.map((g) => gpuLine(g, names2)),
    t("mini.open")
  ].join("\n");
}

// src/client/views/open-hardware-tab.ts
function openHardwareTab(label) {
  var _a;
  try {
    for (const tab of document.querySelectorAll('[role="tab"]')) {
      if (((_a = tab.textContent) == null ? void 0 : _a.trim()) === label) {
        tab.click();
        return;
      }
    }
  } catch {
  }
}

// src/client/views/header-vitals.tsx
var import_jsx_runtime13 = require("react/jsx-runtime");
var buttonStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: 10,
  height: 26,
  padding: "0 8px",
  background: "transparent",
  border: "1px solid transparent",
  borderRadius: 6,
  color: "inherit",
  cursor: "pointer",
  opacity: 0.85,
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  fontSize: 11
};
function HeaderVitals({ t }) {
  const { data, history } = useHardwareData();
  const names2 = useGpuNames();
  if (!data) return null;
  const cpuPct = history.length ? history[history.length - 1] : 0;
  const multi = data.gpus.length > 1;
  return /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("button", { type: "button", style: buttonStyle, title: headerTooltip(data, cpuPct, names2, t), "aria-label": t("mini.open"), onClick: () => {
    openHardwareTab(t("tab.title"));
  }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(MiniCell, { label: "CPU", pct: cpuPct }),
    data.gpus.map((g) => {
      var _a;
      return /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(MiniCell, { label: multi ? `GPU${g.index}` : "GPU", pct: (_a = g.util) != null ? _a : 0 }, g.index);
    })
  ] });
}

// src/client/plugin.ts
var HARDWARE_ID = "dsh-vitals";
var inject = ["slots", "locale"];
function apply(ctx) {
  const t = ctx.locale.bind("hardwareMonitor");
  ctx.effect(() => ctx.locale.register("hardwareMonitor", { zh, en }), "dsh-vitals: dictionaries");
  ctx.effect(
    () => ctx.slots.inject("conversation.view", () => ctx.slots.register({ name: "conversation.view", id: HARDWARE_ID, order: 20, locale: "hardwareMonitor", label: () => t("tab.title") }, HardwareBody)),
    "dsh-vitals: conversation tab"
  );
  ctx.effect(
    () => ctx.slots.inject("conversation.session.header.utilities", () => ctx.slots.register({
      name: "conversation.session.header.utilities",
      id: HARDWARE_ID,
      order: -20,
      locale: "hardwareMonitor"
    }, HeaderVitals)),
    "dsh-vitals: header mini view"
  );
}

return module.exports;
}});
