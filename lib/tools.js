import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkWorkspaceScopes } from './run-store.js'

export const RD_TEAM_LEADER_TOOL_NAMES = Object.freeze([
  'rd_team_start_run',
  'rd_team_record_artifact',
  'rd_team_record_evidence',
  'rd_team_log_handoff',
  'rd_team_record_gate',
  'rd_team_record_replan',
  'rd_team_check_scopes',
  'rd_team_finish_run',
])

export const RD_TEAM_MEMBER_TOOL_NAMES = Object.freeze([
  'rd_team_record_artifact',
  'rd_team_record_evidence',
  'rd_team_log_handoff',
  'rd_team_record_gate',
  'rd_team_check_scopes',
])

class FallbackToolArgsError extends Error {
  constructor(violations) {
    const list = Array.isArray(violations) ? violations : [String(violations)]
    super(list.join('; '))
    this.name = 'ToolArgsError'
    this.code = 'INVALID_TOOL_ARGS'
    this.violations = list
  }
}

class FallbackToolContextUnavailableError extends Error {
  constructor(message) {
    super(message)
    this.name = 'ToolContextUnavailableError'
    this.code = 'TOOL_CONTEXT_UNAVAILABLE'
  }
}

class FallbackAgentToolRegistry {
  constructor() {
    this._tools = new Map()
    this._added = new WeakMap()
  }

  register(def) {
    if (this._tools.has(def.name)) {
      throw new Error(`tool "${def.name}" is already registered`)
    }
    this._tools.set(def.name, def)
    return () => { this._tools.delete(def.name) }
  }

  get(name, scope) {
    if (scope !== undefined && this._added.get(scope)?.has(name) !== true) return undefined
    return this._tools.get(name)
  }

  getAll(scope) {
    const all = [...this._tools.values()]
    if (scope === undefined) return all
    const names = this._added.get(scope)
    return names === undefined ? [] : all.filter(t => names.has(t.name))
  }

  set(agent, names) {
    for (const name of names) {
      if (!this._tools.has(name)) throw new Error(`cannot add unregistered tool "${name}"`)
    }
    this._added.set(agent, new Set(names))
  }
}

function fallbackDefineTool(options) {
  return {
    name: options.name,
    host: options.host || 'independent',
    description: options.description,
    parameters: options.parameters,
    output: options.output,
    isConcurrencySafe: options.isConcurrencySafe,
    execute: options.execute,
  }
}

let cachedToolsRuntime = null

export function loadDshToolsRuntime() {
  if (cachedToolsRuntime) return cachedToolsRuntime
  const candidates = [
    process.env.DSH_INSTALL_DIR ? join(process.env.DSH_INSTALL_DIR, 'package.json') : '',
    process.env.DSH_PROFILE_DIR ? join(process.env.DSH_PROFILE_DIR, 'package.json') : '',
    process.resourcesPath ? join(process.resourcesPath, 'app.asar/node_modules/@deepseek-ai/dsh/package.json') : '',
    process.resourcesPath ? join(process.resourcesPath, 'app/node_modules/@deepseek-ai/dsh/package.json') : '',
    process.resourcesPath ? join(process.resourcesPath, 'app.asar/dsh/package.json') : '',
    '/Applications/DSH NEXT.app/Contents/Resources/app.asar/node_modules/@deepseek-ai/dsh/package.json',
    '/Applications/DSH NEXT.app/Contents/Resources/app.asar/dsh/package.json',
    '/Applications/DeepSeek Harness.app/Contents/Resources/app.asar/node_modules/@deepseek-ai/dsh/package.json',
    '/Applications/DeepSeek Harness.app/Contents/Resources/app.asar/dsh/package.json',
    join(homedir(), '.dsh/profiles/desktop/package.json'),
    fileURLToPath(import.meta.url),
  ].filter(Boolean)

  for (const anchor of candidates) {
    try {
      const req = createRequire(anchor)
      const toolsMod = req('@deepseek-ai/dsh-tools')
      const pipeMod = req('@deepseek-ai/dsh-tools/pipeline')
      if (typeof toolsMod?.defineTool === 'function' && typeof pipeMod?.AgentToolRegistry === 'function') {
        cachedToolsRuntime = {
          native: true,
          defineTool: toolsMod.defineTool,
          ToolArgsError: toolsMod.ToolArgsError || FallbackToolArgsError,
          ToolContextUnavailableError: toolsMod.ToolContextUnavailableError || FallbackToolContextUnavailableError,
          AgentToolRegistry: pipeMod.AgentToolRegistry,
        }
        return cachedToolsRuntime
      }
    } catch {
      // try next candidate
    }
  }

  cachedToolsRuntime = {
    native: false,
    defineTool: fallbackDefineTool,
    ToolArgsError: FallbackToolArgsError,
    ToolContextUnavailableError: FallbackToolContextUnavailableError,
    AgentToolRegistry: FallbackAgentToolRegistry,
  }
  return cachedToolsRuntime
}

function jsonOutput(schema) {
  return {
    schema,
    render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }],
  }
}

const GENERIC_EVENT_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: true,
  properties: {
    ok: { type: 'boolean', required: true },
    runId: { type: 'string', required: true },
    eventId: { type: 'string' },
    ledgerPath: { type: 'string' },
    eventsPath: { type: 'string' },
  },
}

const SCOPE_CHECK_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: true,
  properties: {
    ok: { type: 'boolean', required: true },
    gitAvailable: { type: 'boolean', required: true },
    clean: { type: 'boolean', required: true },
    changedFiles: { type: 'array', required: true, items: { type: 'string' } },
    declaredScopes: { type: 'array', required: true, items: { type: 'string' } },
    outOfScopeFiles: { type: 'array', required: true, items: { type: 'string' } },
    summary: { type: 'string', required: true },
  },
}

const LEADER_GUIDANCE = `Structured R&D Run Ledger tools (rd_team_*) are active in this Team session.
- Do NOT hand-edit team-run.md; the plugin renders it automatically from events.jsonl + native shared tasks.
- Lead lifecycle: call rd_team_start_run once before dispatching tasks, rd_team_record_replan on DAG/scope adjustments, rd_team_check_scopes before final sign-off, and rd_team_finish_run when concluding.
- Shared tasks stay on native team_task_*; teammates record their own artifacts, evidence, handoffs, and independent gates via rd_team_record_artifact / rd_team_record_evidence / rd_team_log_handoff / rd_team_record_gate.`

const MEMBER_GUIDANCE = `Structured R&D Run Ledger tools (rd_team_*) are active in this Team session.
- After claiming/executing your native shared task, directly record outputs with rd_team_record_artifact, real commands/checks with rd_team_record_evidence, peer handoffs with rd_team_log_handoff, and peer review sign-offs with rd_team_record_gate (task owner cannot approve their own gate without waiver_reason).
- Do NOT edit team-run.md manually.`

/**
 * Create the 8 `rd_team_*` tool definitions bound to a `RunStore` and runtime resolvers.
 */
export function createRdTeamTools({
  runStore,
  getConfigValues,
  resolveWorkspaceForSession,
  getAgentTeams,
  getSubagents,
  runtime = loadDshToolsRuntime(),
}) {
  const { defineTool, ToolArgsError, ToolContextUnavailableError } = runtime

  const resolveCallerContext = (exec, toolName) => {
    const caller = exec?.agent
    if (!caller) throw new ToolContextUnavailableError(`${toolName} requires a calling Agent`)
    const subagents = typeof getSubagents === 'function' ? getSubagents() : null
    const agentTeams = typeof getAgentTeams === 'function' ? getAgentTeams() : null
    const root = typeof subagents?.rootOf === 'function' ? subagents.rootOf(caller) : (caller.root || caller)
    const isLeader = root === caller
    const names = typeof subagents?.namesOf === 'function' ? subagents.namesOf(caller) : null
    const actor = names?.self || caller.name || (isLeader ? 'lead' : String(caller?.session?.id || caller?.id || 'member'))
    const rootSessionId = String(root?.session?.id || root?.id || '')
    const cwdFromSession = root?.session?.header?.cwd || caller?.session?.header?.cwd || ''
    const workspacePath = cwdFromSession || (typeof resolveWorkspaceForSession === 'function' ? resolveWorkspaceForSession(rootSessionId) : '') || ''
    if (!workspacePath) {
      throw new ToolContextUnavailableError(`${toolName}: unable to resolve workspace path for session "${rootSessionId}"`)
    }
    const cfg = typeof getConfigValues === 'function' ? getConfigValues() : {}
    const ledgerDir = cfg?.ledgerDir || '.dsh/rd-agent-team'
    const nodeSnapshot = Array.isArray(cfg?.nodes) ? cfg.nodes.filter(n => n && n.enabled !== false) : []

    let liveTasks = []
    if (typeof agentTeams?.listTasks === 'function') {
      try {
        liveTasks = agentTeams.listTasks(caller).map(t => ({
          id: String(t.id),
          revision: t.revision,
          subject: t.subject,
          description: t.description,
          status: t.status,
          ownerId: t.ownerId,
          ownerName: t.ownerName,
          owner: t.ownerName ?? (t.ownerId === rootSessionId ? 'lead' : t.ownerId),
          blockedBy: Array.isArray(t.blockedBy) ? [...t.blockedBy] : [],
          writeScopes: Array.isArray(t.writeScopes) ? [...t.writeScopes] : [],
          ready: Boolean(t.ready),
          writeScopeWarnings: Array.isArray(t.writeScopeWarnings) ? [...t.writeScopeWarnings] : [],
        }))
      } catch {}
    }

    return {
      caller,
      root,
      isLeader,
      actor,
      rootSessionId,
      workspacePath,
      cfg,
      ledgerDir,
      nodeSnapshot,
      liveTasks,
      agentTeams,
    }
  }

  const assertLeader = (info, toolName) => {
    if (!info.isLeader) {
      throw new ToolArgsError([`${toolName} can only be called by the Team Lead (root agent); current caller is "${info.actor}"`])
    }
  }

  const startRunTool = defineTool({
    name: 'rd_team_start_run',
    host: 'independent',
    description: 'Initialize a new structured R&D Agent Team run directory (run.json + events.jsonl + auto-rendered team-run.md). Lead only.',
    parameters: {
      mission: { type: 'string', required: true, description: 'Concise mission title for this run.' },
      slug: { type: 'string', description: 'Optional short ASCII slug appended to timestamp in runId (e.g. "auth-refactor-r1").' },
      scope: { type: 'string', description: 'Optional delivery scope or user constraints summary.' },
      round_of: { type: 'string', description: 'Optional previous runId when starting a new rerun round in the same session.' },
    },
    output: jsonOutput(GENERIC_EVENT_OUTPUT_SCHEMA),
    async execute(args, exec) {
      const info = resolveCallerContext(exec, 'rd_team_start_run')
      assertLeader(info, 'rd_team_start_run')
      const mission = String(args.mission || '').trim()
      if (!mission) throw new ToolArgsError(['mission must be a non-empty string'])
      const started = await runStore.startRun({
        workspacePath: info.workspacePath,
        ledgerDir: info.ledgerDir,
        rootSessionId: info.rootSessionId,
        mission,
        slug: args.slug || '',
        scope: args.scope || '',
        roundOf: args.round_of || '',
        mode: 'native-team',
        nodeSnapshot: info.nodeSnapshot,
        actor: info.actor,
        liveTasks: info.liveTasks,
      })
      return { ok: true, ...started }
    },
  })

  const recordArtifactTool = defineTool({
    name: 'rd_team_record_artifact',
    host: 'independent',
    description: 'Record a deliverable file, report, or code artifact produced for a shared task.',
    parameters: {
      task_id: { type: 'string', required: true, description: 'Shared task id (e.g. "task-1").' },
      name: { type: 'string', required: true, description: 'Human-readable deliverable name (e.g. "架构评审报告").' },
      path: { type: 'string', description: 'Workspace-relative file path or reference URI.' },
      kind: { type: 'string', enum: ['doc', 'code', 'test', 'report', 'config', 'other'], description: 'Deliverable category.' },
      status: { type: 'string', enum: ['done', 'draft', 'pending'], description: 'Artifact completion status (defaults to "done").' },
      summary: { type: 'string', required: true, description: 'One-line summary of the deliverable content or key conclusion.' },
      run_id: { type: 'string', description: 'Optional explicit runId; omit to append to the active run.' },
    },
    output: jsonOutput(GENERIC_EVENT_OUTPUT_SCHEMA),
    async execute(args, exec) {
      const info = resolveCallerContext(exec, 'rd_team_record_artifact')
      const taskId = String(args.task_id || '').trim()
      const name = String(args.name || '').trim()
      if (!taskId || !name) throw new ToolArgsError(['task_id and name are required'])
      const res = await runStore.appendEvent({
        workspacePath: info.workspacePath,
        ledgerDir: info.ledgerDir,
        runId: args.run_id || '',
        rootSessionId: info.rootSessionId,
        type: 'artifact',
        actor: info.actor,
        taskId,
        nodeSnapshot: info.nodeSnapshot,
        liveTasks: info.liveTasks,
        payload: {
          name,
          path: String(args.path || '').trim(),
          kind: args.kind || 'doc',
          status: args.status || 'done',
          summary: String(args.summary || '').trim(),
        },
      })
      return { ok: true, ...res, author: info.actor }
    },
  })

  const recordEvidenceTool = defineTool({
    name: 'rd_team_record_evidence',
    host: 'independent',
    description: 'Record an executed verification command, static analysis, or inspection result as auditable evidence.',
    parameters: {
      task_id: { type: 'string', required: true, description: 'Shared task id.' },
      command: { type: 'string', required: true, description: 'Exact command or inspection performed (e.g. "npm test" or "read src/auth.ts:12-80").' },
      result: { type: 'string', required: true, enum: ['pass', 'fail', 'info', 'skipped'], description: 'Outcome category.' },
      exit_code: { type: 'integer', description: 'Optional process exit code when a command was executed.' },
      verified: { type: 'boolean', description: 'Set false if the check could not actually be executed due to missing env/deps.' },
      artifact_path: { type: 'string', description: 'Optional output report/log path relative to workspace.' },
      summary: { type: 'string', required: true, description: 'Factual output summary (pass rate, error snippet, or finding).' },
      run_id: { type: 'string', description: 'Optional explicit runId; omit to use active run.' },
    },
    output: jsonOutput(GENERIC_EVENT_OUTPUT_SCHEMA),
    async execute(args, exec) {
      const info = resolveCallerContext(exec, 'rd_team_record_evidence')
      const taskId = String(args.task_id || '').trim()
      const command = String(args.command || '').trim()
      if (!taskId || !command) throw new ToolArgsError(['task_id and command are required'])
      const res = await runStore.appendEvent({
        workspacePath: info.workspacePath,
        ledgerDir: info.ledgerDir,
        runId: args.run_id || '',
        rootSessionId: info.rootSessionId,
        type: 'evidence',
        actor: info.actor,
        taskId,
        nodeSnapshot: info.nodeSnapshot,
        liveTasks: info.liveTasks,
        payload: {
          command,
          result: args.result,
          ...(typeof args.exit_code === 'number' ? { exitCode: args.exit_code } : {}),
          verified: args.verified === undefined ? args.result !== 'skipped' : Boolean(args.verified),
          artifactPath: String(args.artifact_path || '').trim(),
          summary: String(args.summary || '').trim(),
        },
      })
      return { ok: true, ...res, author: info.actor }
    },
  })

  const logHandoffTool = defineTool({
    name: 'rd_team_log_handoff',
    host: 'independent',
    description: 'Log a key peer-to-peer handoff, contract decision, or review request on the shared run timeline.',
    parameters: {
      to: { type: 'string', required: true, description: 'Recipient member name(s), comma-separated if multiple (e.g. "testing" or "release").' },
      task_id: { type: 'string', description: 'Related shared task id.' },
      summary: { type: 'string', required: true, description: 'Concise summary of handed-off findings, artifacts, or open questions.' },
      action_needed: { type: 'string', description: 'Expected follow-up action from the recipient.' },
      refs: { type: 'array', items: { type: 'string' }, description: 'Optional file paths or artifact references.' },
      run_id: { type: 'string', description: 'Optional explicit runId.' },
    },
    output: jsonOutput(GENERIC_EVENT_OUTPUT_SCHEMA),
    async execute(args, exec) {
      const info = resolveCallerContext(exec, 'rd_team_log_handoff')
      const toRaw = String(args.to || '').trim()
      if (!toRaw) throw new ToolArgsError(['to is required'])
      const recipients = toRaw.split(/[,，;\s]+/).map(s => s.trim()).filter(Boolean)
      const res = await runStore.appendEvent({
        workspacePath: info.workspacePath,
        ledgerDir: info.ledgerDir,
        runId: args.run_id || '',
        rootSessionId: info.rootSessionId,
        type: 'handoff',
        actor: info.actor,
        taskId: String(args.task_id || '').trim(),
        nodeSnapshot: info.nodeSnapshot,
        liveTasks: info.liveTasks,
        payload: {
          to: recipients,
          summary: String(args.summary || '').trim(),
          actionNeeded: String(args.action_needed || '').trim(),
          refs: Array.isArray(args.refs) ? args.refs.map(String) : [],
        },
      })
      return { ok: true, ...res, from: info.actor, to: recipients }
    },
  })

  const recordGateTool = defineTool({
    name: 'rd_team_record_gate',
    host: 'independent',
    description: 'Record a verification gate decision. Enforces peer review (task owner !== reviewer) unless waiver_reason is explicitly supplied.',
    parameters: {
      gate_id: { type: 'string', required: true, description: 'Gate identifier or name (e.g. "G1-task-2-test" or "只读边界核验").' },
      task_id: { type: 'string', required: true, description: 'Target shared task id being reviewed.' },
      result: { type: 'string', required: true, enum: ['pass', 'conditional', 'fail', 'blocked'], description: 'Gate verdict.' },
      summary: { type: 'string', required: true, description: 'Review findings, commands verified, or blocking defects.' },
      task_owner: { type: 'string', description: 'Optional explicit task owner name when the task is not on the native board.' },
      evidence_ids: { type: 'array', items: { type: 'string' }, description: 'Optional evidence event ids (e.g. ["evt-00004"]).' },
      waiver_reason: { type: 'string', description: 'Required ONLY when no independent reviewer node exists and self/Lead waiver is authorized.' },
      run_id: { type: 'string', description: 'Optional explicit runId.' },
    },
    output: jsonOutput(GENERIC_EVENT_OUTPUT_SCHEMA),
    async execute(args, exec) {
      const info = resolveCallerContext(exec, 'rd_team_record_gate')
      const gateId = String(args.gate_id || '').trim()
      const taskId = String(args.task_id || '').trim()
      if (!gateId || !taskId) throw new ToolArgsError(['gate_id and task_id are required'])

      const matchedTask = info.liveTasks.find(t => t.id === taskId) || null
      const resolvedOwner = String(
        matchedTask?.owner
        || args.task_owner
        || '',
      ).trim()
      const waiverReason = String(args.waiver_reason || '').trim()

      if (
        info.cfg?.peerReview !== false
        && resolvedOwner
        && resolvedOwner.toLowerCase() === info.actor.toLowerCase()
        && !waiverReason
      ) {
        throw new ToolArgsError([
          `peer review violation: task "${taskId}" owner "${resolvedOwner}" cannot sign off gate "${gateId}" as reviewer "${info.actor}". Have an independent reviewer teammate call rd_team_record_gate, or provide waiver_reason when no independent review node is enabled.`,
        ])
      }

      const res = await runStore.appendEvent({
        workspacePath: info.workspacePath,
        ledgerDir: info.ledgerDir,
        runId: args.run_id || '',
        rootSessionId: info.rootSessionId,
        type: 'gate',
        actor: info.actor,
        taskId,
        nodeSnapshot: info.nodeSnapshot,
        liveTasks: info.liveTasks,
        payload: {
          gateId,
          owner: resolvedOwner,
          result: args.result,
          summary: String(args.summary || '').trim(),
          evidenceIds: Array.isArray(args.evidence_ids) ? args.evidence_ids.map(String) : [],
          ...(waiverReason ? { waiverReason } : {}),
        },
      })
      return { ok: true, ...res, reviewer: info.actor, owner: resolvedOwner, result: args.result }
    },
  })

  const recordReplanTool = defineTool({
    name: 'rd_team_record_replan',
    host: 'independent',
    description: 'Record a dynamic replanning decision (splitting tasks, adding fix rounds, changing dependencies or writeScopes). Lead only.',
    parameters: {
      trigger: { type: 'string', required: true, description: 'Event or finding that triggered replanning.' },
      changes: { type: 'string', required: true, description: 'Concrete task/dependency/scope changes applied.' },
      reason: { type: 'string', required: true, description: 'Engineering rationale.' },
      user_confirmed: { type: 'boolean', required: true, description: 'True if user confirmed scope/contract changes, false if internal scheduling adjustment.' },
      affected_task_ids: { type: 'array', items: { type: 'string' }, description: 'Affected shared task ids.' },
      run_id: { type: 'string', description: 'Optional explicit runId.' },
    },
    output: jsonOutput(GENERIC_EVENT_OUTPUT_SCHEMA),
    async execute(args, exec) {
      const info = resolveCallerContext(exec, 'rd_team_record_replan')
      assertLeader(info, 'rd_team_record_replan')
      const res = await runStore.appendEvent({
        workspacePath: info.workspacePath,
        ledgerDir: info.ledgerDir,
        runId: args.run_id || '',
        rootSessionId: info.rootSessionId,
        type: 'replan',
        actor: info.actor,
        nodeSnapshot: info.nodeSnapshot,
        liveTasks: info.liveTasks,
        payload: {
          trigger: String(args.trigger || '').trim(),
          changes: String(args.changes || '').trim(),
          reason: String(args.reason || '').trim(),
          userConfirmed: Boolean(args.user_confirmed),
          affectedTaskIds: Array.isArray(args.affected_task_ids) ? args.affected_task_ids.map(String) : [],
        },
      })
      return { ok: true, ...res }
    },
  })

  const checkScopesTool = defineTool({
    name: 'rd_team_check_scopes',
    host: 'independent',
    description: 'Compare real workspace Git changes (git status + git diff) against declared shared-task writeScopes (advisory soft gate).',
    parameters: {
      task_id: { type: 'string', description: 'Optional single task id to check; omit to check against the union of active/all shared tasks.' },
      declared_scopes: { type: 'array', items: { type: 'string' }, description: 'Optional explicit workspace-relative prefixes overriding task board writeScopes.' },
      record: { type: 'boolean', description: 'Record the scope check result to events.jsonl for board display (defaults to true when an active run exists).' },
      run_id: { type: 'string', description: 'Optional explicit runId.' },
    },
    output: jsonOutput(SCOPE_CHECK_OUTPUT_SCHEMA),
    async execute(args, exec) {
      const info = resolveCallerContext(exec, 'rd_team_check_scopes')
      const taskId = String(args.task_id || '').trim()
      const check = await checkWorkspaceScopes({
        workspacePath: info.workspacePath,
        ledgerDir: info.ledgerDir,
        declaredScopes: Array.isArray(args.declared_scopes) ? args.declared_scopes : [],
        tasks: info.liveTasks,
        taskId,
      })

      let recorded = null
      const activeRunId = args.run_id || await runStore.findActiveRunId(info.workspacePath, info.ledgerDir, info.rootSessionId)
      const shouldRecord = args.record === true || (args.record !== false && Boolean(activeRunId))
      if (shouldRecord) {
        recorded = await runStore.appendEvent({
          workspacePath: info.workspacePath,
          ledgerDir: info.ledgerDir,
          runId: activeRunId || '',
          rootSessionId: info.rootSessionId,
          type: 'scope_check',
          actor: info.actor,
          taskId,
          nodeSnapshot: info.nodeSnapshot,
          liveTasks: info.liveTasks,
          payload: check,
        })
      }

      return {
        ok: true,
        ...check,
        ...(recorded ? { runId: recorded.runId, eventId: recorded.eventId } : {}),
      }
    },
  })

  const finishRunTool = defineTool({
    name: 'rd_team_finish_run',
    host: 'independent',
    description: 'Finalize the active R&D Agent Team run, snapshot final task states, and flush the read-only team-run.md report. Lead only.',
    parameters: {
      status: { type: 'string', required: true, enum: ['completed', 'blocked', 'aborted'], description: 'Final run status.' },
      summary: { type: 'string', required: true, description: 'Final delivery conclusion and key outcomes.' },
      unverified_items: { type: 'array', items: { type: 'string' }, description: 'Items that could not be verified at runtime.' },
      risks: { type: 'array', items: { type: 'string' }, description: 'Residual engineering risks or follow-up recommendations.' },
      run_id: { type: 'string', description: 'Optional explicit runId.' },
    },
    output: jsonOutput(GENERIC_EVENT_OUTPUT_SCHEMA),
    async execute(args, exec) {
      const info = resolveCallerContext(exec, 'rd_team_finish_run')
      assertLeader(info, 'rd_team_finish_run')
      const res = await runStore.appendEvent({
        workspacePath: info.workspacePath,
        ledgerDir: info.ledgerDir,
        runId: args.run_id || '',
        rootSessionId: info.rootSessionId,
        type: 'run_finished',
        actor: info.actor,
        nodeSnapshot: info.nodeSnapshot,
        liveTasks: info.liveTasks,
        flushImmediate: true,
        payload: {
          status: args.status,
          summary: String(args.summary || '').trim(),
          unverifiedItems: Array.isArray(args.unverified_items) ? args.unverified_items.map(String) : [],
          risks: Array.isArray(args.risks) ? args.risks.map(String) : [],
        },
      })
      return { ok: true, ...res, status: args.status }
    },
  })

  return [
    startRunTool,
    recordArtifactTool,
    recordEvidenceTool,
    logHandoffTool,
    recordGateTool,
    recordReplanTool,
    checkScopesTool,
    finishRunTool,
  ]
}

/**
 * Mount `rd_team_*` tools dynamically into a DSH scope that provides
 * `agentTeams`, `subagents`, `agents`, `tools`, and `systemPrompt`.
 */
export function mountRdTeamTools(scope, {
  runStore,
  getConfigValues,
  resolveWorkspaceForSession,
}) {
  const runtime = loadDshToolsRuntime()
  const registry = new runtime.AgentToolRegistry()
  const toolDefs = createRdTeamTools({
    runStore,
    getConfigValues,
    resolveWorkspaceForSession,
    getAgentTeams: () => scope.agentTeams,
    getSubagents: () => scope.subagents,
    runtime,
  })

  const disposers = []
  for (const def of toolDefs) {
    disposers.push(registry.register(def))
  }

  const isTeamAndLedgerEnabled = (agent) => {
    if (!agent) return false
    const cfg = typeof getConfigValues === 'function' ? getConfigValues() : {}
    if (cfg?.sharedLedger === false) return false
    try {
      return Boolean(scope.agentTeams?.isEnabled?.(agent))
    } catch {
      return false
    }
  }

  const isRootAgent = (agent) => {
    try {
      return scope.subagents?.rootOf?.(agent) === agent
    } catch {
      return false
    }
  }

  const syncAgent = (agent) => {
    if (!agent) return
    if (!isTeamAndLedgerEnabled(agent)) {
      registry.set(agent, [])
      return
    }
    registry.set(agent, isRootAgent(agent) ? RD_TEAM_LEADER_TOOL_NAMES : RD_TEAM_MEMBER_TOOL_NAMES)
    if (isRootAgent(agent) && agent.session?.id) {
      runStore.setLiveContextProvider(String(agent.session.id), () => {
        try {
          const tasks = scope.agentTeams.listTasks(agent).map(t => ({
            id: String(t.id),
            revision: t.revision,
            subject: t.subject,
            description: t.description,
            status: t.status,
            owner: t.ownerName ?? t.ownerId,
            blockedBy: Array.isArray(t.blockedBy) ? [...t.blockedBy] : [],
            writeScopes: Array.isArray(t.writeScopes) ? [...t.writeScopes] : [],
            writeScopeWarnings: Array.isArray(t.writeScopeWarnings) ? [...t.writeScopeWarnings] : [],
          }))
          return { tasks }
        } catch {
          return {}
        }
      })
    }
  }

  const syncAll = () => {
    try {
      const list = scope.agents?.list?.() || []
      for (const agent of list) syncAgent(agent)
    } catch {}
  }

  if (typeof scope.on === 'function') {
    disposers.push(scope.on('agent/created', ({ agent }) => { syncAgent(agent) }))
    disposers.push(scope.on('subagent/start', ({ id }) => {
      const child = scope.agents?.get?.(id)
      if (child) syncAgent(child)
    }))
    disposers.push(scope.on('session/event', (session, event) => {
      if (!event || typeof event !== 'object') return
      if (event.type === 'team/mode') {
        syncAll()
        return
      }
      // Capture real timestamps for native shared-task transitions when an active structured run exists
      if (event.type === 'team/task' && event.task && session?.id) {
        const sid = String(session.id)
        const active = runStore.activeRunBySession.get(sid)
        if (!active) return
        const t = event.task
        const cfg = typeof getConfigValues === 'function' ? getConfigValues() : {}
        const rootAgent = scope.agents?.get?.(sid)
        let liveTasks = null
        if (rootAgent && typeof scope.agentTeams?.listTasks === 'function') {
          try {
            liveTasks = scope.agentTeams.listTasks(rootAgent).map(item => ({
              id: String(item.id),
              revision: item.revision,
              subject: item.subject,
              description: item.description,
              status: item.status,
              owner: item.ownerName ?? item.ownerId,
              blockedBy: Array.isArray(item.blockedBy) ? [...item.blockedBy] : [],
              writeScopes: Array.isArray(item.writeScopes) ? [...item.writeScopes] : [],
              writeScopeWarnings: Array.isArray(item.writeScopeWarnings) ? [...item.writeScopeWarnings] : [],
            }))
          } catch {}
        }
        void runStore.appendEvent({
          workspacePath: active.workspacePath,
          ledgerDir: cfg?.ledgerDir || '.dsh/rd-agent-team',
          runId: active.runId,
          rootSessionId: sid,
          type: 'task_state',
          actor: t.ownerName || 'lead',
          taskId: String(t.id || ''),
          liveTasks,
          payload: {
            revision: t.revision,
            subject: t.subject,
            description: t.description,
            status: t.status,
            owner: t.ownerName || '',
            blockedBy: Array.isArray(t.blockedBy) ? [...t.blockedBy] : [],
            writeScopes: Array.isArray(t.writeScopes) ? [...t.writeScopes] : [],
          },
        }).catch((err) => {
          try { scope.logger?.warn?.('[dsh-rd-agent-team] failed to append task_state event:', String(err?.message || err)) } catch {}
        })
      }
    }, { global: true }))
    disposers.push(scope.on('agent/disposed', (payload) => {
      const disposedAgent = payload?.agent || payload
      if (disposedAgent?.session?.id) runStore.releaseSession(disposedAgent.session.id)
      syncAll()
    }))
    disposers.push(scope.on('loader/volatile-update', syncAll))
  }

  if (scope.systemPrompt && typeof scope.systemPrompt.section === 'function') {
    let order
    try {
      if (typeof scope.systemPrompt.getSectionOrder === 'function') {
        order = scope.systemPrompt.getSectionOrder('TEAM_POLICY')
      }
    } catch {}
    const disposePrompt = scope.systemPrompt.section({
      name: 'rd-agent-team:tools',
      retirement: 'Structured R&D Run Ledger tools (rd_team_*) are no longer active in this session.',
      ...(order !== undefined ? { order } : {}),
      text: ({ agent }) => {
        if (!isTeamAndLedgerEnabled(agent)) return ''
        return isRootAgent(agent) ? LEADER_GUIDANCE : MEMBER_GUIDANCE
      },
    })
    if (typeof disposePrompt === 'function') disposers.push(disposePrompt)
  }

  const disposeInclude = scope.tools.include(registry)
  if (typeof disposeInclude === 'function') disposers.push(disposeInclude)
  syncAll()

  return () => {
    for (const d of disposers.splice(0).reverse()) {
      try { if (typeof d === 'function') d() } catch {}
    }
  }
}
