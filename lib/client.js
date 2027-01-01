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

// node_modules/dsh-update-kit/src/api.js
function createApi(getManager, newId = () => globalThis.crypto.randomUUID()) {
  return {
    /** Newest stable update for `name`: { installed, registry, target, blocked } or null when none/not updatable. */
    async latest(name) {
      var _a;
      const manager = getManager();
      if (!manager) return null;
      const answer = await manager.listVersions(name, {});
      if (!answer.ok || answer.value.status !== "listed") return null;
      const { installed, registry, versions } = answer.value;
      const stable = versions.filter((v) => !v.prerelease && v.bundle && !v.deprecated);
      if (stable.length === 0) return null;
      const usable = stable.find((v) => !v.incompatible);
      return { installed, registry, target: (_a = usable == null ? void 0 : usable.version) != null ? _a : null, newest: stable[0].version, blocked: usable === void 0 };
    },
    /** Install `version` over the installed copy. Resolves { ok, restart, message }; never throws. */
    async update(name, version, registry) {
      var _a;
      const manager = getManager();
      if (!manager) return { ok: false, message: "dsh is not ready, reload and try again" };
      try {
        const answer = await manager.updateBundle(name, version, { registry, requestId: newId() });
        if (!answer.ok) return { ok: false, message: answer.error.message };
        const { step, result } = answer.value;
        const failed = result.application === "failed" || result.application === "cancelled";
        if (step !== "install" || failed) return { ok: false, message: `Update ${(_a = result.application) != null ? _a : "failed"} (${step})` };
        return { ok: true, restart: result.application === "restart-required" };
      } catch (e) {
        return { ok: false, message: `Update failed (${e.message})` };
      }
    }
  };
}

// node_modules/dsh-update-kit/src/css.js
var STYLE_ID = "dsk2-style";
var CSS = `
.dsk2-root { --dsk2-line: color-mix(in srgb, var(--dsw-alias-label-primary, #888) 12%, transparent);
  position: fixed; right: 16px; bottom: 16px; z-index: 9999;
  display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.dsk2-pill { display: inline-flex; align-items: center; gap: 8px; padding: 7px 12px 7px 10px; border-radius: 999px; font: inherit; font-size: 12.5px; font-weight: 550;
  color: var(--dsw-alias-label-primary, #111); background: var(--dsw-alias-bg-base, #fff); border: 1px solid var(--dsk2-line); cursor: pointer;
  box-shadow: 0 6px 20px rgba(0,0,0,.16); transition: background 120ms ease; }
.dsk2-pill:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12)); }
.dsk2-pill:focus-visible { outline: 2px solid var(--dsw-alias-label-secondary, #666); outline-offset: 2px; }
.dsk2-card { box-sizing: border-box; width: 348px; max-width: calc(100vw - 32px);
  max-height: min(60vh, 520px); overflow: auto; padding: 6px; border-radius: 16px; font: 13px/1.4 inherit; font-family: inherit;
  color: var(--dsw-alias-label-primary, #111); background: var(--dsw-alias-bg-base, #fff);
  border: 1px solid var(--dsk2-line); box-shadow: 0 12px 40px rgba(0,0,0,.22), 0 2px 8px rgba(0,0,0,.08);
  }
.dsk2-enter { animation: dsk2-in 220ms cubic-bezier(.2,.8,.2,1); }
@keyframes dsk2-in { from { opacity: 0; transform: translateY(8px) scale(.98); } }
@media (prefers-reduced-motion: reduce) { .dsk2-enter, .dsk2-spin, .dsk2-bar::after { animation: none !important; } }
.dsk2-head { display: flex; align-items: center; gap: 8px; padding: 8px 10px 6px; font-weight: 600; font-size: 13px; }
.dsk2-head svg { flex: none; color: var(--dsw-alias-label-secondary, #666); }
.dsk2-count { margin-left: auto; min-width: 18px; padding: 0 6px; border-radius: 9px; text-align: center; font-size: 11.5px; font-weight: 600;
  background: var(--dsw-alias-bg-skeleton, rgba(127,127,127,.15)); color: var(--dsw-alias-label-secondary, #666); }
.dsk2-close { margin-left: 4px; padding: 4px 6px; }
.dsk2-summary { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 2px 10px 10px; min-height: 28px; }
.dsk2-summary .dsk2-note { white-space: normal; }
.dsk2-list { border-top: 1px solid var(--dsk2-line); }
.dsk2-foot { display: flex; justify-content: center; padding: 6px 0 2px; border-top: 1px solid var(--dsk2-line); }
.dsk2-row { display: flex; flex-direction: column; gap: 8px; padding: 10px; border-radius: 12px; }
.dsk2-row + .dsk2-row { border-top: 1px solid var(--dsk2-line); border-radius: 0; }
.dsk2-main { display: flex; align-items: center; gap: 10px; min-width: 0; }
.dsk2-icon { flex: none; display: inline-flex; color: var(--dsw-alias-label-secondary, #666); }
.dsk2-ok { color: var(--dsw-alias-state-success-primary, #1a9d55); }
.dsk2-warn { color: var(--dsw-alias-state-warning-primary, #c77d0a); }
.dsk2-err { color: var(--dsw-alias-state-error-primary, #d33); }
.dsk2-text { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.dsk2-name { font-weight: 550; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsk2-sub { font-size: 12px; color: var(--dsw-alias-label-caption, #888); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsk2-sub b { font-weight: 550; color: var(--dsw-alias-label-secondary, #666); font-variant-numeric: tabular-nums; }
.dsk2-actions { display: flex; justify-content: flex-end; gap: 6px; }
.dsk2-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 6px 12px; border-radius: 9px; border: 1px solid transparent;
  font: inherit; font-size: 12.5px; font-weight: 550; line-height: 1.2; cursor: pointer; white-space: nowrap;
  transition: background 120ms ease, opacity 120ms ease, color 120ms ease; }
.dsk2-btn:focus-visible { outline: 2px solid var(--dsw-alias-label-secondary, #666); outline-offset: 2px; }
.dsk2-btn:disabled { opacity: .4; cursor: default; }
.dsk2-primary { background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-label-primary, #111)); color: var(--dsw-alias-label-primary-inverted, var(--dsw-alias-bg-base, #fff)); }
.dsk2-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover, var(--dsw-alias-label-primary, #111)); opacity: .88; }
.dsk2-ghost { background: transparent; color: var(--dsw-alias-label-secondary, #666); }
.dsk2-ghost:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12)); color: var(--dsw-alias-label-primary, #111); }
.dsk2-bar-actions { padding: 0 10px 8px; }
.dsk2-bar { position: relative; height: 3px; border-radius: 2px; overflow: hidden; background: var(--dsw-alias-bg-skeleton, rgba(127,127,127,.15)); }
.dsk2-bar::after { content: ''; position: absolute; inset: 0 auto 0 0; width: 38%; border-radius: 2px; background: var(--dsw-alias-label-primary, #111); opacity: .75;
  animation: dsk2-slide 1.1s ease-in-out infinite; }
@keyframes dsk2-slide { from { transform: translateX(-100%); } to { transform: translateX(270%); } }
.dsk2-spin { animation: dsk2-rot 900ms linear infinite; }
@keyframes dsk2-rot { to { transform: rotate(360deg); } }
.dsk2-note { font-size: 12px; color: var(--dsw-alias-label-secondary, #666); }
.dsk2-inline { position: static; width: 100%; max-width: 640px; max-height: none; box-shadow: none; animation: none; }
.dsk2-empty { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; padding: 14px 12px 12px; }
/* Blue dot on the Plugins icon (the panel glyph holding the plugin pinwheel). */
html[data-dsk2-updates] [class*="_panelGlyph"]:has(svg[data-icon^="dsw-icon-plugin-pinwheel"]) { position: relative; }
html[data-dsk2-updates] [class*="_panelGlyph"]:has(svg[data-icon^="dsw-icon-plugin-pinwheel"])::after {
  content: ''; position: absolute; top: -3px; right: -4px; width: 8px; height: 8px; border-radius: 50%; pointer-events: none;
  background: var(--dsw-alias-state-info-primary, #3b82f6); box-shadow: 0 0 0 2px var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-base, #fff)); }
.dsk2-msg { font-size: 12px; color: var(--dsw-alias-state-error-primary, #d33); }
`;
function ensureCardStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const el2 = document.createElement("style");
  el2.id = STYLE_ID;
  el2.textContent = CSS;
  document.head.appendChild(el2);
}

// node_modules/dsh-update-kit/src/icons.js
var NS = "http://www.w3.org/2000/svg";
var PATHS = {
  up: ["M12 19V5", "m5 12 7-7 7 7"],
  check: ["M20 6 9 17l-5-5"],
  spin: ["M21 12a9 9 0 1 1-6.2-8.55"],
  warn: ["M12 9v4", "M12 17h.01", "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"],
  restart: ["M21 12a9 9 0 1 1-2.64-6.36", "M21 3v6h-6"],
  clock: ["M12 6v6l4 2", "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z"],
  chevron: ["m6 9 6 6 6-6"],
  error: ["M12 8v4", "M12 16h.01", "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z"]
};
function icon(name, cls = "") {
  const s = document.createElementNS(NS, "svg");
  for (const [k, v] of Object.entries({ width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" })) s.setAttribute(k, v);
  if (cls) s.setAttribute("class", cls);
  for (const d of PATHS[name]) {
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", d);
    s.append(p);
  }
  return s;
}

// node_modules/dsh-update-kit/src/card.js
var el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== void 0) e.textContent = text;
  return e;
};
var button = (label, onClick, kind = "ghost") => {
  const b = el("button", `dsk2-btn dsk2-${kind}`, label);
  b.type = "button";
  b.onclick = onClick;
  return b;
};
var sub = (...parts) => {
  const s = el("span", "dsk2-sub");
  for (const p of parts) s.append(typeof p === "string" ? p : Object.assign(el("b"), { textContent: p.b }));
  return s;
};
var count = (rows, ...phases) => [...rows.values()].filter((r) => phases.includes(r.phase)).length;
var plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
function describe(name, r, a) {
  const later = button("Later", () => a.dismiss(name));
  switch (r.phase) {
    case "queued":
      return { icon: ["clock", ""], sub: sub("Waiting \xB7 ", { b: r.to }) };
    case "running":
      return { icon: ["spin", "", "dsk2-spin"], sub: sub("Installing ", { b: r.to }, "\u2026"), bar: true };
    case "restarting":
      return { icon: ["spin", "", "dsk2-spin"], sub: sub("Restarting dsh\u2026"), bar: true };
    case "error":
      return { icon: ["error", "dsk2-err"], sub: sub(r.msg), foot: [later, button("Retry", () => a.update(name), "primary")] };
    case "done":
      return { icon: ["check", "dsk2-ok"], sub: sub("Updated to ", { b: r.from }) };
    case "restart":
      return { icon: ["restart", "dsk2-warn"], sub: sub("Updated to ", { b: r.from }, " \xB7 needs a restart") };
    default:
      if (r.blocked) return { icon: ["warn", "dsk2-warn"], sub: sub("Version ", { b: r.newest }, " needs a different dsh"), foot: [later] };
      return { icon: ["up", ""], sub: sub({ b: r.from }, " \u2192 ", { b: r.to }), action: button("Update", () => a.update(name), "ghost") };
  }
}
function buildRow(name, r, a) {
  var _a;
  const d = describe(name, r, a);
  const row = el("div", "dsk2-row");
  const main = el("div", "dsk2-main");
  const ic = el("span", `dsk2-icon ${(_a = d.icon[1]) != null ? _a : ""}`);
  ic.append(icon(d.icon[0], d.icon[2]));
  const title = el("span", "dsk2-name", name);
  title.title = name;
  const text = el("div", "dsk2-text");
  text.append(title, d.sub);
  main.append(ic, text);
  if (d.action) main.append(d.action);
  row.append(main);
  if (d.bar) row.append(el("div", "dsk2-bar"));
  if (d.foot) {
    const f = el("div", "dsk2-actions");
    f.append(...d.foot);
    row.append(f);
  }
  return row;
}
function pillState(rows) {
  const restart = count(rows, "restart"), busy = count(rows, "queued", "running"), failed = count(rows, "error");
  if (restart) return ["restart", "dsk2-warn", "Restart needed"];
  const finished = count(rows, "done", "restart", "error");
  if (busy) return ["spin", "", `Updating ${finished + 1} of ${finished + busy}\u2026`];
  if (failed) return ["error", "dsk2-err", `${plural(failed, "update")} failed`];
  const waiting = count(rows, "idle");
  return ["up", "", waiting ? `${plural(waiting, "update")} available` : "Plugins up to date"];
}
function overview(rows, a) {
  const idle = [...rows.values()].filter((r) => r.phase === "idle" && !r.blocked).length;
  const busy = count(rows, "queued", "running"), restart = count(rows, "restart"), done = count(rows, "done"), finished = count(rows, "done", "restart", "error");
  if (restart) return { text: `${plural(restart, "update")} installed \xB7 restart dsh to apply`, button: button("Restart now", a.restartNow, "primary") };
  if (busy) return { text: `Installing ${finished + 1} of ${finished + busy}\u2026` };
  if (idle >= 1) return { text: `${plural(idle, "plugin")} can be updated`, button: idle >= 2 ? button("Update all", a.updateAll, "primary") : null };
  if (done) return { text: `${plural(done, "update")} installed`, button: button("Reload", a.reload, "primary") };
  return { text: "" };
}
function buildPanel(rows, a, { collapse, enter }) {
  const o = overview(rows, a);
  const head = el("div", "dsk2-head");
  head.append(icon("up"), el("span", "", "Plugin updates"), el("span", "dsk2-count", String(rows.size)));
  if (collapse) {
    const close = button("", a.toggle, "ghost");
    close.classList.add("dsk2-close");
    close.setAttribute("aria-label", "Collapse");
    close.append(icon("chevron"));
    head.append(close);
  }
  const summary = el("div", "dsk2-summary");
  summary.append(el("span", "dsk2-note", o.text));
  if (o.button) summary.append(o.button);
  const list = el("div", "dsk2-list");
  list.append(...[...rows].map(([name, r]) => buildRow(name, r, a)));
  const panel = el("div", "dsk2-card");
  panel.append(head, summary, list);
  if (count(rows, "idle") >= 2 && !count(rows, "queued", "running")) {
    const foot = el("div", "dsk2-foot");
    foot.append(button("Hide for now", a.dismissAll));
    panel.append(foot);
  }
  return panel;
}
function createCard() {
  let host = null;
  let wasOpen = false;
  return {
    render({ rows, open, ...actions }) {
      if (rows.size === 0) {
        host == null ? void 0 : host.remove();
        host = null;
        return;
      }
      if (!host) {
        ensureCardStyles();
        host = el("div", "dsk2-root");
        host.setAttribute("role", "status");
        host.setAttribute("aria-live", "polite");
        host.dataset.dshUpdateKit = "";
        document.body.appendChild(host);
      }
      const [pillIcon, tone, label] = pillState(rows);
      const pill = el("button", `dsk2-pill ${tone}`);
      pill.type = "button";
      pill.setAttribute("aria-expanded", String(open));
      pill.onclick = actions.toggle;
      pill.append(icon(pillIcon, pillIcon === "spin" ? "dsk2-spin" : ""), el("span", "", label));
      if (!open) {
        wasOpen = false;
        return host.replaceChildren(pill);
      }
      const panel = buildPanel(rows, { ...actions }, { collapse: true });
      if (!wasOpen) panel.classList.add("dsk2-enter");
      wasOpen = true;
      host.replaceChildren(panel, pill);
    },
    destroy() {
      host == null ? void 0 : host.remove();
      host = null;
    }
  };
}
function createInlineView(container) {
  return {
    render({ rows, ...actions }) {
      ensureCardStyles();
      if (rows.size === 0) {
        const empty = el("div", "dsk2-card dsk2-inline dsk2-empty");
        empty.append(el("span", "dsk2-note", "All plugins are up to date."), button("Check for updates", actions.checkNow, "ghost"));
        return container.replaceChildren(empty);
      }
      const panel = buildPanel(rows, actions, { collapse: false });
      panel.classList.add("dsk2-inline");
      container.replaceChildren(panel);
    },
    destroy() {
      container.replaceChildren();
    }
  };
}

// node_modules/dsh-update-kit/src/constants.js
var GLOBAL_KEY = "__dshUpdateKit.v2";
var DISMISS_KEY = "dshUpdateKit.dismissed";
var FIRST_CHECK_MS = 3e3;
var CHECK_EVERY_MS = 15 * 6e4;
var CLICK_REFRESH_GAP_MS = 5e3;
var FOCUS_REFRESH_GAP_MS = 2 * 6e4;
var TAB_ID = "dsh-update-kit";

// node_modules/dsh-update-kit/src/dot.js
function createIndicator(doc = document) {
  return (on) => {
    if (on) ensureCardStyles();
    doc.documentElement.toggleAttribute("data-dsk2-updates", on);
  };
}

// node_modules/dsh-update-kit/src/dismissed.js
function createDismissed(storage = globalThis.localStorage) {
  const read = () => {
    try {
      return JSON.parse(storage.getItem(DISMISS_KEY) || "{}");
    } catch {
      return {};
    }
  };
  return {
    has: (name, version) => read()[name] === version,
    add: (name, version) => {
      try {
        storage.setItem(DISMISS_KEY, JSON.stringify({ ...read(), [name]: version }));
      } catch {
      }
    }
  };
}

// node_modules/dsh-update-kit/src/kit.js
function createKit({ api, restart, dismissed, view, indicator = () => {
}, reload = () => location.reload() }) {
  const views = /* @__PURE__ */ new Set([view]);
  const names2 = /* @__PURE__ */ new Set();
  const rows = /* @__PURE__ */ new Map();
  let open = false;
  let timer2 = 0;
  let dead = false;
  let checking = false;
  const render = () => {
    if (dead) return;
    indicator([...rows.values()].some((r) => !r.blocked));
    const state2 = { rows, open, toggle, update, updateAll, dismiss, dismissAll, restartNow, reload, checkNow: check };
    const floating = views.size > 1 ? { ...state2, rows: /* @__PURE__ */ new Map() } : state2;
    let first = true;
    for (const v of views) {
      v.render(first ? floating : state2);
      first = false;
    }
  };
  const schedule = (ms) => {
    if (!dead) {
      clearTimeout(timer2);
      timer2 = setTimeout(check, ms);
    }
  };
  const toggle = () => {
    open = !open;
    render();
  };
  async function checkOne(name) {
    var _a;
    const row = rows.get(name);
    if (row && row.phase !== "idle") return;
    const found = await api.latest(name).catch(() => null);
    if (!found) return rows.delete(name);
    const shown = (_a = found.target) != null ? _a : found.newest;
    if (dismissed.has(name, shown)) return rows.delete(name);
    rows.set(name, { from: found.installed, to: found.target, newest: found.newest, registry: found.registry, blocked: found.blocked, phase: "idle" });
  }
  async function check() {
    if (dead || checking) return;
    checking = true;
    try {
      for (const name of [...names2]) await checkOne(name);
    } finally {
      checking = false;
    }
    render();
    schedule(CHECK_EVERY_MS);
  }
  async function install(name) {
    const row = rows.get(name);
    Object.assign(row, { phase: "running", msg: "" });
    render();
    const result = await api.update(name, row.to, row.registry);
    if (!result.ok) Object.assign(row, { phase: "error", msg: result.message });
    else {
      Object.assign(row, { from: row.to, phase: result.restart ? "restart" : "done", canRestart: result.restart && await restart.supported() });
      if (result.restart) open = true;
    }
    render();
  }
  function update(name) {
    const row = rows.get(name);
    if (row && (row.phase === "idle" || row.phase === "error") && !row.blocked) return install(name);
  }
  async function updateAll() {
    var _a;
    const queue = [...rows].filter(([, r]) => (r.phase === "idle" || r.phase === "error") && !r.blocked).map(([n]) => n);
    for (const n of queue) rows.get(n).phase = "queued";
    open = true;
    render();
    for (const n of queue) if (((_a = rows.get(n)) == null ? void 0 : _a.phase) === "queued") await install(n);
  }
  async function restartNow() {
    const waiting = [...rows.values()].filter((r) => r.phase === "restart");
    for (const r of waiting) Object.assign(r, { phase: "restarting", msg: "" });
    render();
    const result = await restart.run();
    if (result.ok) return reload();
    for (const r of waiting) Object.assign(r, { phase: "restart", msg: result.message });
    render();
  }
  function dismiss(name) {
    var _a;
    const row = rows.get(name);
    dismissed.add(name, (_a = row.to) != null ? _a : row.newest);
    rows.delete(name);
    render();
  }
  function dismissAll() {
    var _a;
    for (const [name, row] of [...rows]) if (row.phase === "idle") {
      dismissed.add(name, (_a = row.to) != null ? _a : row.newest);
      rows.delete(name);
    }
    render();
  }
  return {
    names: names2,
    rows,
    check,
    render,
    add(name) {
      names2.add(name);
      schedule(FIRST_CHECK_MS);
    },
    // A plugin being updated unloads and reloads itself: keep its row so the queue survives that.
    remove(name) {
      var _a;
      names2.delete(name);
      if (((_a = rows.get(name)) == null ? void 0 : _a.phase) === "idle") rows.delete(name);
      render();
    },
    /** Another place that shows the overview (the Plugins page tab). Returns the remover. */
    addView(v) {
      views.add(v);
      render();
      return () => {
        views.delete(v);
        v.destroy();
      };
    },
    destroy() {
      dead = true;
      clearTimeout(timer2);
      indicator(false);
      for (const v of views) v.destroy();
    }
  };
}

// node_modules/dsh-update-kit/src/pluginsTab.js
var import_react4 = require("react");
function makeUpdatesTab(kit) {
  return function UpdatesTab() {
    const ref = (0, import_react4.useRef)(null);
    (0, import_react4.useEffect)(() => {
      const view = createInlineView(ref.current);
      return kit.addView(view);
    }, []);
    return (0, import_react4.createElement)("div", { ref, className: "dsk2-tab", style: { padding: "8px 4px" } });
  };
}
function registerTab(ctx, Tab) {
  return ctx.slots.inject("plugins.tab", () => ctx.slots.register({ name: "plugins.tab", id: TAB_ID, order: 5, label: () => "Updates" }, Tab));
}

// node_modules/dsh-update-kit/src/restart.js
var RESTART_ROUTE = "api/dsh-update-kit/restart";
var WAIT_TRIES = 120;
function createRestart(fetchFn = (...a) => fetch(...a), sleep = (ms) => new Promise((r) => setTimeout(r, ms))) {
  const info = async () => {
    try {
      const r = await fetchFn(RESTART_ROUTE, { cache: "no-store" });
      return r.ok ? await r.json() : null;
    } catch {
      return null;
    }
  };
  return {
    /** Does the host half exist and know how to restart this dsh? */
    supported: async () => {
      var _a;
      return ((_a = await info()) == null ? void 0 : _a.supported) === true;
    },
    /** Restart, then wait until a server with a different boot id answers. Resolves { ok, message? }. */
    async run() {
      var _a;
      const before = await info();
      let res;
      try {
        res = await fetchFn(RESTART_ROUTE, { method: "POST" });
      } catch (e) {
        return { ok: false, message: e.message };
      }
      if (!res.ok) return { ok: false, message: (_a = (await res.json().catch(() => ({}))).error) != null ? _a : `HTTP ${res.status}` };
      for (let i = 0; i < WAIT_TRIES; i++) {
        await sleep(1e3);
        const now = await info();
        if ((now == null ? void 0 : now.boot) && now.boot !== (before == null ? void 0 : before.boot)) return { ok: true };
      }
      return { ok: false, message: "dsh did not come back within 2 minutes" };
    }
  };
}

// node_modules/dsh-update-kit/src/triggers.js
var PLUGINS_ICON = 'svg[data-icon^="dsw-icon-plugin-pinwheel"]';
function installRefreshTriggers(check, doc = document, now = Date.now) {
  let last = 0;
  const run = (gap) => {
    const t = now();
    if (t - last >= gap) {
      last = t;
      check();
    }
  };
  const onClick = (e) => {
    var _a, _b, _c;
    const row = (_b = (_a = e.target) == null ? void 0 : _a.closest) == null ? void 0 : _b.call(_a, 'button, a, [role="button"]');
    if ((_c = row == null ? void 0 : row.querySelector) == null ? void 0 : _c.call(row, PLUGINS_ICON)) run(CLICK_REFRESH_GAP_MS);
  };
  const onVisible = () => {
    if (doc.visibilityState === "visible") run(FOCUS_REFRESH_GAP_MS);
  };
  doc.addEventListener("click", onClick, true);
  doc.addEventListener("visibilitychange", onVisible);
  return () => {
    doc.removeEventListener("click", onClick, true);
    doc.removeEventListener("visibilitychange", onVisible);
  };
}

// node_modules/dsh-update-kit/src/index.js
function registerUpdateNotice(ctx, packageName) {
  var _a, _b, _c;
  const manager = (_a = ctx == null ? void 0 : ctx.remote) == null ? void 0 : _a.pluginManager;
  if (typeof document === "undefined" || !manager) return () => {
  };
  const shared = (_c = window[_b = GLOBAL_KEY]) != null ? _c : window[_b] = createShared();
  shared.providers.set(packageName, manager);
  shared.ctxs.set(packageName, ctx);
  shared.kit.add(packageName);
  claimTab(shared, packageName, ctx);
  return () => {
    shared.providers.delete(packageName);
    shared.ctxs.delete(packageName);
    shared.kit.remove(packageName);
    if (shared.kit.names.size === 0) {
      shared.off();
      shared.kit.destroy();
      delete window[GLOBAL_KEY];
    }
  };
}
function createShared() {
  const providers = /* @__PURE__ */ new Map();
  const api = createApi(() => {
    var _a;
    return (_a = providers.values().next().value) != null ? _a : null;
  });
  const kit = createKit({ api, restart: createRestart(), dismissed: createDismissed(), view: createCard(), indicator: createIndicator() });
  const shared = { kit, providers, ctxs: /* @__PURE__ */ new Map(), tabOwner: null, Tab: makeUpdatesTab(kit) };
  shared.off = installRefreshTriggers(() => kit.check());
  return shared;
}
function claimTab(shared, name, ctx) {
  if (shared.tabOwner) return;
  shared.tabOwner = name;
  try {
    ctx.effect(() => {
      const off = registerTab(ctx, shared.Tab);
      return () => {
        off == null ? void 0 : off();
        if (shared.tabOwner !== name) return;
        shared.tabOwner = null;
        queueMicrotask(() => {
          for (const [n, c] of shared.ctxs) {
            claimTab(shared, n, c);
            if (shared.tabOwner) break;
          }
        });
      };
    }, "dsh-update-kit: Updates tab");
  } catch {
    shared.tabOwner = null;
  }
}

// src/client/plugin.ts
var HARDWARE_ID = "dsh-vitals";
var inject = ["slots", "locale", "remote", "remote:pluginManager"];
function apply(ctx) {
  ctx.effect(() => registerUpdateNotice(ctx, "dsh-vitals"), "dsh-vitals: update notice");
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
