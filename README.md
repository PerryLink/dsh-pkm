# dsh-pkm（多笔记库乐观锁差异回写）

> **npm 包名**：`dsh-pkm` · **Cordis Row ID**：`perrylink-pkm-sync` · **Wave 2 (P1)**

## 能力边界与安全模型
- 覆盖 Obsidian（Markdown + Frontmatter + `[[Wikilinks]]`）、SiYuan、Logseq 与 Notion。
- **拒绝整文件覆盖写**：读取时记录 `sha256` + `mtimeMs`，写入前必须先生成 Unified Diff 预览并通过乐观锁校验，冲突时拒绝覆盖并生成 `.conflict.md` 分支。
- **路径穿越与三层只读防护（G5/G7）**：`realpath` 锁定在 Vault 根目录内；默认只读隐藏写工具并强制 `ctx.approval`。

## 工具清单（6 个，只读默认暴露 4 个）
`pkm_list_vaults` · `pkm_search_notes` · `pkm_read_note` · `pkm_preview_patch` · `pkm_apply_patch` · `pkm_sync_backlinks`
