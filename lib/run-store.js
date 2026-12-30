import { execFile } from 'node:child_process'
import { existsSync, realpathSync } from 'node:fs'
import {
  appendFile as appendFileAsync,
  mkdir as mkdirAsync,
  open as openAsync,
  readdir as readdirAsync,
  readFile as readFileAsync,
  rename as renameAsync,
  stat as statAsync,
  writeFile as writeFileAsync,
} from 'node:fs/promises'
import { isAbsolute, join, posix, relative, resolve, sep } from 'node:path'
import { renderTeamRunMarkdown } from './snapshot.js'

const RUN_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,127}$/

export function isValidRunId(runId) {
  const clean = String(runId || '').trim()
  if (!clean || !RUN_ID_PATTERN.test(clean)) return false
  if (clean.includes('..')) return false
  return true
}

export function sanitizeLedgerDir(raw, fallback = '.dsh/rd-agent-team') {
  const trimmed = String(raw ?? '').trim().replace(/\\/g, '/').replace(/^\/+|\/+$/g, '')
  if (!trimmed) return fallback
  if (trimmed.startsWith('~') || /^[A-Za-z]:/.test(trimmed)) return fallback
  const normalized = posix.normalize(trimmed)
  if (!normalized || normalized === '.' || normalized === '..' || normalized.startsWith('../') || normalized.includes('/../')) {
    return fallback
  }
  return normalized
}

export function assertSafeRunDir(workspacePath, ledgerDir, runId) {
  if (!workspacePath || typeof workspacePath !== 'string') {
    throw new Error('workspacePath is required')
  }
  if (!isValidRunId(runId)) {
    throw new Error(`invalid runId: ${String(runId)}`)
  }
  const safeLedger = sanitizeLedgerDir(ledgerDir)
  const wsRoot = resolve(workspacePath)
  const targetDir = resolve(wsRoot, safeLedger, runId)
  const rel = relative(wsRoot, targetDir)
  if (!rel || rel.startsWith('..') || isAbsolute(rel)) {
    throw new Error('run directory escapes workspace root')
  }
  // Guard against symlinks inside ledgerDir or runId pointing outside the workspace root.
  if (existsSync(wsRoot)) {
    try {
      const realWs = realpathSync(wsRoot)
      let probe = targetDir
      while (!existsSync(probe) && probe !== wsRoot) {
        const parent = resolve(probe, '..')
        if (parent === probe) break
        probe = parent
      }
      if (existsSync(probe)) {
        const realProbe = realpathSync(probe)
        const realRel = relative(realWs, realProbe)
        if (realRel.startsWith('..') || isAbsolute(realRel)) {
          throw new Error('run directory resolves outside workspace root via symlink')
        }
      }
    } catch (err) {
      if (err && /symlink/.test(String(err.message || ''))) throw err
    }
  }
  return { wsRoot, safeLedger, targetDir }
}

function slugify(raw, fallback = 'run') {
  const ascii = String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
  return ascii || fallback
}

function formatRunTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
}

function execGit(workspacePath, args, timeout = 5000) {
  return new Promise((resolvePromise) => {
    execFile('git', args, { cwd: workspacePath, timeout, maxBuffer: 2 * 1024 * 1024 }, (err, stdout) => {
      if (err) {
        resolvePromise({ ok: false, stdout: '', error: String(err.message || err) })
        return
      }
      resolvePromise({ ok: true, stdout: String(stdout || '') })
    })
  })
}

export async function readGitContext(workspacePath) {
  if (!workspacePath || !existsSync(workspacePath)) {
    return { isRepo: false, branch: '', commit: '' }
  }
  const [branchRes, commitRes] = await Promise.all([
    execGit(workspacePath, ['rev-parse', '--abbrev-ref', 'HEAD']),
    execGit(workspacePath, ['rev-parse', '--short', 'HEAD']),
  ])
  if (!branchRes.ok && !commitRes.ok) {
    return { isRepo: false, branch: '', commit: '' }
  }
  return {
    isRepo: true,
    branch: branchRes.stdout.trim(),
    commit: commitRes.stdout.trim(),
  }
}

function normalizeRepoPath(raw) {
  let clean = String(raw || '').trim().replace(/^"+|"+$/g, '').replace(/\\/g, '/')
  if (clean.includes(' -> ')) clean = clean.split(' -> ').pop().trim().replace(/^"+|"+$/g, '')
  return clean.replace(/^\.\/+/, '').replace(/^\/+/, '')
}

export function pathMatchesWriteScope(filePath, scope) {
  const cleanFile = normalizeRepoPath(filePath)
  const cleanScope = normalizeRepoPath(scope).replace(/\/+$/, '')
  if (!cleanFile || !cleanScope) return false
  if (cleanScope === '.' || cleanScope === '*') return true
  if (cleanFile === cleanScope) return true
  return cleanFile.startsWith(`${cleanScope}/`)
}

/**
 * Inspect actual working tree changes via `git status` + `git diff` and compare
 * against declared native task `writeScopes` (soft gate: never blocks execution).
 */
export async function checkWorkspaceScopes({
  workspacePath,
  ledgerDir = '.dsh/rd-agent-team',
  declaredScopes = [],
  tasks = [],
  taskId = '',
} = {}) {
  if (!workspacePath || !existsSync(workspacePath)) {
    return {
      gitAvailable: false,
      clean: true,
      changedFiles: [],
      declaredScopes: [],
      outOfScopeFiles: [],
      taskViolations: [],
      summary: '工作区路径不存在，跳过 Git 范围核验',
    }
  }
  let statusRes = await execGit(workspacePath, ['status', '--porcelain=v1', '-uall'])
  let truncated = false
  if (!statusRes.ok && /maxBuffer/i.test(String(statusRes.error || ''))) {
    truncated = true
    statusRes = await execGit(workspacePath, ['status', '--porcelain=v1', '--untracked-files=normal'])
  }
  if (!statusRes.ok) {
    return {
      gitAvailable: false,
      clean: true,
      changedFiles: [],
      declaredScopes: Array.isArray(declaredScopes) ? declaredScopes : [],
      outOfScopeFiles: [],
      taskViolations: [],
      summary: '当前工作区不是 Git 仓库或 Git 不可用，跳过范围核验',
    }
  }
  const diffRes = await execGit(workspacePath, ['diff', '--name-only', 'HEAD'])
  const safeLedgerPrefix = sanitizeLedgerDir(ledgerDir)
  const fileSet = new Set()

  for (const line of statusRes.stdout.split(/\r?\n/)) {
    if (!line || line.length < 4) continue
    const file = normalizeRepoPath(line.slice(3))
    if (file) fileSet.add(file)
  }
  if (diffRes.ok) {
    for (const line of diffRes.stdout.split(/\r?\n/)) {
      const file = normalizeRepoPath(line)
      if (file) fileSet.add(file)
    }
  }

  // Ignore the plugin's own run ledger directory
  const changedFiles = [...fileSet]
    .filter(f => f !== safeLedgerPrefix && !f.startsWith(`${safeLedgerPrefix}/`))
    .sort()

  let effectiveScopes = Array.isArray(declaredScopes) ? declaredScopes.filter(Boolean) : []
  const relevantTasks = Array.isArray(tasks)
    ? tasks.filter(t => t && t.status !== 'deleted' && (!taskId || t.id === taskId))
    : []
  if (!effectiveScopes.length && relevantTasks.length) {
    const set = new Set()
    for (const t of relevantTasks) {
      for (const s of Array.isArray(t.writeScopes) ? t.writeScopes : []) {
        if (s && String(s).trim()) set.add(String(s).trim())
      }
    }
    effectiveScopes = [...set]
  }

  const outOfScopeFiles = changedFiles.filter(
    file => !effectiveScopes.some(scope => pathMatchesWriteScope(file, scope)),
  )

  const taskViolations = []
  if (taskId && relevantTasks.length === 1) {
    const t = relevantTasks[0]
    const tScopes = Array.isArray(t.writeScopes) ? t.writeScopes.filter(Boolean) : []
    const bad = changedFiles.filter(f => !tScopes.some(s => pathMatchesWriteScope(f, s)))
    if (bad.length) {
      taskViolations.push({ taskId: t.id, declaredScopes: tScopes, outOfScopeFiles: bad })
    }
  }

  const clean = outOfScopeFiles.length === 0
  const scopeDesc = effectiveScopes.length ? effectiveScopes.join(', ') : '[] (只读)'
  const summary = changedFiles.length === 0
    ? `工作区无业务文件改动（约定范围：${scopeDesc}）`
    : clean
      ? `共 ${changedFiles.length} 个改动文件均在约定写入范围内（${scopeDesc}）`
      : `检测到 ${outOfScopeFiles.length}/${changedFiles.length} 个改动文件超出约定范围（约定：${scopeDesc}；越界：${outOfScopeFiles.slice(0, 6).join(', ')}${outOfScopeFiles.length > 6 ? '…' : ''}）`

  return {
    gitAvailable: true,
    clean,
    ...(truncated ? { truncated: true } : {}),
    changedFiles,
    declaredScopes: effectiveScopes,
    outOfScopeFiles,
    taskViolations,
    summary: truncated ? `${summary}（未跟踪文件过多，已回退目录级摘要）` : summary,
  }
}

export async function parseEventsJsonl(rawText) {
  const events = []
  for (const line of String(rawText || '').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed) continue
    try {
      const parsed = JSON.parse(trimmed)
      if (parsed && typeof parsed === 'object') events.push(parsed)
    } catch {
      // ignore malformed trailing line if crash occurred mid-write
    }
  }
  return events
}

async function atomicWriteJson(filePath, data) {
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`
  await writeFileAsync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8')
  await renameAsync(tmp, filePath)
}

/**
 * Serialized append-only store for `<workspace>/<ledgerDir>/<runId>/{run.json, events.jsonl, team-run.md}`.
 */
const MAX_EVENTS_READ_BYTES = 8 * 1024 * 1024

async function readEventsFileBounded(eventsPath, maxBytes = MAX_EVENTS_READ_BYTES) {
  const info = await statAsync(eventsPath)
  if (info.size <= maxBytes) {
    return { text: await readFileAsync(eventsPath, 'utf8'), truncated: false }
  }
  const handle = await openAsync(eventsPath, 'r')
  try {
    const start = Math.max(0, info.size - maxBytes)
    const length = info.size - start
    const buf = Buffer.allocUnsafe(length)
    await handle.read(buf, 0, length, start)
    const raw = buf.toString('utf8')
    const firstNewline = raw.indexOf('\n')
    return { text: firstNewline >= 0 ? raw.slice(firstNewline + 1) : raw, truncated: true }
  } finally {
    await handle.close()
  }
}

export class RunStore {
  constructor({ pluginVersion = 'v0.9.0', snapshotDebounceMs = 120 } = {}) {
    this.pluginVersion = pluginVersion
    this.snapshotDebounceMs = snapshotDebounceMs
    this.tails = new Map()
    this.counters = new Map()
    this.activeRunBySession = new Map()
    this.snapshotTimers = new Map()
    this.liveContextProviders = new Map()
  }

  _queueKey(targetDir) {
    return resolve(targetDir)
  }

  _enqueue(targetDir, taskFn) {
    const key = this._queueKey(targetDir)
    const prev = this.tails.get(key) || Promise.resolve()
    const next = prev.then(taskFn, taskFn)
    const tracked = next.finally(() => {
      if (this.tails.get(key) === tracked) this.tails.delete(key)
    })
    this.tails.set(key, tracked)
    return next
  }

  setLiveContextProvider(rootSessionId, fn) {
    if (!rootSessionId) return
    if (typeof fn === 'function') this.liveContextProviders.set(rootSessionId, fn)
    else this.liveContextProviders.delete(rootSessionId)
  }

  async readRunBundle(workspacePath, ledgerDir, runId) {
    const { safeLedger, targetDir } = assertSafeRunDir(workspacePath, ledgerDir, runId)
    const runJsonPath = join(targetDir, 'run.json')
    const eventsPath = join(targetDir, 'events.jsonl')
    const mdPath = join(targetDir, 'team-run.md')
    let runMeta = null
    let events = []
    let eventsTruncated = false
    let text = ''
    try {
      runMeta = JSON.parse(await readFileAsync(runJsonPath, 'utf8'))
    } catch {}
    try {
      const readRes = await readEventsFileBounded(eventsPath)
      events = await parseEventsJsonl(readRes.text)
      eventsTruncated = readRes.truncated
    } catch {}
    try {
      text = await readFileAsync(mdPath, 'utf8')
    } catch {}
    return {
      structured: Boolean(runMeta || events.length),
      runMeta,
      events,
      ...(eventsTruncated ? { eventsTruncated: true } : {}),
      text,
      targetDir,
      ledgerPath: [safeLedger, runId, 'team-run.md'].join('/'),
      eventsRelPath: [safeLedger, runId, 'events.jsonl'].join('/'),
    }
  }

  async findActiveRunId(workspacePath, ledgerDir, rootSessionId) {
    if (!workspacePath) return ''
    const safeLedger = sanitizeLedgerDir(ledgerDir)
    if (rootSessionId && this.activeRunBySession.has(rootSessionId)) {
      const cached = this.activeRunBySession.get(rootSessionId)
      if (cached && cached.workspacePath === resolve(workspacePath)) {
        const runJson = join(cached.targetDir, 'run.json')
        if (existsSync(runJson)) return cached.runId
      }
    }
    const ledgerRoot = join(resolve(workspacePath), safeLedger)
    let entries = []
    try {
      entries = await readdirAsync(ledgerRoot, { withFileTypes: true })
    } catch {
      return ''
    }
    const candidates = []
    for (const entry of entries) {
      if (!entry.isDirectory() || !isValidRunId(entry.name)) continue
      const runJsonPath = join(ledgerRoot, entry.name, 'run.json')
      try {
        const meta = JSON.parse(await readFileAsync(runJsonPath, 'utf8'))
        if (rootSessionId && meta.rootSessionId === rootSessionId) {
          candidates.push(meta)
        }
      } catch {}
    }
    candidates.sort((a, b) => String(b.startedAt || '').localeCompare(String(a.startedAt || '')))
    const running = candidates.find(m => m.status === 'running') || candidates[0]
    if (running && isValidRunId(running.runId)) {
      if (rootSessionId) {
        this.activeRunBySession.set(rootSessionId, {
          runId: running.runId,
          workspacePath: resolve(workspacePath),
          targetDir: join(ledgerRoot, running.runId),
        })
      }
      return running.runId
    }
    return ''
  }

  async startRun({
    workspacePath,
    ledgerDir = '.dsh/rd-agent-team',
    rootSessionId = '',
    mission = '',
    slug = '',
    scope = '',
    roundOf = '',
    mode = 'native-team',
    nodeSnapshot = [],
    actor = 'lead',
    liveTasks = null,
    liveMembers = null,
  }) {
    if (!workspacePath) throw new Error('workspacePath is required to start a run')
    const safeLedger = sanitizeLedgerDir(ledgerDir)
    const wsRoot = resolve(workspacePath)
    const ledgerRoot = join(wsRoot, safeLedger)
    await mkdirAsync(ledgerRoot, { recursive: true })

    const stamp = formatRunTimestamp()
    const baseSlug = slugify(slug || mission, rootSessionId ? `s-${String(rootSessionId).slice(-6)}` : 'team-run')
    let runId = `${stamp}-${baseSlug}`
    let suffix = 2
    while (existsSync(join(ledgerRoot, runId))) {
      runId = `${stamp}-${baseSlug}-${suffix++}`
    }

    const { targetDir } = assertSafeRunDir(wsRoot, safeLedger, runId)
    const git = await readGitContext(wsRoot)

    return this._enqueue(targetDir, async () => {
      await mkdirAsync(targetDir, { recursive: true })
      const now = new Date().toISOString()
      const runMeta = {
        schemaVersion: 1,
        runId,
        rootSessionId: String(rootSessionId || ''),
        workspacePath: wsRoot,
        ledgerDir: safeLedger,
        mission: String(mission || baseSlug).trim(),
        slug: baseSlug,
        scope: String(scope || '').trim(),
        roundOf: String(roundOf || '').trim(),
        branch: git.branch,
        commit: git.commit,
        mode: String(mode || 'native-team'),
        status: 'running',
        startedAt: now,
        updatedAt: now,
        finishedAt: '',
        summary: '',
        unverifiedItems: [],
        risks: [],
        eventCount: 1,
        nodeSnapshot: Array.isArray(nodeSnapshot) ? nodeSnapshot : [],
        latestTasksSnapshot: Array.isArray(liveTasks) ? liveTasks : [],
      }
      const evt = {
        v: 1,
        id: 'evt-00001',
        ts: now,
        runId,
        type: 'run_started',
        actor: actor || 'lead',
        payload: {
          mission: runMeta.mission,
          branch: git.branch,
          commit: git.commit,
          mode: runMeta.mode,
          scope: runMeta.scope,
          roundOf: runMeta.roundOf,
        },
      }
      this.counters.set(this._queueKey(targetDir), 1)
      await atomicWriteJson(join(targetDir, 'run.json'), runMeta)
      await writeFileAsync(join(targetDir, 'events.jsonl'), JSON.stringify(evt) + '\n', 'utf8')
      const md = renderTeamRunMarkdown({
        runMeta,
        events: [evt],
        liveTasks,
        liveMembers,
        pluginVersion: this.pluginVersion,
      })
      await writeFileAsync(join(targetDir, 'team-run.md'), md, 'utf8')

      if (rootSessionId) {
        this.activeRunBySession.set(rootSessionId, { runId, workspacePath: wsRoot, targetDir })
      }
      return {
        runId,
        eventId: evt.id,
        ledgerPath: [safeLedger, runId, 'team-run.md'].join('/'),
        eventsPath: [safeLedger, runId, 'events.jsonl'].join('/'),
        branch: git.branch,
        commit: git.commit,
        startedAt: now,
      }
    })
  }

  async ensureRun({
    workspacePath,
    ledgerDir = '.dsh/rd-agent-team',
    rootSessionId = '',
    runId = '',
    nodeSnapshot = [],
    liveTasks = null,
    liveMembers = null,
  }) {
    if (runId) {
      assertSafeRunDir(workspacePath, ledgerDir, runId)
      return runId
    }
    const found = await this.findActiveRunId(workspacePath, ledgerDir, rootSessionId)
    if (found) return found
    const created = await this.startRun({
      workspacePath,
      ledgerDir,
      rootSessionId,
      mission: '研发协作运行',
      slug: 'auto',
      nodeSnapshot,
      liveTasks,
      liveMembers,
    })
    return created.runId
  }

  async appendEvent({
    workspacePath,
    ledgerDir = '.dsh/rd-agent-team',
    runId,
    rootSessionId = '',
    type,
    actor = 'lead',
    taskId = '',
    payload = {},
    nodeSnapshot = [],
    liveTasks = null,
    liveMembers = null,
    flushImmediate = false,
  }) {
    const effectiveRunId = await this.ensureRun({
      workspacePath,
      ledgerDir,
      rootSessionId,
      runId,
      nodeSnapshot,
      liveTasks,
      liveMembers,
    })
    const { safeLedger, targetDir } = assertSafeRunDir(workspacePath, ledgerDir, effectiveRunId)

    return this._enqueue(targetDir, async () => {
      await mkdirAsync(targetDir, { recursive: true })
      const key = this._queueKey(targetDir)
      const eventsPath = join(targetDir, 'events.jsonl')
      const runJsonPath = join(targetDir, 'run.json')

      let count = this.counters.get(key)
      if (typeof count !== 'number') {
        let existingEvents = []
        try { existingEvents = await parseEventsJsonl(await readFileAsync(eventsPath, 'utf8')) } catch {}
        count = existingEvents.length
      }
      const nextCount = count + 1
      this.counters.set(key, nextCount)
      const now = new Date().toISOString()
      const eventId = `evt-${String(nextCount).padStart(5, '0')}`
      const evt = {
        v: 1,
        id: eventId,
        ts: now,
        runId: effectiveRunId,
        type: String(type || 'note'),
        actor: String(actor || 'lead'),
        ...(taskId ? { taskId: String(taskId) } : {}),
        payload: payload && typeof payload === 'object' ? payload : {},
      }
      await appendFileAsync(eventsPath, JSON.stringify(evt) + '\n', 'utf8')

      let runMeta = null
      try { runMeta = JSON.parse(await readFileAsync(runJsonPath, 'utf8')) } catch {}
      if (!runMeta) {
        const git = await readGitContext(workspacePath)
        runMeta = {
          schemaVersion: 1,
          runId: effectiveRunId,
          rootSessionId: String(rootSessionId || ''),
          workspacePath: resolve(workspacePath),
          ledgerDir: safeLedger,
          mission: effectiveRunId,
          slug: effectiveRunId,
          branch: git.branch,
          commit: git.commit,
          mode: 'native-team',
          status: 'running',
          startedAt: now,
          updatedAt: now,
          finishedAt: '',
          nodeSnapshot: Array.isArray(nodeSnapshot) ? nodeSnapshot : [],
        }
      }
      runMeta.updatedAt = now
      runMeta.eventCount = nextCount
      if (rootSessionId && !runMeta.rootSessionId) runMeta.rootSessionId = String(rootSessionId)
      if (Array.isArray(liveTasks) && liveTasks.length) runMeta.latestTasksSnapshot = liveTasks
      if (type === 'run_finished') {
        runMeta.status = payload?.status || 'completed'
        runMeta.finishedAt = now
        runMeta.summary = payload?.summary || ''
        runMeta.unverifiedItems = Array.isArray(payload?.unverifiedItems) ? payload.unverifiedItems : []
        runMeta.risks = Array.isArray(payload?.risks) ? payload.risks : []
        if (Array.isArray(liveTasks)) runMeta.finalTasksSnapshot = liveTasks
        if (Array.isArray(liveMembers)) runMeta.finalMembersSnapshot = liveMembers
      }
      await atomicWriteJson(runJsonPath, runMeta)

      if (flushImmediate || this.snapshotDebounceMs <= 0) {
        await this._writeSnapshotNow(targetDir, runMeta, liveTasks, liveMembers)
      } else {
        this._scheduleSnapshot(workspacePath, safeLedger, effectiveRunId, rootSessionId)
      }

      if (type === 'run_finished') {
        this.counters.delete(key)
        if (rootSessionId) {
          const cached = this.activeRunBySession.get(rootSessionId)
          if (cached && cached.runId === effectiveRunId) this.activeRunBySession.delete(rootSessionId)
        }
      }

      return {
        runId: effectiveRunId,
        eventId,
        ts: now,
        ledgerPath: [safeLedger, effectiveRunId, 'team-run.md'].join('/'),
        eventsPath: [safeLedger, effectiveRunId, 'events.jsonl'].join('/'),
      }
    })
  }

  async _writeSnapshotNow(targetDir, runMetaInput = null, liveTasks = null, liveMembers = null) {
    let runMeta = runMetaInput
    if (!runMeta) {
      try { runMeta = JSON.parse(await readFileAsync(join(targetDir, 'run.json'), 'utf8')) } catch { runMeta = {} }
    }
    let events = []
    try { events = await parseEventsJsonl(await readFileAsync(join(targetDir, 'events.jsonl'), 'utf8')) } catch {}
    let resolvedTasks = liveTasks
    let resolvedMembers = liveMembers
    if ((!resolvedTasks || !resolvedMembers) && runMeta?.rootSessionId) {
      const provider = this.liveContextProviders.get(runMeta.rootSessionId)
      if (typeof provider === 'function') {
        try {
          const live = provider()
          if (!resolvedTasks && Array.isArray(live?.tasks)) resolvedTasks = live.tasks
          if (!resolvedMembers && Array.isArray(live?.members)) resolvedMembers = live.members
        } catch {}
      }
    }
    const md = renderTeamRunMarkdown({
      runMeta,
      events,
      liveTasks: resolvedTasks,
      liveMembers: resolvedMembers,
      pluginVersion: this.pluginVersion,
    })
    await writeFileAsync(join(targetDir, 'team-run.md'), md, 'utf8')
    return md
  }

  _scheduleSnapshot(workspacePath, ledgerDir, runId, rootSessionId) {
    const { targetDir } = assertSafeRunDir(workspacePath, ledgerDir, runId)
    const key = this._queueKey(targetDir)
    if (this.snapshotTimers.has(key)) return
    const timer = setTimeout(() => {
      this.snapshotTimers.delete(key)
      void this._enqueue(targetDir, async () => {
        await this._writeSnapshotNow(targetDir, null, null, null)
      }).catch(() => {})
    }, this.snapshotDebounceMs)
    if (typeof timer.unref === 'function') timer.unref()
    this.snapshotTimers.set(key, timer)
  }

  async flushRun(workspacePath, ledgerDir, runId) {
    const { targetDir } = assertSafeRunDir(workspacePath, ledgerDir, runId)
    const key = this._queueKey(targetDir)
    const pendingTimer = this.snapshotTimers.get(key)
    if (pendingTimer) {
      clearTimeout(pendingTimer)
      this.snapshotTimers.delete(key)
    }
    return this._enqueue(targetDir, async () => this._writeSnapshotNow(targetDir))
  }

  releaseSession(sessionId) {
    if (!sessionId) return
    const sid = String(sessionId)
    this.activeRunBySession.delete(sid)
    this.liveContextProviders.delete(sid)
  }

  dispose() {
    for (const timer of this.snapshotTimers.values()) clearTimeout(timer)
    this.snapshotTimers.clear()
    this.liveContextProviders.clear()
    this.activeRunBySession.clear()
    this.counters.clear()
  }
}
