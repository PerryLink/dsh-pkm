import { createHash } from 'node:crypto'
import { readdir, readFile, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import {
  DEFAULT_PKM_SYNC_CONFIG,
  PkmSyncError,
  type ApprovalGate,
  type PkmNoteSnapshot,
  type PkmSyncConfig,
  type PkmVaultConfig,
} from './contracts.js'
import { buildUnifiedDiff, enforcePkmWriteGate, resolveVaultFilePath } from './guards.js'

const sha256 = (s: string) => createHash('sha256').update(s, 'utf8').digest('hex')

export function extractWikilinks(markdown: string): string[] {
  const links = new Set<string>()
  for (const m of markdown.matchAll(/\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]/g)) {
    if (m[1]) links.add(m[1].trim())
  }
  return [...links]
}

export class PkmSyncService {
  readonly #config: PkmSyncConfig
  readonly #vaults = new Map<string, PkmVaultConfig>()

  constructor(config: Partial<PkmSyncConfig> = {}) {
    this.#config = { ...DEFAULT_PKM_SYNC_CONFIG, ...config }
    for (const v of this.#config.vaults) this.#vaults.set(v.vaultId, { ...v })
  }

  listVaults(): PkmVaultConfig[] {
    return [...this.#vaults.values()]
  }

  async searchNotes(vaultId: string, keyword: string): Promise<Array<{ notePath: string; matches: number }>> {
    const vault = this.#requireLocalVault(vaultId)
    const entries = await readdir(vault.rootPath!, { withFileTypes: true })
    const kw = keyword.trim().toLowerCase()
    const results: Array<{ notePath: string; matches: number }> = []
    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith('.md')) continue
      const full = path.join(vault.rootPath!, entry.name)
      const content = await readFile(full, 'utf8')
      if (!kw || entry.name.toLowerCase().includes(kw) || content.toLowerCase().includes(kw)) {
        const count = kw ? content.toLowerCase().split(kw).length - 1 : 1
        results.push({ notePath: entry.name, matches: Math.max(1, count) })
      }
    }
    return results
  }

  async readNote(vaultId: string, relativeNotePath: string): Promise<PkmNoteSnapshot> {
    const vault = this.#requireLocalVault(vaultId)
    const full = await resolveVaultFilePath(vault.rootPath!, relativeNotePath)
    const content = await readFile(full, 'utf8')
    const st = await stat(full)
    return {
      vaultId,
      notePath: relativeNotePath,
      sha256: sha256(content),
      mtimeMs: st.mtimeMs,
      content,
      wikilinks: extractWikilinks(content),
    }
  }

  async previewPatch(vaultId: string, relativeNotePath: string, proposedContent: string) {
    const snap = await this.readNote(vaultId, relativeNotePath)
    const diff = buildUnifiedDiff(snap.content, proposedContent, relativeNotePath)
    return {
      vaultId,
      notePath: relativeNotePath,
      baseSha256: snap.sha256,
      nextSha256: sha256(proposedContent),
      diff,
    }
  }

  async applyPatch(
    params: {
      vaultId: string
      notePath: string
      expectedSha256: string
      proposedContent: string
    },
    approval?: ApprovalGate,
  ) {
    await enforcePkmWriteGate({
      readOnly: this.#config.readOnly,
      action: 'pkm_apply_patch',
      summary: `Apply optimistic-lock patch to ${params.vaultId}/${params.notePath}`,
      details: { vaultId: params.vaultId, notePath: params.notePath, expectedSha256: params.expectedSha256 },
      approval,
    })

    const vault = this.#requireLocalVault(params.vaultId)
    const full = await resolveVaultFilePath(vault.rootPath!, params.notePath)
    const current = await readFile(full, 'utf8')
    const currentHash = sha256(current)

    if (this.#config.requireOptimisticLock && currentHash !== params.expectedSha256) {
      const conflictPath = full.replace(/\.md$/i, '') + '.conflict.md'
      await writeFile(conflictPath, params.proposedContent, 'utf8')
      return {
        applied: false,
        conflict: true,
        conflictPath,
        currentSha256: currentHash,
        expectedSha256: params.expectedSha256,
      }
    }

    await writeFile(full, params.proposedContent, 'utf8')
    return {
      applied: true,
      conflict: false,
      notePath: params.notePath,
      newSha256: sha256(params.proposedContent),
    }
  }

  async syncBacklinks(vaultId: string, approval?: ApprovalGate) {
    await enforcePkmWriteGate({
      readOnly: this.#config.readOnly,
      action: 'pkm_sync_backlinks',
      summary: `Sync wikilink backlinks index for vault ${vaultId}`,
      details: { vaultId },
      approval,
    })
    const notes = await this.searchNotes(vaultId, '')
    const graph: Record<string, string[]> = {}
    for (const item of notes) {
      const snap = await this.readNote(vaultId, item.notePath)
      graph[item.notePath] = snap.wikilinks
    }
    return { vaultId, indexedNotes: notes.length, graph }
  }

  #requireLocalVault(vaultId: string): PkmVaultConfig {
    const vault = this.#vaults.get(vaultId)
    if (!vault || !vault.rootPath) {
      throw new PkmSyncError('E_PKM_VAULT_NOT_FOUND', `Local vault not configured: ${vaultId}`)
    }
    return vault
  }
}
