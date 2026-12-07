# md-preview

A Claude Code mod: a side panel showing the Markdown file Claude most recently wrote or edited, rendered as a preview. If the file is inside an Obsidian vault (any parent folder contains `.obsidian/`), the panel has an **Open in Obsidian** button.

The button uses the macOS `open` command. The panel follows Claude's Write and Edit tools only, not edits made by shell commands or MCP servers.

## Install

At the prompt of a terminal session:

```
/plugin install md-preview --marketplace gdouglas/md-preview
```

Answer `y` to add the marketplace, then choose a scope (the user scope covers every session).

From a shell:

```
claude plugin install md-preview --marketplace gdouglas/md-preview
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `gdouglas/md-preview`, then Add plugin.
