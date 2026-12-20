import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

const host = 'info.send.it'
const { VERCEL_PROJECT_ID: project, VERCEL_ORG_ID: team, VERCEL_TOKEN: token } = process.env

function deploymentId(id) {
  if (typeof id !== 'string' || !/^dpl_[a-zA-Z0-9]+$/.test(id)) throw Error('Invalid deployment ID')
  return id
}

async function api(path, method = 'GET') {
  if (!token || !/^prj_[a-zA-Z0-9]+$/.test(project) || !/^team_[a-zA-Z0-9]+$/.test(team)) {
    throw Error('Missing deployment configuration')
  }
  const response = await fetch('https://api.vercel.com/' + path + '?teamId=' + team, {
    method, redirect: 'error', signal: AbortSignal.timeout(30_000),
    headers: { Authorization: 'Bearer ' + token },
  })
  if (!response.ok) throw Error('Deployment API returned ' + response.status)
  if (method === 'GET') return response.json()
}

export function stagedId(output) {
  let result
  try {
    result = JSON.parse(output)
  } catch {
    // A parser error can include the provider response in public job logs.
    throw Error('Invalid staging response')
  }
  const deployment = result?.deployment
  if (result?.status !== 'ok' || deployment?.target !== 'production' ||
      deployment.readyState !== 'READY' || deployment.productionUrl != null) {
    throw Error('Expected a ready, unpromoted production deployment')
  }
  return deploymentId(deployment.id)
}

export function checkDeployment(data, projectId, sha) {
  if (!projectId || data.projectId !== projectId || data.readyState !== 'READY' || data.target !== 'production') {
    throw Error('Expected a ready production build in the documentation project')
  }
  if (sha && (data.meta?.releaseCommit !== sha || data.alias?.includes(host))) {
    throw Error('Expected an unpromoted build from the selected commit')
  }
  return deploymentId(data.id)
}

export async function smoke(id) {
  deploymentId(id)
  const get = async (path, type) => {
    const response = await fetch('https://' + host + path, { redirect: 'error', signal: AbortSignal.timeout(12_000) })
    if (response.status !== 200 || !response.headers.get('content-type')?.includes(type)) {
      throw Error('Documentation smoke check failed')
    }
    return response
  }
  const html = await (await get('/', 'text/html')).text()
  const scripts = [...html.matchAll(/src="(\/_next\/static\/chunks\/[^"]+\.js\?[^"]+)"/g)].map(m => m[1])
  if (!html.includes('<title>Send Documentation</title>') || !scripts.length ||
      !scripts.every(path => new URL(path, 'https://' + host).searchParams.get('dpl') === id)) {
    throw Error('Documentation assets do not match the intended deployment')
  }
  const index = await (await get('/api/search-index', 'application/json')).json()
  if (!Array.isArray(index.documents) || !index.count || index.documents.length !== index.count) {
    throw Error('Search index is empty or incomplete')
  }
  await Promise.all(scripts.map(async path => {
    if (!(await (await get(path, 'javascript')).text()).length) throw Error('Empty documentation script')
  }))
  return { scripts: scripts.length, documents: index.count }
}

const production = {
  async current() {
    const alias = await api('v4/aliases/' + host)
    if (alias.projectId !== project || alias.alias !== host) throw Error('Unexpected project or alias')
    return deploymentId(alias.deploymentId)
  },
  async eligible(id) {
    const data = await api('v13/deployments/' + deploymentId(id))
    if (checkDeployment(data, project) !== id || !data.aliasAssignedAt) {
      throw Error('Expected an existing production deployment')
    }
  },
  async stage() {
    const sha = process.env.GITHUB_SHA
    if (!/^[a-f0-9]{40}$/.test(sha)) throw Error('Missing commit')
    // Vercel builds remotely. No application dependencies or project scripts
    // are installed or run on the runner holding the deployment credential.
    let output
    try {
      output = execFileSync(join(process.env.RUNNER_TEMP, 'package/bin/vercel'), [
        'deploy', '--prod', '--skip-domain', '--force', '--non-interactive', '--yes', '--json',
        '--project', project, '--scope', team, '--meta', 'releaseCommit=' + sha,
      ], { encoding: 'utf8', timeout: 720_000, stdio: ['ignore', 'pipe', 'pipe'] }).trim()
    } catch {
      throw Error('Staging failed. Inspect the project before retrying.')
    }
    const id = stagedId(output)
    if (checkDeployment(await api('v13/deployments/' + id), project, sha) !== id) {
      throw Error('Staged deployment identity changed')
    }
    return id
  },
  promote: id => api('v10/projects/' + project + '/promote/' + deploymentId(id), 'POST'),
  rollback: id => api('v1/projects/' + project + '/rollback/' + deploymentId(id), 'POST'),
  async verify(id, from) {
    for (let i = 0; i < 24; i++) {
      const active = await this.current()
      if (active !== id && active !== from) throw Error('Another deployment is active')
      if (active === id) {
        try {
          await smoke(id)
          if (await this.current() === id) return
        } catch (err) {
          if (i === 23) throw err
        }
      }
      await wait(5000)
    }
    throw Error('Production did not converge')
  },
}

export async function release(operation, expected, restoreId, io = production) {
  if (!['drill', 'deploy', 'rollback'].includes(operation)) throw Error('Unknown operation')
  async function guard(id) {
    if (await io.current() !== deploymentId(id)) throw Error('Production changed')
  }
  async function restore(from, to) {
    if (from === to) throw Error('Rollback requires a different release')
    await io.eligible(deploymentId(to))
    await guard(from)
    await io.rollback(to)
    await io.verify(to, from)
    console.log('Verified production rollback')
  }
  deploymentId(expected)
  await guard(expected)
  if (operation === 'rollback') return restore(expected, restoreId)
  if (restoreId) throw Error('Restore ID is only for rollback')
  await io.eligible(expected)
  await io.verify(expected, expected)
  const candidate = deploymentId(await io.stage())
  if (candidate === expected) throw Error('Expected a distinct candidate')
  await guard(expected)
  try {
    await io.promote(candidate)
    await io.verify(candidate, expected)
  } catch (err) {
    // Only undo our own promotion. A timed-out request may still be queued.
    if (await io.current() === candidate) await restore(candidate, expected)
    throw err
  }
  console.log('Verified production release')
  if (operation === 'drill') await restore(candidate, expected)
}

if (import.meta.main) {
  await release(process.env.OPERATION, process.env.EXPECTED_VERSION, process.env.RESTORE_ID)
}
