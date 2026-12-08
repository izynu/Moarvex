/**
 * Public package manifest and plugin display types, with no runtime exports.
 * @module @moarvex/package-manifest
 */

export type {
  ClientModuleStylesheetDescriptor,
  ClientModuleStyleContext,
  ClientModuleMeta,
  ClientModuleMetaFactory,
  ClientAsyncRequireOptions,
  ClientBundleRequire,
  ClientModuleFactory,
  MoaClientModuleManifest,
} from './client-module.ts'

export type {
  MoaBundleManifest,
  MoaClientManifest,
  MoaEnginesManifest,
  MoaManifest,
  MoaPackageManifest,
  MoaProfileManifest,
  LocalizedText,
  PluginLocalizedMeta,
} from './types.ts'
