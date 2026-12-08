/** Dependency-free IPC names shared with the sandboxed mandatory-update preload. */
export const MANDATORY_IPC = {
  status: 'moa-desktop:mandatory-status', state: 'moa-desktop:mandatory-state', action: 'moa-desktop:mandatory-action',
} as const
