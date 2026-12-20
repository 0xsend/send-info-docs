import assert from 'node:assert/strict'
import test from 'node:test'
import { release, checkDeployment, stagedId } from '../scripts/site-release.mjs'

const base = 'dpl_Base'
const next = 'dpl_Next'
const other = 'dpl_Other'

test('read a staged production ID from the native CLI response', () => {
  const deployment = { id: next, target: 'production', readyState: 'READY', productionUrl: null }
  assert.equal(stagedId(JSON.stringify({ status: 'ok', deployment })), next)
  for (const change of [{ id: '../bad' }, { id: null }, { target: 'preview' },
    { readyState: 'ERROR' }, { productionUrl: 'https://example.com' }]) {
    assert.throws(() => stagedId(JSON.stringify({ status: 'ok', deployment: { ...deployment, ...change } })))
  }
  assert.throws(() => stagedId(JSON.stringify({ status: 'error', deployment })))
})

test('reject malformed CLI responses without echoing the response', () => {
  for (const raw of ['https://example.com', 'null', '{}', 'private response text']) {
    assert.throws(() => stagedId(raw), error => !error.message.includes(raw))
  }
})

function fixture() {
  return {
    active: base, log: [],
    current() { return this.active },
    eligible(id) { assert.equal(id, base) },
    stage() { this.log.push('stage'); return next },
    promote(id) { this.active = id; this.log.push('promote') },
    rollback(id) { this.active = id; this.log.push('restore') },
    verify(id) { assert.equal(this.active, id); this.log.push(id) },
  }
}

test('drill verifies the baseline, candidate and exact restored deployment', async () => {
  const io = fixture()
  await release('drill', base, '', io)
  assert.deepEqual(io.log, [base, 'stage', 'promote', next, 'restore', base])
})

test('deploy keeps a verified candidate live', async () => {
  const io = fixture()
  await release('deploy', base, '', io)
  assert.deepEqual(io.log, [base, 'stage', 'promote', next])
})

test('rollback skips building and does not require a healthy current site', async () => {
  const io = fixture()
  io.active = next
  await release('rollback', next, base, io)
  assert.deepEqual(io.log, ['restore', base])
})

test('invalid or stale requests never promote', async () => {
  const io = fixture()
  for (const op of [['deploy', other], ['deploy', '../'], ['rollback', base, base],
    ['deploy', base, next], ['rollback', base], ['force', base]]) {
    await assert.rejects(release(op[0], op[1], op[2], io))
  }
  assert.deepEqual(io.log, [])
})

test('failed candidate recovers and still fails the run', async () => {
  const io = fixture()
  io.verify = id => { if (id === next) throw Error('unhealthy') }
  await assert.rejects(release('deploy', base, '', io), /unhealthy/)
  assert.equal(io.active, base)
})

test('lost promotion response after alias switch recovers', async () => {
  const io = fixture()
  io.promote = () => { io.active = next; throw Error('timeout') }
  await assert.rejects(release('deploy', base, '', io), /timeout/)
  assert.equal(io.active, base)
})

test('refuse concurrent changes during staging or verification', async () => {
  const io = fixture()
  io.stage = () => { io.active = other; return next }
  await assert.rejects(release('deploy', base, '', io), /changed/)
  assert.equal(io.active, other)
  const second = fixture()
  second.verify = id => { if (id === next) { second.active = other; throw Error('changed') } }
  await assert.rejects(release('deploy', base, '', second), /changed/)
  assert.equal(second.active, other)
})

test('a broken restore fails a drill', async () => {
  const io = fixture()
  io.rollback = () => { throw Error('rollback failed') }
  await assert.rejects(release('drill', base, '', io), /rollback failed/)
})

test('reject wrong project, commit, readiness, preview or already promoted candidate', () => {
  const data = { id: next, projectId: 'docs', target: 'production', readyState: 'READY', meta: { releaseCommit: 'abc' } }
  assert.equal(checkDeployment(data, 'docs', 'abc'), next)
  for (const change of [{ projectId: 'other' }, { meta: {} }, { readyState: 'BUILDING' },
    { target: 'preview' }, { alias: ['info.send.it'] }]) {
    assert.throws(() => checkDeployment({ ...data, ...change }, 'docs', 'abc'))
  }
})
