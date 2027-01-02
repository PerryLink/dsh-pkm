<div align="center">

# dsh-pkm

**Multi-PKM vault bridge (Obsidian, SiYuan, Logseq, Notion) for DSH: optimistic-lock diff patching, `.conflict.md` safety, and wikilink sync**

> Built for Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-pkm-sync`

[简体中文](README.md) · **English** · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Highlights

- **Read-Only Default & Unified Diff Preview**: Defaults to `readOnly: true`, exposing only 4 read/preview tools while blocking writes at `tools/pre-execute`.
- **Optimistic Locking & `.conflict.md` Branch Safety**: `requireOptimisticLock: true` validates `sha256` and `mtimeMs` on every write; concurrent external edits are preserved and routed to `.conflict.md` instead of overwriting.
- **Cross-Vault Search & Backlink Sync**: Unifies Obsidian, SiYuan, Logseq, and Notion with frontmatter/`[[Wikilink]]` search and approval-gated backlink sync.
- **Vault Guards & Bounded Summaries**: Enforces `realpath` vault boundaries and caps model-facing excerpts at `maxSummaryBytes` (`8192` bytes).

## Quick Start

Install the plugin into your DSH profile:

```bash
dsh plugin --profile <name> add dsh-pkm
```

Out of the box in read-only mode, use `pkm_list_vaults`, `pkm_search_notes`, `pkm_read_note`, and `pkm_preview_patch`.

## Built-in Tools

| Tool | Default (`readOnly: true`) | Purpose |
| --- | --- | --- |
| `pkm_list_vaults` | Exposed | List configured Obsidian, SiYuan, Logseq, and Notion vaults. |
| `pkm_search_notes` | Exposed | Search notes, frontmatter, and `[[Wikilinks]]` inside configured vaults. |
| `pkm_read_note` | Exposed | Read a note along with its current `sha256` and `mtimeMs` lock token. |
| `pkm_preview_patch` | Exposed | Generate a Unified Diff preview prior to any write operation. |
| `pkm_apply_patch` | Hidden (write mode + approval) | Apply an optimistic-locked patch (writing `.conflict.md` on conflict) after Fail-Closed `ctx.approval`. |
| `pkm_sync_backlinks` | Hidden (write mode + approval) | Synchronize `[[Wikilink]]` backlinks across a vault after Fail-Closed `ctx.approval`. |

## Configuration

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Enable or disable the `dsh-pkm` plugin. |
| `readOnly` | `boolean` | `true` | Exposes only the 4 read/preview tools and blocks write tools at `tools/pre-execute`. |
| `requireOptimisticLock` | `boolean` | `true` | Enforces `sha256` + `mtimeMs` optimistic locking, writing `.conflict.md` on conflict. |
| `maxSummaryBytes` | `number` | `8192` | Maximum byte budget for note excerpts and search summaries returned to the model. |

See [docs/configuration.md](docs/configuration.md) for full details.

## Ecosystem & Security Boundary

- **Credential Isolation & Fail-Closed Writes**: Remote vault credentials resolve via `dsh-keyseam`; any missing or denied approval aborts writes immediately.
- **Vault Boundary Guards**: Strict `realpath` checks prevent symlink traversal outside configured vaults.

## Development & License

```bash
pnpm run check
```

Runs typecheck, build, unit tests, `G1–G8` gates, and 11-language README sync checks. See [docs/MARKET-en.md](docs/MARKET-en.md) and [LICENSE](LICENSE).
