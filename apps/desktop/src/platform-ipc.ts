/** Shared names for the desktop Platform bridge. */
/** Private desktop channels; the Platform renderer receives bootstrap and locale updates. */
export const PLATFORM_IPC = {
  bootstrap: 'moa-platform:bootstrap',
  localeChanged: 'moa-platform:locale-changed',
  open: 'moa-platform:open',
  bounds: 'moa-platform:bounds',
  close: 'moa-platform:close',
} as const

/** Resolved Platform language; Desktop resolves the system preference before sending it. */
export type PlatformLocale = 'en_US' | 'zh_CN'
