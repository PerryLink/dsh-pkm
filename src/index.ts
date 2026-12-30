import { defineTool as baseDefineTool, type InferArgs, type ParameterSchemaSpec, type ToolDefinition, type ValueSchemaSpec } from '@deepseek-ai/dsh-tools'
import type { Context } from '@deepseek-ai/cordis'
import {
  DEFAULT_PKM_SYNC_CONFIG,
  PkmSyncError,
  type ApprovalGate,
  type PkmSyncConfig,
} from './contracts.js'
import { PkmSyncService } from './core.js'
import { clampSummary } from './guards.js'
import { formatSetupHintText, toStructuredSetupHint, type SetupHintPayload } from './internal/setup-hint.js'
import { isFiberLive } from '@perrylink/dsh-core/runtime/lifecycle'

export * from './contracts.js'
export * from './core.js'
export * from './guards.js'

type TextBlock = { type: 'text'; text: string }

function defineTool<S extends ParameterSchemaSpec, R>(options: {
  name: string
  description: string
  parameters: S
  output: { schema: ValueSchemaSpec; render: (args: InferArgs<S>, value: any) => TextBlock[] }
  isConcurrencySafe?: (args: InferArgs<S>) => boolean
  execute: (args: InferArgs<S>, exec?: any) => Promise<R>
}): ToolDefinition {
  return baseDefineTool(options as never)
}

export const name = 'dsh-pkm'
export const inject = ['tools'] as const

export interface PkmSyncContext extends Context {
  approval?: ApprovalGate
}

const WRITE_TOOLS = new Set(['pkm_apply_patch', 'pkm_sync_backlinks'])
const text = (v: string) => [{ type: 'text' as const, text: clampSummary(v) }]

const SETUP_HINT_SCHEMA: ValueSchemaSpec = {
  type: 'object',
  additionalProperties: false,
  properties: {
    code: { type: 'string', required: true },
    summary: { type: 'string', required: true },
    nextAction: { type: 'string', required: true },
    yamlSnippet: { type: 'string' },
  },
}

export function createTools(service: PkmSyncService, config: PkmSyncConfig, approval?: ApprovalGate) {
  const listVaults = defineTool({
    name: 'pkm_list_vaults',
    description: 'List configured Obsidian/SiYuan/Logseq/Notion vaults.',
    parameters: {},
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          vaults: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                vaultId: { type: 'string', required: true },
                backend: { type: 'string', required: true },
                rootPath: { type: 'string' },
                secretRef: { type: 'string' },
              },
            },
          },
          setupHint: SETUP_HINT_SCHEMA,
        },
      },
      render: (_a, v: { vaults: unknown[]; setupHint?: SetupHintPayload }) =>
        v.setupHint ? text(formatSetupHintText(v.setupHint)) : text(`${v.vaults.length} vault(s).`),
    },
    isConcurrencySafe: () => true,
    async execute() {
      const vaults = service.listVaults()
      if (vaults.length === 0) {
        return {
          vaults,
          setupHint: toStructuredSetupHint({
            code: 'E_PKM_NO_VAULTS',
            summary: '尚未配置任何本地知识库目录（vaults 为空）',
            nextAction: '在 dsh-pkm 配置的 vaults 数组中至少添加一个本地 Obsidian/SiYuan/Logseq 目录',
            yamlSnippet: 'dsh-pkm:\n  readOnly: true\n  vaults:\n    - vaultId: main\n      backend: obsidian\n      rootPath: /path/to/vault',
          }),
        }
      }
      return { vaults }
    },
  })
  const searchNotes = defineTool({
    name: 'pkm_search_notes',
    description: 'Search notes in a vault by keyword.',
    parameters: { vaultId: { type: 'string', required: true }, keyword: { type: 'string', required: true } },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          results: {
            type: 'array',
            required: true,
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                notePath: { type: 'string', required: true },
                matches: { type: 'number', required: true },
              },
            },
          },
        },
      },
      render: (_a, v: { results: unknown[] }) => text(`Found ${v.results.length} note(s).`),
    },
    isConcurrencySafe: () => true,
    async execute(args) { return { results: await service.searchNotes(args.vaultId, args.keyword) } },
  })
  const readNote = defineTool({
    name: 'pkm_read_note',
    description: 'Read a note along with its optimistic-lock sha256, mtimeMs, and wikilinks.',
    parameters: { vaultId: { type: 'string', required: true }, notePath: { type: 'string', required: true } },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          vaultId: { type: 'string', required: true },
          notePath: { type: 'string', required: true },
          sha256: { type: 'string', required: true },
          mtimeMs: { type: 'number', required: true },
          content: { type: 'string', required: true },
          wikilinks: { type: 'array', items: { type: 'string' }, required: true },
        },
      },
      render: (_a, v: { notePath: string; sha256: string }) => text(`${v.notePath} (sha256=${v.sha256.slice(0, 12)})`),
    },
    isConcurrencySafe: () => true,
    async execute(args) { return service.readNote(args.vaultId, args.notePath) },
  })
  const previewPatch = defineTool({
    name: 'pkm_preview_patch',
    description: 'Generate a Unified Diff preview before patching a note.',
    parameters: { vaultId: { type: 'string', required: true }, notePath: { type: 'string', required: true }, proposedContent: { type: 'string', required: true } },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          vaultId: { type: 'string', required: true },
          notePath: { type: 'string', required: true },
          baseSha256: { type: 'string', required: true },
          nextSha256: { type: 'string', required: true },
          diff: { type: 'string', required: true },
        },
      },
      render: (_a, v: { diff: string }) => text(v.diff),
    },
    isConcurrencySafe: () => true,
    async execute(args) { return service.previewPatch(args.vaultId, args.notePath, args.proposedContent) },
  })
  const applyPatch = defineTool({
    name: 'pkm_apply_patch',
    description: 'Apply an optimistic-lock patch (requires readOnly=false, expectedSha256, and ctx.approval). Writes .conflict.md on hash mismatch.',
    parameters: {
      vaultId: { type: 'string', required: true },
      notePath: { type: 'string', required: true },
      expectedSha256: { type: 'string', required: true },
      proposedContent: { type: 'string', required: true },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          applied: { type: 'boolean', required: true },
          conflict: { type: 'boolean', required: true },
          conflictPath: { type: 'string' },
          currentSha256: { type: 'string' },
          expectedSha256: { type: 'string' },
          notePath: { type: 'string' },
          newSha256: { type: 'string' },
        },
      },
      render: (_a, v: { applied: boolean; conflict: boolean }) => text(`applied=${v.applied}, conflict=${v.conflict}`),
    },
    async execute(args) { return service.applyPatch(args, approval) },
  })
  const syncBacklinks = defineTool({
    name: 'pkm_sync_backlinks',
    description: 'Build/sync wikilink backlinks index for a vault (requires readOnly=false and ctx.approval).',
    parameters: { vaultId: { type: 'string', required: true } },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          vaultId: { type: 'string', required: true },
          indexedNotes: { type: 'number', required: true },
          graph: { type: 'object', additionalProperties: true, required: true },
        },
      },
      render: (_a, v: { indexedNotes: number }) => text(`Indexed ${v.indexedNotes} note(s).`),
    },
    async execute(args) { return service.syncBacklinks(args.vaultId, approval) },
  })

  return config.readOnly
    ? [listVaults, searchNotes, readNote, previewPatch]
    : [listVaults, searchNotes, readNote, previewPatch, applyPatch, syncBacklinks]
}

export async function apply(ctx: PkmSyncContext, rawConfig: Partial<PkmSyncConfig> = {}): Promise<void> {
  if (!isFiberLive(ctx)) return
  const fiber = (ctx as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
  const config: PkmSyncConfig = { ...DEFAULT_PKM_SYNC_CONFIG, ...rawConfig }
  const service = new PkmSyncService(config)
  if (!config.enabled) return

  ctx.on?.('tools/pre-execute', async (exec, next) => {
    if (fiber?.isDisposed || fiber?.signal?.aborted) return next()
    if (exec.name && WRITE_TOOLS.has(exec.name) && config.readOnly) {
      throw new PkmSyncError(
        'E_PKM_PREEXEC_BLOCKED',
        formatSetupHintText({
          code: 'E_PKM_PREEXEC_BLOCKED',
          summary: `tools/pre-execute blocked ${exec.name} in readOnly mode`,
          nextAction: '如需写入笔记或同步反向链接，请在 dsh-pkm 配置中显式将 readOnly 设为 false 并配合 ctx.approval 审批',
        }),
      )
    }
    return next()
  })

  const registerAll = (): (() => void) => {
    const disposers: Array<() => void> = []
    for (const tool of createTools(service, config, ctx.get('approval'))) {
      const dispose = ctx.tools.register(tool)
      if (typeof dispose === 'function') disposers.push(dispose)
    }
    return () => {
      for (const dispose of disposers.reverse()) dispose()
    }
  }
  if (typeof ctx.effect === 'function') ctx.effect(registerAll, 'dsh-pkm: tools')
  else registerAll()
}
