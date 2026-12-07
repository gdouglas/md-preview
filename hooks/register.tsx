import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Preview } from '../types'

const PANE = { id: 'md-preview', title: 'Markdown preview' }
// One drawing holds 100,000 characters in all.
const MAX_CHARS = 90_000

const latest = atom({ plugin: 'md-preview', key: 'latest' } as const, null, {
  shape: 'preview-1',
})

const isInVault = async ($: EngineInterface, path: string) => {
  let dir = path
  while (dir.includes('/')) {
    dir = dir.slice(0, dir.lastIndexOf('/'))
    if (await $.fs.exists(`${dir}/.obsidian`).catch(() => false)) return true
  }
  return false
}

const show = async ($: EngineInterface, path: string) => {
  const raw = await $.fs.read(path)
  const text = raw
    .slice(0, MAX_CHARS)
    // Markdown refuses control characters other than tab and newline.
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, '')
  const preview: Preview = { path, text, isInVault: await isInVault($, path) }
  await update($, latest, () => preview)
  void $.ui.open(PANE)
}

export const register: Register = on => {
  on('session.start', ($, e, next) => {
    void $.ui.open(PANE)
    return next(e)
  })

  on('tool.call', { tool: ['Write', 'Edit'] }, async ($, e, next) => {
    const ran = await next(e)
    const path = e.file_path
    if (ran.deny === undefined && !ran.isError && /\.md$/i.test(path)) {
      // A preview that fails must never fail the edit.
      await show($, path).catch(err => $.ui.log(`md-preview: ${err}`, { to: 'debug' }))
    }
    return ran
  })

  on('ui.render', { component: 'Pane', requestId: PANE.id }, async ($, e) => {
    const { Box, Text, Button, Markdown } = $.ui.resolve(e)
    const file = await read($, latest)
    if (file === null) return <Text dimColor>No Markdown file edited yet.</Text>

    const open = async () => {
      const url = `obsidian://open?path=${encodeURIComponent(file.path)}`
      const { exitCode, stderr } = await $.process.run(['open', url])
      if (exitCode !== 0) $.ui.toast(`Could not open Obsidian: ${stderr}`)
    }

    return (
      <Box flexDirection="column" gap={1}>
        <Text dimColor>{file.path}</Text>
        {file.isInVault && <Button key="obsidian" label="Open in Obsidian" onPress={open} />}
        <Markdown text={file.text} />
      </Box>
    )
  })
}
