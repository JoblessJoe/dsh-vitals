// src/host/cpu/sample-cpu.ts
import { readFileSync as readFileSync2 } from "node:fs";

// src/host/cpu/cpu-model.ts
import { readFileSync } from "node:fs";
import { cpus } from "node:os";
var cpuModel = null;
function cpuModelOnce() {
  if (cpuModel !== null) return cpuModel;
  try {
    const m = readFileSync("/proc/cpuinfo", "utf8").match(/model name\s*:\s*(.+)/);
    if (m) {
      cpuModel = m[1].trim();
      return cpuModel;
    }
  } catch {
  }
  try {
    cpuModel = cpus()[0]?.model ?? null;
  } catch {
    cpuModel = null;
  }
  return cpuModel;
}

// src/host/cpu/node-os-cpu.ts
import { cpus as cpus2 } from "node:os";
var prevCpuTimes = null;
function corePct(prev, now) {
  if (!prev) return 0;
  const dTotal = now.reduce((a, b, i) => a + (b - (prev[i] ?? b)), 0);
  const dIdle = (now[3] ?? 0) - (prev[3] ?? 0);
  if (dTotal <= 0) return 0;
  return Math.max(0, Math.min(100, (1 - dIdle / dTotal) * 100));
}
function sampleCpuFromNodeOs() {
  const now = cpus2().map((c) => {
    const t = [c.times.user, c.times.nice, c.times.sys, c.times.idle, c.times.irq];
    return { t, idle: t[3] };
  });
  const prev = prevCpuTimes;
  const cores = now.map((c, i) => corePct(prev?.total[i], c.t));
  const total = cores.length ? cores.reduce((a, b) => a + b, 0) / cores.length : 0;
  prevCpuTimes = { total: now.map((c) => c.t), idle: now.map((c) => c.idle) };
  return { total, cores, model: cpuModelOnce() };
}

// src/host/cpu/proc-stat.ts
function parseStat(raw) {
  const cores = [];
  for (const line of raw.split("\n")) {
    if (!line.startsWith("cpu")) break;
    const f = line.trim().split(/\s+/).slice(1).map(Number);
    if (f.some(Number.isNaN)) continue;
    cores.push(f);
  }
  return { cores };
}
function pct(prev, now) {
  const dTotal = now.reduce((a, b, i) => a + (b - (prev[i] ?? b)), 0);
  const idle = (now[3] ?? 0) - (prev[3] ?? now[3] ?? 0);
  if (dTotal <= 0) return 0;
  return Math.max(0, Math.min(100, (1 - idle / dTotal) * 100));
}

// src/host/cpu/sample-cpu.ts
var prevStat = null;
function sampleCpuFromProc() {
  const now = parseStat(readFileSync2("/proc/stat", "utf8"));
  if (now.cores.length === 0) throw new Error("empty /proc/stat");
  const total = pct(prevStat?.cores[0] ?? now.cores[0], now.cores[0]);
  const cores = now.cores.slice(1).map((c, i) => pct(prevStat?.cores[i + 1] ?? c, c));
  prevStat = now;
  return { total, cores, model: cpuModelOnce() };
}
function sampleCpu() {
  try {
    return sampleCpuFromProc();
  } catch {
    return sampleCpuFromNodeOs();
  }
}

// src/host/gpu/amd-gpu.ts
import { readdirSync, readFileSync as readFileSync3, readlinkSync } from "node:fs";

// src/host/gpu/amd-sysfs.ts
var num = (s) => {
  if (s == null) return null;
  const n = Number(s.trim());
  return Number.isFinite(n) ? n : null;
};
function hottestDegrees(temps) {
  let temp = null;
  for (const s of temps) {
    const c = num(s);
    if (c == null) continue;
    const deg = c / 1e3;
    if (deg >= 0 && deg <= 200 && (temp == null || deg > temp)) temp = deg;
  }
  return temp;
}
function parseAmdSysfs(raw) {
  const busy = num(raw.busy);
  const used = num(raw.used);
  const total = num(raw.total);
  const temp = hottestDegrees(raw.temps);
  const uw = num(raw.power);
  return {
    util: busy != null && busy >= 0 && busy <= 100 ? busy : null,
    memUsedMb: used != null && used >= 0 ? Math.round(used / 1024 / 1024) : null,
    memTotalMb: total != null && total > 0 ? Math.round(total / 1024 / 1024) : null,
    temp: temp != null ? Math.round(temp * 10) / 10 : null,
    powerW: uw != null && uw >= 0 ? Math.round(uw / 1e6 * 10) / 10 : null
  };
}

// src/host/gpu/lspci.ts
function parseLspciName(out, pciAddr) {
  const short = pciAddr.replace(/^[0-9a-fA-F]{4}:/, "");
  for (const line of out.split("\n")) {
    if (!line.startsWith(`${short} `)) continue;
    const start = line.indexOf("]: ");
    if (start < 0) continue;
    let name = line.slice(start + 3);
    const tail = name.lastIndexOf(" [");
    if (tail > 0) name = name.slice(0, tail);
    return name.trim() || null;
  }
  return null;
}

// src/host/exec.ts
import { execFile } from "node:child_process";
function run(cmd, args, timeout = 1500) {
  return new Promise((resolve) => {
    execFile(cmd, args, { timeout, windowsHide: true }, (err, stdout) => {
      resolve(err ? null : String(stdout));
    });
  });
}

// src/host/gpu/lspci-output.ts
var lspciOut;
async function lspciOutput() {
  if (lspciOut === void 0) lspciOut = await run("lspci", ["-nn"], 2e3);
  return lspciOut;
}

// src/host/gpu/amd-gpu.ts
function readOrTrim(path) {
  try {
    return readFileSync3(path, "utf8").trim();
  } catch {
    return null;
  }
}
function listDrmCards() {
  try {
    return readdirSync("/sys/class/drm").filter((c) => /^card\d+$/.test(c)).sort((a, b) => Number(a.slice(4)) - Number(b.slice(4)));
  } catch {
    return [];
  }
}
function readHwmonTemps(base) {
  const temps = [];
  try {
    for (const hw of readdirSync(`${base}/hwmon`)) {
      for (const f of readdirSync(`${base}/hwmon/${hw}`)) {
        if (/^temp\d+_input$/.test(f)) {
          const v = readOrTrim(`${base}/hwmon/${hw}/${f}`);
          if (v != null) temps.push(v);
        }
      }
    }
  } catch {
  }
  return temps;
}
function pciAddress(base) {
  try {
    return readlinkSync(base).split("/").pop() ?? null;
  } catch {
    return null;
  }
}
function readAmdCard(card, index, lspci) {
  const base = `/sys/class/drm/${card}/device`;
  const uevent = readOrTrim(`${base}/uevent`);
  if (!uevent || !/\bDRIVER=amdgpu\b/.test(uevent)) return null;
  const pci = pciAddress(base);
  const fig = parseAmdSysfs({
    busy: readOrTrim(`${base}/gpu_busy_percent`),
    used: readOrTrim(`${base}/mem_info_vram_used`),
    total: readOrTrim(`${base}/mem_info_vram_total`),
    temps: readHwmonTemps(base),
    power: readOrTrim(`${base}/current_power1`) ?? readOrTrim(`${base}/power1_average`)
  });
  const name = (pci != null && lspci != null ? parseLspciName(lspci, pci) : null) ?? `AMD GPU (${card})`;
  return {
    index,
    name,
    vendor: "amd",
    temp: fig.temp,
    util: fig.util,
    powerW: fig.powerW,
    memUsedMb: fig.memUsedMb,
    memTotalMb: fig.memTotalMb
  };
}
async function sampleAmdGpus() {
  if (process.platform !== "linux") return [];
  const cards = listDrmCards();
  if (cards.length === 0) return [];
  const lspci = await lspciOutput();
  const gpus = [];
  for (const card of cards) {
    const gpu = readAmdCard(card, gpus.length, lspci);
    if (gpu) gpus.push(gpu);
  }
  return gpus;
}

// src/host/gpu/ioreg.ts
function parseIoreg(out) {
  const gpus = [];
  for (const block of out.split(/^\+-o /m).slice(1)) {
    const util = block.match(/"Device Utilization %"=(\d+)/);
    if (!util) continue;
    const model = block.match(/"model"\s*=\s*"([^"]+)"/)?.[1] ?? block.match(/^(\S+)/)?.[1] ?? "GPU";
    const used = block.match(/"In use system memory"=(\d+)/);
    gpus.push({
      name: model,
      util: Number(util[1]),
      memUsedMb: used ? Math.round(Number(used[1]) / 1024 / 1024) : null
    });
  }
  return gpus;
}

// src/host/gpu/apple-gpu.ts
async function sampleAppleGpus() {
  const out = await run("ioreg", ["-r", "-d", "1", "-c", "IOAccelerator"]);
  return (out ? parseIoreg(out) : []).map((g, index) => ({
    index,
    name: g.name,
    temp: null,
    util: g.util,
    powerW: null,
    memUsedMb: g.memUsedMb,
    memTotalMb: null,
    vendor: "apple"
  }));
}

// src/host/gpu/nvidia-csv.ts
var num2 = (s) => {
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};
function parseNvidiaCsv(out) {
  return out.split("\n").map((line) => {
    const [index, name, temp, util, power, memUsed, memTotal] = line.split(",").map((s) => s.trim());
    return {
      index: num2(index) ?? 0,
      name,
      temp: num2(temp),
      util: num2(util),
      powerW: num2(power),
      memUsedMb: num2(memUsed),
      memTotalMb: num2(memTotal),
      vendor: "nvidia"
    };
  });
}

// src/host/gpu/nvidia-smi.ts
var NVIDIA_SMI = process.platform === "win32" ? ["nvidia-smi", "C:\\Program Files\\NVIDIA Corporation\\NVSMI\\nvidia-smi.exe"] : ["nvidia-smi"];
var SMI_ARGS = [
  "--query-gpu=index,name,temperature.gpu,utilization.gpu,power.draw,memory.used,memory.total",
  "--format=csv,noheader,nounits"
];
var smiPath = null;
var smiFailedUntil = 0;
var smiEverWorked = () => smiPath !== null;
async function nvidiaSmi() {
  if (Date.now() < smiFailedUntil) return null;
  const candidates = smiPath ? [smiPath, ...NVIDIA_SMI.filter((c) => c !== smiPath)] : NVIDIA_SMI;
  for (const cmd of candidates) {
    const out = await run(cmd, SMI_ARGS, smiPath ? 4e3 : 800);
    if (out !== null) {
      smiPath = cmd;
      smiFailedUntil = 0;
      return out.trim();
    }
  }
  if (!smiPath) smiFailedUntil = Date.now() + 3e4;
  return null;
}

// src/host/gpu/sample-gpus.ts
var lastNvidia = null;
var NVIDIA_STALE_MS = 15e3;
async function sampleGpus() {
  const out = await nvidiaSmi();
  if (out === null && smiEverWorked() && lastNvidia && Date.now() - lastNvidia.at < NVIDIA_STALE_MS) {
    return { gpus: lastNvidia.gpus, gpuError: null };
  }
  if (out !== null && out.length > 0) {
    const gpus = parseNvidiaCsv(out);
    lastNvidia = { at: Date.now(), gpus };
    return { gpus, gpuError: null };
  }
  if (process.platform === "darwin") return { gpus: await sampleAppleGpus(), gpuError: null };
  if (process.platform === "linux") {
    const amd = await sampleAmdGpus();
    if (amd.length > 0) return { gpus: amd, gpuError: null };
  }
  return { gpus: [], gpuError: null };
}

// src/host/mem/sample-mem.ts
import { freemem, totalmem } from "node:os";

// src/host/mem/proc-meminfo.ts
import { readFileSync as readFileSync4 } from "node:fs";
function readProcMeminfo() {
  const g = {};
  for (const line of readFileSync4("/proc/meminfo", "utf8").split("\n")) {
    const m = line.match(/^(\w+):\s+(\d+)\s*kB/);
    if (m) g[m[1]] = Number(m[2]);
  }
  const availKb = g.MemAvailable ?? (g.MemFree != null ? g.MemFree + (g.Buffers ?? 0) + (g.Cached ?? 0) : null);
  return { totalKb: g.MemTotal ?? null, availKb };
}

// src/host/mem/vm-stat.ts
function parseVmStat(out) {
  const page = Number(out.match(/page size of (\d+) bytes/)?.[1]);
  if (!Number.isFinite(page) || page <= 0) return null;
  const pages = (key) => Number(out.match(new RegExp(`^${key}:\\s+(\\d+)`, "m"))?.[1] ?? 0);
  const avail = pages("Pages free") + pages("Pages inactive") + pages("Pages speculative");
  return avail > 0 ? avail * page : null;
}

// src/host/mem/sample-mem.ts
async function readNodeOsMemory() {
  const mac = process.platform === "darwin" ? parseVmStat(await run("vm_stat", []) ?? "") : null;
  return { totalKb: Math.round(totalmem() / 1024), availKb: Math.round((mac ?? freemem()) / 1024) };
}
async function sampleMem() {
  let totalKb, availKb;
  try {
    ({ totalKb, availKb } = readProcMeminfo());
  } catch {
    ({ totalKb, availKb } = await readNodeOsMemory());
  }
  if (totalKb == null || totalKb <= 0 || availKb == null) {
    return { totalKb: 0, availKb: 0, usedKb: 0, usedPct: 0 };
  }
  const usedKb = Math.max(0, totalKb - availKb);
  const usedPct = Math.min(100, usedKb / totalKb * 100);
  return { totalKb, availKb, usedKb, usedPct };
}

// src/host/temp/thermal-zones.ts
import { readdirSync as readdirSync2, readFileSync as readFileSync5 } from "node:fs";
function readZone(z) {
  try {
    const type = readFileSync5(`/sys/class/thermal/${z}/type`, "utf8").trim();
    const raw = Number(readFileSync5(`/sys/class/thermal/${z}/temp`, "utf8").trim());
    if (!Number.isFinite(raw)) return null;
    const temp = raw / 1e3;
    if (temp < 0 || temp > 200) return null;
    return { name: type || z, temp: Math.round(temp * 10) / 10 };
  } catch {
    return null;
  }
}
function readThermalZones() {
  const zones = [];
  try {
    for (const z of readdirSync2("/sys/class/thermal")) {
      if (!z.startsWith("thermal_zone")) continue;
      const zone = readZone(z);
      if (zone) zones.push(zone);
    }
  } catch {
  }
  return zones;
}

// src/host/temp/wmi-parse.ts
function parseWmiTemps(out) {
  return out.split(/\r?\n/).map((s) => Number(s.trim())).filter((n) => Number.isFinite(n) && n > 0).map((dk) => Math.round((dk / 10 - 273.15) * 10) / 10).filter((c) => c > 0 && c < 150);
}

// src/host/temp/wmi-temps.ts
var WMI_TEMP = [
  "-NoProfile",
  "-NonInteractive",
  "-Command",
  "Get-CimInstance -Namespace root/wmi -ClassName MSAcpi_ThermalZoneTemperature | ForEach-Object { $_.CurrentTemperature }"
];
var winTemps = [];
var winTempAt = 0;
var winTempOff = false;
var winTempBusy = false;
function windowsTemps() {
  if (!winTempOff && !winTempBusy && Date.now() - winTempAt > 1e4) {
    winTempBusy = true;
    void run("powershell.exe", WMI_TEMP, 5e3).then((out) => {
      const temps = out ? parseWmiTemps(out) : [];
      if (temps.length === 0) winTempOff = true;
      winTemps = temps;
      winTempAt = Date.now();
      winTempBusy = false;
    });
  }
  return winTemps;
}

// src/host/temp/sample-temp.ts
async function sampleTemp() {
  const zones = readThermalZones();
  if (process.platform === "win32") windowsTemps().forEach((temp, i) => zones.push({ name: `zone ${i}`, temp }));
  const overall = zones.length ? Math.max(...zones.map((z) => z.temp)) : null;
  return { overall, zones };
}

// src/host/sampling/sample.ts
async function sample() {
  const errors = [];
  let cpu, mem;
  let temp;
  let gpus = [], gpuError = null;
  try {
    cpu = sampleCpu();
  } catch (e) {
    errors.push(`cpu: ${e.message}`);
  }
  try {
    mem = await sampleMem();
  } catch (e) {
    errors.push(`mem: ${e.message}`);
  }
  try {
    temp = await sampleTemp();
  } catch (e) {
    errors.push(`temp: ${e.message}`);
  }
  try {
    ({ gpus, gpuError } = await sampleGpus());
  } catch (e) {
    gpuError = e.message;
  }
  return {
    ok: true,
    ts: Date.now(),
    cpu: cpu ?? { total: 0, cores: [], model: null },
    mem: mem ?? { totalKb: 0, availKb: 0, usedKb: 0, usedPct: 0 },
    temp: temp ?? { overall: null, zones: [] },
    gpus,
    gpuError,
    errors
  };
}

// src/host/sampling/shared-sample.ts
var SAMPLE_TTL_MS = 400;
var last = null;
function sharedSample() {
  if (last && (!last.done || Date.now() - last.at <= SAMPLE_TTL_MS)) return last.data;
  const entry = { at: Date.now(), data: null, done: false };
  entry.data = sample().finally(() => {
    entry.done = true;
    entry.at = Date.now();
  });
  last = entry;
  return entry.data;
}

// src/host/route/host-allowed.ts
function hostAllowed(req, allowed) {
  const raw = req.headers.host;
  if (typeof raw !== "string" || raw === "") return false;
  let host;
  try {
    host = new URL(`http://${raw}`).hostname;
  } catch {
    return false;
  }
  if (host.startsWith("[")) return true;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return true;
  if (host === "localhost" || host.endsWith(".localhost")) return true;
  return allowed.includes(host);
}

// src/host/route/data-handler.ts
var DATA_ENDPOINT = "/plugins/dsh-vitals/data";
function send(res, code, body) {
  res.writeHead(code, {
    "content-type": "application/json",
    "cache-control": "no-store"
  });
  res.end(body);
}
var sendError = (res, code, error) => send(res, code, JSON.stringify({ ok: false, error }));
function createDataHandler(allowedHosts) {
  return async (req, res) => {
    if (req.headers["sec-fetch-site"] === "cross-site" || !hostAllowed(req, allowedHosts)) {
      sendError(res, 403, "forbidden");
      return;
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      sendError(res, 405, "method not allowed");
      return;
    }
    let body;
    try {
      body = JSON.stringify(await sharedSample());
    } catch (e) {
      sendError(res, 500, e.message);
      return;
    }
    if (req.method === "HEAD") {
      send(res, 200, "");
      return;
    }
    send(res, 200, body);
  };
}

// node_modules/dsh-update-kit/src/host/index.js
import { randomUUID } from "node:crypto";

// node_modules/dsh-update-kit/src/host/mode.js
import { readFileSync as readFileSync6 } from "node:fs";
var readCgroup = () => {
  try {
    return readFileSync6("/proc/self/cgroup", "utf8");
  } catch {
    return "";
  }
};
function detectRestartMode({
  platform = process.platform,
  env = process.env,
  argv = process.argv,
  versions = process.versions,
  cgroup = platform === "linux" ? readCgroup() : "",
  execve = typeof process.execve === "function"
} = {}) {
  if (versions.electron) return { mode: null, reason: "desktop app" };
  const randomPort = argv.some((a, i) => a === "--port=0" || a === "--port" && argv[i + 1] === "0");
  if (randomPort) return { mode: null, reason: "random port" };
  const unit = platform === "linux" && env.INVOCATION_ID ? /([^/\s]+\.service)\s*$/m.exec(cgroup)?.[1] : void 0;
  if (unit) return { mode: "systemd", unit, user: /user@|\/user\.slice\//.test(cgroup) };
  if (execve && platform !== "win32") return { mode: "in-place" };
  return { mode: null, reason: "no restart method on this platform" };
}

// node_modules/dsh-update-kit/src/host/perform.js
import { execFile as execFile2 } from "node:child_process";
var DELAY_MS = 300;
function performRestart(how, { run: run2 = execFile2, execve = (...a) => process.execve(...a), later = setTimeout } = {}) {
  if (how.mode === "systemd") {
    const scope = how.user ? ["--user"] : [];
    const args = [...scope, "--on-active=1", "--timer-property=AccuracySec=100ms", "systemctl", ...scope, "restart", how.unit];
    return new Promise((resolve) => run2(
      "systemd-run",
      args,
      { timeout: 1e4 },
      (err, _out, stderr) => resolve(err ? { ok: false, error: (stderr || err.message).trim() } : { ok: true })
    ));
  }
  if (how.mode === "in-place") {
    later(() => execve(process.execPath, [process.execPath, ...process.execArgv, ...process.argv.slice(1)], process.env), DELAY_MS);
    return Promise.resolve({ ok: true });
  }
  return Promise.resolve({ ok: false, error: "restart is not supported here" });
}

// node_modules/dsh-update-kit/src/host/index.js
var RESTART_PATH = "/api/dsh-update-kit/restart";
var OWNER = /* @__PURE__ */ Symbol.for("dsh-update-kit.host");
var BOOT = randomUUID();
var json = (status, body) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
async function handleRestart(request, { detect = detectRestartMode, perform = performRestart } = {}) {
  const how = detect();
  if (request.method === "GET") return json(200, { supported: how.mode !== null, mode: how.mode, boot: BOOT });
  if (how.mode === null) return json(409, { ok: false, error: `restart is not supported (${how.reason})` });
  const result = await perform(how);
  return result.ok ? json(202, { ok: true, boot: BOOT }) : json(500, result);
}
function registerUpdateHost(ctx) {
  if (globalThis[OWNER]) return () => {
  };
  globalThis[OWNER] = true;
  ctx.inject(["connection"], (c) => c.effect(() => c.connection.fetch.register({
    path: RESTART_PATH,
    methods: ["GET", "POST"],
    requestBody: "buffered",
    fetch: handleRestart
  }), "dsh-update-kit: restart route"));
  return () => {
    delete globalThis[OWNER];
  };
}

// src/host/plugin.ts
var inject = ["webServer"];
function apply(ctx, config) {
  ctx.effect(() => registerUpdateHost(ctx), "dsh-vitals: update restart route");
  const allowedHosts = Array.isArray(config?.allowedHosts) ? config.allowedHosts : [];
  ctx.effect(() => {
    const dispose = ctx.webServer.register({
      kind: "exact",
      path: DATA_ENDPOINT,
      handler: createDataHandler(allowedHosts)
    });
    return () => {
      dispose();
    };
  }, "vitals: /plugins/dsh-vitals/data");
}
export {
  apply,
  inject
};
