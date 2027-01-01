// Simplified Chinese dictionary for the `hardwareMonitor` namespace. Units
// (°C, GB, W, %) are rendered inline; only the human labels are localized.

/** Simplified Chinese dictionary and key-set source of truth. */
export const zh = {
  'tab.title': '硬件',
  'section.cpu': 'CPU',
  'section.mem': '内存',
  'section.temp': 'CPU 温度',
  'section.gpu': 'GPU',
  'cpu.overall': '总体',
  'cpu.cores': '每核',
  'mem.used': '已用',
  'temp.max': '最高',
  'gpu.none': '未检测到 NVIDIA/AMD GPU',
  'gpu.util': '负载',
  'gpu.power': '功耗',
  'gpu.mem': '显存',
  'gpu.temp': '温度',
  'gpu.rename': '命名',
  'loading': '读取中…',
  'error': '读取失败',
  'stale': '读取失败 — 显示上次数据',
  'retry': '重试',
  'mini.open': '打开硬件监控',
} satisfies Record<string, string>
