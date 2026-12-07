export type Preview = { path: string; text: string; isInVault: boolean }

declare module 'claude-code' {
  interface PluginState {
    'md-preview': { latest: Shaped<Preview | null> }
  }
}
