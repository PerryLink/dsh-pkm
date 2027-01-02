<div align="center">

# dsh-pkm

**Ponte multi-PKM (Obsidian, SiYuan, Logseq, Notion) para DSH: patches diff com bloqueio otimista, segurança `.conflict.md` e sincronização de wikilinks**

> Desenvolvido para Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-pkm-sync`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · **Português** · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Destaques

- **Somente leitura por padrão e prévia Unified Diff**: `readOnly: true` expõe apenas 4 ferramentas de leitura/prévia e bloqueia gravações em `tools/pre-execute`.
- **Bloqueio otimista e ramo `.conflict.md`**: `requireOptimisticLock: true` valida `sha256` e `mtimeMs` antes de aplicar patches; edições simultâneas vão para `.conflict.md` sem sobrescrever a nota original.
- **Busca entre cofres e backlinks**: unifica Obsidian, SiYuan, Logseq e Notion com busca em frontmatter/`[[Wikilinks]]` e sincronização aprovada de backlinks.
- **Guardas de cofre e resumos limitados**: aplica verificação `realpath` e limita trechos a `maxSummaryBytes` (`8192` bytes).

## Início rápido

Instale o plugin no seu perfil DSH:

```bash
dsh plugin --profile <name> add dsh-pkm
```

No modo somente leitura padrão, use `pkm_list_vaults`, `pkm_search_notes`, `pkm_read_note` e `pkm_preview_patch`.

## Ferramentas incluídas

| Ferramenta | Padrão (`readOnly: true`) | Finalidade |
| --- | --- | --- |
| `pkm_list_vaults` | Exposta | Lista os cofres configurados de Obsidian, SiYuan, Logseq e Notion. |
| `pkm_search_notes` | Exposta | Pesquisa notas, frontmatter e `[[Wikilinks]]` nos cofres configurados. |
| `pkm_read_note` | Exposta | Lê uma nota com seu token de bloqueio otimista (`sha256` e `mtimeMs`). |
| `pkm_preview_patch` | Exposta | Gera prévia Unified Diff antes de qualquer gravação. |
| `pkm_apply_patch` | Oculta (escrita + aprovação) | Aplica patch com bloqueio otimista (gerando `.conflict.md` em conflito) após `ctx.approval` Fail-Closed. |
| `pkm_sync_backlinks` | Oculta (escrita + aprovação) | Sincroniza backlinks `[[Wikilink]]` após `ctx.approval` Fail-Closed. |

## Configuração

| Chave | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Ativa ou desativa o plugin `dsh-pkm`. |
| `readOnly` | `boolean` | `true` | Expõe apenas 4 ferramentas de leitura/prévia e bloqueia gravações em `tools/pre-execute`. |
| `requireOptimisticLock` | `boolean` | `true` | Exige bloqueio otimista `sha256` + `mtimeMs` e grava `.conflict.md` em caso de conflito. |
| `maxSummaryBytes` | `number` | `8192` | Limite máximo em bytes para trechos e resumos enviados ao modelo. |

Consulte [docs/configuration.md](docs/configuration.md) para detalhes completos.

## Ecossistema e fronteira de segurança

- **Credenciais isoladas e escrita Fail-Closed**: credenciais remotas via `dsh-keyseam`; qualquer recusa de aprovação aborta a escrita.
- **Guardas `realpath`**: impede escape por links simbólicos para fora dos cofres configurados.

## Desenvolvimento e licença

```bash
pnpm run check
```

Executa checagem de tipos, build, testes, portões `G1–G8` e sincronização dos 11 README. Veja [docs/MARKET-en.md](docs/MARKET-en.md) e [LICENSE](LICENSE).
