import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'hyperprompt',
  component: 'AbovePrompt',
  surface: 'desktop',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10 },
} as const

test('Knopf wandelt Entwurf um und sendet', async ($, on) => {
  const sent: string[] = []
  const fills: string[] = []
  on('prompt.read', () => ({ value: { text: 'mach mir ne mod', cursor: 0 } }))
  on('model.complete', () => ({ value: { isAnswered: true, text: '## Ziel\nEine Mod.', usage: {} } }))
  on('ui.status', () => ({ value: undefined }))
  on('ui.toast', () => ({ value: undefined }))
  on('prompt.fill', (_, e) => { fills.push(e.text); return { isFilled: true, text: e.text } })
  on('prompt.submit', (_, e) => { sent.push(e.text); return { text: e.text } })

  const ui = await $.ui.mount(BAND as any)
  await ui.press({ key: 'send' })
  await new Promise(r => setTimeout(r, 50))
  expect(sent).toEqual(['## Ziel\nEine Mod.'])
  expect(fills).toEqual([''])
  await ui.unmount()
})

test('Leerer Entwurf sendet nichts', async ($, on) => {
  const sent: string[] = []
  on('prompt.read', () => ({ value: { text: '  ', cursor: 0 } }))
  on('prompt.submit', (_, e) => { sent.push(e.text); return { text: e.text } })
  const ui = await $.ui.mount(BAND as any)
  await ui.press({ key: 'send' })
  await new Promise(r => setTimeout(r, 20))
  expect(sent).toEqual([])
  await ui.unmount()
})
