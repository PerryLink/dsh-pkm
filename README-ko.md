<div align="center">

# dsh-pkm

**DSH 멀티 PKM 볼트 브리지(Obsidian / SiYuan / Logseq / Notion): 낙관적 락 Diff 패치, `.conflict.md` 보호 및 위키링크 동기화**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` 지원 · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-pkm-sync`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · **한국어** · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 주요 특징

- **기본 읽기 전용 + Unified Diff 미리보기**: 기본 `readOnly: true`에서 읽기/미리보기 도구 4개만 노출하고 `tools/pre-execute`에서 쓰기를 차단합니다.
- **낙관적 락 및 `.conflict.md` 충돌 분기**: 기본 `requireOptimisticLock: true`로 `sha256`과 `mtimeMs`를 검증해 외부 동시 편집 시 원본을 덮어쓰지 않고 `.conflict.md`로 분기합니다.
- **통합 검색 및 백링크 동기화**: Obsidian, SiYuan, Logseq, Notion을 통합 검색하고 승인 후 `[[Wikilink]]` 백링크를 동기화합니다.
- **볼트 경계 보호 및 요약 제한**: `realpath` 경계 검사와 `maxSummaryBytes`(기본 `8192`바이트) 요약 상한을 적용합니다.

## 빠른 시작

DSH 프로필에 플러그인을 설치합니다:

```bash
dsh plugin --profile <name> add dsh-pkm
```

기본 읽기 전용 모드에서 `pkm_list_vaults`, `pkm_search_notes`, `pkm_read_note`, `pkm_preview_patch`를 바로 사용할 수 있습니다.

## 내장 도구

| 도구 | 기본 상태(`readOnly: true`) | 설명 |
| --- | --- | --- |
| `pkm_list_vaults` | 공개 | 설정된 Obsidian, SiYuan, Logseq, Notion 볼트 목록 조회. |
| `pkm_search_notes` | 공개 | 노트 본문, frontmatter 및 `[[Wikilinks]]` 검색. |
| `pkm_read_note` | 공개 | 노트 내용과 현재 `sha256`/`mtimeMs` 락 토큰 읽기. |
| `pkm_preview_patch` | 공개 | 쓰기 전 Unified Diff 미리보기 생성. |
| `pkm_apply_patch` | 숨김(쓰기 모드 + 승인) | Fail-Closed `ctx.approval` 후 낙관적 락 패치 적용(충돌 시 `.conflict.md`). |
| `pkm_sync_backlinks` | 숨김(쓰기 모드 + 승인) | Fail-Closed `ctx.approval` 후 `[[Wikilink]]` 백링크 동기화. |

## 설정

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-pkm` 플러그인 활성화 여부입니다. |
| `readOnly` | `boolean` | `true` | 읽기/미리보기 도구 4개만 노출하고 `tools/pre-execute`에서 쓰기를 차단합니다. |
| `requireOptimisticLock` | `boolean` | `true` | `sha256` + `mtimeMs` 낙관적 락을 강제하며 충돌 시 `.conflict.md` 분기를 생성합니다. |
| `maxSummaryBytes` | `number` | `8192` | 모델에 반환할 노트 발췌 및 검색 요약의 최대 바이트 한도입니다. |

자세한 옵션은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 생태계 연동 및 보안 경계

- **자격 증명 격리 및 Fail-Closed 쓰기**: 원격 볼트 자격 증명은 `dsh-keyseam`을 통해 해결되며 승인 거부/불가 시 쓰기를 즉시 중단합니다.
- **볼트 경계 가드**: `realpath` 검증으로 심볼릭 링크 탈출을 차단합니다.

## 개발 및 라이선스

```bash
pnpm run check
```

타입 검사, 빌드, 단위 테스트, `G1–G8` 게이트 및 11개 언어 README 동기화 검사를 실행합니다. [docs/MARKET-en.md](docs/MARKET-en.md)와 [LICENSE](LICENSE)를 참고하세요.
