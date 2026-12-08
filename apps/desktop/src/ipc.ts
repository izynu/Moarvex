import type { DesktopFileActions } from '@moarvex/client-ui-file-actions/types'
/** Typed preload operations exposed only by the Electron shell. */

export type { DesktopChannelState, DesktopChannelChangeResult } from '@moarvex/client-ui-settings-general/types'
import type { DesktopChannelBridge, DesktopChannelState } from '@moarvex/client-ui-settings-general/types'
import type { DesktopKeyboardApi, DesktopShortcutsApi } from '@moarvex/client-shortcuts/protocol'
import type { IpcMainInvokeEvent } from 'electron'
import type { DesktopBrowserBridge } from '@moarvex/client-ui-sidebar-browser/types'
import type { DesktopFileDrag } from '@moarvex/util-file-drag'
import type { SharedTextureClientExport } from '@moarvex/shared-texture/types'

/** IPC channel names kept private to the desktop application bundle. */
export const DESKTOP_IPC = {
  fileSave: 'moa-desktop:file-save',
  clipboardImageRead: 'moa-desktop:clipboard-image-read',
  shortcutsInput: 'moa-desktop:shortcuts-input',
  shortcutsCloseWindow: 'moa-desktop:shortcuts-close-window',
  shortcutsGet: 'moa-desktop:shortcuts-get',
  shortcutsEdit: 'moa-desktop:shortcuts-edit',
  shortcutsChanged: 'moa-desktop:shortcuts-changed',
  shortcutsRecording: 'moa-desktop:shortcuts-recording',
  boot: 'moa-desktop:boot',
  enterWorkspace: 'moa-desktop:enter-workspace',
  onboardingActive: 'moa-desktop:onboarding-active',
  onboardingApiKey: 'moa-desktop:onboarding-api-key',
  bootFailed: 'moa-desktop:boot-failed',
  browserAcquire: 'moa-desktop:browser-acquire',
  browserRelease: 'moa-desktop:browser-release',
  browserOpenRequested: 'moa-desktop:browser-open-requested',
  directoryPick: 'moa-desktop:directory-pick',
  fileDragPrepare: 'moa-desktop:file-drag-prepare',
  fileDragCancel: 'moa-desktop:file-drag-cancel',
  fileDragStart: 'moa-desktop:file-drag-start',
  fileDragRelease: 'moa-desktop:file-drag-release',
  deviceInfo: 'moa-desktop:device-info',
  localeBootstrap: 'moa-desktop:locale-bootstrap',
  localeChanged: 'moa-desktop:locale-changed',
  updatesChannelGet: 'moa-desktop:updates-channel-get',
  updatesChannelSet: 'moa-desktop:updates-channel-set',
  updatesChannelUnlock: 'moa-desktop:updates-channel-unlock',
  updatesChannelChanged: 'moa-desktop:updates-channel-changed',
  updatesStatus: 'moa-desktop:updates-status',
  updatesOpen: 'moa-desktop:updates-open',
  updatesCheck: 'moa-desktop:updates-check',
  uninstallOpen: 'moa-desktop:uninstall-open',
  updatesPresentation: 'moa-desktop:updates-presentation',
  nativeThemeSet: 'moa-desktop:native-theme-set',
  windowFullscreen: 'moa-desktop:window-fullscreen',
  windowsAppearance: 'moa-desktop:windows-appearance',
  windowsMenu: 'moa-desktop:windows-menu',
  sharedTexture: 'moa-desktop:shared-texture',
  sharedTextureImported: 'moa-desktop:shared-texture-imported',
  sharedTextureReleased: 'moa-desktop:shared-texture-released',
} as const

/** Desktop release update state rendered by desktop-owned UI. */
export type DesktopUpdatePreparationFailureKind = 'stop-failed' | 'tasks-changed' | 'tasks-unavailable' | 'fullscreen-timeout'

export interface DesktopUpdateState {
  readonly phase: 'idle' | 'checking' | 'available' | 'downloading' | 'verifying' | 'installing' | 'ready' | 'error'
  readonly version?: string
  readonly message?: string
  /** Main-owned diagnostics without subprocess output or credentials; hidden until expanded. */
  readonly technicalDetails?: string
  readonly percent?: number
  readonly failedOperation?: 'check' | 'download' | 'install' | 'configuration'
  /** Main-owned preparation cause; UI wording is selected by the active locale. */
  readonly preparationFailure?: DesktopUpdatePreparationFailureKind
  /** Current filesystem failure, independent of previous cache cleanup attempts. */
  readonly downloadFailure?: 'space' | 'permission' | 'busy'
}

/** Classified failure copy selected by the Web locale without exposing raw updater diagnostics. */
export type DesktopUpdateFailureKind =
  | 'configuration'
  | 'check'
  | 'check-network'
  | 'download'
  | 'download-network'
  | 'download-space'
  | 'download-permission'
  | 'download-busy'
  | 'install'
  | 'install-network'
  | 'stop-failed'
  | 'tasks-changed'
  | 'tasks-unavailable'
  | 'fullscreen-timeout'

/** Semantic status content; actions open main-process confirmation dialogs only. */
export interface DesktopUpdatePresentation {
  readonly phase: DesktopUpdateState['phase']
  readonly version?: string
  readonly percent?: number
  readonly failure?: DesktopUpdateFailureKind
  readonly configurationError?: DesktopChannelState['error']
}

/** Product documents cannot supply update versions, package URLs, or installation authorization. */
export interface MoaDesktopProductApi {
  readonly fileActions: DesktopFileActions
  readonly protocolVersion: 1
  readonly browser: DesktopBrowserBridge
  readonly fileDrag: DesktopFileDrag
  readonly keyboard: DesktopKeyboardApi
  readonly shortcuts: DesktopShortcutsApi
  /**
   * Local machine description for the feedback questionnaire.
   * @returns `name=value` fields separated by `; `, with no hostname, user name, or serial number.
   */
  deviceInfo(): Promise<string>
  /**
   * Textures the Desktop Host presents in this window; see {@link SharedTextureClientExport}. Desktop-internal: frame
   * forwarding consumes it for the document's whole life, so plugins use frame forwarding instead.
   */
  readonly textures: SharedTextureClientExport
  readonly updates: {
    readonly channels: DesktopChannelBridge
    status(): Promise<DesktopUpdatePresentation>
    open(): Promise<void>
    /** Check for a newer release now, without waiting for the schedule. */
    check(): Promise<void>
    /** Offer removal of the application and its local data. */
    uninstall(): Promise<void>
    subscribe(listener: (state: DesktopUpdatePresentation) => void): () => void
  }
}

/** Scheme of Desktop-owned application documents. */
export const SCHEME = 'moa-app'

/**
 * Reject IPC outside the allowed Desktop document origins.
 * @param event - IPC caller whose frame URL supplies the origin.
 * @param hostnames - Desktop document hosts allowed for this operation.
 */
export function assertDesktopSender(event: IpcMainInvokeEvent, hostnames: readonly string[]): void {
  const senderFrame = event.senderFrame
  if (senderFrame === null) throw new Error('moa desktop: rejected IPC without a sender frame')
  const url = new URL(senderFrame.url)
  if (url.protocol !== `${SCHEME}:` || !hostnames.includes(url.hostname)) {
    throw new Error('moa desktop: rejected IPC from an unowned renderer')
  }
}
