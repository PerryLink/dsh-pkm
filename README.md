<div align="center">

# dsh-pkm

**DSH 多笔记库桥接（Obsidian / SiYuan / Logseq / Notion）：乐观锁差异回写、`.conflict.md` 冲突保护与双向链接同步**

> 适用于 Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-pkm-sync`

**简体中文** · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 核心亮点

- **默认只读 + Unified Diff 预览**：默认 `readOnly: true` 仅暴露 4 个只读与预览工具，写工具在 `tools/pre-execute` 层阻断，先看差异再决定是否落盘。
- **乐观锁防覆盖 + `.conflict.md` 冲突分支**：默认 `requireOptimisticLock: true` 强制校验 `sha256` 与 `mtimeMs`；若原笔记已被外部编辑，绝不静默覆盖，自动写入 `.conflict.md` 分支保留双方内容。
- **跨库检索与双向链接同步**：统一支持 Obsidian、SiYuan、Logseq 与 Notion，可检索 frontmatter 与 `[[Wikilinks]]` 并在审批后同步反向链接。
- **路径边界与摘要限流**：内置 `realpath` 笔记库边界守卫，摘录返回受 `maxSummaryBytes`（默认 `8192` 字节）硬上限约束。

## 快速开始

在目标 DSH Profile 中安装插件：

```bash
dsh plugin --profile <name> add dsh-pkm
```

安装后即可在默认只读模式下使用 `pkm_list_vaults`、`pkm_search_notes`、`pkm_read_note` 与 `pkm_preview_patch`。

## 内置工具

| 工具名 | 默认状态（`readOnly: true`） | 说明 |
| --- | --- | --- |
| `pkm_list_vaults` | 开放 | 列出已配置的 Obsidian、SiYuan、Logseq 与 Notion 笔记库。 |
| `pkm_search_notes` | 开放 | 检索笔记正文、frontmatter 与 `[[Wikilinks]]`。 |
| `pkm_read_note` | 开放 | 读取笔记内容并附带当前 `sha256` 与 `mtimeMs` 乐观锁令牌。 |
| `pkm_preview_patch` | 开放 | 在任何写入前生成 Unified Diff 预览。 |
| `pkm_apply_patch` | 隐藏（需写模式 + 审批） | 经 Fail-Closed `ctx.approval` 后应用乐观锁补丁（冲突时写 `.conflict.md`）。 |
| `pkm_sync_backlinks` | 隐藏（需写模式 + 审批） | 经 Fail-Closed `ctx.approval` 后同步库内 `[[Wikilink]]` 反向链接。 |

## 配置说明

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | 是否启用 `dsh-pkm` 插件。 |
| `readOnly` | `boolean` | `true` | 仅暴露 4 个只读/预览工具，并在 `tools/pre-execute` 层拦截写工具。 |
| `requireOptimisticLock` | `boolean` | `true` | 强制要求补丁写入校验 `sha256` + `mtimeMs`，冲突时生成 `.conflict.md` 分支。 |
| `maxSummaryBytes` | `number` | `8192` | 返回给模型的笔记摘录与检索摘要最大字节上限。 |

完整配置说明见 [docs/configuration.md](docs/configuration.md)。

## 生态协同与安全边界

- **凭证隔离与审批写边界**：远端笔记库（如 Notion）凭据经 `dsh-keyseam` 宿主侧注入；所有写入工具在审批不可用或被拒时按 Fail-Closed 中止。
- **Vault 路径守卫**：严格执行 `realpath` 边界校验，拒绝符号链接逃逸到笔记库外目录。

## 开发校验与许可证

```bash
pnpm run check
```

串联执行类型检查、构建、单元测试、`G1–G8` 门禁与 11 语 README 同步校验。市场页见 [docs/MARKET-zh.md](docs/MARKET-zh.md)，许可协议见 [LICENSE](LICENSE)。
