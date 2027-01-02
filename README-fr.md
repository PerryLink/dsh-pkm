<div align="center">

# dsh-pkm

**Passerelle multi-PKM (Obsidian, SiYuan, Logseq, Notion) pour DSH : patchs diff à verrou optimiste, sécurité `.conflict.md` et synchro wikilinks**

> Conçu pour Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-pkm-sync`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · **Français** · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Points forts

- **Lecture seule par défaut et aperçu Unified Diff** : `readOnly: true` n'expose que 4 outils de lecture/aperçu et bloque les écritures dans `tools/pre-execute`.
- **Verrouillage optimiste et branche `.conflict.md`** : `requireOptimisticLock: true` vérifie `sha256` et `mtimeMs` avant d'appliquer un patch ; en cas d'édition concurrente, le changement est écrit dans `.conflict.md` sans écraser la note.
- **Recherche multi-coffres et rétroliens** : unifie Obsidian, SiYuan, Logseq et Notion avec recherche frontmatter/`[[Wikilinks]]` et synchro de rétroliens sous approbation.
- **Gardes de coffre et résumés bornés** : applique `realpath` et plafonne les extraits à `maxSummaryBytes` (`8192` octets).

## Démarrage rapide

Installez le plugin dans votre profil DSH :

```bash
dsh plugin --profile <name> add dsh-pkm
```

En mode lecture seule par défaut, utilisez `pkm_list_vaults`, `pkm_search_notes`, `pkm_read_note` et `pkm_preview_patch`.

## Outils fournis

| Outil | État par défaut (`readOnly: true`) | Rôle |
| --- | --- | --- |
| `pkm_list_vaults` | Exposé | Liste les coffres configurés Obsidian, SiYuan, Logseq et Notion. |
| `pkm_search_notes` | Exposé | Recherche notes, frontmatter et `[[Wikilinks]]` dans les coffres. |
| `pkm_read_note` | Exposé | Lit une note avec son jeton de verrou optimiste (`sha256` et `mtimeMs`). |
| `pkm_preview_patch` | Exposé | Génère un aperçu Unified Diff avant toute écriture. |
| `pkm_apply_patch` | Masqué (écriture + approbation) | Applique un patch à verrou optimiste (`.conflict.md` en cas de conflit) après `ctx.approval` Fail-Closed. |
| `pkm_sync_backlinks` | Masqué (écriture + approbation) | Synchronise les rétroliens `[[Wikilink]]` après `ctx.approval` Fail-Closed. |

## Configuration

| Clé | Type | Valeur par défaut | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Active ou désactive le plugin `dsh-pkm`. |
| `readOnly` | `boolean` | `true` | N'expose que 4 outils de lecture/aperçu et bloque les écritures dans `tools/pre-execute`. |
| `requireOptimisticLock` | `boolean` | `true` | Impose le verrou optimiste `sha256` + `mtimeMs` et crée `.conflict.md` en cas de conflit. |
| `maxSummaryBytes` | `number` | `8192` | Plafond en octets des extraits et résumés renvoyés au modèle. |

Voir [docs/configuration.md](docs/configuration.md) pour tous les paramètres.

## Écosystème et frontière de sécurité

- **Identifiants isolés et écritures Fail-Closed** : identifiants distants via `dsh-keyseam` ; tout refus d'approbation annule l'écriture.
- **Gardes `realpath`** : empêche toute évasion par lien symbolique hors des coffres configurés.

## Développement et licence

```bash
pnpm run check
```

Exécute la vérification des types, le build, les tests, les portes `G1–G8` et la synchronisation des 11 README. Voir [docs/MARKET-en.md](docs/MARKET-en.md) et [LICENSE](LICENSE).
