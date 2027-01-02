# PKM Sync (dsh-pkm)

`dsh-pkm` is a **multi-PKM vault bridge** for Digital Staff Hub (DSH) covering Obsidian, SiYuan, Logseq, and Notion (Cordis ID `perrylink-pkm-sync`). It combines Unified Diff previews, `sha256` + `mtimeMs` optimistic locking, and `.conflict.md` conflict branches so agents never silently overwrite notes you are editing.

## Key Capabilities

- **Read-Only & Preview First**: Defaults to `readOnly: true`, exposing only `pkm_list_vaults`, `pkm_search_notes`, `pkm_read_note`, and `pkm_preview_patch` while blocking writes at `tools/pre-execute`.
- **Optimistic Locking & `.conflict.md` Safety**: `requireOptimisticLock: true` validates `sha256` and `mtimeMs` before patching; concurrent edits are never overwritten and are routed to a `.conflict.md` branch.
- **Wikilink Backlinks & Vault Guards**: Supports `[[Wikilink]]` search and backlink synchronization (under write mode + Fail-Closed `ctx.approval`) with `realpath` vault boundary checks.
- **Bounded Excerpts & Secret Isolation**: Caps excerpts at `maxSummaryBytes` (`8192` bytes) and resolves remote vault credentials via `dsh-keyseam`.

## Ideal For

- Knowledge workers searching Obsidian, SiYuan, Logseq, or Notion vaults and applying reviewed diff patches safely.
- Teams maintaining wikilink graphs with strict concurrency protection.

## Quick Install

```bash
dsh plugin --profile <name> add dsh-pkm
```

Start immediately in read-only mode with `pkm_list_vaults`, `pkm_search_notes`, `pkm_read_note`, and `pkm_preview_patch`.
