<div align="center">

# dsh-pkm

**DSH 向けマルチ PKM ボールトブリッジ（Obsidian / SiYuan / Logseq / Notion）：楽観ロック差分適用、`.conflict.md` 保護、双方向リンク同期**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` 対応 · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-pkm-sync`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · **日本語** · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 主な特徴

- **既定読み取り専用＋Unified Diff プレビュー**：既定 `readOnly: true` では読み取り・プレビュー 4 ツールのみ公開し、`tools/pre-execute` で書き込みを遮断します。
- **楽観ロック＆`.conflict.md` 衝突回避**：既定 `requireOptimisticLock: true` で `sha256` と `mtimeMs` を検証し、外部編集と衝突した場合は元ノートを上書きせず `.conflict.md` に退避します。
- **横断検索＆バックリンク同期**：Obsidian・SiYuan・Logseq・Notion を統合検索し、承認後に `[[Wikilink]]` バックリンクを同期できます。
- **パス境界保護＆要約上限**：`realpath` ガードを内蔵し、モデル向け抜粋を `maxSummaryBytes`（既定 `8192` バイト）以下に抑えます。

## クイックスタート

DSH プロファイルにプラグインを追加します：

```bash
dsh plugin --profile <name> add dsh-pkm
```

既定の読み取り専用モードで `pkm_list_vaults`、`pkm_search_notes`、`pkm_read_note`、`pkm_preview_patch` が利用可能です。

## 組み込みツール

| ツール | 既定状態（`readOnly: true`） | 役割 |
| --- | --- | --- |
| `pkm_list_vaults` | 公開 | 設定済み Obsidian・SiYuan・Logseq・Notion ボールトを一覧表示。 |
| `pkm_search_notes` | 公開 | ノート本文・frontmatter・`[[Wikilinks]]` を検索。 |
| `pkm_read_note` | 公開 | ノート内容と現在の `sha256` / `mtimeMs` ロックトークンを取得。 |
| `pkm_preview_patch` | 公開 | 書き込み前に Unified Diff プレビューを生成。 |
| `pkm_apply_patch` | 非表示（書き込み＋承認） | Fail-Closed `ctx.approval` 後に楽観ロック付きパッチを適用（衝突時は `.conflict.md`）。 |
| `pkm_sync_backlinks` | 非表示（書き込み＋承認） | Fail-Closed `ctx.approval` 後に `[[Wikilink]]` バックリンクを同期。 |

## 設定

| キー | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-pkm` プラグインの有効／無効を切り替えます。 |
| `readOnly` | `boolean` | `true` | 読み取り／プレビュー 4 ツールのみ公開し、`tools/pre-execute` で書き込みを遮断します。 |
| `requireOptimisticLock` | `boolean` | `true` | `sha256` + `mtimeMs` 楽観ロックを強制し、衝突時は `.conflict.md` に分岐します。 |
| `maxSummaryBytes` | `number` | `8192` | モデルへ返すノート抜粋・検索要約の最大バイト数。 |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## エコシステムとセキュリティ境界

- **認証分離＆Fail-Closed 書き込み**：リモート認証情報は `dsh-keyseam` で解決し、承認不可・拒否時は即座に書き込みを中断します。
- **ボールト境界ガード**：`realpath` 検証によりシンボリックリンク越境を防止します。

## 開発とライセンス

```bash
pnpm run check
```

型チェック、ビルド、テスト、`G1–G8` ゲート、11 言語 README 同期チェックを実行します。[docs/MARKET-en.md](docs/MARKET-en.md) と [LICENSE](LICENSE) を参照してください。
