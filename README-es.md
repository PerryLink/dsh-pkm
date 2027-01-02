<div align="center">

# dsh-pkm

**Puente multi-PKM (Obsidian, SiYuan, Logseq, Notion) para DSH: parches diff con bloqueo optimista, rama `.conflict.md` y sincronización de wikilinks**

> Diseñado para Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-pkm-sync`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · **Español** · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Aspectos destacados

- **Solo lectura por defecto y vista previa Unified Diff**: `readOnly: true` expone únicamente 4 herramientas de lectura/vista previa y bloquea escrituras en `tools/pre-execute`.
- **Bloqueo optimista y seguridad `.conflict.md`**: `requireOptimisticLock: true` valida `sha256` y `mtimeMs` antes de parchear; si hay edición externa simultánea, crea una rama `.conflict.md` sin sobrescribir la nota original.
- **Búsqueda multibóveda y enlaces inversos**: unifica Obsidian, SiYuan, Logseq y Notion con búsqueda de frontmatter/`[[Wikilinks]]` y sincronización aprobada de backlinks.
- **Guardas de bóveda y resúmenes acotados**: aplica validación `realpath` y limita los extractos a `maxSummaryBytes` (`8192` bytes).

## Inicio rápido

Instala el plugin en tu perfil de DSH:

```bash
dsh plugin --profile <name> add dsh-pkm
```

En el modo solo lectura predeterminado puedes usar `pkm_list_vaults`, `pkm_search_notes`, `pkm_read_note` y `pkm_preview_patch`.

## Herramientas integradas

| Herramienta | Estado predeterminado (`readOnly: true`) | Función |
| --- | --- | --- |
| `pkm_list_vaults` | Expuesta | Lista las bóvedas configuradas de Obsidian, SiYuan, Logseq y Notion. |
| `pkm_search_notes` | Expuesta | Busca notas, frontmatter y `[[Wikilinks]]` en las bóvedas configuradas. |
| `pkm_read_note` | Expuesta | Lee una nota junto con su token de bloqueo optimista (`sha256` y `mtimeMs`). |
| `pkm_preview_patch` | Expuesta | Genera una vista previa Unified Diff antes de cualquier escritura. |
| `pkm_apply_patch` | Oculta (escritura + aprobación) | Aplica un parche con bloqueo optimista (creando `.conflict.md` en conflicto) tras `ctx.approval` Fail-Closed. |
| `pkm_sync_backlinks` | Oculta (escritura + aprobación) | Sincroniza enlaces inversos `[[Wikilink]]` tras `ctx.approval` Fail-Closed. |

## Configuración

| Clave | Tipo | Valor predeterminado | Descripción |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Habilita o deshabilita el plugin `dsh-pkm`. |
| `readOnly` | `boolean` | `true` | Expone solo 4 herramientas de lectura/vista previa y bloquea escrituras en `tools/pre-execute`. |
| `requireOptimisticLock` | `boolean` | `true` | Exige bloqueo optimista `sha256` + `mtimeMs` y escribe `.conflict.md` en caso de conflicto. |
| `maxSummaryBytes` | `number` | `8192` | Límite máximo en bytes de extractos y resúmenes devueltos al modelo. |

Consulta [docs/configuration.md](docs/configuration.md) para más detalles.

## Ecosistema y frontera de seguridad

- **Credenciales aisladas y escrituras Fail-Closed**: credenciales remotas resueltas mediante `dsh-keyseam`; cualquier rechazo de aprobación cancela la escritura.
- **Guardas `realpath`**: impide escapes por enlaces simbólicos fuera de las bóvedas configuradas.

## Desarrollo y licencia

```bash
pnpm run check
```

Ejecuta verificación de tipos, compilación, pruebas, puertas `G1–G8` y sincronización de los 11 README. Ver [docs/MARKET-en.md](docs/MARKET-en.md) y [LICENSE](LICENSE).
