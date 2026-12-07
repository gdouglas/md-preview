import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'md-preview',
  component: 'Pane',
  requestId: 'md-preview',
  surface: 'desktop',
  props: {
    title: 'Markdown preview',
    isFocused: false,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

test('empty, vault file, then file outside a vault', async ($, on) => {
  const ran: string[][] = []
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('tool.call', () => ({ result: {} }))
  on('fs.read', (_, e) => ({ value: `# Body of ${e.path}` }))
  on('fs.exists', (_, e) => ({ value: e.path === '/vault/.obsidian' }))
  on('process.run', (_, e) => {
    ran.push([...e.argv])
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })

  const ui = await $.ui.mount(PANE)
  expect((await ui.find({ type: 'Text' }))?.text).toBe('No Markdown file edited yet.')

  await $.tool.call({ tool: 'Edit', file_path: '/vault/a/My note & é.md', old_string: 'a', new_string: 'b' })
  expect((await ui.find({ type: 'Markdown' }))?.text).toBe('# Body of /vault/a/My note & é.md')
  await ui.press({ key: 'obsidian' })
  expect(ran[0]).toEqual(['open', 'obsidian://open?path=%2Fvault%2Fa%2FMy%20note%20%26%20%C3%A9.md'])

  await $.tool.call({ tool: 'Write', file_path: '/vault/x.ts', content: '' })
  expect((await ui.find({ type: 'Markdown' }))?.text).toBe('# Body of /vault/a/My note & é.md')

  await $.tool.call({ tool: 'Write', file_path: '/other/b.md', content: '' })
  expect((await ui.find({ type: 'Markdown' }))?.text).toBe('# Body of /other/b.md')
  expect(await ui.find({ key: 'obsidian' })).toBe(undefined)
  await ui.unmount()
})
