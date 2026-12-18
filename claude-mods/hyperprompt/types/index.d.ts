export type Phase = 'idle' | 'busy'

declare module 'claude-code' {
  interface PluginState {
    hyperprompt: { phase: Phase; lastOriginal: string | null }
  }
}
