/**
 * Test-only client roster of the assembled viewer page.
 *
 * A served viewer page is the owner's own Web shell with the owner's client plugins; this roster is the
 * subset the viewer page specs need: the wire plugin, the Gateway, remote access, the Session/Workspace controllers,
 * Session status, the menu service, presentation plugins, and the Liveshare `./client` face, which mounts the viewer
 * surfaces when the carrier names a share. Every row is the package's own `/client` face registered as a module-table
 * factory. It must be imported only after {@link prepareViewerRemoteFaces} answered the generated
 * `/remote` faces these plugins import.
 *
 * @module @moarvex/experimental-liveshare/tests/viewer-page-roster
 */

import * as apiGateway from '@moarvex/api-gateway/client'
import * as apiRemoteAccess from '@moarvex/api-remote-access/client'
import * as apiRemotes from '@moarvex/api-remotes/client'
import * as apiSessionController from '@moarvex/api-session-controller/client'
import * as apiWorkspaceController from '@moarvex/api-workspace-controller/client'
import * as clientConnection from '@moarvex/client-connection/client'
import * as clientFileUpload from '@moarvex/client-file-upload/client'
import * as clientLocale from '@moarvex/client-locale/client'
import * as clientModules from '@moarvex/client-modules/client'
import * as clientResources from '@moarvex/client-resources/client'
import * as clientShortcuts from '@moarvex/client-shortcuts/client'
import * as uiAttachment from '@moarvex/client-ui-attachment/client'
import * as uiChat from '@moarvex/client-ui-chat/client'
import * as uiContextMenu from '@moarvex/client-ui-context-menu/client'
import * as uiConversation from '@moarvex/client-ui-conversation/client'
import * as uiDeliverables from '@moarvex/client-ui-deliverables/client'
import * as uiFileDrag from '@moarvex/client-ui-file-drag/client'
import * as uiLayout from '@moarvex/client-ui-layout/client'
import * as uiRenderer from '@moarvex/client-ui-renderer/client'
import * as uiResponsive from '@moarvex/client-ui-responsive/client'
import * as uiSession from '@moarvex/client-ui-session/client'
import * as uiSessionStatus from '@moarvex/client-ui-session-status/client'
import * as uiSettings from '@moarvex/client-ui-settings/client'
import * as uiSidebar from '@moarvex/client-ui-sidebar/client'
import * as uiSidebarRight from '@moarvex/client-ui-sidebar-right/client'
import * as uiTheme from '@moarvex/client-ui-theme/client'
import * as uiTool from '@moarvex/client-ui-tool/client'
import * as uiTrajectory from '@moarvex/client-ui-trajectory/client'
import * as uiWorkspace from '@moarvex/client-ui-workspace/client'
import * as typertRegistry from '@moarvex/typert-registry/client'
import * as liveshare from '../src/client/index.ts'

/** One module-table row: the entry id the Loader creates, and that plugin's client exports. */
export interface ViewerPageRosterRow {
  readonly id: string
  readonly exports: Readonly<Record<string, unknown>>
}

/** Entry id of the module-system bootstrap whose exports the facade hands to the module system. */
export const VIEWER_PAGE_BOOTSTRAP_ID = '@moarvex/client-modules'

/** The viewer page roster; Cordis composes these entries by service injection, so order is irrelevant. */
export const VIEWER_PAGE_ROSTER: readonly ViewerPageRosterRow[] = [
  { id: '@moarvex/typert-registry', exports: typertRegistry },
  { id: '@moarvex/experimental-liveshare', exports: liveshare },
  { id: VIEWER_PAGE_BOOTSTRAP_ID, exports: clientModules },
  { id: '@moarvex/client-connection', exports: clientConnection },
  { id: '@moarvex/api-gateway', exports: apiGateway },
  { id: '@moarvex/api-remote-access', exports: apiRemoteAccess },
  { id: '@moarvex/api-remotes', exports: apiRemotes },
  { id: '@moarvex/api-session-controller', exports: apiSessionController },
  { id: '@moarvex/api-workspace-controller', exports: apiWorkspaceController },
  { id: '@moarvex/client-file-upload', exports: clientFileUpload },
  { id: '@moarvex/client-locale', exports: clientLocale },
  { id: '@moarvex/client-resources', exports: clientResources },
  { id: '@moarvex/client-shortcuts', exports: clientShortcuts },
  { id: '@moarvex/client-ui-renderer', exports: uiRenderer },
  { id: '@moarvex/client-ui-theme', exports: uiTheme },
  { id: '@moarvex/client-ui-settings', exports: uiSettings },
  { id: '@moarvex/client-ui-layout', exports: uiLayout },
  { id: '@moarvex/client-ui-responsive', exports: uiResponsive },
  { id: '@moarvex/client-ui-session', exports: uiSession },
  { id: '@moarvex/client-ui-session-status', exports: uiSessionStatus },
  { id: '@moarvex/client-ui-sidebar', exports: uiSidebar },
  { id: '@moarvex/client-ui-conversation', exports: uiConversation },
  { id: '@moarvex/client-ui-chat', exports: uiChat },
  { id: '@moarvex/client-ui-context-menu', exports: uiContextMenu },
  { id: '@moarvex/client-ui-tool', exports: uiTool },
  { id: '@moarvex/client-ui-attachment', exports: uiAttachment },
  { id: '@moarvex/client-ui-file-drag', exports: uiFileDrag },
  { id: '@moarvex/client-ui-sidebar-right', exports: uiSidebarRight },
  { id: '@moarvex/client-ui-trajectory', exports: uiTrajectory },
  { id: '@moarvex/client-ui-deliverables', exports: uiDeliverables },
  { id: '@moarvex/client-ui-workspace', exports: uiWorkspace },
]
