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

export * from './contracts.js'
export * from './core.js'
export * from './guards.js'

type TextBlock = { type: 'text'; text: string }

function defineTool<S extends ParameterSchemaSpec, R>(options: {
  name: string
  description: string
  parameters: S
  output: { schema: ValueSchemaSpec; render: (args: InferArgs<S>, value: any) => TextBlock[] }
  execute: (args: InferArgs<S>, exec?: any) => Promise<R>
}): ToolDefinition {
  return baseDefineTool(options as never)
}

export const name = 'dsh-pkm'
export const inject = {
  required: ['tools'] as const,
  optional: ['perrylinkSecret', 'approval'] as const,
}

export interface PkmSyncContext extends Context {
  approval?: ApprovalGate
}

const WRITE_TOOLS = new Set(['pkm_apply_patch', 'pkm_sync_backlinks'])
const text = (v: string) => [{ type: 'text' as const, text: clampSummary(v) }]

export function createTools(service: PkmSyncService, config: PkmSyncConfig, approval?: ApprovalGate) {
  const listVaults = defineTool({
    name: 'pkm_list_vaults',
    description: 'List configured Obsidian/SiYuan/Logseq/Notion vaults.',
    parameters: {},
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { vaults: unknown[] }) => text(`${v.vaults.length} vault(s).`) },
    async execute() { return { vaults: service.listVaults() } },
  })
  const searchNotes = defineTool({
    name: 'pkm_search_notes',
    description: 'Search notes in a vault by keyword.',
    parameters: { vaultId: { type: 'string', required: true }, keyword: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { results: unknown[] }) => text(`Found ${v.results.length} note(s).`) },
    async execute(args) { return { results: await service.searchNotes(args.vaultId, args.keyword) } },
  })
  const readNote = defineTool({
    name: 'pkm_read_note',
    description: 'Read a note along with its optimistic-lock sha256, mtimeMs, and wikilinks.',
    parameters: { vaultId: { type: 'string', required: true }, notePath: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { notePath: string; sha256: string }) => text(`${v.notePath} (sha256=${v.sha256.slice(0, 12)})`) },
    async execute(args) { return service.readNote(args.vaultId, args.notePath) },
  })
  const previewPatch = defineTool({
    name: 'pkm_preview_patch',
    description: 'Generate a Unified Diff preview before patching a note.',
    parameters: { vaultId: { type: 'string', required: true }, notePath: { type: 'string', required: true }, proposedContent: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { diff: string }) => text(v.diff) },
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
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { applied: boolean; conflict: boolean }) => text(`applied=${v.applied}, conflict=${v.conflict}`) },
    async execute(args) { return service.applyPatch(args, approval) },
  })
  const syncBacklinks = defineTool({
    name: 'pkm_sync_backlinks',
    description: 'Build/sync wikilink backlinks index for a vault (requires readOnly=false and ctx.approval).',
    parameters: { vaultId: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { indexedNotes: number }) => text(`Indexed ${v.indexedNotes} note(s).`) },
    async execute(args) { return service.syncBacklinks(args.vaultId, approval) },
  })

  return config.readOnly
    ? [listVaults, searchNotes, readNote, previewPatch]
    : [listVaults, searchNotes, readNote, previewPatch, applyPatch, syncBacklinks]
}

export async function apply(ctx: PkmSyncContext, rawConfig: Partial<PkmSyncConfig> = {}): Promise<PkmSyncService> {
  const config: PkmSyncConfig = { ...DEFAULT_PKM_SYNC_CONFIG, ...rawConfig }
  const service = new PkmSyncService(config)
  if (!config.enabled) return service

  ctx.on?.('tools/pre-execute', async (exec, next) => {
    if (exec.name && WRITE_TOOLS.has(exec.name) && config.readOnly) {
      throw new PkmSyncError('E_PKM_PREEXEC_BLOCKED', `tools/pre-execute blocked ${exec.name} in readOnly mode`)
    }
    return next()
  })

  const registerAll = () => {
    for (const tool of createTools(service, config, ctx.approval)) ctx.tools.register(tool)
  }
  if (typeof ctx.effect === 'function') ctx.effect(() => { registerAll(); return () => {} })
  else registerAll()
  return service
}
