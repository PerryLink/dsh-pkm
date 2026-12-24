import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { PkmSyncService } from '../lib/core.js'
import { apply } from '../lib/index.js'

test('optimistic lock writes .conflict.md instead of blindly overwriting on stale sha256', async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'dsh-pkm-vault-'))
  t.after(() => rm(dir, { recursive: true, force: true }))

  const noteFile = path.join(dir, 'research.md')
  await writeFile(noteFile, '# Note\nSee [[Architecture]]', 'utf8')

  const svc = new PkmSyncService({
    readOnly: false,
    vaults: [{ vaultId: 'main', backend: 'obsidian', rootPath: dir }],
  })
  const snap = await svc.readNote('main', 'research.md')
  assert.deepEqual(snap.wikilinks, ['Architecture'])

  // Simulate concurrent external edit
  await writeFile(noteFile, '# Note\nEdited externally', 'utf8')

  const res = await svc.applyPatch(
    { vaultId: 'main', notePath: 'research.md', expectedSha256: snap.sha256, proposedContent: '# Note\nMy update' },
    { request: async () => ({ approved: true }) },
  )
  assert.equal(res.applied, false)
  assert.equal(res.conflict, true)
  assert.ok(res.conflictPath?.endsWith('.conflict.md'))
  assert.equal(await readFile(noteFile, 'utf8'), '# Note\nEdited externally')
})

test('path traversal outside vault root is blocked', async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'dsh-pkm-safe-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const svc = new PkmSyncService({ vaults: [{ vaultId: 'main', backend: 'obsidian', rootPath: dir }] })
  await assert.rejects(() => svc.readNote('main', '../outside.md'), /E_PKM_PATH_TRAVERSAL/)
})

test('readOnly hides write tools and blocks pkm_apply_patch in tools/pre-execute', async () => {
  const registered: Array<{ name: string }> = []
  let hook: ((exec: { name: string; arguments?: unknown }, next: () => Promise<{ kind: 'allow' }>) => unknown) | undefined
  await apply({
    get: () => undefined,
    tools: { register: (t: { name: string }) => registered.push(t) },
    on: (ev: string, fn: (...args: any[]) => unknown) => { if (ev === 'tools/pre-execute') hook = fn as typeof hook },
  } as never)
  assert.equal(registered.length, 4)
  await assert.rejects(async () => await hook?.({ name: 'pkm_apply_patch', arguments: {} }, async () => ({ kind: 'allow' as const })), /E_PKM_PREEXEC_BLOCKED/)
})
