<div align="center">

# dsh-pkm

**DSH 多筆記庫橋接（Obsidian / SiYuan / Logseq / Notion）：樂觀鎖差異回寫、`.conflict.md` 衝突保護與雙向連結同步**

> 適用於 Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-pkm-sync`

[简体中文](README.md) · [English](README-en.md) · **繁體中文** · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 核心亮點

- **預設唯讀 + Unified Diff 預覽**：預設 `readOnly: true` 僅開放 4 個唯讀與預覽工具，寫入工具於 `tools/pre-execute` 層阻斷。
- **樂觀鎖防覆蓋 + `.conflict.md` 衝突分支**：預設 `requireOptimisticLock: true` 強制校驗 `sha256` 與 `mtimeMs`，外部併發編輯時自動寫入 `.conflict.md` 而不覆蓋原筆記。
- **跨庫檢索與雙向連結同步**：統一支援 Obsidian、SiYuan、Logseq 與 Notion，支援 frontmatter / `[[Wikilinks]]` 檢索與審批後反向連結同步。
- **路徑邊界與摘要限流**：內建 `realpath` 筆記庫邊界守衛，摘要受 `maxSummaryBytes`（預設 `8192` 位元組）上限約束。

## 快速開始

於目標 DSH Profile 安裝外掛：

```bash
dsh plugin --profile <name> add dsh-pkm
```

安裝後即可於預設唯讀模式下使用 `pkm_list_vaults`、`pkm_search_notes`、`pkm_read_note` 與 `pkm_preview_patch`。

## 內建工具

| 工具名 | 預設狀態（`readOnly: true`） | 說明 |
| --- | --- | --- |
| `pkm_list_vaults` | 開放 | 列出已配置的 Obsidian、SiYuan、Logseq 與 Notion 筆記庫。 |
| `pkm_search_notes` | 開放 | 檢索筆記內文、frontmatter 與 `[[Wikilinks]]`。 |
| `pkm_read_note` | 開放 | 讀取筆記內容並附帶目前 `sha256` 與 `mtimeMs` 樂觀鎖權杖。 |
| `pkm_preview_patch` | 開放 | 於寫入前產生 Unified Diff 預覽。 |
| `pkm_apply_patch` | 隱藏（需寫入模式 + 審批） | 經 Fail-Closed `ctx.approval` 後套用樂觀鎖補丁（衝突時寫入 `.conflict.md`）。 |
| `pkm_sync_backlinks` | 隱藏（需寫入模式 + 審批） | 經 Fail-Closed `ctx.approval` 後同步庫內 `[[Wikilink]]` 反向連結。 |

## 配置說明

| 鍵 | 型別 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | 是否啟用 `dsh-pkm` 外掛。 |
| `readOnly` | `boolean` | `true` | 僅開放 4 個唯讀/預覽工具，並於 `tools/pre-execute` 層攔截寫入工具。 |
| `requireOptimisticLock` | `boolean` | `true` | 強制要求補丁寫入校驗 `sha256` + `mtimeMs`，衝突時產生 `.conflict.md` 分支。 |
| `maxSummaryBytes` | `number` | `8192` | 回傳給模型的筆記摘錄與檢索摘要最大位元組上限。 |

完整配置請參閱 [docs/configuration.md](docs/configuration.md)。

## 生態協同與安全邊界

- **憑證隔離與審批寫入邊界**：遠端筆記庫憑證經 `dsh-keyseam` 宿主側注入；審批不可用或遭拒時一律 Fail-Closed 中止寫入。
- **筆記庫路徑守衛**：嚴格執行 `realpath` 邊界校驗，防止符號連結越界。

## 開發校驗與授權條款

```bash
pnpm run check
```

依序執行型別檢查、建置、單元測試、`G1–G8` 門禁與 11 語 README 同步校驗。市場簡介見 [docs/MARKET-zh.md](docs/MARKET-zh.md)，授權條款見 [LICENSE](LICENSE)。
