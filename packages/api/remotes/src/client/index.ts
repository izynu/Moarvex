/** Platform-neutral assembly of generated Host Remote contributions. */

import type { Context } from '@moarvex/cordis'
import productAnalyticsRemote from '@moarvex/client-product-analytics/remote'
export type {} from '@moarvex/client-product-analytics/remote'
import agentPresetsRemote from '@moarvex/agent-preset-registry/remote'
import userQuestionsRemote from '@moarvex/user-questions/remote'
import commandsRemote from '@moarvex/commands/remote'
import agentTeamsRemote from '@moarvex/agent-team/remote'
export type {} from '@moarvex/agent-team/remote'
import accountRemote from '@moarvex/deepseek-account/remote'
import settingsControllerRemote from '@moarvex/api-settings-controller/remote'
import officeKitRemote from '@moarvex/office-kit/remote'
import goalsRemote from '@moarvex/goal/remote'
import scheduleRemote from '@moarvex/schedule/remote'
import llmRemote from '@moarvex/llm/remote'
import dynamicRemote from '@moarvex/cordis-host-runner/remote'
import pluginManagerRemote from '@moarvex/plugin-manager/remote'
import mcpManagerRemote from '@moarvex/mcp-manager/remote'
import toolResultsRemote from '@moarvex/client-ui-trajectory/remote'
import pluginRegistryProbeRemote from '@moarvex/client-ui-plugin-manager/remote'
import connectorAccountsRemote from '@moarvex/client-ui-connector-account/remote'
import pluginMarketRemote from '@moarvex/plugin-market/remote'
import actionCardsRemote from '@moarvex/action-cards/remote'
import pluginRecommendationsRemote from '@moarvex/plugin-recommendations/remote'
import pluginInventoryRemote from '@moarvex/host-plugin-inventory/remote'
import messageFeedbackRemote from '@moarvex/message-feedback/remote'
import permissionPresetsRemote from '@moarvex/permission-presets/remote'
import sessionFeedbackRemote from '@moarvex/command-feedback/remote'
import fileUploadsRemote from '@moarvex/client-file-upload/remote'
import fileReferencesRemote from '@moarvex/file-reference/remote'
import sessionReferencesRemote from '@moarvex/session-reference/remote'
import subagentsRemote from '@moarvex/subagent/remote'
import sessionStatusRemote from '@moarvex/client-ui-session-status/remote'
export type {} from '@moarvex/client-ui-session-status/remote'
import sessionRemote from '@moarvex/api-session-controller/remote'
import jobRemote from '@moarvex/api-job-controller/remote'
import workspaceRemote from '@moarvex/api-workspace-controller/remote'
import terminalRemote from '@moarvex/api-terminal-controller/remote'
import workspaceFilesRemote from '@moarvex/api-workspace-files/remote'
import webRemote from '@moarvex/web/remote'
import type { ClientRemote } from '@moarvex/api-gateway/client'

export type { ClientRemote } from '@moarvex/api-gateway/client'
export type {
  BundleDetail, BundleInfo, BundleRowInfo, ChangeResult, IncompatiblePlugin, InspectOptions, InstallBundleOptions, InstallSpecKind,
  ManagementError, PackageResult,
  PluginChange, PluginEntryId, PluginInfo, PluginInspectProblem, PluginInstallCancellation, PluginInstallFailureKind,
  PluginInstallLogChunk, PluginInstallProgress, PluginInstallRequestId, PluginRegistries, PluginSpecInspection,
  PluginUpdateProgress, PluginUpdateResult, PluginUpdateStep, PluginVersion, PluginVersionList, RegistryAttempt,
  ReadOnlyReason, Registry, RestartReason,
} from '@moarvex/plugin-manager/types'
export type { McpManagedServerStatus, McpManagedServerView } from '@moarvex/mcp-manager/types'
export type {} from '@moarvex/plugin-manager/remote'
export type {} from '@moarvex/mcp-manager/remote'
export type {} from '@moarvex/client-ui-plugin-manager/remote'
export type {} from '@moarvex/client-ui-connector-account/remote'
export type {} from '@moarvex/client-ui-trajectory/remote'
export type {} from '@moarvex/plugin-market/remote'
export type {} from '@moarvex/action-cards/remote'
export type {} from '@moarvex/plugin-recommendations/remote'
export type {
  MarketCompatibility, MarketIndexSummary, MarketInstallation, MarketInstallationStatus, MarketListingEntry, MarketListingVersion,
  MarketQuery, MarketSearchResult, MarketSort, PluginDetail, PluginDetailDocumentId, PluginDetailOrigin,
} from '@moarvex/plugin-market/types'
export type { PluginInventorySnapshot } from '@moarvex/host-plugin-inventory/types'
export type {} from '@moarvex/agent-preset-registry/remote'
export type {} from '@moarvex/user-questions/remote'
export type {} from '@moarvex/commands/remote'
export type {} from '@moarvex/web/remote'
export type {} from '@moarvex/api-settings-controller/remote'
export type {} from '@moarvex/deepseek-account/remote'
export type {} from '@moarvex/goal/remote'
export type {} from '@moarvex/schedule/remote'
export type {} from '@moarvex/office-kit/remote'
export type {} from '@moarvex/llm/remote'
export type {} from '@moarvex/host-plugin-inventory/remote'
export type {} from '@moarvex/message-feedback/remote'
export type {} from '@moarvex/permission-presets/remote'
export type {} from '@moarvex/command-feedback/remote'
export type {} from '@moarvex/client-file-upload/remote'
export type {} from '@moarvex/file-reference/remote'
export type {} from '@moarvex/session-reference/remote'
export type {} from '@moarvex/subagent/remote'
export type * from '@moarvex/subagent/client'
export type {} from '@moarvex/api-session-controller/remote'
export type * from '@moarvex/api-session-controller/types'
export type {} from '@moarvex/api-job-controller/remote'
export type * from '@moarvex/api-job-controller/types'
export type {} from '@moarvex/api-workspace-controller/remote'
export type * from '@moarvex/api-workspace-controller/types'
export type {} from '@moarvex/api-workspace-files/remote'
export type * from '@moarvex/api-workspace-files/types'
export type {} from '@moarvex/api-terminal-controller/remote'
export type * from '@moarvex/api-terminal-controller/types'
// The forwarded-event allowlist's selection seat: without it in the consumer's
// compilation face `TypertRemoteEvent` is `never` and every `$on` call fails.
export type { ApiRemoteForwardedEvent } from '../types.ts'
// The owner packages' client-safe `./types` exports supply the `Events`
// signatures `$on` hands to a listener, so a consumer reads the very
// declaration the Host emits rather than a flattened restatement of it.
export type {} from '@moarvex/commands/types'
export type {} from '@moarvex/web/types'
export type {} from '@moarvex/cordis-host-runner/types'
export type {} from '@moarvex/credentials/types'
export type {} from '@moarvex/llm/types'
export type {} from '@moarvex/agent-preset-registry/types'
export type {} from '@moarvex/permission-presets/types'
export type {} from '@moarvex/settings/types'
export type {} from '@moarvex/user-approval/types'
export type {} from '@moarvex/user-questions/types'
export type {} from '@moarvex/api-session-controller/types'

/**
 * The carrier's Client-facing types, re-exported so a business package names one
 * assembly package instead of both this facade and the Connection plugin. Type-only:
 * the carrier's runtime values stay behind their own module edge.
 */
export type {
  ConnectionHandle, ConnectionSinks, ContentBlock,
  MessageId,
  RpcId, RpcRequest, RpcResponse, RpcResult, SessionId,
  StreamChunk,
} from '@moarvex/client-connection/client'
export type {} from '@moarvex/api-gateway/client'
export type {} from '@moarvex/cordis-host-runner/remote'

// The payload vocabulary of the selected namespaces, re-exported so a Client
// contribution can name what it sends and receives without importing a Host
// package: this assembly is the one place both planes legitimately meet.
export type {
  ApprovalRequestId,
  CordisHalfState,
  CordisDynamicPackageId,
  CordisDynamicPluginId,
  CordisDynamicPluginRunId,
  CordisDynamicRunMode,
  CordisInspectMethodManifest,
  CordisInspectPlatform,
  CordisInspectProviderManifest,
  CordisInspectProviderView,
  CordisInspectQueryRequest,
  CordisInspectQueryResolution,
  CordisInspectQueryResolved,
  CordisInspectRequestId,
  CordisInspectResolveAck,
  CordisRunDiagnostic,
  CordisRunStatus,
  DynamicCordisClientSource,
  DynamicCordisHostHalfResult,
  DynamicCordisInventoryRow,
  DynamicCordisInvokeResult,
  DynamicCordisPackage,
  DynamicCordisRequestResolved,
  DynamicCordisResolveAck,
  DynamicCordisRetracted,
  DynamicCordisRunRequest,
  DynamicCordisRunResolution,
  DynamicCordisRunAttempt,
  DynamicCordisRunResponse,
  DynamicCordisStopResponse,
  DynamicCordisUndefineReceipt,
  RequestRunOutcome,
} from '@moarvex/cordis-host-runner/types'
// Credential state vocabulary for the credentials namespace (values never ride it).
export type { CredentialInfo } from '@moarvex/credentials/types'
// Redacted namespace vocabulary for the settings namespace (secrets never ride
// it). It travels with its seam, whose `./types` the Client face already reads.
export type {
  SettingsDescribeValue, SettingsNamespaceView, SettingsPathOpView, SettingsSecretView,
} from '@moarvex/settings/types'
// Provider registry and discovery vocabulary for the llm namespace.
export type {
  LlmConfigurableProvider, LlmDiscoveredModel,
  LlmModelDiscoveryRequest, LlmNativeAuth, LlmProviderInfo,
} from '@moarvex/llm/types'
// Reference-discovery result vocabulary for the fileReferences and
// sessionReferenceResolver namespaces.
export type { FileReferenceCandidate } from '@moarvex/file-reference/types'
export type { SessionReferenceMentionCandidate } from '@moarvex/session-reference/types'

// The Remote failure vocabulary, re-exported so business packages keep naming
// this assembly alone. Types only: a value export would make spec imports load
// this module's owner /remote artifacts; specs take RemoteError from
// moa-client-test-runtime instead.
export type {
  RemoteErrorCode, RemoteErrorDetailsMap, RemoteFailure, RemoteResult,
} from '@moarvex/typert-protocol'
export type { RemoteHostFacts } from '@moarvex/api-gateway/client'

declare module '@moarvex/cordis' {
  interface Context {
    /** Generated Remote namespaces selected by this Client assembly. */
    remote: ClientRemote
  }
}

/** Required service: the typed Client Remote contribution mount. */
export const inject = ['remote']

/**
 * Mount the Host capabilities explicitly selected for this Client assembly.
 * @param ctx - Client Cordis root carrying the typed API service.
 * @returns disposer after every selected Remote namespace is ready.
 */
export async function apply(ctx: Context): Promise<() => Promise<void>> {
  const disposers: Array<() => Promise<void>> = []
  try {
    for (const contribution of [
      productAnalyticsRemote, agentPresetsRemote, commandsRemote, agentTeamsRemote, settingsControllerRemote, accountRemote,
      goalsRemote, llmRemote, dynamicRemote, scheduleRemote,
      pluginInventoryRemote, pluginManagerRemote, mcpManagerRemote, pluginMarketRemote, pluginRegistryProbeRemote,
      connectorAccountsRemote,
      toolResultsRemote,
      messageFeedbackRemote, sessionFeedbackRemote,
      fileUploadsRemote, fileReferencesRemote, sessionReferencesRemote,
      permissionPresetsRemote, subagentsRemote, sessionRemote, sessionStatusRemote, jobRemote,
      workspaceRemote, workspaceFilesRemote, terminalRemote,
      officeKitRemote, userQuestionsRemote, webRemote, actionCardsRemote, pluginRecommendationsRemote,
    ]) {
      disposers.push(await ctx.remote.$mount(contribution))
    }
  } catch (error) {
    for (const dispose of disposers.reverse()) await dispose()
    throw error
  }
  // Unwound in reverse mount order, so a namespace never outlives one mounted
  // after it.
  return async () => {
    for (const dispose of disposers.reverse()) await dispose()
  }
}
