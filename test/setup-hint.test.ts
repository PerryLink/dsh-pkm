import test from 'node:test'
import assert from 'node:assert/strict'
import { apply } from '../lib/index.js'

test('pkm_list_vaults returns structured setupHint when empty and readOnly pre-execute block includes remediation', async () => {
  const registered: Array<{ name: string; execute: (args: Record<string, unknown>) => Promise<any> }> = []
  let hook: ((exec: { name: string; arguments?: unknown }, next: () => Promise<{ kind: 'allow' }>) => unknown) | undefined

  await apply({
    get: () => undefined,
    tools: { register: (t: any) => registered.push(t) },
    on: (ev: string, fn: (...args: any[]) => unknown) => {
      if (ev === 'tools/pre-execute') hook = fn as typeof hook
    },
  } as never)

  const listTool = registered.find((t) => t.name === 'pkm_list_vaults')
  assert.ok(listTool, 'pkm_list_vaults should be registered')

  const result = await listTool.execute({})
  assert.deepEqual(result.vaults, [])
  assert.equal(result.setupHint?.code, 'E_PKM_NO_VAULTS')
  assert.match(result.setupHint?.nextAction ?? '', /vaults/)

  await assert.rejects(
    async () => await hook?.({ name: 'pkm_apply_patch', arguments: {} }, async () => ({ kind: 'allow' as const })),
    (err: Error) => {
      assert.match(err.message, /E_PKM_PREEXEC_BLOCKED/)
      assert.match(err.message, /readOnly/)
      return true
    },
  )
})
