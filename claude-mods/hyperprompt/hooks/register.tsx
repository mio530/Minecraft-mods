import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Phase } from '../types'

const phase = atom({ plugin: 'hyperprompt', key: 'phase' } as const, 'idle' as Phase)
const lastOriginal = atom({ plugin: 'hyperprompt', key: 'lastOriginal' } as const, null as string | null)

const SYSTEM = `Du bist ein Prompt-Engineer. Verwandle die Rohnachricht des Nutzers in einen "Hyperprompt": einen präzisen, vollständigen Prompt, der Claude die bestmögliche Antwort ermöglicht.

Regeln:
- Behalte Absicht, Sprache und alle Fakten des Nutzers exakt bei. Erfinde keine Anforderungen, die dem Original widersprechen.
- Struktur (Markdown-Überschriften, nur wo sinnvoll):
  ## Ziel – was genau erreicht werden soll
  ## Kontext – relevanter Hintergrund aus der Nachricht
  ## Anforderungen – konkrete, überprüfbare Punkte
  ## Vorgehen – sinnvolle Schritte
  ## Ausgabeformat – Form, Länge, Stil der Antwort
  ## Qualitätskriterien – woran eine gute Antwort erkennbar ist
- Wo Infos fehlen: sinnvolle Standardannahmen treffen und als "Annahme:" markieren, statt Rückfragen zu stellen.
- Schreibe aus Sicht des Nutzers an Claude (Du-Form).
- Antworte NUR mit dem fertigen Hyperprompt, ohne Einleitung oder Kommentar.`

type Out = { ok: true; text: string } | { ok: false; why: string }

async function build($: EngineInterface, raw: string): Promise<Out> {
  const r = await $.model.complete({
    model: 'sonnet',
    system: SYSTEM,
    prompt: `Rohnachricht:\n"""\n${raw}\n"""`,
    maxTokens: 2000,
    effort: 'low',
    timeoutMs: 60000,
  })
  if (!r.isAnswered) return { ok: false, why: r.reason }
  const text = r.text.trim()
  return text ? { ok: true, text } : { ok: false, why: 'leere Antwort' }
}

// Kern: Entwurf lesen -> Hyperprompt -> senden oder ins Eingabefeld legen
async function run($: EngineInterface, send: boolean, consent: string, given?: string): Promise<string | undefined> {
  if ((await read($, phase)) === 'busy') return 'Läuft schon…'
  const raw = (given ?? (await $.prompt.read()).text).trim()
  if (!raw) {
    $.ui.toast('Erst eine Nachricht eintippen.')
    return 'Keine Nachricht.'
  }
  await update($, phase, () => 'busy')
  $.ui.status('⚡ Hyperprompt wird erstellt…')
  try {
    const out = await build($, raw)
    if (!out.ok) {
      $.ui.toast(`Hyperprompt fehlgeschlagen: ${out.why}`)
      return `Fehler: ${out.why}`
    }
    await update($, lastOriginal, () => raw)
    if (send) {
      if (!given) await $.prompt.fill({ text: '', mode: 'replace' })
      await $.prompt.submit({ text: out.text, asUser: true, consent })
      $.ui.toast('⚡ Hyperprompt gesendet')
    } else {
      await $.prompt.fill({ text: out.text, mode: 'replace' })
      $.ui.toast('Hyperprompt im Eingabefeld – prüfen & senden')
    }
    return undefined
  } finally {
    await update($, phase, () => 'idle')
    $.ui.status(undefined)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'hyper',
      description: 'Text (oder aktuellen Entwurf) zum Hyperprompt machen und senden',
    })
    await $.command.register({
      name: 'hyper-undo',
      description: 'Letzte Originalnachricht vor dem Hyperprompt ins Eingabefeld zurückholen',
    })
    return next(e)
  })

  on('command.run', { command: 'hyper' }, async ($, e) => {
    const msg = await run($, true, 'Typed /hyper', e.args.trim() || undefined)
    return { text: msg ?? '⚡ Hyperprompt gesendet.' }
  })

  on('command.run', { command: 'hyper-undo' }, async $ => {
    const orig = await read($, lastOriginal)
    if (!orig) return { text: 'Nichts zum Zurückholen.' }
    await $.prompt.fill({ text: orig, mode: 'replace' })
    return { text: 'Original wieder im Eingabefeld.' }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const { Box, Button, Text } = $.ui.resolve(e)
    const busy = (await read($, phase)) === 'busy'

    if (busy) {
      return (
        <Box gap="sm">
          <Text dimColor>⚡ Hyperprompt wird erstellt…</Text>
        </Box>
      )
    }

    return (
      <Box gap="sm" justifyContent="flex-end">
        <Button
          key="preview"
          label="👁 Vorschau"
          variant="secondary"
          onPress={() => void run($, false, 'Pressed Vorschau')}
        />
        <Button
          key="send"
          label="⚡ Hyperprompt"
          variant="primary"
          onPress={() => void run($, true, 'Pressed Hyperprompt')}
        />
      </Box>
    )
  })
}
