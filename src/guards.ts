import { realpath } from 'node:fs/promises'
import path from 'node:path'
import { PkmSyncError, type ApprovalGate } from './contracts.js'

export async function resolveVaultFilePath(vaultRoot: string, relativeNotePath: string): Promise<string> {
  const canonRoot = await realpath(path.resolve(vaultRoot)).catch(() => {
    throw new PkmSyncError('E_PKM_VAULT_NOT_FOUND', `Vault root does not exist: ${vaultRoot}`)
  })
  const candidate = path.resolve(canonRoot, relativeNotePath)
  const resolved = await realpath(candidate).catch(() => candidate)
  const normRoot = process.platform === 'win32' ? canonRoot.toLowerCase() : canonRoot
  const normRes = process.platform === 'win32' ? resolved.toLowerCase() : resolved
  if (normRes !== normRoot && !normRes.startsWith(`${normRoot}${path.sep}`)) {
    throw new PkmSyncError('E_PKM_PATH_TRAVERSAL', `Note path escapes vault root: ${relativeNotePath}`)
  }
  return resolved
}

export async function enforcePkmWriteGate(params: {
  readOnly: boolean
  action: 'pkm_apply_patch' | 'pkm_sync_backlinks'
  summary: string
  details: Record<string, unknown>
  approval?: ApprovalGate
}): Promise<void> {
  if (params.readOnly) {
    throw new PkmSyncError('E_PKM_READONLY_BLOCKED', `${params.action} is blocked in readOnly mode`)
  }
  if (!params.approval) {
    throw new PkmSyncError('E_PKM_APPROVAL_REQUIRED', `Fail-closed: ctx.approval required for ${params.action}`)
  }
  const decision = await params.approval.request({
    action: params.action,
    summary: params.summary,
    details: params.details,
  })
  if (!decision.approved) {
    throw new PkmSyncError('E_PKM_APPROVAL_REJECTED', decision.reason || 'PKM write rejected by approval gate')
  }
}

export function buildUnifiedDiff(oldText: string, newText: string, fileLabel: string): string {
  const oldLines = oldText.split(/\r?\n/)
  const newLines = newText.split(/\r?\n/)
  const out = [`--- a/${fileLabel}`, `+++ b/${fileLabel}`]
  const max = Math.max(oldLines.length, newLines.length)
  for (let i = 0; i < max; i++) {
    const a = oldLines[i]
    const b = newLines[i]
    if (a === b) continue
    if (a !== undefined) out.push(`- ${a}`)
    if (b !== undefined) out.push(`+ ${b}`)
  }
  return out.join('\n')
}

export function clampSummary(text: string, maxBytes = 8192): string {
  if (Buffer.byteLength(text, 'utf8') <= maxBytes) return text
  const suffix = '\n...[truncated to <=8 KB budget]'
  return Buffer.from(text, 'utf8').subarray(0, maxBytes - Buffer.byteLength(suffix, 'utf8')).toString('utf8') + suffix
}
