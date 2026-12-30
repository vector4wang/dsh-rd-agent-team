const escapeCell = (value) => String(value ?? '')
  .replace(/\|/g, '\\|')
  .replace(/\r?\n/g, ' ')
  .trim()

export function formatShortTime(iso) {
  if (!iso) return '—'
  const str = String(iso).trim()
  const d = new Date(str)
  if (Number.isNaN(d.getTime())) return str
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

export function formatDateTime(iso) {
  if (!iso) return '—'
  const str = String(iso).trim()
  const d = new Date(str)
  if (Number.isNaN(d.getTime())) return str
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

export function formatDurationMs(ms) {
  if (!Number.isFinite(ms) || ms < 0) return ''
  const sec = Math.round(ms / 1000)
  if (sec < 60) return `${sec}s`
  const min = Math.floor(sec / 60)
  const rem = sec % 60
  if (min < 60) return rem ? `${min}m ${rem}s` : `${min}m`
  const hr = Math.floor(min / 60)
  const remMin = min % 60
  return remMin ? `${hr}h ${remMin}m` : `${hr}h`
}

function normalizeStatusForLedger(raw) {
  const s = String(raw || '').toLowerCase()
  if (s === 'completed' || s === 'done') return 'completed'
  if (s === 'in_progress' || s === 'running') return 'in_progress'
  if (s === 'gate' || s === 'blocked') return 'blocked'
  return 'pending'
}

/**
 * Reconstruct task, artifact, evidence, gate, handoff, replan, and scope-check
 * state from `runMeta`, `events`, and optional live native snapshots.
 */
export function aggregateStructuredState({
  runMeta = {},
  events = [],
  liveTasks = null,
  liveMembers = null,
} = {}) {
  const safeEvents = Array.isArray(events) ? events.filter(Boolean) : []
  const artifactsByTask = new Map()
  const artifacts = []
  const evidence = []
  const handoffs = []
  const replans = []
  const gatesByKey = new Map()
  const scopeChecks = []
  const taskTimings = new Map()
  const observedTasks = new Map()
  const observedActors = new Set()

  const touchTaskTiming = (taskId, status, ts) => {
    const id = String(taskId || '').trim()
    if (!id) return
    const prev = taskTimings.get(id) || { firstSeenAt: ts || '', startedAt: '', completedAt: '', updatedAt: ts || '' }
    if (!prev.firstSeenAt && ts) prev.firstSeenAt = ts
    if (ts) prev.updatedAt = ts
    const norm = normalizeStatusForLedger(status)
    if (norm === 'in_progress' && !prev.startedAt && ts) prev.startedAt = ts
    if (norm === 'completed' && ts) {
      if (!prev.startedAt) prev.startedAt = prev.firstSeenAt || ts
      prev.completedAt = ts
    }
    if (norm !== 'completed' && prev.completedAt && (norm === 'in_progress' || norm === 'pending')) {
      prev.completedAt = ''
    }
    taskTimings.set(id, prev)
  }

  for (const evt of safeEvents) {
    const ts = typeof evt.ts === 'string' ? evt.ts : ''
    const actor = typeof evt.actor === 'string' && evt.actor.trim() ? evt.actor.trim() : 'lead'
    const taskId = typeof evt.taskId === 'string' ? evt.taskId.trim() : ''
    const p = evt.payload && typeof evt.payload === 'object' ? evt.payload : {}
    if (actor && actor !== 'system') observedActors.add(actor)

    if (evt.type === 'task_state' && taskId) {
      touchTaskTiming(taskId, p.status, ts)
      const prev = observedTasks.get(taskId) || { id: taskId }
      observedTasks.set(taskId, {
        ...prev,
        id: taskId,
        revision: typeof p.revision === 'number' ? p.revision : prev.revision,
        subject: p.subject || prev.subject || taskId,
        description: p.description ?? prev.description ?? '',
        status: p.status || prev.status || 'pending',
        ownerName: p.owner !== undefined ? p.owner : prev.ownerName,
        blockedBy: Array.isArray(p.blockedBy) ? p.blockedBy : (prev.blockedBy || []),
        writeScopes: Array.isArray(p.writeScopes) ? p.writeScopes : (prev.writeScopes || []),
        writeScopeWarnings: Array.isArray(p.writeScopeWarnings) ? p.writeScopeWarnings : (prev.writeScopeWarnings || []),
      })
    } else if (evt.type === 'artifact') {
      const item = {
        id: evt.id || '',
        ts,
        time: formatShortTime(ts),
        actor,
        taskId,
        kind: p.kind || 'file',
        name: p.name || p.kind || p.path || '产物',
        path: p.path || p.pathOrRef || '',
        summary: p.summary || '',
        status: ['done', 'draft', 'pending'].includes(p.status) ? p.status : 'done',
      }
      artifacts.push(item)
      if (taskId) {
        if (!artifactsByTask.has(taskId)) artifactsByTask.set(taskId, [])
        const list = artifactsByTask.get(taskId)
        const existingIdx = list.findIndex(a => (item.path && a.path === item.path) || (!item.path && a.name === item.name))
        if (existingIdx >= 0) list[existingIdx] = item
        else list.push(item)
        if (!taskTimings.has(taskId)) touchTaskTiming(taskId, 'in_progress', ts)
      }
    } else if (evt.type === 'evidence') {
      evidence.push({
        id: evt.id || '',
        ts,
        time: formatShortTime(ts),
        actor,
        taskId,
        command: p.command || '',
        exitCode: typeof p.exitCode === 'number' ? p.exitCode : null,
        result: p.result || 'info',
        verified: p.verified !== false,
        summary: p.summary || '',
        artifactPath: p.artifactPath || '',
      })
      if (taskId && !taskTimings.has(taskId)) touchTaskTiming(taskId, 'in_progress', ts)
    } else if (evt.type === 'handoff') {
      const targets = Array.isArray(p.to) ? p.to : String(p.to || '').split(/[,，;\s]+/).filter(Boolean)
      for (const to of (targets.length ? targets : ['lead'])) {
        handoffs.push({
          id: evt.id || '',
          ts,
          time: formatShortTime(ts),
          from: actor,
          to,
          taskId,
          summary: p.summary || '',
          actionNeeded: p.actionNeeded || '',
          refs: Array.isArray(p.refs) ? p.refs : [],
        })
      }
    } else if (evt.type === 'gate') {
      const key = p.gateId || (taskId ? `gate:${taskId}` : evt.id || `gate-${gatesByKey.size + 1}`)
      gatesByKey.set(key, {
        id: evt.id || '',
        gateId: key,
        ts,
        time: formatShortTime(ts),
        reviewer: actor,
        owner: p.owner || '',
        taskId,
        result: p.result || 'pending',
        summary: p.summary || '',
        evidenceIds: Array.isArray(p.evidenceIds) ? p.evidenceIds : [],
        waiverReason: p.waiverReason || '',
        note: p.note || '',
      })
    } else if (evt.type === 'replan') {
      replans.push({
        id: evt.id || '',
        ts,
        time: formatShortTime(ts),
        actor,
        trigger: p.trigger || '',
        changes: p.changes || '',
        reason: p.reason || '',
        userConfirmed: p.userConfirmed === true ? '已确认' : p.userConfirmed === false ? '免确认' : String(p.userConfirmed || '—'),
        affectedTaskIds: Array.isArray(p.affectedTaskIds) ? p.affectedTaskIds : [],
      })
    } else if (evt.type === 'scope_check') {
      scopeChecks.push({
        id: evt.id || '',
        ts,
        time: formatShortTime(ts),
        actor,
        taskId,
        clean: Boolean(p.clean),
        changedFiles: Array.isArray(p.changedFiles) ? p.changedFiles : [],
        declaredScopes: Array.isArray(p.declaredScopes) ? p.declaredScopes : [],
        outOfScopeFiles: Array.isArray(p.outOfScopeFiles) ? p.outOfScopeFiles : [],
        summary: p.summary || '',
      })
    }
  }

  // Merge tasks: liveTasks > runMeta.finalTasksSnapshot / latestTasksSnapshot > observedTasks > referenced taskIds
  const rawTaskList = Array.isArray(liveTasks) && liveTasks.length
    ? liveTasks
    : Array.isArray(runMeta.finalTasksSnapshot) && runMeta.finalTasksSnapshot.length
      ? runMeta.finalTasksSnapshot
      : Array.isArray(runMeta.latestTasksSnapshot) && runMeta.latestTasksSnapshot.length
        ? runMeta.latestTasksSnapshot
        : [...observedTasks.values()]

  const tasks = []
  const seenTaskIds = new Set()
  for (const raw of rawTaskList) {
    if (!raw || raw.status === 'deleted') continue
    const id = String(raw.id || '').trim()
    if (!id || seenTaskIds.has(id)) continue
    seenTaskIds.add(id)
    const obs = observedTasks.get(id) || {}
    const timing = taskTimings.get(id) || {}
    const taskArts = artifactsByTask.get(id) || []
    tasks.push({
      id,
      revision: raw.revision ?? obs.revision ?? 1,
      subject: raw.subject || raw.title || obs.subject || id,
      description: raw.description || obs.description || '',
      status: normalizeStatusForLedger(raw.status || obs.status || 'pending'),
      owner: raw.ownerName || raw.owner || obs.ownerName || '',
      blockedBy: Array.isArray(raw.blockedBy) ? raw.blockedBy : (obs.blockedBy || []),
      writeScopes: Array.isArray(raw.writeScopes) ? raw.writeScopes : (obs.writeScopes || []),
      writeScopeWarnings: Array.isArray(raw.writeScopeWarnings) ? raw.writeScopeWarnings : (obs.writeScopeWarnings || []),
      artifacts: taskArts,
      startedAt: timing.startedAt || '',
      completedAt: timing.completedAt || '',
      updatedAt: timing.updatedAt || '',
    })
  }

  // Include synthetic tasks if events referenced taskIds not yet in native task list
  for (const refId of new Set([...artifactsByTask.keys(), ...[...gatesByKey.values()].map(g => g.taskId).filter(Boolean)])) {
    if (seenTaskIds.has(refId)) continue
    seenTaskIds.add(refId)
    const timing = taskTimings.get(refId) || {}
    tasks.push({
      id: refId,
      revision: 1,
      subject: refId,
      description: '',
      status: 'in_progress',
      owner: '',
      blockedBy: [],
      writeScopes: [],
      writeScopeWarnings: [],
      artifacts: artifactsByTask.get(refId) || [],
      startedAt: timing.startedAt || '',
      completedAt: timing.completedAt || '',
      updatedAt: timing.updatedAt || '',
    })
  }

  // Members: merge nodeSnapshot + liveMembers + observedActors
  const nodeSnapshot = Array.isArray(runMeta.nodeSnapshot) ? runMeta.nodeSnapshot : []
  const liveMemberList = Array.isArray(liveMembers) ? liveMembers : (Array.isArray(runMeta.finalMembersSnapshot) ? runMeta.finalMembersSnapshot : [])
  const members = []
  const seenHandles = new Set()

  for (const node of nodeSnapshot) {
    if (!node || node.enabled === false) continue
    const handle = String(node.id || node.name || '').trim()
    if (!handle || seenHandles.has(handle)) continue
    seenHandles.add(handle)
    const live = liveMemberList.find(m => m && (m.name === handle || m.label === node.name))
    const ownedTasks = tasks.filter(t => t.owner === handle || (node.name && t.owner === node.name))
    const modelRoute = node.provider && node.model
      ? `${node.provider}/${node.model}${node.reasoningEffort ? ` (${node.reasoningEffort})` : ''}`
      : '跟随 Leader 默认'
    let status = 'inactive（待命）'
    if (live?.activity === 'running' || ownedTasks.some(t => t.status === 'in_progress')) status = 'running'
    else if (ownedTasks.length && ownedTasks.every(t => t.status === 'completed')) status = 'inactive（完成）'
    else if (observedActors.has(handle)) status = 'inactive（已参与）'
    members.push({
      handle,
      name: node.name || handle,
      taskIds: ownedTasks.map(t => t.id),
      model: modelRoute,
      agentPreset: node.agentPreset || '',
      status,
    })
  }

  for (const live of liveMemberList) {
    const handle = String(live?.name || live?.sessionId || '').trim()
    if (!handle || seenHandles.has(handle)) continue
    seenHandles.add(handle)
    const ownedTasks = tasks.filter(t => t.owner === handle)
    members.push({
      handle,
      name: live.label || handle,
      taskIds: ownedTasks.map(t => t.id),
      model: '会话指定',
      agentPreset: live.agentPreset || '',
      status: live.activity === 'running' ? 'running' : 'inactive',
    })
  }

  return {
    tasks,
    members,
    artifacts,
    evidence,
    handoffs,
    replans,
    gates: [...gatesByKey.values()],
    scopeChecks,
    taskTimings,
  }
}

/**
 * Render a clean, human-readable and backward-compatible `team-run.md` snapshot.
 */
export function renderTeamRunMarkdown({
  runMeta = {},
  events = [],
  liveTasks = null,
  liveMembers = null,
  pluginVersion = 'v0.9.0',
} = {}) {
  const state = aggregateStructuredState({ runMeta, events, liveTasks, liveMembers })
  const mission = runMeta.mission || runMeta.slug || runMeta.runId || '研发协作运行'
  const branchCommit = [runMeta.branch || '—', runMeta.commit ? `@ ${runMeta.commit}` : ''].filter(Boolean).join(' ')
  const startedMs = runMeta.startedAt ? Date.parse(runMeta.startedAt) : NaN
  const endMs = runMeta.finishedAt ? Date.parse(runMeta.finishedAt) : (runMeta.updatedAt ? Date.parse(runMeta.updatedAt) : NaN)
  const durationText = Number.isFinite(startedMs) && Number.isFinite(endMs) && endMs >= startedMs
    ? formatDurationMs(endMs - startedMs)
    : ''

  const lines = [
    `# Team Run Ledger — ${escapeCell(mission)}（${pluginVersion} 协议）`,
    '',
    '> 自动生成只读快照（真源：`events.jsonl` + DSH 原生共享任务板）· 请勿手工编辑',
    '',
    '## 运行元数据',
    `- 运行 ID：${runMeta.runId || '—'}`,
    `- 根会话 ID：${runMeta.rootSessionId || '—'}`,
    `- 项目：${runMeta.workspacePath || '—'}`,
    `- 分支 / commit：${branchCommit}`,
    `- 运行模式：${runMeta.mode || 'native-team'}`,
    `- 开始时间：${formatDateTime(runMeta.startedAt)}`,
    ...(runMeta.finishedAt ? [`- 结束时间：${formatDateTime(runMeta.finishedAt)}${durationText ? `（耗时 ${durationText}）` : ''}`] : []),
    `- 运行状态：${runMeta.status || 'running'}`,
    ...(runMeta.roundOf ? [`- 复跑基线：${runMeta.roundOf}`] : []),
    ...(runMeta.scope ? [`- 交付范围：${escapeCell(runMeta.scope)}`] : []),
    `- 协议 / 插件版本：rd-agent-team ${pluginVersion}`,
    '',
    '## 任务表',
    '| 任务 ID | 节点名称 | owner | 状态 | blockedBy | 写入范围 | 验收标准（摘要） | 产物 |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
  ]

  if (!state.tasks.length) {
    lines.push('| — | 暂无 | — | pending | — | [] | 待创建 | 待执行 |')
  } else {
    for (const t of state.tasks) {
      const blocked = t.blockedBy?.length ? t.blockedBy.join(', ') : '—'
      const scopes = t.writeScopes?.length ? `[${t.writeScopes.join(', ')}]` : '[]'
      const descFirst = String(t.description || t.subject || '').split(/\r?\n/)[0].slice(0, 120) || t.subject
      const artCell = t.artifacts?.length
        ? t.artifacts.map(a => a.path ? `${a.name} (\`${a.path}\`)` : a.name).join('；')
        : (t.status === 'completed' ? '已完成（详见证据/摘要）' : '待执行')
      lines.push(`| ${escapeCell(t.id)} | ${escapeCell(t.subject)} | ${escapeCell(t.owner || '(待分配)')} | ${escapeCell(t.status)} | ${escapeCell(blocked)} | ${escapeCell(scopes)} | ${escapeCell(descFirst)} | ${escapeCell(artCell)} |`)
    }
  }

  lines.push(
    '',
    '## 成员表',
    '| 成员名 | 节点名称 | 当前任务 | 模型/推理强度 | Preset | 状态 |',
    '| --- | --- | --- | --- | --- | --- |',
  )
  if (!state.members.length) {
    lines.push('| — | 暂无 | — | 跟随 Leader 默认 | — | inactive |')
  } else {
    for (const m of state.members) {
      lines.push(`| ${escapeCell(m.handle)} | ${escapeCell(m.name)} | ${escapeCell(m.taskIds.join(', ') || '—')} | ${escapeCell(m.model)} | ${escapeCell(m.agentPreset || '继承')} | ${escapeCell(m.status)} |`)
    }
  }

  lines.push(
    '',
    '## 交接 / 消息表',
    '| 时间 | from | to | 摘要 | 需要的动作 |',
    '| --- | --- | --- | --- | --- |',
  )
  if (!state.handoffs.length) {
    lines.push('| — | — | — | 暂无 | — |')
  } else {
    for (const h of state.handoffs) {
      const summary = [h.taskId ? `[${h.taskId}]` : '', h.summary].filter(Boolean).join(' ')
      lines.push(`| ${escapeCell(h.time)} | ${escapeCell(h.from)} | ${escapeCell(h.to)} | ${escapeCell(summary)} | ${escapeCell(h.actionNeeded || '跟进')} |`)
    }
  }

  lines.push(
    '',
    '## 重规划表',
    '| 时间 | 触发事件 | 变更 | 原因 | 用户确认 |',
    '| --- | --- | --- | --- | --- |',
  )
  if (!state.replans.length) {
    lines.push('| — | — | 暂无 | 无需重规划 | — |')
  } else {
    for (const r of state.replans) {
      lines.push(`| ${escapeCell(r.time)} | ${escapeCell(r.trigger)} | ${escapeCell(r.changes)} | ${escapeCell(r.reason)} | ${escapeCell(r.userConfirmed)} |`)
    }
  }

  lines.push(
    '',
    '## 门禁表',
    '| 门禁 | 负责节点/成员 | 证据 | 结果 | 复核人 |',
    '| --- | --- | --- | --- | --- |',
  )
  if (!state.gates.length) {
    lines.push('| — | — | 待执行 | pending | — |')
  } else {
    for (const g of state.gates) {
      const evText = [g.summary, g.evidenceIds.length ? `(${g.evidenceIds.join(',')})` : '', g.waiverReason ? `[豁免: ${g.waiverReason}]` : ''].filter(Boolean).join(' ')
      const ownerLabel = g.owner || (state.tasks.find(t => t.id === g.taskId)?.owner) || '—'
      lines.push(`| ${escapeCell(g.gateId)} | ${escapeCell(ownerLabel)} | ${escapeCell(evText || '—')} | ${escapeCell(g.result)} | ${escapeCell(g.reviewer)} |`)
    }
  }

  lines.push(
    '',
    '## 证据表',
    '| 命令/检查 | 结果 | 产物路径 | 时间 |',
    '| --- | --- | --- | --- |',
  )
  if (!state.evidence.length) {
    lines.push('| — | 暂无 | — | — |')
  } else {
    for (const e of state.evidence) {
      const resText = [
        e.result,
        typeof e.exitCode === 'number' ? `(exit=${e.exitCode})` : '',
        e.verified === false ? '[未验证]' : '',
        e.summary,
      ].filter(Boolean).join(' · ')
      lines.push(`| ${escapeCell(e.command || '检查')} | ${escapeCell(resText)} | ${escapeCell(e.artifactPath || '—')} | ${escapeCell(formatDateTime(e.ts))} |`)
    }
  }

  if (state.scopeChecks.length) {
    const latest = state.scopeChecks[state.scopeChecks.length - 1]
    lines.push(
      '',
      '## 写入范围核验',
      `- 最近检查时间：${formatDateTime(latest.ts)}（执行人：${escapeCell(latest.actor)}）`,
      `- 约定范围：${latest.declaredScopes.length ? latest.declaredScopes.map(s => `\`${s}\``).join(', ') : '只读（`[]`）'}`,
      `- 实际改动（${latest.changedFiles.length}）：${latest.changedFiles.length ? latest.changedFiles.map(f => `\`${f}\``).join(', ') : '无'}`,
      `- 越界文件（${latest.outOfScopeFiles.length}）：${latest.outOfScopeFiles.length ? latest.outOfScopeFiles.map(f => `\`${f}\``).join(', ') : '无（符合约定）'}`,
    )
  }

  lines.push('', '## 任务摘要')
  if (state.tasks.length) {
    for (const t of state.tasks) {
      lines.push(`### ${t.id} ${escapeCell(t.subject)}`)
      if (t.description) lines.push(`- 说明：${escapeCell(t.description)}`)
      if (t.artifacts?.length) {
        for (const a of t.artifacts) {
          lines.push(`- 产物：${escapeCell(a.name)}${a.path ? ` (\`${escapeCell(a.path)}\`)` : ''}${a.summary ? ` — ${escapeCell(a.summary)}` : ''}`)
        }
      }
      const gate = state.gates.find(g => g.taskId === t.id)
      if (gate) {
        lines.push(`- 门禁：${escapeCell(gate.result)}（复核人：${escapeCell(gate.reviewer)}）${gate.summary ? ` — ${escapeCell(gate.summary)}` : ''}`)
      }
      lines.push('')
    }
  }
  if (runMeta.summary) {
    lines.push('### 最终交付结论', `- 状态：${escapeCell(runMeta.status || 'completed')}`, `- 结论：${escapeCell(runMeta.summary)}`)
    if (Array.isArray(runMeta.unverifiedItems) && runMeta.unverifiedItems.length) {
      lines.push(`- 未验证项：${runMeta.unverifiedItems.map(escapeCell).join('；')}`)
    }
    if (Array.isArray(runMeta.risks) && runMeta.risks.length) {
      lines.push(`- 风险清单：${runMeta.risks.map(escapeCell).join('；')}`)
    }
    lines.push('')
  }

  return lines.join('\n').trimEnd() + '\n'
}
