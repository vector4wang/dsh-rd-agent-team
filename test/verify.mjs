import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = dirname(__dirname)

// Use throwaway local skill libraries so tests never depend on the developer
// machine's ~/.skills-manager or ~/.claude directories.
const sandboxHome = mkdtempSync(join(tmpdir(), 'rd-agent-team-test-'))
const originalHome = process.env.HOME
process.env.HOME = sandboxHome
process.on('exit', () => {
  if (originalHome === undefined) delete process.env.HOME
  else process.env.HOME = originalHome
  try { rmSync(sandboxHome, { recursive: true, force: true }) } catch {}
})

for (const dir of [
  '.skills-manager/skills',
  '.claude/skills',
  '.dsh/skills',
  '.agents/skills',
  '.codex/skills',
]) {
  mkdirSync(join(sandboxHome, dir), { recursive: true })
}
const fixtureSkill = (library, name, description) => {
  const dir = join(sandboxHome, library, name)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'SKILL.md'), `---\nname: ${name}\ndescription: ${description}\n---\n\n# ${name}\n`, 'utf8')
}
fixtureSkill('.skills-manager/skills', 'feature-dev', '研发流程夹具')
fixtureSkill('.skills-manager/skills', 'python-fastapi-test', 'FastAPI 接口测试夹具')
fixtureSkill('.skills-manager/skills', 'micro-innovation-article', '微创新文章夹具')
fixtureSkill('.skills-manager/skills', 'micro-patent-mining', '专利挖掘夹具')
fixtureSkill('.skills-manager/skills', 'micro-software-copyright-mining', '软著挖掘夹具')
// A same-name copy in another library checks dedupe and library priority.
fixtureSkill('.claude/skills', 'feature-dev', '重复的同名 Skill 夹具')
fixtureSkill('.claude/skills', 'claude-only-skill', '仅 Claude 库存在的夹具')

const {
  apply,
  Config,
  CORE_SKILL_LIBRARIES,
  evaluateNodes,
  extractNodesFromValues,
  findSkillInCoreDirs,
  legacyNodeKeys,
  nodeDefaults,
  parseFrontmatter,
  readSkill,
  scanCoreSkillLibraries,
  suggestLocalSkillSource,
} = await import('../index.js')

const legacyFlatKeys = []
for (const id of legacyNodeKeys) {
  legacyFlatKeys.push(
    `${id}Enabled`, `${id}Validate`, `${id}Skill`, `${id}Source`,
    `${id}Phase`, `${id}Provider`, `${id}Model`, `${id}ReasoningEffort`,
  )
}

async function testJsonAndConfig() {
  const pkg = JSON.parse(readFileSync(join(rootDir, 'package.json'), 'utf8'))
  assert.equal(pkg.version, '0.8.0')
  assert.equal(pkg.name, 'dsh-rd-agent-team')
  assert.equal(pkg.private, undefined)
  assert.equal(pkg.license, 'MIT')
  assert.equal(pkg.engines?.dsh, '^0.3.0-rc.3')
  const zh = JSON.parse(readFileSync(join(rootDir, 'locale/zh.json'), 'utf8'))
  const en = JSON.parse(readFileSync(join(rootDir, 'locale/en.json'), 'utf8'))
  assert.ok(zh.meta?.title && zh.meta?.description)
  assert.ok(en.meta?.title && en.meta?.description)

  const parsedCfg = Config({
    innovationEnabled: true,
    innovationSkill: 'micro-innovation-article',
    innovationSource: '~/.skills-manager/skills/',
    architectureProvider: 'sf',
    architectureModel: 'zhipu/glm-5.3-flashx',
    parseProvider: 'sf',
    parseModel: 'kimi-latest',
    autoSyncSubagentModels: true,
    requireNativeTeam: false,
    sharedLedger: false,
    ledgerDir: '.team-ledger',
    peerReview: false,
    dynamicReplan: false,
    verificationGate: false,
    maxParallel: 6,
  })
  assert.equal(parsedCfg.patentSkill.get(), 'micro-patent-mining')
  assert.equal(parsedCfg.architectureModel.get(), 'zhipu/glm-5.3-flashx')
  assert.equal(parsedCfg.parseModel.get(), 'kimi-latest')
  assert.equal(parsedCfg.requireNativeTeam.get(), false)
  assert.equal(parsedCfg.sharedLedger.get(), false)
  assert.equal(parsedCfg.ledgerDir.get(), '.team-ledger')
  assert.equal(parsedCfg.peerReview.get(), false)
  assert.equal(parsedCfg.dynamicReplan.get(), false)
  assert.equal(parsedCfg.verificationGate.get(), false)
  assert.equal(parsedCfg.maxParallel.get(), 6)
  const defaultCfg = Config({})
  assert.equal(defaultCfg.requireNativeTeam.get(), true)
  assert.equal(defaultCfg.sharedLedger.get(), true)
  assert.equal(defaultCfg.ledgerDir.get(), '.dsh/rd-agent-team')
  assert.equal(defaultCfg.peerReview.get(), true)
  assert.equal(defaultCfg.dynamicReplan.get(), true)
  assert.equal(defaultCfg.verificationGate.get(), true)
  assert.equal(defaultCfg.maxParallel.get(), 4)

  const dynamicCfg = Config({
    schemaVersion: 2,
    nodes: [
      { id: 'security', name: '安全审查', skill: 'security-review', source: '', phase: 'review' },
      { id: 'docs', name: '文档沉淀', skill: 'docs-writer', source: '~/.skills-manager/skills/', phase: '', enabled: false },
    ],
  })
  const nodes = dynamicCfg.nodes.get()
  assert.equal(nodes.length, 2)
  assert.equal(nodes[0].name, '安全审查')
  assert.equal(nodes[0].phase, 'review')
  assert.equal(nodes[0].enabled, true)
  assert.equal(nodes[1].enabled, false)
  assert.equal(nodes[1].id, 'docs')
}

function testFrontmatterAndReadSkill() {
  const fm = parseFrontmatter(`---\nname: "demo-skill"\ndescription: >-\n  第一行描述\n  第二行描述\n---\n\n# Body\n`)
  assert.equal(fm.declaredName, 'demo-skill')
  assert.equal(fm.declaredDescription, '第一行描述 第二行描述')
  assert.ok(fm.content.includes('# Body'))

  const innovationSkillPath = join(homedir(), '.skills-manager/skills/micro-innovation-article/SKILL.md')
  assert.ok(existsSync(innovationSkillPath), `Expected local skill at ${innovationSkillPath}`)
  const loaded = readSkill('~/.skills-manager/skills/', 'micro-innovation-article')
  assert.equal(loaded.ok, true)
  assert.equal(loaded.path, innovationSkillPath)
  assert.equal(loaded.declaredName, 'micro-innovation-article')
  assert.ok(loaded.declaredDescription.includes('微创新'))

  const missing = readSkill('~/.skills-manager/skills/non-existent-skill-xyz', 'non-existent-skill-xyz')
  assert.equal(missing.ok, false)
  assert.ok(missing.error.includes('未找到 SKILL.md'))

  const suggested = suggestLocalSkillSource('python-fastapi-test')
  assert.equal(suggested, '~/.skills-manager/skills/python-fastapi-test/SKILL.md')

  // Core local skill libraries: Skill Manager / Claude Code / DSH / Agent Skills / Codex
  assert.deepEqual(CORE_SKILL_LIBRARIES.map(lib => lib.key), ['skills-manager', 'claude', 'dsh', 'agents', 'codex'])
  const hit = findSkillInCoreDirs('python-fastapi-test')
  assert.ok(hit, 'python-fastapi-test should be found in a core skill library')
  assert.equal(hit.libraryKey, 'skills-manager')
  assert.equal(hit.libraryLabel, 'Skill Manager')
  assert.equal(hit.displayPath, '~/.skills-manager/skills/python-fastapi-test/SKILL.md')
  assert.equal(hit.path, join(homedir(), '.skills-manager/skills/python-fastapi-test/SKILL.md'))
  assert.equal(findSkillInCoreDirs('../etc'), null)

  const scanned = scanCoreSkillLibraries({ refresh: true })
  assert.ok(Array.isArray(scanned.libraries) && scanned.libraries.length === 5)
  assert.equal(scanned.libraries.find(lib => lib.key === 'skills-manager').count, 5)
  assert.equal(scanned.libraries.find(lib => lib.key === 'claude').count, 1)
  assert.ok(scanned.libraries.find(lib => lib.key === 'claude').exists === true)
  assert.ok(scanned.libraries.find(lib => lib.key === 'dsh').exists === true)
  const scannedPython = scanned.skills.find(item => item.name === 'python-fastapi-test')
  assert.ok(scannedPython && scannedPython.libraryKey === 'skills-manager')
  assert.ok(scanned.skills.some(item => item.name === 'feature-dev'))
  assert.equal(findSkillInCoreDirs('claude-only-skill')?.libraryKey, 'claude')
  // deduped by name across libraries
  assert.equal(new Set(scanned.skills.map(item => item.name)).size, scanned.skills.length)
}

function legacyFields() {
  return {
    discoveryInstructions: '测试说明',
    confirmSkillMapping: true,
    parseProvider: '',
    parseModel: '',
    autoSyncSubagentModels: true,
    architectureEnabled: true,
    architectureValidate: true,
    architectureSkill: 'feature-dev',
    architectureSource: '~/.skills-manager/skills/feature-dev/SKILL.md',
    architecturePhase: 'architecture',
    architectureProvider: '',
    architectureModel: '',
    architectureReasoningEffort: '',
    implementationEnabled: true,
    implementationValidate: true,
    implementationSkill: 'feature-dev',
    implementationSource: '~/.skills-manager/skills/feature-dev/SKILL.md',
    implementationPhase: 'implementation',
    implementationProvider: '',
    implementationModel: '',
    implementationReasoningEffort: '',
    testingEnabled: true,
    testingValidate: true,
    testingSkill: 'python-fastapi-test',
    testingSource: '',
    testingPhase: 'testing',
    testingProvider: '',
    testingModel: '',
    testingReasoningEffort: '',
    releaseEnabled: true,
    releaseValidate: true,
    releaseSkill: 'release-test-email',
    releaseSource: 'bundled',
    releasePhase: 'release',
    releaseProvider: '',
    releaseModel: '',
    releaseReasoningEffort: '',
    innovationEnabled: true,
    innovationValidate: true,
    innovationSkill: 'micro-innovation-article',
    innovationSource: '~/.skills-manager/skills/',
    innovationPhase: 'innovation',
    innovationProvider: '',
    innovationModel: '',
    innovationReasoningEffort: '',
    patentEnabled: false,
    patentValidate: true,
    patentSkill: 'micro-patent-mining',
    patentSource: '~/.skills-manager/skills/micro-patent-mining/SKILL.md',
    patentPhase: 'patent',
    patentProvider: '',
    patentModel: '',
    patentReasoningEffort: '',
    softwareCopyrightEnabled: false,
    softwareCopyrightValidate: true,
    softwareCopyrightSkill: 'micro-software-copyright-mining',
    softwareCopyrightSource: '~/.skills-manager/skills/micro-software-copyright-mining/SKILL.md',
    softwareCopyrightPhase: 'software-copyright',
    softwareCopyrightProvider: '',
    softwareCopyrightModel: '',
    softwareCopyrightReasoningEffort: '',
  }
}

function createMockEnv(initialConfigValues = {}, initialAllowlist = { enabled: false, allowedModels: [] }) {
  const emitter = new EventEmitter()
  const volatileFields = { ...legacyFields(), ...initialConfigValues }

  const allKeys = [
    'discoveryInstructions', 'confirmSkillMapping', 'parseProvider', 'parseModel', 'autoSyncSubagentModels',
    'requireNativeTeam', 'sharedLedger', 'ledgerDir', 'peerReview', 'dynamicReplan', 'verificationGate', 'maxParallel',
    'schemaVersion', 'nodes', ...legacyFlatKeys,
  ]
  const config = {}
  for (const key of allKeys) {
    const accessor = {
      get: () => volatileFields[key],
      set: (nv) => { volatileFields[key] = nv },
    }
    config[key] = accessor
  }

  const registeredSkills = new Map()
  let catalogExtras = []
  const registerCalls = []

  const skills = {
    register(skill) {
      registerCalls.push(skill.name)
      const token = Symbol(skill.name)
      registeredSkills.set(token, skill)
      return () => { registeredSkills.delete(token) }
    },
    async list() {
      return [...catalogExtras, ...registeredSkills.values()]
    },
  }

  const routes = new Map()
  const webServer = {
    register(route) {
      routes.set(route.path, route)
      return () => { routes.delete(route.path) }
    },
  }

  const streamCalls = []
  let streamResponse = null
  const llm = {
    listProviders() {
      return [
        { id: 'sf', name: 'SF' },
        { id: 'deepseek-account', name: 'DeepSeek' },
        { id: 'broken-provider', name: 'Broken' },
      ]
    },
    async listModels(providerId) {
      if (providerId === 'broken-provider') throw new Error('network timeout')
      if (providerId === 'sf') {
        return [
          { id: 'kimi-latest', name: 'kimi-latest' },
          { id: 'zhipu/glm-5.3-flashx', name: 'zhipu/glm-5.3-flashx' },
        ]
      }
      if (providerId === 'deepseek-account') {
        return [
          { id: 'deepseek-flash', name: 'DeepSeek Flash' },
          { id: 'deepseek-pro', name: 'DeepSeek Pro' },
        ]
      }
      return []
    },
    async resolveModelInfo(provider, model) {
      if (provider === 'sf' && model === 'kimi-latest') {
        return {
          provider,
          id: model,
          name: model,
          reasoning: {
            defaultEffort: 'medium',
            efforts: [{ id: 'low', name: 'Low' }, { id: 'medium', name: 'Medium' }, { id: 'high', name: 'High' }],
          },
        }
      }
      return { provider, id: model, name: model }
    },
    async *stream(opts) {
      streamCalls.push({ provider: opts.provider, model: opts.model, messages: opts.messages })
      const text = streamResponse ?? JSON.stringify({ updates: [], additions: [] })
      yield { type: 'text-delta', text }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }

  const ownEntry = { options: { id: 'rd-agent-team', name: 'dsh-rd-agent-team', config: volatileFields } }
  const allowlistState = {
    inherited: { enabled: false, allowedModels: [] },
    override: { ...initialAllowlist },
  }
  const allowlistEntry = {
    options: { id: 'subagent-model-selection-settings', name: '@deepseek-ai/dsh-tool-subagent/model-selection-settings', config: allowlistState.override },
  }

  const configEditor = {
    entries() { return [ownEntry, allowlistEntry] },
    configuration() {
      return [
        { entry: ownEntry, inherited: {}, override: volatileFields },
        { entry: allowlistEntry, inherited: allowlistState.inherited, override: allowlistState.override },
      ]
    },
    async edit(entry, change) {
      if (entry === ownEntry) {
        const next = change({ ...volatileFields }, {})
        Object.assign(volatileFields, next)
        emitter.emit('loader/volatile-update')
        return
      }
      if (entry === allowlistEntry) {
        const next = change({ ...allowlistState.override }, { ...allowlistState.inherited })
        allowlistState.override = next
        allowlistEntry.options.config = next
        return
      }
      throw new Error('unknown entry')
    },
  }

  const disposers = []
  const ctx = {
    fiber: { entry: ownEntry },
    skills,
    llm,
    agentDefaultModel: { currentSelection: () => ({ provider: 'deepseek-account', model: 'deepseek-flash' }) },
    webServer,
    get(name) {
      if (name === 'configEditor') return configEditor
      return undefined
    },
    on(event, fn) {
      emitter.on(event, fn)
      return () => emitter.off(event, fn)
    },
    effect(fn) {
      const cleanup = fn()
      if (typeof cleanup === 'function') disposers.push(cleanup)
      return cleanup
    },
  }

  const invokeRoute = async (path, method = 'GET', bodyObj = undefined) => {
    const route = routes.get(path)
    assert.ok(route, `Route ${path} should be registered`)
    const payload = bodyObj === undefined ? [] : [Buffer.from(JSON.stringify(bodyObj), 'utf8')]
    const request = {
      method,
      async *[Symbol.asyncIterator]() {
        for (const c of payload) yield c
      },
    }
    let statusCode = 0
    let headers = {}
    let rawBody = ''
    const response = {
      writeHead(code, hdrs) { statusCode = code; headers = hdrs },
      end(chunk) { rawBody += chunk || '' },
    }
    await route.handler(request, response)
    let data = rawBody
    try { data = JSON.parse(rawBody) } catch {}
    return { statusCode, headers, data, rawBody }
  }

  return {
    ctx,
    config,
    volatileFields,
    registeredSkills,
    registerCalls,
    streamCalls,
    allowlistState,
    setCatalogExtras(list) { catalogExtras = list },
    setStreamResponse(text) { streamResponse = text },
    invokeRoute,
    cleanup() { for (const d of disposers) d() },
  }
}

const plain = (value) => JSON.parse(JSON.stringify(value))

async function testHostPlugin() {
  const env = createMockEnv({}, { enabled: false, allowedModels: [{ provider: 'sf', model: 'kimi-latest' }] })
  apply(env.ctx, env.config)

  // Legacy config (schemaVersion 0) must be migrated into the dynamic nodes array on read.
  const cfgRes = await env.invokeRoute('/_rd-agent-team/config', 'GET')
  assert.equal(cfgRes.statusCode, 200)
  assert.equal(cfgRes.data.value.schemaVersion, 0)
  assert.equal(Array.isArray(cfgRes.data.value.nodes), true)
  assert.equal(cfgRes.data.value.nodes.length, 7)
  assert.equal(cfgRes.data.value.nodes.find(n => n.id === 'architecture').name, '架构设计')
  assert.equal(cfgRes.data.value.requireNativeTeam, true)
  assert.equal(cfgRes.data.value.sharedLedger, true)
  assert.equal(cfgRes.data.value.ledgerDir, '.dsh/rd-agent-team')
  assert.equal(cfgRes.data.value.peerReview, true)
  assert.equal(cfgRes.data.value.dynamicReplan, true)
  assert.equal(cfgRes.data.value.verificationGate, true)
  assert.equal(cfgRes.data.value.maxParallel, 4)
  const boardRes = await env.invokeRoute('/_rd-agent-team/board.html', 'GET')
  assert.equal(boardRes.statusCode, 200)
  assert.ok(String(boardRes.headers['content-type']).includes('text/html'))
  assert.ok(boardRes.rawBody.includes('<!doctype html>'))
  assert.ok(boardRes.rawBody.includes('window.SCHEDULER_DATA || DEFAULT_DATA'))
  assert.equal(cfgRes.data.statuses.innovation.badge, '✅')
  assert.equal(
    cfgRes.data.statuses.innovation.resolvedPath,
    join(homedir(), '.skills-manager/skills/micro-innovation-article/SKILL.md'),
  )
  assert.equal(cfgRes.data.statuses.architecture.badge, '✅')
  assert.equal(cfgRes.data.statuses.implementation.badge, '✅')
  assert.equal(cfgRes.data.statuses.release.badge, '✅')
  // Empty source is auto-resolved by scanning the core local skill libraries.
  assert.equal(cfgRes.data.statuses.testing.badge, '✅')
  assert.equal(cfgRes.data.statuses.testing.libraryLabel, 'Skill Manager')
  assert.ok(cfgRes.data.statuses.testing.text.includes('Skill Manager'))
  assert.equal(
    cfgRes.data.statuses.testing.resolvedPath,
    join(homedir(), '.skills-manager/skills/python-fastapi-test/SKILL.md'),
  )
  assert.equal(cfgRes.data.statuses.testing.suggestedSource, '')

  // Local skill libraries endpoint
  const localSkillsRes = await env.invokeRoute('/_rd-agent-team/local-skills', 'GET')
  assert.equal(localSkillsRes.statusCode, 200)
  assert.equal(localSkillsRes.data.libraries.length, 5)
  assert.equal(localSkillsRes.data.libraries.find(lib => lib.key === 'skills-manager').count, 5)
  const localPython = localSkillsRes.data.skills.find(item => item.name === 'python-fastapi-test')
  assert.ok(localPython && localPython.libraryKey === 'skills-manager')
  assert.ok(localSkillsRes.data.skills.some(item => item.name === 'feature-dev'))

  // feature-dev registered only once even though used by architecture and implementation
  const featureDevCount = [...env.registeredSkills.values()].filter(s => s.name === 'feature-dev').length
  assert.equal(featureDevCount, 1)

  // models endpoint: built-in DeepSeek group first, reasoning via resolveModelInfo, partial failures isolated
  const modelsRes = await env.invokeRoute('/_rd-agent-team/models', 'GET')
  assert.equal(modelsRes.statusCode, 200)
  assert.equal(modelsRes.data.groups[0].provider, 'deepseek-account')
  assert.equal(modelsRes.data.groups[0].builtin, true)
  assert.ok(modelsRes.data.groups[0].models.some(m => m.id === 'deepseek-flash'))
  assert.equal(modelsRes.data.defaultRoute.model, 'deepseek-flash')
  const sfGroup = modelsRes.data.groups.find(g => g.provider === 'sf')
  assert.equal(sfGroup.models.find(m => m.id === 'kimi-latest').reasoningEfforts.length, 3)
  assert.equal(sfGroup.models.find(m => m.id === 'kimi-latest').defaultReasoningEffort, 'medium')
  assert.equal(modelsRes.data.partialErrors.length, 1)
  assert.equal(modelsRes.data.partialErrors[0].provider, 'broken-provider')

  // Validate supports dynamic nodes (schemaVersion 2), required names and duplicate names.
  env.setCatalogExtras([{ name: 'python-fastapi-test', source: 'user-dsh', path: '/tmp/python-fastapi-test/SKILL.md', description: 'FastAPI test' }])
  const baseNodes = plain(cfgRes.data.value.nodes)
  const validNodes = [
    ...baseNodes,
    { id: 'security', name: '安全审查', enabled: true, validate: true, skill: 'python-fastapi-test', source: '', phase: 'review', provider: '', model: '', reasoningEffort: '' },
    { id: 'local-scan', name: '本机扫描', enabled: true, validate: true, skill: 'micro-innovation-article', source: '', phase: 'scan', provider: '', model: '', reasoningEffort: '' },
  ]
  const valDynamic = await env.invokeRoute('/_rd-agent-team/validate', 'POST', {
    config: { ...plain(cfgRes.data.value), schemaVersion: 2, nodes: validNodes },
  })
  assert.equal(valDynamic.data.statuses.security.badge, '✅')
  assert.equal(valDynamic.data.statuses.testing.badge, '✅')
  assert.equal(valDynamic.data.statuses['local-scan'].badge, '✅')
  assert.equal(valDynamic.data.statuses['local-scan'].libraryLabel, 'Skill Manager')
  assert.ok(valDynamic.data.statuses['local-scan'].text.includes('Skill Manager'))
  // validate did not mutate persisted config
  assert.equal(env.volatileFields.nodes, undefined)

  const invalidNameNodes = [
    { id: 'unnamed', name: '', enabled: true, validate: true, skill: 'python-fastapi-test', source: '', phase: '', provider: '', model: '', reasoningEffort: '' },
    { id: 'dup1', name: '重复名称', enabled: true, validate: true, skill: 'python-fastapi-test', source: '', phase: '', provider: '', model: '', reasoningEffort: '' },
    { id: 'dup2', name: '重复名称', enabled: true, validate: true, skill: 'python-fastapi-test', source: '', phase: '', provider: '', model: '', reasoningEffort: '' },
  ]
  const valInvalid = await env.invokeRoute('/_rd-agent-team/validate', 'POST', {
    config: { ...plain(cfgRes.data.value), schemaVersion: 2, nodes: invalidNameNodes },
  })
  assert.ok(valInvalid.data.statuses.unnamed.text.includes('未填写节点名称'))
  assert.ok(valInvalid.data.statuses.dup2.text.includes('节点名称重复'))

  // error state on bad path & bad skill name using legacy flat config
  const errValRes = await env.invokeRoute('/_rd-agent-team/validate', 'POST', {
    config: {
      ...plain(cfgRes.data.value),
      schemaVersion: 0,
      nodes: undefined,
      innovationSource: '~/.skills-manager/skills/does-not-exist-xyz',
      patentEnabled: true,
      patentSkill: 'wrong-name',
      patentSource: '~/.skills-manager/skills/micro-patent-mining/SKILL.md',
    },
  })
  assert.equal(errValRes.data.statuses.innovation.badge, '❌')
  assert.equal(errValRes.data.statuses.patent.badge, '❌')
  assert.ok(errValRes.data.statuses.patent.text.includes('micro-patent-mining'))
  env.setCatalogExtras([])

  // sync-allowlist with empty routes and no existing routes must NOT enable empty allowlist
  const envEmpty = createMockEnv({}, { enabled: false, allowedModels: [] })
  apply(envEmpty.ctx, envEmpty.config)
  await envEmpty.invokeRoute('/_rd-agent-team/config', 'GET')
  const emptySyncRes = await envEmpty.invokeRoute('/_rd-agent-team/sync-allowlist', 'POST', { routes: [] })
  assert.equal(emptySyncRes.data.ok, true)
  assert.equal(emptySyncRes.data.changed, false)
  assert.equal(envEmpty.allowlistState.override.enabled, false)
  envEmpty.cleanup()

  // Save dynamic nodes: adds arbitrary node, sets schemaVersion 2, auto-syncs its custom model.
  const savedNodes = [
    ...baseNodes,
    { id: 'security', name: '安全审查', enabled: true, validate: true, skill: 'micro-innovation-article', source: '~/.skills-manager/skills/', phase: 'review', provider: 'sf', model: 'zhipu/glm-5.3-flashx', reasoningEffort: 'high' },
  ]
  const saveRes = await env.invokeRoute('/_rd-agent-team/config', 'POST', {
    ops: [
      { op: 'set', path: ['nodes'], value: savedNodes },
      { op: 'set', path: ['requireNativeTeam'], value: false },
      { op: 'set', path: ['sharedLedger'], value: true },
      { op: 'set', path: ['ledgerDir'], value: '.team-ledger' },
      { op: 'set', path: ['peerReview'], value: false },
      { op: 'set', path: ['dynamicReplan'], value: false },
      { op: 'set', path: ['verificationGate'], value: false },
      { op: 'set', path: ['maxParallel'], value: 3 },
    ],
  })
  assert.equal(saveRes.statusCode, 200)
  assert.equal(saveRes.data.ok, true)
  assert.equal(saveRes.data.value.nodes.length, 8)
  assert.equal(saveRes.data.value.schemaVersion, 2)
  assert.equal(saveRes.data.value.nodes.find(n => n.id === 'security').name, '安全审查')
  assert.equal(saveRes.data.value.requireNativeTeam, false)
  assert.equal(saveRes.data.value.ledgerDir, '.team-ledger')
  assert.equal(saveRes.data.value.peerReview, false)
  assert.equal(saveRes.data.value.dynamicReplan, false)
  assert.equal(saveRes.data.value.verificationGate, false)
  assert.equal(saveRes.data.value.maxParallel, 3)
  assert.equal(saveRes.data.statuses.security.badge, '✅')
  assert.equal(saveRes.data.statuses.security.modelAuthorized, true)
  assert.equal(env.allowlistState.override.enabled, true)
  assert.ok(env.allowlistState.override.allowedModels.some(r => r.provider === 'sf' && r.model === 'zhipu/glm-5.3-flashx'))

  const teamSkill = [...env.registeredSkills.values()].find(s => s.name === 'rd-agent-team')
  assert.ok(teamSkill)
  assert.ok(teamSkill.content.includes('安全审查'))
  assert.ok(teamSkill.content.includes('review'))
  assert.ok(teamSkill.content.includes('sf/zhipu/glm-5.3-flashx'))
  assert.ok(teamSkill.content.includes('high'))
  assert.ok(teamSkill.content.includes('当前节点配置'))
  assert.ok(teamSkill.content.includes('序号'))
  assert.ok(teamSkill.content.includes('## 团队协作协议（强制）'))
  assert.ok(teamSkill.content.includes('## 当前协作策略'))
  assert.ok(teamSkill.content.includes('最大并行成员：3'))
  assert.ok(teamSkill.content.includes('.team-ledger'))
  assert.ok(teamSkill.content.includes('优先使用'))
  assert.ok(teamSkill.content.includes('可降级为 subagent-fallback'))

  // Parse: existing node update + AI-added node; built-in default model used when no parse model saved.
  const parsePayload = {
    updates: [{ id: 'security', skill: 'micro-innovation-article', source: '~/.skills-manager/skills/', phase: 'security-review' }],
    additions: [{ name: '文档沉淀', skill: 'docs-writer', source: '~/.skills-manager/skills/', phase: 'delivery' }],
  }
  env.setStreamResponse(JSON.stringify(parsePayload))
  const parseRes = await env.invokeRoute('/_rd-agent-team/parse', 'POST', { instructions: '新增文档沉淀节点，使用 docs-writer' })
  assert.equal(parseRes.statusCode, 200)
  assert.equal(parseRes.data.updates[0].id, 'security')
  assert.equal(parseRes.data.updates[0].phase, 'security-review')
  assert.equal(parseRes.data.additions.length, 1)
  assert.equal(parseRes.data.additions[0].name, '文档沉淀')
  assert.equal(parseRes.data.additions[0].skill, 'docs-writer')
  assert.deepEqual(plain(parseRes.data.route), { provider: 'deepseek-account', model: 'deepseek-flash' })
  assert.deepEqual(
    { provider: env.streamCalls.at(-1).provider, model: env.streamCalls.at(-1).model },
    { provider: 'deepseek-account', model: 'deepseek-flash' },
  )
  const parsePromptText = JSON.stringify(env.streamCalls.at(-1).messages)
  assert.ok(parsePromptText.includes('本机可用 Skill 列表'))
  assert.ok(parsePromptText.includes('python-fastapi-test'))
  assert.ok(parsePromptText.includes('Skill Manager'))

  // AI parse model selection priority: saved parse route, then explicit override
  await env.invokeRoute('/_rd-agent-team/config', 'POST', {
    ops: [
      { op: 'set', path: ['parseProvider'], value: 'sf' },
      { op: 'set', path: ['parseModel'], value: 'kimi-latest' },
    ],
  })
  await env.invokeRoute('/_rd-agent-team/parse', 'POST', { instructions: '测试' })
  assert.deepEqual(
    { provider: env.streamCalls.at(-1).provider, model: env.streamCalls.at(-1).model },
    { provider: 'sf', model: 'kimi-latest' },
  )
  await env.invokeRoute('/_rd-agent-team/parse', 'POST', {
    instructions: '测试',
    provider: 'deepseek-account',
    model: 'deepseek-pro',
  })
  assert.deepEqual(
    { provider: env.streamCalls.at(-1).provider, model: env.streamCalls.at(-1).model },
    { provider: 'deepseek-account', model: 'deepseek-pro' },
  )

  env.cleanup()
}

async function testClientBundle() {
  const clientCode = readFileSync(join(rootDir, 'client.js'), 'utf8')
  let loadedModule = null

  const createReactStub = () => {
    const createElement = (type, props, ...children) => ({ type, props: props || {}, children })
    return {
      createElement,
      useState(init) {
        const val = typeof init === 'function' ? init() : init
        return [val, () => {}]
      },
      useCallback(fn) { return fn },
      useEffect() {},
      useRef(initial) { return { current: initial } },
    }
  }

  const ReactStub = createReactStub()
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(mod) { loadedModule = mod },
      },
    },
    fetch: async () => ({ json: async () => ({}) }),
    TextDecoder,
    TextEncoder,
    setTimeout,
    clearInterval,
    setInterval,
    AbortController,
  }
  vm.runInNewContext(clientCode, sandbox)
  assert.ok(loadedModule && typeof loadedModule.factory === 'function')

  const plugin = loadedModule.factory((name) => {
    if (name === 'react') return ReactStub
    throw new Error(`Unexpected require: ${name}`)
  })

  const slotRegistrations = []
  const locales = {}
  let registeredLocale = null
  let boardLocale = null
  let tabDefinition = null
  const openTabCalls = []
  const clientCtx = {
    effect(fn) { return fn() },
    locale: {
      register(ns, dict) {
        locales[ns] = dict
        if (ns === 'rdAgentTeamConfig') registeredLocale = { ns, dict }
        if (ns === 'rdAgentTeamBoard') boardLocale = { ns, dict }
      },
      bind(ns) { return key => locales[ns]?.zh?.[key] || key },
    },
    slots: {
      inject(_name, fn) { return fn() },
      register(meta, component) {
        slotRegistrations.push({ meta, component })
        return () => {}
      },
    },
    sidebarRightTabs: {
      register(definition) {
        tabDefinition = definition
        return () => {}
      },
    },
    sidebarRight: {
      openTabIn(sessionId, kind) { openTabCalls.push({ sessionId, kind }) },
    },
    remote: {},
  }
  plugin.apply(clientCtx)
  assert.equal(registeredLocale.ns, 'rdAgentTeamConfig')
  assert.equal(registeredLocale.dict.zh.builtinGroupPrefix, '内置模型')
  assert.equal(registeredLocale.dict.zh.requireNativeTeam, '强制原生 Agent Teams（未开启时暂停并提示，不自动降级）')
  assert.equal(registeredLocale.dict.en.maxParallel, 'Maximum parallel members')
  assert.ok(boardLocale && boardLocale.dict.zh.tabTitle === '团队看板')
  assert.ok(tabDefinition && tabDefinition.id === 'dsh-rd-agent-team#board')
  assert.equal(tabDefinition.kind, 'rd-agent-team-board')
  assert.equal(tabDefinition.title(), '团队看板')
  assert.equal(tabDefinition.guide.length, 1)
  assert.equal(tabDefinition.guide[0].title(), '团队看板')
  assert.equal(slotRegistrations.length, 5)
  assert.ok(slotRegistrations.some(s => s.meta.name === 'sidebar.right.pane.tab' && s.meta.key === 'dsh-rd-agent-team#board'))
  assert.ok(slotRegistrations.some(s => s.meta.name === 'sidebar.right.pane.tab.title' && s.meta.key === 'dsh-rd-agent-team#board'))
  const headerAction = slotRegistrations.find(s => s.meta.name === 'conversation.session.header.actions')
  assert.ok(headerAction && headerAction.meta.id === 'rd-agent-team-board')
  const headerProps = headerAction.meta.inject('session-demo')
  assert.equal(typeof headerProps.loadBoard, 'function')
  headerProps.openBoard()
  assert.deepEqual(openTabCalls, [{ sessionId: 'session-demo', kind: 'rd-agent-team-board' }])
  assert.ok(clientCode.includes("className: hasContent ? 'rdat-board-btn is-live' : 'rdat-board-btn'"))
  assert.ok(clientCode.includes('.rdat-board-btn.is-live::before'))
  assert.ok(clientCode.includes('rdat-board-dot'))
  assert.equal(boardLocale.dict.zh.openBoardLive, '有新的运行内容 · 打开团队看板')
  assert.equal(boardLocale.dict.zh.openBoard, '在侧边栏打开团队看板')

  const ConfigPage = slotRegistrations.find(s => s.meta.name === 'plugins.row.config').component
  const t = key => registeredLocale.dict.zh[key] || key
  assert.equal(ConfigPage({ view: 'summary', t }), registeredLocale.dict.zh.summary)

  const tree = ConfigPage({
    view: 'page',
    t,
    form: {
      state: {
        status: 'ready',
        writable: true,
        revision: 1,
        value: {
          schemaVersion: 2,
          nodes: [
            {
              id: 'security', name: '安全审查', enabled: true, validate: true, skill: 'security-review', source: '',
              phase: 'review', provider: 'sf', model: 'zhipu/glm-5.3-flashx', reasoningEffort: 'high',
            },
          ],
        },
        statuses: {
          security: { state: 'ok', badge: '✅', text: '已就绪', modelAuthorized: true, resolvedPath: '/tmp/security/SKILL.md' },
        },
        allowlist: { available: true, enabled: true, allowedModels: [{ provider: 'sf', model: 'zhipu/glm-5.3-flashx' }], missingRoutes: [] },
      },
      mutate: async () => true,
    },
  })
  const serialized = JSON.stringify(tree)
  assert.ok(serialized.includes('安全审查'))
  assert.ok(serialized.includes('添加节点'))
  assert.ok(serialized.includes('团队协作协议'))
  assert.ok(serialized.includes('启用共享运行账本'))
  assert.ok(serialized.includes('最大并行成员数'))
  assert.ok(clientCode.includes('requireNativeTeam'))
  assert.ok(clientCode.includes('ledgerDir'))
  assert.ok(serialized.includes('全部展开'))
  assert.ok(serialized.includes('全部收起'))
  assert.ok(serialized.includes('展开节点'))
  assert.ok(serialized.includes('zhipu/glm-5.3-flashx'))
  assert.ok(serialized.includes('security-review'))
  // Nodes are collapsed by default: detailed fields are hidden until expanded.
  assert.equal(serialized.includes('节点名称（必填）'), false)
  assert.equal(registeredLocale.dict.zh.nodeName, '节点名称（必填）')
  assert.equal(registeredLocale.dict.zh.phase, '生命周期 / 阶段（自由填写）')
  assert.ok(clientCode.includes("nodeField(node, 'name'"))
  assert.ok(clientCode.includes('expandedNodes.has(node.id)'))
  assert.ok(serialized.includes('rd-agent-team-local-skills'))
  assert.ok(clientCode.includes('/_rd-agent-team/local-skills'))
  assert.ok(registeredLocale.dict.zh.localLibrariesHint.includes('{libraries}'))

  const parser = plugin.__rdAgentTeamTest
  assert.ok(parser && typeof parser.parseTeamRunLedger === 'function')
  const ledgerText = [
    '# Team Run Ledger — 测试任务（v0.6.0 协议）',
    '',
    '## 运行元数据',
    '- 项目：/tmp/demo',
    '- 分支 / commit：feature/demo @ abc1234',
    '- 运行模式：native-team',
    '- 协议 / 插件版本：rd-agent-team v0.6.0',
    '',
    '## 任务表',
    '| 任务 ID | 节点名称 | owner | 状态 | blockedBy | 写入范围 | 验收标准（摘要） | 产物 |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    '| task-1 | 架构设计 | architecture | completed | — | [] | 方案 | 报告已回传 Lead；摘要见「任务摘要」 |',
    '| task-2 | 提测 | (待分配) | pending | task-1 | [] | 提测核对 | 待执行 |',
    '',
    '## 成员表',
    '| 成员名 | 节点名称 | 当前任务 | 模型/推理强度 | 状态 |',
    '| --- | --- | --- | --- | --- |',
    '| architecture | 架构设计 | task-1 | 跟随 Leader 默认 | inactive（完成） |',
    '| release | 提测 | task-2 | 跟随 Leader 默认 | inactive（待派发） |',
    '',
    '## 交接 / 消息表',
    '| 时间 | from | to | 摘要 | 需要的动作 |',
    '| --- | --- | --- | --- | --- |',
    '| 23:06 | lead | architecture, release | 派发 task-1 | 执行 |',
    '',
    '## 重规划表',
    '| 时间 | 触发事件 | 变更 | 原因 | 用户确认 |',
    '| --- | --- | --- | --- | --- |',
    '| — | — | 暂无 | 无需重规划 | — |',
    '',
    '## 门禁表',
    '| 门禁 | 负责节点/成员 | 证据 | 结果 | 复核人 |',
    '| --- | --- | --- | --- | --- |',
    '| 最终验收 | testing | 待执行 | pending | testing |',
    '',
    '## 证据表',
    '| 命令/检查 | 结果 | 产物路径 | 时间 |',
    '| --- | --- | --- | --- |',
    '| git status | 干净 | — | 2026-12-15 23:06 |',
    '',
    '## 任务摘要',
    '### task-1 架构设计',
    '- 架构结论',
  ].join('\n')
  const boardData = parser.parseTeamRunLedger(ledgerText, {
    runId: '20261215-230600-demo',
    ledgerPath: '.dsh/rd-agent-team/20261215-230600-demo/team-run.md',
    nodes: [
      { id: 'architecture', name: '架构设计', skill: 'feature-dev', enabled: true },
      { id: 'release', name: '提测', skill: 'release-test-email', enabled: false },
      { id: 'security', name: '安全审查', skill: 'security-review', enabled: true },
    ],
    config: { requireNativeTeam: true, maxParallel: 4 },
  })
  assert.equal(boardData.meta.protocol, 'v0.6.0')
  assert.equal(boardData.meta.branch, 'feature/demo')
  assert.equal(boardData.meta.commit, 'abc1234')
  assert.equal(boardData.tasks.length, 2)
  assert.equal(boardData.tasks[0].status, 'done')
  assert.equal(boardData.tasks[1].status, 'queued')
  assert.equal(boardData.tasks[1].owner, 'release')
  assert.equal(boardData.tasks[0].artifacts[0].name, '报告')
  assert.equal(boardData.agents.find(a => a.id === 'architecture').skill, 'feature-dev')
  assert.equal(boardData.agents.length, 2)
  assert.ok(!boardData.agents.some(a => a.id === 'release'))
  const idleAgent = boardData.agents.find(a => a.id === 'security')
  assert.ok(idleAgent)
  assert.equal(idleAgent.name, '安全审查')
  assert.equal(idleAgent.skill, 'security-review')
  assert.equal(idleAgent.status, 'idle')
  assert.equal(boardData.handoffs.length, 2)
  assert.equal(boardData.handoffs[0].time, '23:06')
  assert.equal(boardData.gates.length, 1)
  assert.equal(boardData.gates[0].status, 'pending')
  assert.equal(boardData.evidence[0].time, '23:06')
  assert.equal(boardData.summaries['task-1'], '架构结论')
  assert.equal(parser.buildBoardSrcdoc('<html><script>var x=1;</script></html>', { tasks: [] }).includes('window.SCHEDULER_DATA'), true)
  sandbox.fetch = async (url) => {
    if (url === '/_rd-agent-team/config') return { ok: true, json: async () => ({ value: { ledgerDir: '.dsh/rd-agent-team', nodes: [] } }) }
    return { ok: false }
  }
  const mockWorkspaceFiles = {
    async list() { return { ok: true, value: { entries: [{ name: '20261215-230600-demo', type: 'directory' }] } } },
    async readBytes() { return { ok: true, value: { data: new TextEncoder().encode(ledgerText) } } },
  }
  const loadedBoard = await parser.loadBoardForSession({ remote: { workspaceFiles: mockWorkspaceFiles } }, 'session-demo', undefined)
  assert.equal(loadedBoard.tasks.length, 2)
  assert.equal(loadedBoard.meta.run, '20261215-230600-demo')
  assert.equal(loadedBoard.meta.ledger, '.dsh/rd-agent-team/20261215-230600-demo/team-run.md')

  // Verify rule-based fallback parseInstructions supports existing node names and "add node" phrases.
  const fnMatch = clientCode.match(/function parseInstructions\(text, nodes\)\s*\{[\s\S]*?\n\s{4}\}/)
  assert.ok(fnMatch, 'parseInstructions function should exist in client.js')
  const parseInstructions = vm.runInNewContext(
    `(function() {
      const legacyStages = ${JSON.stringify(legacyNodeKeys)};
      const nodeTerms = { architecture:['架构','architecture'], implementation:['开发','implementation'], testing:['测试','test'], release:['提测','release'], innovation:['微创新','innovation'], patent:['专利','patent'], softwareCopyright:['软著','copyright'] };
      ${fnMatch[0]}
      return parseInstructions;
    })()`,
  )
  const parsed = plain(parseInstructions([
    '架构设计使用 feature-dev，路径在 /opt/dev/.skills-manager/skills/',
    '测试验证使用 python-fastapi-test，路径在 ./local-skills/',
    '再加一个安全审查节点，使用 security-review，路径在 ~/.skills-manager/skills/',
  ].join('\n'), [
    { id: 'architecture', name: '架构设计' },
    { id: 'testing', name: '测试验证' },
  ]))
  assert.deepEqual(parsed.updates.architecture, { skill: 'feature-dev', source: '/opt/dev/.skills-manager/skills/' })
  assert.deepEqual(parsed.updates.testing, { skill: 'python-fastapi-test', source: './local-skills/' })
  assert.equal(parsed.additions.length, 1)
  assert.equal(parsed.additions[0].name, '安全审查')
  assert.equal(parsed.additions[0].skill, 'security-review')
  assert.equal(parsed.additions[0].source, '~/.skills-manager/skills/')
}

await testJsonAndConfig()
testFrontmatterAndReadSkill()
await testHostPlugin()
await testClientBundle()
console.log('ALL_RD_AGENT_TEAM_CHECKS_PASSED')
