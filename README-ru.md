<div align="center">

# dsh-pkm

**Мульти-PKM шлюз (Obsidian, SiYuan, Logseq, Notion) для DSH: diff-патчи с оптимистичной блокировкой, ветка `.conflict.md` и синхронизация вики-ссылок**

> Создан для Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-pkm-sync`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · **Русский**

</div>

## Ключевые особенности

- **Только чтение по умолчанию и предпросмотр Unified Diff**: `readOnly: true` открывает лишь 4 инструмента чтения/предпросмотра и блокирует запись в `tools/pre-execute`.
- **Оптимистичная блокировка и ветка `.conflict.md`**: `requireOptimisticLock: true` проверяет `sha256` и `mtimeMs`; при внешнем параллельном редактировании вместо перезаписи создаётся файл `.conflict.md`.
- **Поиск по хранилищам и обратные ссылки**: объединяет Obsidian, SiYuan, Logseq и Notion с поиском по frontmatter/`[[Wikilinks]]` и синхронизацией обратных ссылок по одобрению.
- **Защита границ и лимит сводок**: проверка `realpath` и ограничение фрагментов по `maxSummaryBytes` (`8192` байт).

## Быстрый старт

Установите плагин в ваш профиль DSH:

```bash
dsh plugin --profile <name> add dsh-pkm
```

В режиме «только чтение» по умолчанию сразу доступны `pkm_list_vaults`, `pkm_search_notes`, `pkm_read_note` и `pkm_preview_patch`.

## Инструменты

| Инструмент | По умолчанию (`readOnly: true`) | Назначение |
| --- | --- | --- |
| `pkm_list_vaults` | Доступен | Список настроенных хранилищ Obsidian, SiYuan, Logseq и Notion. |
| `pkm_search_notes` | Доступен | Поиск заметок, frontmatter и `[[Wikilinks]]`. |
| `pkm_read_note` | Доступен | Чтение заметки с токеном оптимистичной блокировки (`sha256` и `mtimeMs`). |
| `pkm_preview_patch` | Доступен | Предпросмотр Unified Diff перед любой записью. |
| `pkm_apply_patch` | Скрыт (запись + одобрение) | Применение патча с блокировкой (`.conflict.md` при конфликте) после Fail-Closed `ctx.approval`. |
| `pkm_sync_backlinks` | Скрыт (запись + одобрение) | Синхронизация обратных ссылок `[[Wikilink]]` после Fail-Closed `ctx.approval`. |

## Конфигурация

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Включает или отключает плагин `dsh-pkm`. |
| `readOnly` | `boolean` | `true` | Открывает только 4 инструмента чтения/предпросмотра и блокирует запись в `tools/pre-execute`. |
| `requireOptimisticLock` | `boolean` | `true` | Требует блокировку `sha256` + `mtimeMs` и записывает `.conflict.md` при конфликте. |
| `maxSummaryBytes` | `number` | `8192` | Максимальный размер выдержек и сводок для модели (в байтах). |

Подробности см. в [docs/configuration.md](docs/configuration.md).

## Экосистема и границы безопасности

- **Изоляция секретов и Fail-Closed запись**: удалённые учётные данные через `dsh-keyseam`; при отказе одобрения запись отменяется.
- **Проверка `realpath`**: предотвращает выход за пределы хранилища через символические ссылки.

## Разработка и лицензия

```bash
pnpm run check
```

Запускает проверку типов, сборку, тесты, проверки `G1–G8` и синхронизацию 11 файлов README. См. [docs/MARKET-en.md](docs/MARKET-en.md) и [LICENSE](LICENSE).
