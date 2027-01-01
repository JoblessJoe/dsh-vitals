// Type-only: declares the `hardwareMonitor` locale namespace's keys. The
// dictionaries in ./locales must provide exactly these.
import type {} from '@deepseek-ai/dsh-client-ui-slots'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    hardwareMonitor:
      | 'tab.title'
      | 'section.cpu' | 'section.mem' | 'section.temp' | 'section.gpu'
      | 'cpu.overall' | 'cpu.cores' | 'mem.used' | 'temp.max'
      | 'gpu.none' | 'gpu.util' | 'gpu.power' | 'gpu.mem' | 'gpu.temp' | 'gpu.rename'
      | 'loading' | 'error' | 'stale' | 'retry' | 'mini.open'
  }
}
