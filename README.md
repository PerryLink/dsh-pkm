# dsh-pkm

[简体中文](README.md) · [English](README-en.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)


**面向 DeepSeek Harness 的多笔记库（Obsidian / SiYuan / Logseq / Notion）乐观锁差异回写桥：支持 `sha256` + `mtimeMs` 并发校验、`.conflict.md` 冲突分支保护与 `realpath` 路径围栏。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 零运行时依赖
<!-- /automd:compat -->


### 装完后第一句试试

> 调用 `pkm_list_vaults` 查看已配置笔记库，并用 `pkm_search_notes` 检索最近的会议纪要。

## 简介

`dsh-pkm`统一接入 Obsidian（Markdown + Frontmatter + `[[Wikilinks]]`）、SiYuan、Logseq 与 Notion 笔记库，坚决拒绝盲目整文件覆盖写。每次读取都会记录 `sha256` 与 `mtimeMs`，写入前必须先生成 Unified Diff 预览并通过乐观锁核验；若检测到外部并发修改，插件自动将变更写入 `.conflict.md` 冲突分支，保护个人知识库不被误覆盖。

## 快速上手

安装插件并在 Profile 中引入 `cordis.patch.yml`：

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

默认即可使用 4 个只读与预览工具（`pkm_list_vaults`、`pkm_search_notes`、`pkm_read_note`、`pkm_preview_patch`，例如直接发送：“调用 `pkm_list_vaults` 并在笔记库中检索最近的会议纪要”）；需要落盘回写或同步双链时再将 `readOnly` 设为 `false` 并走审批流程。

> **后端提示**：Obsidian、Logseq 与本地思源笔记库完全离线零凭据可用；接入 Notion 需先通过 `dsh-keyseam` 配置 API 凭据。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **四大笔记生态统一接入**：一套接口覆盖 Obsidian（Markdown + Frontmatter + `[[Wikilinks]]`）、SiYuan、Logseq 与 Notion。
- **乐观锁 Unified Diff 回写**：读取记录 `sha256` + `mtimeMs`，写入前经 `pkm_preview_patch` 预览差异，并发冲突时拒绝覆盖并生成 `.conflict.md` 分支。
- **Vault `realpath` 路径围栏**：所有读写路径均经 `realpath` 规范化并锁定在配置的 Vault 根目录内。
- **三层只读防绕过**：默认 `readOnly: true` 仅暴露 4 个只读/预览工具，写工具 `pkm_apply_patch` 与 `pkm_sync_backlinks` 需开启写模式并通过 Fail-Closed `ctx.approval`。

## 工作原理

`pkm_read_note` 返回裁剪后的笔记内容以及当前 `sha256` 与 `mtimeMs` 乐观锁令牌；`pkm_preview_patch` 在不改写磁盘的前提下生成 Unified Diff；当写模式下通过 `ctx.approval` 执行 `pkm_apply_patch` 时，插件重新核对磁盘文件的 `sha256` 与 `mtimeMs`，若期间已被外部编辑器改动则自动转存至同级 `.conflict.md` 文件。

## 命令、工具与界面

| 工具 | 默认可见性（`readOnly: true`） | 用途 |
|---|---|---|
| `pkm_list_vaults` | 默认暴露 | 列出已配置的 Obsidian、SiYuan、Logseq 与 Notion 笔记库 |
| `pkm_search_notes` | 默认暴露 | 检索笔记标题、Frontmatter 与 `[[Wikilinks]]` |
| `pkm_read_note` | 默认暴露 | 读取笔记内容并附带 `sha256` 与 `mtimeMs` 乐观锁令牌 |
| `pkm_preview_patch` | 默认暴露 | 生成 Unified Diff 差异预览（零磁盘写入） |
| `pkm_apply_patch` | 隐藏（写模式 + 审批） | 经乐观锁校验应用补丁（冲突时输出 `.conflict.md`） |
| `pkm_sync_backlinks` | 隐藏（写模式 + 审批） | 经审批后同步笔记库 `[[Wikilink]]` 反向链接 |

## 配置

支持 `enabled`（`true`）、`readOnly`（`true`）、`requireOptimisticLock`（`true`）与 `maxSummaryBytes`（`8192`）。完整配置说明见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **拒绝整文件覆盖写**：所有修改必须经过 Unified Diff 预览与 `sha256` + `mtimeMs` 乐观锁校验，冲突自动落盘 `.conflict.md`。
- **路径穿越防护**：`realpath` 严格阻断符号链接或 `..` 越权访问 Vault 之外的文件。
- **三层只读默认**：默认隐藏写工具并在 `tools/pre-execute` 阻断绕过；写模式强制触发 Fail-Closed `ctx.approval`。
- **凭证隔离**：Notion/SiYuan 远端令牌统一由 `dsh-keyseam`（`perrylinkSecret`）注入。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **对等依赖**：`@deepseek-ai/cordis ^4.2.1`、`@deepseek-ai/dsh-tools >=0.4.0-rc.1 <0.5.0-0`
- **运行时依赖**：无（零依赖）

## 扩展与进阶

- **联动 `dsh-keyseam`**：托管 Notion 与 SiYuan 访问令牌，实现宿主内存级零明文隔离。
- **联动 `dsh-cronkit`**：在严格日预算上限内定时整理双链或生成每日笔记摘要。

## FAQ

**如果我在 Obsidian 里同时修改了同一篇笔记会怎样？**
`pkm_apply_patch` 会检测到 `sha256`/`mtimeMs` 不一致，拒绝覆盖你的内容，而是把建议改动写入 `.conflict.md` 供手动合并。

**默认只读模式下可以使用差异预览吗？**
可以。`pkm_preview_patch` 默认暴露，可在零磁盘写入的前提下安全审阅改动。

**插件会越权读取 Vault 目录之外的文件吗？**
不会。所有路径均通过 `realpath` 锁定在已配置的 Vault 根目录内。

## 生态与互操作

`dsh-pkm`（`perrylink-pkm-sync`）属于 PerryLink Wave 2 桥接套件，与 `dsh-keyseam`、`dsh-cronkit` 原生协作。完整插件家族见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
