/** The official connectors the Connectors tab offers, in display order. */

/** Dictionary prefix of one connector's title and description: its package name without the scope prefix. */
export type ConnectorId = 'feishu' | 'wecom' | 'dingtalk' | 'tencent-meeting' | 'notion' | 'tencent-docs' | 'linear'

/** One official connector bundle. */
export interface Connector {
  /** Dictionary prefix of its title and description. */
  readonly id: ConnectorId
  /** npm package name of its bundle, released with MOA at the same version. */
  readonly packageName: string
}

/** Every official connector, in display order. */
export const CONNECTORS: readonly Connector[] = [
  { id: 'feishu', packageName: '@moarvex/feishu' },
  { id: 'wecom', packageName: '@moarvex/wecom' },
  { id: 'dingtalk', packageName: '@moarvex/dingtalk' },
  { id: 'tencent-meeting', packageName: '@moarvex/tencent-meeting' },
  { id: 'notion', packageName: '@moarvex/notion' },
  { id: 'tencent-docs', packageName: '@moarvex/tencent-docs' },
  { id: 'linear', packageName: '@moarvex/linear' },
]
