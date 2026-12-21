export type PkmBackend = 'obsidian' | 'siyuan' | 'logseq' | 'notion'

export interface PkmVaultConfig {
  vaultId: string
  backend: PkmBackend
  rootPath?: string
  secretRef?: string
}

export interface PkmNoteSnapshot {
  vaultId: string
  notePath: string
  sha256: string
  mtimeMs: number
  content: string
  wikilinks: string[]
}

export interface ApprovalGate {
  request(params: {
    action: string
    summary: string
    details: Record<string, unknown>
  }): Promise<{ approved: boolean; reason?: string }>
}

export interface PkmSyncConfig {
  enabled: boolean
  readOnly: boolean
  requireOptimisticLock: boolean
  maxSummaryBytes: number
  vaults: PkmVaultConfig[]
}

export const DEFAULT_PKM_SYNC_CONFIG: PkmSyncConfig = {
  enabled: true,
  readOnly: true,
  requireOptimisticLock: true,
  maxSummaryBytes: 8192,
  vaults: [],
}

export class PkmSyncError extends Error {
  readonly code: string
  constructor(code: string, message: string) {
    super(`${code}: ${message}`)
    this.name = 'PkmSyncError'
    this.code = code
  }
}
