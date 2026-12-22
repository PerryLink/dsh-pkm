# Configuration — dsh-pkm (`perrylink-pkm-sync`)

This document describes the configuration schema and registered tools for `dsh-pkm` (Cordis Row ID: `perrylink-pkm-sync`).

## Profile Configuration (`cordis.patch.yml`)

```yaml
- insert:
    - id: perrylink-pkm-sync
      name: 'dsh-pkm'
      config:
        enabled: true
        readOnly: true
        requireOptimisticLock: true
        maxSummaryBytes: 8192
```

## Parameters

| Key | Type | Default | Description |
|---|---|---|---|
| `enabled` | `boolean` | `true` | Enable or disable the multi-PKM vault bridge. |
| `readOnly` | `boolean` | `true` | Exposes only the 4 read/preview tools (`pkm_list_vaults`, `pkm_search_notes`, `pkm_read_note`, `pkm_preview_patch`) and blocks write tools at `tools/pre-execute`. |
| `requireOptimisticLock` | `boolean` | `true` | Enforces `sha256` + `mtimeMs` optimistic locking on every patch write; conflicting edits are rejected and saved to a `.conflict.md` branch rather than overwriting the note. |
| `maxSummaryBytes` | `number` | `8192` | Maximum byte budget for note excerpts and search summaries returned to the model. |

## Registered Tools

| Tool | Default Visibility (`readOnly: true`) | Purpose |
|---|---|---|
| `pkm_list_vaults` | Exposed | List configured Obsidian, SiYuan, Logseq, and Notion vaults. |
| `pkm_search_notes` | Exposed | Search notes, frontmatter, and `[[Wikilinks]]` inside configured vaults. |
| `pkm_read_note` | Exposed | Read a note with its current `sha256` and `mtimeMs` optimistic-lock token. |
| `pkm_preview_patch` | Exposed | Generate a Unified Diff preview before any write operation. |
| `pkm_apply_patch` | Hidden (write mode + approval) | Apply an optimistic-locked Unified Diff patch (writing `.conflict.md` on conflict) after Fail-Closed `ctx.approval`. |
| `pkm_sync_backlinks` | Hidden (write mode + approval) | Synchronize `[[Wikilink]]` backlinks across a vault after Fail-Closed `ctx.approval`. |
