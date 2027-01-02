<div align="center">

# dsh-pkm

**Multi-PKM-Vault-Bridge (Obsidian, SiYuan, Logseq, Notion) für DSH: Optimistic-Lock-Diff-Patching, `.conflict.md`-Schutz & Wikilink-Sync**

> Entwickelt für Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-pkm-sync`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · **Deutsch** · [Русский](README-ru.md)

</div>

## Highlights

- **Standardmäßig schreibgeschützt & Unified-Diff-Vorschau**: `readOnly: true` exponiert nur 4 Lese-/Vorschau-Werkzeuge und blockiert Schreibzugriffe in `tools/pre-execute`.
- **Optimistisches Locking & `.conflict.md`-Schutz**: `requireOptimisticLock: true` prüft `sha256` und `mtimeMs`; bei paralleler Änderung wird statt Überschreiben eine `.conflict.md`-Datei erzeugt.
- **Vault-übergreifende Suche & Backlinks**: Vereint Obsidian, SiYuan, Logseq und Notion inkl. Frontmatter/`[[Wikilinks]]`-Suche und freigabepflichtigem Backlink-Sync.
- **Vault-Grenzen & begrenzte Auszüge**: Erzwingt `realpath`-Prüfungen und begrenzt Auszüge auf `maxSummaryBytes` (`8192` Bytes).

## Schnellstart

Installiere das Plugin in deinem DSH-Profil:

```bash
dsh plugin --profile <name> add dsh-pkm
```

Im Schreibschutzmodus stehen `pkm_list_vaults`, `pkm_search_notes`, `pkm_read_note` und `pkm_preview_patch` sofort bereit.

## Enthaltene Werkzeuge

| Werkzeug | Standard (`readOnly: true`) | Zweck |
| --- | --- | --- |
| `pkm_list_vaults` | Aktiv | Listet konfigurierte Obsidian-, SiYuan-, Logseq- und Notion-Vaults auf. |
| `pkm_search_notes` | Aktiv | Durchsucht Notizen, Frontmatter und `[[Wikilinks]]`. |
| `pkm_read_note` | Aktiv | Liest eine Notiz samt aktuellem `sha256`- und `mtimeMs`-Lock-Token. |
| `pkm_preview_patch` | Aktiv | Erzeugt vor jedem Schreibvorgang eine Unified-Diff-Vorschau. |
| `pkm_apply_patch` | Verborgen (Schreibmodus + Freigabe) | Wendet einen Optimistic-Lock-Patch an (bei Konflikt `.conflict.md`) nach Fail-Closed `ctx.approval`. |
| `pkm_sync_backlinks` | Verborgen (Schreibmodus + Freigabe) | Synchronisiert `[[Wikilink]]`-Backlinks nach Fail-Closed `ctx.approval`. |

## Konfiguration

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Aktiviert oder deaktiviert das Plugin `dsh-pkm`. |
| `readOnly` | `boolean` | `true` | Exponiert nur 4 Lese-/Vorschau-Werkzeuge und blockiert Schreibzugriffe in `tools/pre-execute`. |
| `requireOptimisticLock` | `boolean` | `true` | Erzwingt `sha256` + `mtimeMs` Optimistic Locking und schreibt bei Konflikt `.conflict.md`. |
| `maxSummaryBytes` | `number` | `8192` | Maximales Byte-Budget für an das Modell gelieferte Notizauszüge. |

Siehe [docs/configuration.md](docs/configuration.md) für Details.

## Ökosystem & Sicherheitsgrenze

- **Zugangsdaten-Isolation & Fail-Closed**: Remote-Vault-Zugangsdaten über `dsh-keyseam`; fehlende oder abgelehnte Freigaben brechen Schreibvorgänge sofort ab.
- **`realpath`-Vault-Schutz**: Verhindert Symlink-Ausbrüche aus konfigurierten Vaults.

## Entwicklung & Lizenz

```bash
pnpm run check
```

Führt Typprüfung, Build, Tests, `G1–G8`-Gates und die Synchronisationsprüfung aller 11 README-Dateien aus. Siehe [docs/MARKET-en.md](docs/MARKET-en.md) und [LICENSE](LICENSE).
