# dsh-pkm 截图分镜与采集计划（Screenshot Storyboard）

> 状态：待真实采集（未生成 1440×900 实拍图前，严禁在 11 语 README 中嵌入占位 `<img>`）。
> 采集落盘目录：`C:\dshcap\dsh-pkm\`（脱敏复核后再拷贝至 `docs/assets/` 并统一回填 11 语 README）。

## 统一视觉规范

- 画布尺寸：`1440×900` PNG，与 DSH 0.4.x 官方控制台主题一致。
- 脱敏要求：严禁出现真实个人日记、客户笔记或 Notion Token；统一使用合成示例笔记库。

## 分镜清单

| 编号 | 目标文件名 | 场景与画面焦点 | 预期传达卖点 |
| --- | --- | --- | --- |
| Shot 1 | `pkm-diff-preview.png` | `pkm_preview_patch` 输出的 Unified Diff 预览与 `sha256`/`mtimeMs` 乐观锁令牌 | 展示先看 Diff 再落盘的防覆盖工作流 |
| Shot 2 | `pkm-conflict-branch.png` | 并发修改触发乐观锁拦截并生成 `.conflict.md` 冲突分支的提示卡片 | 展示保护原笔记不被静默覆盖的核心价值 |
