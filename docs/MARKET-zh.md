# 多笔记库乐观锁差异回写（dsh-pkm）

`dsh-pkm` 是面向 Digital Staff Hub（DSH）的**多知识库统一桥接插件**（Cordis ID `perrylink-pkm-sync`），覆盖 Obsidian、思源笔记（SiYuan）、Logseq 与 Notion。它通过 Unified Diff 预览、乐观锁并发校验与 `.conflict.md` 冲突分支落盘，避免 Agent 回写笔记时覆盖用户正在编辑的原内容。

## 核心能力

- **默认只读 + 差异先行**：默认 `readOnly: true` 仅暴露 `pkm_list_vaults`、`pkm_search_notes`、`pkm_read_note` 与 `pkm_preview_patch` 四个只读/预览工具，写操作在 `tools/pre-execute` 拦截。
- **乐观锁与 `.conflict.md` 防覆盖**：默认 `requireOptimisticLock: true` 强制校验 `sha256` 与 `mtimeMs`；检测到外部并发修改时拒绝覆写原笔记，并将变更写入 `.conflict.md` 冲突分支。
- **双向链接与路径边界**：支持 `[[Wikilink]]` 检索与反向链接同步（需写模式与 Fail-Closed `ctx.approval`），并内置 `realpath` 笔记库边界守卫。
- **摘要限流与零明文凭据**：返回给模型的摘录受 `maxSummaryBytes`（默认 `8192` 字节）约束，远端连接凭据经 `dsh-keyseam` 宿主侧注入。

## 适用场景

- 个人或团队让 Agent 检索 Obsidian/SiYuan/Logseq/Notion 知识库、生成 Diff 预览并在人工审批后安全回写。
- 长期维护双链笔记库、担心并发写入或整文件覆盖的知识工作者。

## 快速安装

```bash
dsh plugin --profile <name> add dsh-pkm
```

安装后即可在默认只读模式下使用 `pkm_list_vaults`、`pkm_search_notes`、`pkm_read_note` 与 `pkm_preview_patch`。
