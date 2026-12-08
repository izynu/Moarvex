/**
 * The local environment provider as a fixture plugin. A profile row finds a bare package name only through the moa
 * installation's dependency graph, which reaches `moa-environment` and `tool-environment` through the Environment
 * bundle but not `environment-local`; this file imports it from this package's development dependencies.
 */
export * from '@moarvex/environment-local'
