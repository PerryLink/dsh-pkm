# dsh-pkm

[简体中文](README.md) · [English](README-en.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

English | [简体中文](README-zh.md)

**Multi-PKM vault bridge (Obsidian, SiYuan, Logseq, Notion) for DeepSeek Harness — optimistic-lock `sha256` + `mtimeMs` Unified Diff patching, `.conflict.md` branch safety, wikilink backlink sync, and `realpath` vault guards.**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies
<!-- /automd:compat -->

## Overview

`dsh-pkm` connects DeepSeek Harness to Obsidian (Markdown + Frontmatter + `[[Wikilinks]]`), SiYuan, Logseq, and Notion vaults without ever performing blind full-file overwrites. Every note read captures both `sha256` and `mtimeMs`, every write requires a Unified Diff preview (`pkm_preview_patch`) and optimistic-lock verification, and concurrent external edits are preserved safely by writing a `.conflict.md` branch instead of clobbering user notes.

## Quick Start

Install the plugin and add its profile patch (`cordis.patch.yml`):

```bash
dsh plugin --profile <name> add dsh-pkm
```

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

Use `pkm_list_vaults`, `pkm_search_notes`, `pkm_read_note`, and `pkm_preview_patch` in default read-only mode (for example, ask in chat: *"Call `pkm_list_vaults` and search my vault for recent meeting notes"*); enable write mode (`readOnly: false`) when you want approval-gated patch application and backlink synchronization.

> **Backend note**: Obsidian, Logseq, and local SiYuan vaults work offline with zero credentials; Notion sync requires configuring API credentials via `dsh-keyseam`.

## Core Capabilities

- **Four PKM ecosystems**: Supports Obsidian (Markdown + Frontmatter + `[[Wikilinks]]`), SiYuan, Logseq, and Notion behind a unified tool interface.
- **Optimistic-lock Unified Diff patching**: Rejects blind full-file overwrites; `pkm_read_note` records `sha256` + `mtimeMs`, `pkm_preview_patch` renders a Unified Diff, and `pkm_apply_patch` writes a `.conflict.md` branch if the note changed on disk.
- **Vault `realpath` confinement**: Canonicalizes every note path via `realpath` so reads and writes stay strictly inside configured vault roots.
- **Three-layer read-only protection**: Defaults to `readOnly: true`, exposing only 4 read/preview tools while gating `pkm_apply_patch` and `pkm_sync_backlinks` behind write mode and Fail-Closed `ctx.approval`.

## How It Works

When reading a note, `pkm_read_note` returns the bounded content along with its `sha256` digest and `mtimeMs`. Before modifying any note, `pkm_preview_patch` computes a Unified Diff preview. When `pkm_apply_patch` runs (in write mode after Fail-Closed `ctx.approval`), it re-checks `sha256` and `mtimeMs`; if an external edit occurred in the meantime, it refuses to overwrite and writes the proposed change to a sibling `.conflict.md` file.

## Commands, Tools & UI

| Tool | Default Visibility (`readOnly: true`) | Purpose |
|---|---|---|
| `pkm_list_vaults` | Exposed | List configured Obsidian, SiYuan, Logseq, and Notion vaults |
| `pkm_search_notes` | Exposed | Search note titles, frontmatter, and `[[Wikilinks]]` |
| `pkm_read_note` | Exposed | Read a note with its `sha256` and `mtimeMs` optimistic-lock token |
| `pkm_preview_patch` | Exposed | Preview a Unified Diff patch without mutating disk state |
| `pkm_apply_patch` | Hidden (write mode + approval) | Apply an optimistic-locked patch (or write `.conflict.md` on conflict) |
| `pkm_sync_backlinks` | Hidden (write mode + approval) | Synchronize `[[Wikilink]]` backlinks across a vault after approval |

## Configuration

Configurable options are `enabled` (`true`), `readOnly` (`true`), `requireOptimisticLock` (`true`), and `maxSummaryBytes` (`8192`). See [docs/configuration.md](docs/configuration.md) for the complete schema.

## Security Boundaries, Permissions & Known Limitations

- **No blind full-file overwrites**: Writes require Unified Diff preview and `sha256` + `mtimeMs` optimistic-lock checks; conflicts generate `.conflict.md` instead of losing edits.
- **Realpath vault guard**: Blocks symlink or `..` traversal outside configured vault root directories.
- **Three-layer read-only default**: Hides `pkm_apply_patch` and `pkm_sync_backlinks` in `readOnly: true` mode and enforces Fail-Closed `ctx.approval` in write mode.
- **Credential isolation**: Remote Notion/SiYuan tokens are injected via `dsh-keyseam` (`perrylinkSecret`).

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Peer dependencies**: `@deepseek-ai/cordis ^4.2.1`, `@deepseek-ai/dsh-tools >=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`
- **Runtime dependencies**: None (zero dependencies)

## Extensions & Advanced Usage

- **Pair with `dsh-keyseam`**: Keep Notion or SiYuan API tokens isolated in host memory.
- **Pair with `dsh-cronkit`**: Run periodic backlink checks or note summaries within strict daily budget limits.

## FAQ

**What happens if I edit a note in Obsidian while the agent is preparing a patch?**
`pkm_apply_patch` detects the `sha256`/`mtimeMs` mismatch, refuses to overwrite your edit, and saves the agent's proposed changes to a `.conflict.md` file for manual merge.

**How many tools are exposed in default read-only mode?**
4 tools (`pkm_list_vaults`, `pkm_search_notes`, `pkm_read_note`, `pkm_preview_patch`). You can preview diffs safely without enabling writes.

**Can `dsh-pkm` access files outside my vault directory?**
No. Every path is resolved via `realpath` and verified to remain inside configured vault roots.

## Ecosystem & Interoperability

`dsh-pkm` (`perrylink-pkm-sync`) works with `dsh-keyseam` and `dsh-cronkit` as part of the PerryLink Wave 2 bridge suite. Browse the full catalog in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the [Apache-2.0](LICENSE) license.

<!-- automd:footer -->
<!-- /automd:footer -->
