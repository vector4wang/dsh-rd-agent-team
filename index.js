import { dirname, join } from 'node:path'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { readdir as readdirAsync, stat as statAsync, readFile as readFileAsync, writeFile as writeFileAsync, mkdir as mkdirAsync, unlink as unlinkAsync } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { randomBytes, timingSafeEqual } from 'node:crypto'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { renderTeamRunMarkdown } from './lib/snapshot.js'
import {
  RunStore,
  checkWorkspaceScopes,
  isValidRunId,
  parseEventsJsonl,
  readGitContext,
  sanitizeLedgerDir,
} from './lib/run-store.js'
import {
  RD_TEAM_LEADER_TOOL_NAMES,
  RD_TEAM_MEMBER_TOOL_NAMES,
  createRdTeamTools,
  mountRdTeamTools,
} from './lib/tools.js'

export {
  RunStore,
  checkWorkspaceScopes,
  createRdTeamTools,
  isValidRunId,
  mountRdTeamTools,
  parseEventsJsonl,
  readGitContext,
  renderTeamRunMarkdown,
  sanitizeLedgerDir,
  RD_TEAM_LEADER_TOOL_NAMES,
  RD_TEAM_MEMBER_TOOL_NAMES,
}

export const inject = ['skills', 'llm', 'agentDefaultModel', 'webServer']

function loadSchemastery() {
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
  let lastError = null
  for (const anchor of candidates) {
    try {
      const mod = createRequire(anchor)('@deepseek-ai/schemastery')
      const resolved = mod?.default || mod
      if (typeof resolved?.object === 'function') return resolved
    } catch (error) {
      lastError = error
    }
  }
  throw lastError || new Error('Unable to resolve @deepseek-ai/schemastery')
}

const z = loadSchemastery()

// Legacy flat-field node definitions. Kept so existing profiles keep working and
// are migrated into the dynamic `nodes` array on read/save.
export const nodeDefaults = {
  architecture: { enabled: true, validate: true, skill: 'feature-dev', source: '', phase: 'architecture', provider: '', model: '', reasoningEffort: '', agentPreset: '' },
  implementation: { enabled: true, validate: true, skill: 'feature-dev', source: '', phase: 'implementation', provider: '', model: '', reasoningEffort: '', agentPreset: '' },
  testing: { enabled: true, validate: true, skill: 'python-fastapi-test', source: '', phase: 'testing', provider: '', model: '', reasoningEffort: '', agentPreset: '' },
  release: { enabled: true, validate: true, skill: 'release-test-email', source: 'bundled', phase: 'release', provider: '', model: '', reasoningEffort: '', agentPreset: '' },
  innovation: { enabled: false, validate: true, skill: 'micro-innovation-article', source: '', phase: 'innovation', provider: '', model: '', reasoningEffort: '', agentPreset: '' },
  patent: { enabled: false, validate: true, skill: 'micro-patent-mining', source: '', phase: 'patent', provider: '', model: '', reasoningEffort: '', agentPreset: '' },
  softwareCopyright: { enabled: false, validate: true, skill: 'micro-software-copyright-mining', source: '', phase: 'software-copyright', provider: '', model: '', reasoningEffort: '', agentPreset: '' },
}

const legacyNodeNames = {
  architecture: '架构设计',
  implementation: '开发 / 算法集成',
  testing: '测试验证',
  release: '提测',
  innovation: '微创新',
  patent: '专利',
  softwareCopyright: '软件著作权',
}

export const legacyNodeKeys = Object.keys(nodeDefaults)

export const commonDefaults = {
  discoveryInstructions: '',
  confirmSkillMapping: true,
  parseProvider: '',
  parseModel: '',
  autoSyncSubagentModels: true,
  requireNativeTeam: true,
  sharedLedger: true,
  ledgerDir: '.dsh/rd-agent-team',
  peerReview: true,
  dynamicReplan: true,
  verificationGate: true,
  maxParallel: 4,
  schemaVersion: 0,
}

const nodeSchema = z.object({
  id: z.string().default(''),
  name: z.string().default(''),
  enabled: z.boolean().default(true),
  validate: z.boolean().default(true),
  skill: z.string().default(''),
  source: z.string().default(''),
  phase: z.string().default(''),
  provider: z.string().default(''),
  model: z.string().default(''),
  reasoningEffort: z.string().default(''),
  agentPreset: z.string().default(''),
})

const schema = {
  discoveryInstructions: z.string().default(commonDefaults.discoveryInstructions).volatile(),
  confirmSkillMapping: z.boolean().default(commonDefaults.confirmSkillMapping).volatile(),
  parseProvider: z.string().default(commonDefaults.parseProvider).volatile(),
  parseModel: z.string().default(commonDefaults.parseModel).volatile(),
  autoSyncSubagentModels: z.boolean().default(commonDefaults.autoSyncSubagentModels).volatile(),
  requireNativeTeam: z.boolean().default(commonDefaults.requireNativeTeam).volatile(),
  sharedLedger: z.boolean().default(commonDefaults.sharedLedger).volatile(),
  ledgerDir: z.string().default(commonDefaults.ledgerDir).volatile(),
  peerReview: z.boolean().default(commonDefaults.peerReview).volatile(),
  dynamicReplan: z.boolean().default(commonDefaults.dynamicReplan).volatile(),
  verificationGate: z.boolean().default(commonDefaults.verificationGate).volatile(),
  maxParallel: z.number().default(commonDefaults.maxParallel).volatile(),
  schemaVersion: z.number().default(commonDefaults.schemaVersion).volatile(),
  nodes: z.array(nodeSchema).default([]).volatile(),
}

for (const [node, value] of Object.entries(nodeDefaults)) {
  schema[`${node}Enabled`] = z.boolean().default(value.enabled).volatile()
  schema[`${node}Validate`] = z.boolean().default(value.validate).volatile()
  schema[`${node}Skill`] = z.string().default(value.skill).volatile()
  schema[`${node}Source`] = z.string().default(value.source).volatile()
  schema[`${node}Phase`] = z.string().default(value.phase).volatile()
  schema[`${node}Provider`] = z.string().default(value.provider).volatile()
  schema[`${node}Model`] = z.string().default(value.model).volatile()
  schema[`${node}ReasoningEffort`] = z.string().default(value.reasoningEffort).volatile()
}

export const Config = z.object(schema)

const bundledEntries = [
  ['release-test-email', '根据交付版本和自测证据生成提测邮件 HTML 草稿。'],
]

export const CORE_SKILL_LIBRARIES = [
  { key: 'skills-manager', label: 'Skill Manager', dir: '~/.skills-manager/skills' },
  { key: 'claude', label: 'Claude Code', dir: '~/.claude/skills' },
  { key: 'dsh', label: 'DSH', dir: '~/.dsh/skills' },
  { key: 'agents', label: 'Agent Skills', dir: '~/.agents/skills' },
  { key: 'codex', label: 'Codex', dir: '~/.codex/skills' },
]

let coreSkillScanCache = null
let coreSkillScanAt = 0
const CORE_SKILL_SCAN_TTL = 10 * 1000

const getValue = (config, field, fallback) => {
  const item = config?.[field]
  const raw = item && typeof item.get === 'function' ? item.get() : item
  return raw ?? fallback
}

const expandHome = (rawPath) => String(rawPath || '').trim().replace(/^~(?=$|\/|\\)/, homedir())

const unquoteYamlScalar = (value) => {
  const trimmed = String(value || '').trim()
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    const inner = trimmed.slice(1, -1)
    return trimmed.startsWith('"') ? inner.replace(/\\(["\\])/g, '$1') : inner.replace(/''/g, "'")
  }
  return trimmed
}

export function parseFrontmatter(raw) {
  const match = String(raw || '').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
  if (!match) {
    return { declaredName: undefined, declaredDescription: '', content: String(raw || '') }
  }
  const yamlBlock = match[1]
  const content = String(raw || '').slice(match[0].length)
  const lines = yamlBlock.split(/\r?\n/)
  let declaredName
  let declaredDescription = ''

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (!declaredName) {
      const nameMatch = line.match(/^name:\s*(.+?)\s*$/)
      if (nameMatch) {
        const cleaned = unquoteYamlScalar(nameMatch[1])
        if (cleaned) declaredName = cleaned
        continue
      }
    }
    const descMatch = line.match(/^description:\s*(.*)$/)
    if (descMatch) {
      const rest = descMatch[1].trim()
      if (/^[>|][+-]?$/.test(rest)) {
        const blockLines = []
        for (let j = i + 1; j < lines.length; j++) {
          const nextLine = lines[j]
          if (nextLine.trim() === '') {
            blockLines.push('')
            continue
          }
          if (!/^\s+/.test(nextLine)) break
          blockLines.push(nextLine.trim())
          i = j
        }
        declaredDescription = blockLines.join(' ').replace(/\s+/g, ' ').trim()
      } else {
        declaredDescription = unquoteYamlScalar(rest).replace(/\s+/g, ' ').trim()
      }
    }
  }

  return { declaredName, declaredDescription, content }
}

export function readSkill(source, skillName = '') {
  const expanded = expandHome(source)
  if (!expanded) {
    return { ok: false, path: '', triedPaths: [], error: '来源路径为空' }
  }

  let isExactFile = expanded.endsWith('SKILL.md')
  if (!isExactFile) {
    try {
      isExactFile = existsSync(expanded) && statSync(expanded).isFile()
    } catch {
      isExactFile = false
    }
  }

  const candidates = []
  if (isExactFile) {
    candidates.push(expanded)
  } else {
    const trimmed = expanded.replace(/[\\/]+$/, '')
    candidates.push(join(trimmed, 'SKILL.md'))
    if (skillName && !/[\\/]/.test(skillName) && skillName !== '.' && skillName !== '..') {
      candidates.push(join(trimmed, skillName, 'SKILL.md'))
    }
  }

  let hitPath = ''
  for (const candidate of candidates) {
    try {
      if (existsSync(candidate) && statSync(candidate).isFile()) {
        hitPath = candidate
        break
      }
    } catch {
      // keep probing remaining candidates
    }
  }

  if (!hitPath) {
    return {
      ok: false,
      path: candidates[0] || expanded,
      triedPaths: candidates,
      error: `未找到 SKILL.md（已检查: ${candidates.join(' , ')}）`,
    }
  }

  try {
    const raw = readFileSync(hitPath, 'utf8')
    const { declaredName, declaredDescription, content } = parseFrontmatter(raw)
    return {
      ok: true,
      path: hitPath,
      triedPaths: candidates,
      declaredName,
      declaredDescription,
      content,
      resourceBase: { kind: 'directory', path: dirname(hitPath) },
    }
  } catch (error) {
    return {
      ok: false,
      path: hitPath,
      triedPaths: candidates,
      error: `无法读取 SKILL.md: ${error.message}`,
    }
  }
}

const isSafeSkillName = (skillName) => {
  const clean = String(skillName || '').trim()
  if (!clean || clean.length > 128) return false
  if (/[\\/]/.test(clean) || clean.startsWith('.')) return false
  return true
}

// Look up one skill by exact name in the core local skill libraries.
export function findSkillInCoreDirs(skillName, { libraries = CORE_SKILL_LIBRARIES } = {}) {
  const cleanName = String(skillName || '').trim()
  if (!isSafeSkillName(cleanName)) return null
  for (const library of libraries) {
    const dirAbs = expandHome(library.dir)
    const candidate = join(dirAbs, cleanName, 'SKILL.md')
    try {
      if (!existsSync(candidate) || !statSync(candidate).isFile()) continue
    } catch {
      continue
    }
    const loaded = readSkill(candidate, cleanName)
    if (!loaded.ok) continue
    return {
      skill: cleanName,
      libraryKey: library.key,
      libraryLabel: library.label,
      libraryDir: library.dir,
      displayPath: `${library.dir}/${cleanName}/SKILL.md`,
      path: loaded.path,
      declaredName: loaded.declaredName,
      description: loaded.declaredDescription || '',
      loaded,
    }
  }
  return null
}

// Scan the core local skill libraries (Skill Manager / Claude Code / DSH / Agent Skills / Codex).
// Results are deduplicated by skill name in library priority order.
export function scanCoreSkillLibraries({ refresh = false } = {}) {
  const now = Date.now()
  if (!refresh && coreSkillScanCache && now - coreSkillScanAt < CORE_SKILL_SCAN_TTL) {
    return coreSkillScanCache
  }
  const libraries = []
  const skills = []
  const seenNames = new Set()
  for (const library of CORE_SKILL_LIBRARIES) {
    const dirAbs = expandHome(library.dir)
    let entries = []
    let exists = false
    try {
      if (existsSync(dirAbs) && statSync(dirAbs).isDirectory()) {
        entries = readdirSync(dirAbs, { withFileTypes: true })
        exists = true
      }
    } catch {
      entries = []
    }
    let total = 0
    let count = 0
    const names = entries
      .filter(entry => (entry.isDirectory() || entry.isSymbolicLink()) && !entry.name.startsWith('.'))
      .map(entry => entry.name)
      .sort((a, b) => a.localeCompare(b))
    for (const name of names) {
      const candidate = join(dirAbs, name, 'SKILL.md')
      try {
        if (!existsSync(candidate) || !statSync(candidate).isFile()) continue
      } catch {
        continue
      }
      total++
      if (seenNames.has(name)) continue
      seenNames.add(name)
      skills.push({
        name,
        libraryKey: library.key,
        libraryLabel: library.label,
        libraryDir: library.dir,
        displayPath: `${library.dir}/${name}/SKILL.md`,
        path: candidate,
      })
      count++
    }
    libraries.push({
      key: library.key,
      label: library.label,
      dir: library.dir,
      exists,
      total,
      count,
    })
  }
  coreSkillScanCache = { libraries, skills, scannedAt: Date.now() }
  coreSkillScanAt = Date.now()
  return coreSkillScanCache
}

export function suggestLocalSkillSource(skillName) {
  const hit = findSkillInCoreDirs(skillName)
  return hit ? hit.displayPath : ''
}

function toBool(value, fallback = true) {
  if (typeof value === 'boolean') return value
  if (typeof value === 'string') {
    if (/^(true|1|yes|on)$/i.test(value.trim())) return true
    if (/^(false|0|no|off)$/i.test(value.trim())) return false
  }
  return value === undefined || value === null ? fallback : Boolean(value)
}

function toText(value, fallback = '') {
  return value === undefined || value === null ? fallback : String(value).trim()
}

export const nodeFieldDefaults = {
  id: '',
  name: '',
  enabled: true,
  validate: true,
  skill: '',
  source: '',
  phase: '',
  provider: '',
  model: '',
  reasoningEffort: '',
  agentPreset: '',
}

export function normalizeNodeList(list) {
  if (!Array.isArray(list)) return []
  const usedIds = new Set()
  const result = []
  for (let index = 0; index < list.length; index++) {
    const raw = list[index]
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue
    const name = toText(raw.name)
    const rawId = toText(raw.id)
    const baseId = rawId || `node-${index + 1}`
    let id = baseId
    let suffix = 2
    while (usedIds.has(id)) id = `${baseId}-${suffix++}`
    usedIds.add(id)
    result.push({
      id,
      name,
      enabled: toBool(raw.enabled, true),
      validate: toBool(raw.validate, true),
      skill: toText(raw.skill),
      source: toText(raw.source),
      phase: toText(raw.phase),
      provider: toText(raw.provider),
      model: toText(raw.model),
      reasoningEffort: toText(raw.reasoningEffort),
      agentPreset: toText(raw.agentPreset),
    })
  }
  return result
}

function buildLegacyNodes(src = {}) {
  return Object.entries(nodeDefaults).map(([id, defaults]) => ({
    id,
    name: legacyNodeNames[id] || id,
    enabled: toBool(src[`${id}Enabled`] ?? defaults.enabled, defaults.enabled),
    validate: toBool(src[`${id}Validate`] ?? defaults.validate, defaults.validate),
    skill: toText(src[`${id}Skill`] ?? defaults.skill, defaults.skill),
    source: toText(src[`${id}Source`] ?? defaults.source, defaults.source),
    phase: toText(src[`${id}Phase`] ?? defaults.phase, defaults.phase) || defaults.phase,
    provider: toText(src[`${id}Provider`] ?? defaults.provider),
    model: toText(src[`${id}Model`] ?? defaults.model),
    reasoningEffort: toText(src[`${id}ReasoningEffort`] ?? defaults.reasoningEffort),
    agentPreset: '',
  }))
}

export function extractNodesFromValues(values) {
  const src = values && typeof values === 'object' ? values : {}
  const hasNodesArray = Array.isArray(src.nodes)
  const rawNodes = hasNodesArray ? src.nodes : []
  const version = Number(src.schemaVersion) || 0
  if (version >= 2 || rawNodes.length > 0) return normalizeNodeList(rawNodes)
  if (hasNodesArray && version >= 2) return []
  return buildLegacyNodes(src)
}

const getFieldDefault = (field) => {
  if (Object.hasOwn(commonDefaults, field)) return commonDefaults[field]
  if (field === 'nodes') return []
  return schema[field]?.meta?.default
}

function normalizeConfigValue(field, rawValue) {
  if (field === 'nodes') return normalizeNodeList(rawValue)
  if (field === 'schemaVersion') {
    const n = Number(rawValue)
    return Number.isFinite(n) ? n : 0
  }
  const fallback = getFieldDefault(field)
  if (typeof fallback === 'boolean') return toBool(rawValue, fallback)
  if (typeof fallback === 'string') return rawValue === undefined || rawValue === null ? fallback : String(rawValue)
  if (typeof fallback === 'number') {
    const n = Number(rawValue)
    return Number.isFinite(n) ? n : fallback
  }
  return rawValue ?? fallback
}

function readConfigValues(config) {
  const value = {}
  for (const key of Object.keys(schema)) {
    value[key] = normalizeConfigValue(key, getValue(config, key, getFieldDefault(key)))
  }
  value.nodes = extractNodesFromValues(value)
  return value
}

function collectEnabledRoutes(nodes) {
  const unique = new Map()
  for (const node of normalizeNodeList(nodes)) {
    if (!node.enabled || !node.provider || !node.model) continue
    const key = `${node.provider}\0${node.model}`
    const label = node.name || node.id
    const existing = unique.get(key)
    if (existing) {
      existing.nodes.push(label)
    } else {
      unique.set(key, { provider: node.provider, model: node.model, nodes: [label] })
    }
  }
  return [...unique.values()]
}

function routeKey(route) {
  return `${route.provider}\0${route.model}`
}

function serializeStatuses(evalMap) {
  const out = {}
  for (const [id, item] of Object.entries(evalMap || {})) {
    const { loaded: _loaded, ...rest } = item
    out[id] = rest
  }
  return out
}

function nodesFromAny(nodes) {
  if (Array.isArray(nodes)) return normalizeNodeList(nodes)
  if (nodes && typeof nodes === 'object') {
    return normalizeNodeList(Object.entries(nodes).map(([id, node]) => ({
      id,
      name: node?.name || legacyNodeNames[id] || id,
      ...node,
    })))
  }
  return []
}

export function evaluateNodes(nodes, {
  catalogMap = new Map(),
  allowlist = { available: false, enabled: false, allowedModels: [] },
  bundledMap = new Map(),
  presetPolicy = { configured: false, defaultPreset: '', allowedAgentPresets: [] },
} = {}) {
  const list = nodesFromAny(nodes)
  const allowedKeySet = new Set(
    Array.isArray(allowlist?.allowedModels)
      ? allowlist.allowedModels
        .filter(r => r && typeof r.provider === 'string' && typeof r.model === 'string' && r.provider && r.model)
        .map(routeKey)
      : [],
  )
  const allowedPresetList = Array.isArray(presetPolicy?.allowedAgentPresets)
    ? presetPolicy.allowedAgentPresets.filter(Boolean)
    : []
  const seenSkillSources = new Map()
  const seenNames = new Set()
  for (const [name, info] of bundledMap.entries()) {
    seenSkillSources.set(name, `bundled:${info.path}`)
  }

  const results = {}
  for (const node of list) {
    const id = node.id
    const hasBothRoute = Boolean(node.provider && node.model)
    const hasPartialRoute = Boolean((node.provider && !node.model) || (!node.provider && node.model))
    const modelRoute = hasBothRoute ? `${node.provider}/${node.model}` : ''
    const modelAuthorized = hasBothRoute
      ? (allowlist?.available ? Boolean(allowlist.enabled && allowedKeySet.has(`${node.provider}\0${node.model}`)) : null)
      : null
    const agentPreset = node.agentPreset || ''
    const presetAllowed = agentPreset
      ? (allowedPresetList.length > 0 ? allowedPresetList.includes(agentPreset) : false)
      : null

    const base = {
      node: id,
      id,
      name: node.name,
      enabled: node.enabled,
      validate: node.validate,
      skill: node.skill,
      source: node.source,
      phase: node.phase,
      provider: node.provider,
      model: node.model,
      reasoningEffort: node.reasoningEffort,
      agentPreset,
      presetAllowed,
      modelRoute,
      modelAuthorized,
      hasPartialRoute,
      resolvedPath: '',
      description: '',
      suggestedSource: '',
      libraryKey: '',
      libraryLabel: '',
      loaded: null,
    }

    if (!node.name) {
      results[id] = { ...base, state: 'error', badge: '❌', text: '未填写节点名称（必填，用于界面展示与派发）' }
      continue
    }
    if (seenNames.has(node.name)) {
      results[id] = { ...base, state: 'error', badge: '❌', text: `节点名称重复：${node.name}` }
      continue
    }
    seenNames.add(node.name)

    if (!node.enabled) {
      results[id] = { ...base, state: 'disabled', badge: '⏸', text: '已停用' }
      continue
    }

    if (!node.skill) {
      results[id] = { ...base, state: 'error', badge: '❌', text: '未填写 Skill 名称' }
      continue
    }

    if (node.source === 'bundled') {
      const bundled = bundledMap.get(node.skill)
      if (bundled) {
        results[id] = {
          ...base,
          state: 'ok',
          badge: '✅',
          text: `内置 Skill (${node.phase || '未设置阶段'})`,
          resolvedPath: bundled.path,
          description: bundled.description || '',
        }
      } else {
        results[id] = {
          ...base,
          state: 'error',
          badge: '❌',
          text: `插件内未提供名为 ${node.skill} 的内置 Skill`,
        }
      }
      continue
    }

    if (!node.source) {
      const catalogEntry = catalogMap.get(node.skill)
      if (catalogEntry) {
        results[id] = {
          ...base,
          state: 'ok',
          badge: '✅',
          text: `DSH Catalog (${catalogEntry.source || 'catalog'})`,
          resolvedPath: catalogEntry.path || '',
          description: catalogEntry.description || '',
        }
      } else {
        const localHit = findSkillInCoreDirs(node.skill)
        if (localHit) {
          const loaded = localHit.loaded
          if (node.validate && loaded.declaredName !== node.skill) {
            results[id] = {
              ...base,
              state: 'error',
              badge: '❌',
              text: `配置为 ${node.skill}，但本机 ${localHit.libraryLabel} 技能库文件声明为 ${loaded.declaredName || '无 name'}`,
              resolvedPath: loaded.path,
              libraryKey: localHit.libraryKey,
              libraryLabel: localHit.libraryLabel,
              description: loaded.declaredDescription || '',
            }
            continue
          }
          const identity = `path:${loaded.path}`
          const previous = seenSkillSources.get(node.skill)
          if (previous && previous !== identity) {
            results[id] = {
              ...base,
              state: 'error',
              badge: '❌',
              text: `${node.skill} 已绑定到另一来源（${previous}）`,
              resolvedPath: loaded.path,
              libraryKey: localHit.libraryKey,
              libraryLabel: localHit.libraryLabel,
            }
            continue
          }
          seenSkillSources.set(node.skill, identity)
          results[id] = {
            ...base,
            state: 'ok',
            badge: '✅',
            text: `本机 ${localHit.libraryLabel} 技能库 (${node.phase || '未设置阶段'})`,
            resolvedPath: loaded.path,
            libraryKey: localHit.libraryKey,
            libraryLabel: localHit.libraryLabel,
            description: loaded.declaredDescription || '',
            loaded,
          }
          continue
        }
        const suggestedSource = suggestLocalSkillSource(node.skill)
        if (!node.validate) {
          results[id] = {
            ...base,
            state: 'unchecked',
            badge: '⚪',
            text: '已关闭校验（运行时按 Catalog / 本机技能库查找）',
            suggestedSource,
          }
        } else {
          const libraryNames = CORE_SKILL_LIBRARIES.map(lib => lib.label).join(' / ')
          results[id] = {
            ...base,
            state: 'lookup',
            badge: '🔎',
            text: `未在 DSH Catalog 及本机核心技能库（${libraryNames}）找到，可填入自定义路径`,
            suggestedSource,
          }
        }
      }
      continue
    }

    const loaded = readSkill(node.source, node.skill)
    if (!loaded.ok) {
      results[id] = {
        ...base,
        state: 'error',
        badge: '❌',
        text: loaded.error,
        resolvedPath: loaded.path,
      }
      continue
    }

    if (node.validate && loaded.declaredName !== node.skill) {
      results[id] = {
        ...base,
        state: 'error',
        badge: '❌',
        text: `配置为 ${node.skill}，但文件声明为 ${loaded.declaredName || '无 name'}`,
        resolvedPath: loaded.path,
        description: loaded.declaredDescription,
      }
      continue
    }

    const identity = `path:${loaded.path}`
    const previous = seenSkillSources.get(node.skill)
    if (previous && previous !== identity) {
      results[id] = {
        ...base,
        state: 'error',
        badge: '❌',
        text: `${node.skill} 已绑定到另一来源（${previous}）`,
        resolvedPath: loaded.path,
      }
      continue
    }
    seenSkillSources.set(node.skill, identity)

    results[id] = {
      ...base,
      state: 'ok',
      badge: '✅',
      text: `已就绪 (${node.phase || '未设置阶段'})`,
      resolvedPath: loaded.path,
      description: loaded.declaredDescription,
      loaded,
    }
  }

  return results
}

const escapeTableText = (value) => String(value ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ')

export function buildMappingTable(evalMap) {
  const header = [
    '| 序号 | 节点名称 | 节点 ID | 状态 | Skill 名称 | 生命周期 | 指定模型 | 推理强度 | Agent Preset | 来源 / 实际路径 |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  ]
  const rows = Object.values(evalMap).map((item, index) => {
    const statusText = `${item.badge} ${item.text}`
    const nameText = escapeTableText(item.name || '未命名')
    const skillText = item.skill ? `\`${item.skill}\`` : '未配置'
    const phaseText = item.phase ? `\`${escapeTableText(item.phase)}\`` : '未设置'
    let modelText = '跟随 Leader 默认'
    if (item.modelRoute) {
      modelText = `\`${item.modelRoute}\`${item.modelAuthorized === false ? ' ⚠️未在DSH白名单授权' : ''}`
    } else if (item.hasPartialRoute) {
      modelText = '⚠️ 模型配置不完整（将回退 Leader 默认）'
    }
    const effortText = item.modelRoute && item.reasoningEffort ? `\`${item.reasoningEffort}\`` : '默认'
    let presetText = '继承父会话'
    if (item.agentPreset) {
      presetText = item.presetAllowed === false
        ? `\`${escapeTableText(item.agentPreset)}\` ⚠️宿主未授权(省略)`
        : `\`${escapeTableText(item.agentPreset)}\``
    }
    const sourceBadge = item.source === 'bundled'
      ? ' (bundled)'
      : item.libraryLabel
        ? ` (${item.libraryLabel} 技能库)`
        : !item.source ? ' (catalog)' : ''
    const sourceText = item.resolvedPath
      ? `\`${item.resolvedPath}\`${sourceBadge}`
      : (item.source || (item.suggestedSource ? `建议本机路径: \`${item.suggestedSource}\`` : 'DSH Catalog / 本机核心技能库 / 项目目录'))
    return `| ${index + 1} | ${nameText} | \`${item.node}\` | ${statusText} | ${skillText} | ${phaseText} | ${modelText} | ${effortText} | ${presetText} | ${sourceText} |`
  }).join('\n')
  return [...header, rows].join('\n')
}


function getDshHome() {
  const custom = typeof process.env.DSH_HOME === 'string' ? process.env.DSH_HOME.trim() : ''
  return custom ? expandHome(custom) : join(homedir(), '.dsh')
}

function resolveWorkspacePath(sessionId, registry = null, sessionsSvc = null) {
  const needle = String(sessionId || '').trim()
  if (!needle) return null
  const stripped = needle.startsWith('session-') ? needle.slice('session-'.length) : needle
  if (sessionsSvc && typeof sessionsSvc.get === 'function') {
    for (const candidateId of [needle, stripped, `session-${stripped}`]) {
      try {
        const s = sessionsSvc.get(candidateId)
        const cwd = s?.header?.cwd
        if (typeof cwd === 'string' && cwd.trim()) return cwd.trim()
      } catch {}
    }
  }
  if (registry && typeof registry.list === 'function') {
    try {
      const list = registry.list()
      for (const ws of Array.isArray(list) ? list : []) {
        const sids = Array.isArray(ws?.sessionIds) ? ws.sessionIds : []
        if (sids.some(id => id === needle || id === stripped || id === `session-${stripped}`)) {
          if (typeof ws?.path === 'string' && ws.path.trim()) return ws.path.trim()
        }
      }
    } catch {}
  }
  const workspaceJsonPath = join(getDshHome(), 'storages', 'workspace.json')
  try {
    const raw = readFileSync(workspaceJsonPath, 'utf8')
    const data = JSON.parse(raw)
    const workspaces = data?.tables?.workspaces
    if (!workspaces || typeof workspaces !== 'object') return null
    for (const ws of Object.values(workspaces)) {
      if (!ws || !Array.isArray(ws.sessionIds)) continue
      if (ws.sessionIds.some(id => id === needle || id === stripped || id === `session-${stripped}`)) {
        return ws.path
      }
    }
  } catch {}
  return null
}
function hasTaskTable(text) {
  const sections = String(text || '').split(/^##\s+/m)
  for (const sec of sections) {
    const firstLine = (sec.split(/\r?\n/, 1)[0] || '').trim()
    if (firstLine.includes('任务表') && /^\s*\|/m.test(sec)) return true
  }
  return false
}

function readLedgerMission(text) {
  const m = String(text || '').match(/^#\s+(.+?)\r?\n/m)
  if (!m) return ''
  return m[1]
    .replace(/^(?:运行账本|Team Run Ledger)\s*[—:-]?\s*/i, '')
    .replace(/[（(][^（）()]*协议[）)]\s*$/, '')
    .trim()
}

function normalizeLedgerDir(raw) {
  return sanitizeLedgerDir(raw, '.dsh/rd-agent-team')
}

function listKnownWorkspacePaths(registry = null) {
  const paths = []
  const seen = new Set()
  const addPath = (rawPath) => {
    const p = typeof rawPath === 'string' ? rawPath.trim() : ''
    if (!p || seen.has(p)) return
    seen.add(p)
    paths.push(p)
  }
  if (registry && typeof registry.list === 'function') {
    try {
      const list = registry.list()
      for (const ws of Array.isArray(list) ? list : []) addPath(ws?.path)
    } catch {}
  }
  const workspaceJsonPath = join(getDshHome(), 'storages', 'workspace.json')
  try {
    const raw = readFileSync(workspaceJsonPath, 'utf8')
    const data = JSON.parse(raw)
    const workspaces = data?.tables?.workspaces
    if (workspaces && typeof workspaces === 'object') {
      for (const ws of Object.values(workspaces)) addPath(ws?.path)
    }
  } catch {}
  return paths
}

async function listWorkspaceRuns(workspacePath, ledgerDir = '.dsh/rd-agent-team') {
  const normalizedDir = normalizeLedgerDir(ledgerDir)
  const ledgerRoot = join(workspacePath, normalizedDir)
  let entries = []
  try {
    entries = await readdirAsync(ledgerRoot, { withFileTypes: true })
  } catch {
    return { ledgerRoot, runs: [], missing: true }
  }
  const runs = []
  for (const entry of entries) {
    if (!entry.isDirectory() || !isValidRunId(entry.name)) continue
    const runDir = join(ledgerRoot, entry.name)
    const mdFile = join(runDir, 'team-run.md')
    const runJsonFile = join(runDir, 'run.json')
    const eventsFile = join(runDir, 'events.jsonl')

    let runMeta = null
    let mtimeMs = 0
    let hasEvents = false
    let text = ''

    try {
      const rstat = await statAsync(runJsonFile)
      if (rstat.mtimeMs > mtimeMs) mtimeMs = rstat.mtimeMs
      runMeta = JSON.parse(await readFileAsync(runJsonFile, 'utf8'))
    } catch {}
    try {
      const estat = await statAsync(eventsFile)
      if (estat.mtimeMs > mtimeMs) mtimeMs = estat.mtimeMs
      if (estat.size > 0) hasEvents = true
    } catch {}
    try {
      const fstat = await statAsync(mdFile)
      if (fstat.mtimeMs > mtimeMs) mtimeMs = fstat.mtimeMs
      text = await readFileAsync(mdFile, 'utf8')
    } catch {}

    const structured = Boolean(runMeta || hasEvents)
    if (!structured && !text.trim()) continue
    const mission = (runMeta && runMeta.mission) ? String(runMeta.mission) : readLedgerMission(text)
    const mtimeIso = mtimeMs > 0 ? new Date(mtimeMs).toISOString() : (runMeta?.updatedAt || new Date().toISOString())
    runs.push({
      runId: entry.name,
      mission,
      mtime: mtimeIso,
      mtimeMs: mtimeMs || Date.parse(mtimeIso) || 0,
      ledgerPath: join(normalizedDir, entry.name, 'team-run.md'),
      eventsPath: structured ? join(normalizedDir, entry.name, 'events.jsonl') : '',
      absPath: mdFile,
      structured,
      rootSessionId: runMeta?.rootSessionId || '',
      status: runMeta?.status || '',
      hasTasks: structured || hasTaskTable(text),
    })
  }
  runs.sort((a, b) => (b.mtimeMs - a.mtimeMs) || String(b.runId).localeCompare(String(a.runId)))
  return { ledgerRoot, runs, missing: false }
}

async function findRecentRuns(limit = 5, ledgerDir = '.dsh/rd-agent-team', registry = null) {
  const results = []
  const workspacePaths = listKnownWorkspacePaths(registry)
  for (const wsPath of workspacePaths) {
    const { runs } = await listWorkspaceRuns(wsPath, ledgerDir)
    for (const run of runs) {
      results.push({
        workspace: wsPath,
        runId: run.runId,
        mission: run.mission,
        mtime: run.mtime,
        ledgerPath: run.absPath,
      })
    }
  }
  results.sort((a, b) => b.mtime.localeCompare(a.mtime))
  return results.slice(0, limit)
}

function openExternalTarget(target) {
  return new Promise((resolve, reject) => {
    const platform = process.platform
    if (platform === 'darwin') {
      execFile('open', [target], (err) => err ? reject(err) : resolve())
    } else if (platform === 'win32') {
      execFile('cmd', ['/c', 'start', '', target], { windowsHide: true }, (err) => err ? reject(err) : resolve())
    } else {
      execFile('xdg-open', [target], (err) => err ? reject(err) : resolve())
    }
  })
}

async function cleanupLegacyPreviews(tmpDir) {
  try {
    const entries = await readdirAsync(tmpDir, { withFileTypes: true })
    for (const entry of entries) {
      if (entry.isFile() && /^preview-\d{10,}\.html$/.test(entry.name)) {
        try { await unlinkAsync(join(tmpDir, entry.name)) } catch {}
      }
    }
  } catch {}
}
export function apply(ctx, config) {
  const release = bundledEntries[0]
  const releaseDirectory = new URL(`./skills/${release[0]}/`, import.meta.url)
  const releasePath = fileURLToPath(new URL('SKILL.md', releaseDirectory))
  const releaseRaw = readFileSync(releasePath, 'utf8')
  const { declaredDescription: releaseFrontDesc, content: releaseContent } = parseFrontmatter(releaseRaw)
  const releaseDescription = releaseFrontDesc || release[1]
  const bundledMap = new Map([
    [release[0], { path: releasePath, description: releaseDescription }],
  ])

  ctx.effect(() => ctx.skills.register({
    name: release[0],
    description: releaseDescription,
    source: 'bundled',
    invocation: { modelInvocable: true, userInvocable: true },
    path: releasePath,
    resourceBase: { kind: 'directory', path: fileURLToPath(releaseDirectory) },
    content: releaseContent,
  }))

  let dynamicSkillDisposers = []
  let teamDisposer = null
  let ownRegisteredKeys = new Set()
  let refreshSeq = 0
  let disposed = false
  let latestStatuses = {}
  let latestAllowlist = { available: false, enabled: false, allowedModels: [], missingRoutes: [] }
  let latestPresetPolicy = { configured: false, defaultPreset: '', allowedAgentPresets: [], availablePresets: [] }
  let activeRefreshPromise = null
  let workspaceRegistryRef = null
  let subagentsRef = null
  let agentTeamsRef = null
  let sessionsRef = null
  let structuredToolsMounted = false
  const runStore = new RunStore({ pluginVersion: 'v0.9.0' })

  if (typeof ctx.inject === 'function') {
    try {
      ctx.inject(['workspaceRegistry'], (scope) => {
        workspaceRegistryRef = scope.workspaceRegistry || null
        return () => { if (workspaceRegistryRef === scope.workspaceRegistry) workspaceRegistryRef = null }
      })
    } catch {}
    try {
      ctx.inject(['sessions'], (scope) => {
        sessionsRef = scope.sessions || null
        return () => { if (sessionsRef === scope.sessions) sessionsRef = null }
      })
    } catch {}
    try {
      ctx.inject(['subagents'], (scope) => {
        subagentsRef = scope.subagents || null
        return () => { if (subagentsRef === scope.subagents) subagentsRef = null }
      })
    } catch {}
    try {
      ctx.inject(['agentTeams'], (scope) => {
        agentTeamsRef = scope.agentTeams || null
        return () => { if (agentTeamsRef === scope.agentTeams) agentTeamsRef = null }
      })
    } catch {}
    try {
      ctx.inject(['agentTeams', 'subagents', 'agents', 'tools', 'systemPrompt'], (scope) => {
        let unmount = null
        try {
          unmount = mountRdTeamTools(scope, {
            runStore,
            getConfigValues: () => readConfigValues(config),
            resolveWorkspaceForSession: (sid) => resolveWorkspacePath(
              sid,
              workspaceRegistryRef || ctx.get?.('workspaceRegistry') || null,
              sessionsRef || ctx.get?.('sessions') || null,
            ),
          })
          structuredToolsMounted = true
        } catch (err) {
          structuredToolsMounted = false
          try { ctx.logger?.warn?.('[dsh-rd-agent-team] failed to mount rd_team_* tools:', String(err?.message || err)) } catch {}
        }
        return () => {
          structuredToolsMounted = false
          try { unmount?.() } catch {}
        }
      })
    } catch {}
  }

  const readToolSubagentConfig = () => {
    const primary = findConfigEntry('tool-subagent')
    if (primary.entry) return primary
    return findConfigEntry('subagent')
  }

  const readPresetSelectionState = () => {
    let defaultPreset = ''
    let allowedAgentPresets = []
    let configured = false
    try {
      const { entry, inherited, override } = readToolSubagentConfig()
      if (entry) {
        const merged = { ...inherited, ...override }
        if (typeof merged.agentPreset === 'string' && merged.agentPreset.trim()) {
          defaultPreset = merged.agentPreset.trim()
          configured = true
        }
        if (Array.isArray(merged.allowedAgentPresets)) {
          allowedAgentPresets = merged.allowedAgentPresets.map(p => String(p || '').trim()).filter(Boolean)
          configured = true
        }
      }
    } catch {}
    let availablePresets = [...allowedAgentPresets]
    try {
      const presetsSvc = ctx.get?.('agentPresets')
      const inv = typeof presetsSvc?.compositionInventory === 'function' ? presetsSvc.compositionInventory() : null
      if (Array.isArray(inv)) {
        for (const item of inv) {
          const id = typeof item === 'string' ? item : (item?.id || item?.name || '')
          if (id && !availablePresets.includes(id)) availablePresets.push(id)
        }
      }
    } catch {}
    return { configured, defaultPreset, allowedAgentPresets, availablePresets }
  }

  const readRuntimeInfo = (sessionId) => {
    const subagents = subagentsRef || ctx.get?.('subagents') || null
    const agentTeams = agentTeamsRef || ctx.get?.('agentTeams') || null
    const registry = workspaceRegistryRef || ctx.get?.('workspaceRegistry') || null
    const sessionsSvc = sessionsRef || ctx.get?.('sessions') || null
    const maxActiveSubagents = typeof subagents?.maxActiveSubagents === 'number'
      ? subagents.maxActiveSubagents
      : null
    let maxDepth = 1
    try {
      const { inherited, override } = readToolSubagentConfig()
      const merged = { ...inherited, ...override }
      if (typeof merged.maxDepth === 'number' && Number.isFinite(merged.maxDepth)) {
        maxDepth = merged.maxDepth
      }
    } catch {}
    let capacity = null
    let teamEnabled = null
    if (sessionId) {
      try {
        const agentsSvc = ctx.get?.('agents')
        const stripped = String(sessionId).startsWith('session-') ? String(sessionId).slice('session-'.length) : String(sessionId)
        const agent = agentsSvc?.get?.(sessionId) || agentsSvc?.get?.(stripped) || null
        if (agent && typeof subagents?.capacityOf === 'function') {
          const cap = subagents.capacityOf(agent)
          if (cap && typeof cap.running === 'number' && typeof cap.limit === 'number') {
            capacity = { running: cap.running, limit: cap.limit }
          }
        }
        if (agent && typeof agentTeams?.isEnabled === 'function') {
          teamEnabled = Boolean(agentTeams.isEnabled(agent))
        }
      } catch {}
    }
    const workspacePath = sessionId ? resolveWorkspacePath(sessionId, registry, sessionsSvc) : null
    const values = readConfigValues(config)
    const allowlist = readAllowlistState(values.nodes)
    const presetPolicy = readPresetSelectionState()
    return {
      teamAvailable: Boolean(agentTeams),
      teamEnabled,
      structuredToolsAvailable: structuredToolsMounted,
      subagentAvailable: Boolean(subagents),
      workspaceRegistryAvailable: Boolean(registry),
      maxActiveSubagents,
      maxDepth,
      capacity,
      workspacePath,
      presetPolicy,
      allowlist: {
        available: allowlist.available,
        enabled: allowlist.enabled,
        count: allowlist.allowedModels.length,
        missingCount: allowlist.missingRoutes.length,
        missingRoutes: allowlist.missingRoutes.map(r => `${r.provider}/${r.model}`),
      },
    }
  }

  const clearDynamicSkills = () => {
    for (const dispose of dynamicSkillDisposers.splice(0)) {
      try { dispose() } catch {}
    }
    ownRegisteredKeys = new Set()
  }

  const clearTeamSkill = () => {
    if (teamDisposer) {
      try { teamDisposer() } catch {}
      teamDisposer = null
    }
  }

  const findConfigEntry = (entryId) => {
    const editor = ctx.get('configEditor')
    if (!editor) return { editor: null, entry: null, inherited: {}, override: {} }
    try {
      const items = typeof editor.configuration === 'function' ? editor.configuration() : []
      const hit = items.find(item => item?.entry?.options?.id === entryId)
      if (hit) {
        return {
          editor,
          entry: hit.entry,
          inherited: hit.inherited && typeof hit.inherited === 'object' ? hit.inherited : {},
          override: hit.override && typeof hit.override === 'object' ? hit.override : {},
        }
      }
    } catch {
      // fall back to entries()
    }
    try {
      const entry = editor.entries?.().find(item => item?.options?.id === entryId) || null
      return {
        editor,
        entry,
        inherited: {},
        override: entry?.options?.config && typeof entry.options.config === 'object' ? entry.options.config : {},
      }
    } catch {
      return { editor, entry: null, inherited: {}, override: {} }
    }
  }

  const readAllowlistState = (nodes) => {
    const { editor, entry, inherited, override } = findConfigEntry('subagent-model-selection-settings')
    if (!editor || !entry) {
      return { available: false, enabled: false, allowedModels: [], missingRoutes: [] }
    }
    const merged = { ...inherited, ...override }
    const enabled = Boolean(merged.enabled)
    const allowedModels = Array.isArray(merged.allowedModels)
      ? merged.allowedModels
        .filter(r => r && typeof r.provider === 'string' && typeof r.model === 'string' && r.provider && r.model)
        .map(r => ({ provider: r.provider, model: r.model }))
      : []
    const allowedSet = new Set(allowedModels.map(routeKey))
    const missingRoutes = collectEnabledRoutes(nodes).filter(route => !enabled || !allowedSet.has(routeKey(route)))
    return { available: true, enabled, allowedModels, missingRoutes }
  }

  const listCatalogMap = async (excludeOwn = false) => {
    const entries = await ctx.skills?.list?.().catch(() => [])
    const map = new Map()
    for (const entry of Array.isArray(entries) ? entries : []) {
      if (!entry || !entry.name || entry.name === 'rd-agent-team') continue
      if (excludeOwn && entry.source === 'runtime' && ownRegisteredKeys.has(`${entry.name}\0${entry.path || ''}`)) {
        continue
      }
      if (!map.has(entry.name)) map.set(entry.name, entry)
    }
    return map
  }

  const refresh = async () => {
    const seq = ++refreshSeq
    const run = async () => {
      clearDynamicSkills()
      const catalogMap = await listCatalogMap(false)
      if (disposed || seq !== refreshSeq) return

      const values = readConfigValues(config)
      const nodes = values.nodes
      const allowlist = readAllowlistState(nodes)
      const presetPolicy = readPresetSelectionState()
      const evalMap = evaluateNodes(nodes, { catalogMap, allowlist, bundledMap, presetPolicy })

      const registeredPaths = new Map()
      for (const item of Object.values(evalMap)) {
        if (item.state !== 'ok' || !item.loaded) continue
        if (!registeredPaths.has(item.skill)) {
          const dispose = ctx.skills.register({
            name: item.skill,
            description: item.description || `${item.name || item.phase || item.node} 节点配置的 Skill`,
            source: 'runtime',
            invocation: { modelInvocable: true, userInvocable: true },
            path: item.loaded.path,
            resourceBase: item.loaded.resourceBase,
            content: item.loaded.content,
          })
          dynamicSkillDisposers.push(dispose)
          registeredPaths.set(item.skill, item.loaded.path)
          ownRegisteredKeys.add(`${item.skill}\0${item.loaded.path}`)
        }
      }

      latestStatuses = serializeStatuses(evalMap)
      latestAllowlist = allowlist
      latestPresetPolicy = presetPolicy

      const table = buildMappingTable(evalMap)
      const discovery = values.discoveryInstructions.trim() || '未提供自然语言来源说明'
      const confirmRule = values.confirmSkillMapping
        ? '使用前必须向用户展示当前节点-Skill-路径-模型映射表并取得确认（如已明确免确认指令除外）。'
        : '按配置直接使用已通过校验的映射，并在回复中简要展示状态。'

      let allowlistSummary = '未检测到 DSH 子 Agent 模型白名单服务（按默认模型或当前会话策略执行）。'
      if (allowlist.available) {
        if (allowlist.missingRoutes.length > 0) {
          const missingText = allowlist.missingRoutes.map(r => `${r.provider}/${r.model} (${r.nodes.join(', ')})`).join('；')
          allowlistSummary = `⚠️ 以下节点指定了自定义模型但尚未加入或未开启 DSH 子 Agent 模型白名单：${missingText}。若派发被拦截，请提示用户在插件配置中点击「立即同步到 DSH 白名单」后新开会话。`
        } else if (allowlist.enabled) {
          allowlistSummary = `✅ DSH 子 Agent 模型白名单已开启（共授权 ${allowlist.allowedModels.length} 个模型路由），所有已启用节点的模型配置均可使用。`
        } else {
          allowlistSummary = '当前所有已启用节点均设置为跟随 Leader 默认模型。'
        }
      }

      const ledgerDir = normalizeLedgerDir(values.ledgerDir || commonDefaults.ledgerDir)
      const normalizedParallel = Math.max(1, Math.min(8, Math.round(Number(values.maxParallel) || commonDefaults.maxParallel)))
      const presetNote = presetPolicy.allowedAgentPresets.length > 0
        ? `已开启（允许：${presetPolicy.allowedAgentPresets.join(', ')}${presetPolicy.defaultPreset ? `；默认：${presetPolicy.defaultPreset}` : ''}）`
        : '宿主 tool-subagent 尚未配置 allowedAgentPresets（节点中填写的 Agent Preset 仅作软提示，派发 subagent 时请省略 agent_preset 参数以避免拦截）'
      const collaborationSummary = [
        `- 原生 Team 工具：${values.requireNativeTeam
          ? '必须启用；若当前会话缺少 team_task_* 工具，先暂停派发并提示用户在根会话的「模型与推理」菜单或右侧团队看板顶部点击「开启 Agent Teams」，禁止静默降级为普通 subagent 编排。'
          : '优先使用；若当前会话缺少原生 Team 工具，可降级为 subagent-fallback 模式，但必须在运行账本与最终报告中注明降级原因。'}`,
        `- 最大并行成员：${normalizedParallel}`,
        `- 共享运行账本：${values.sharedLedger ? `启用；目录：${ledgerDir}（优先使用 rd_team_* 结构化工具写入 events.jsonl 并自动渲染只读 team-run.md；无 rd_team_* 工具时回退 Leader 维护 team-run.md）` : '关闭'}`,
        `- 成员直接通信与互审：${values.peerReview ? '启用（rd_team_record_gate 强制校验 owner ≠ reviewer）' : '关闭'}`,
        `- 动态重规划：${values.dynamicReplan ? '启用' : '关闭'}`,
        `- 验收门禁：${values.verificationGate ? '强制执行' : '可选执行'}`,
        `- 子 Agent Preset 选择：${presetNote}`,
      ].join('\n')

      const teamPath = fileURLToPath(new URL('./skills/rd-agent-team/SKILL.md', import.meta.url))
      const teamLoaded = readSkill(teamPath, 'rd-agent-team')
      const teamContent = [
        teamLoaded.content,
        '',
        '## 当前节点配置',
        table,
        '',
        '## 子 Agent 模型白名单状态',
        allowlistSummary,
        '',
        '## 当前协作策略',
        collaborationSummary,
        '',
        '## 自然语言 Skill 来源说明',
        discovery,
        '',
        '## 映射确认',
        confirmRule,
      ].join('\n')

      clearTeamSkill()
      teamDisposer = ctx.skills.register({
        name: 'rd-agent-team',
        description: teamLoaded.declaredDescription || '按配置的研发节点与生命周期编排团队协作。',
        source: 'runtime',
        invocation: { modelInvocable: true, userInvocable: true },
        path: teamLoaded.path,
        resourceBase: teamLoaded.resourceBase,
        content: teamContent,
      })
    }

    activeRefreshPromise = run()
    try {
      await activeRefreshPromise
    } finally {
      if (seq === refreshSeq) activeRefreshPromise = null
    }
  }

  ctx.effect(() => {
    const disposeListener = ctx.on('loader/volatile-update', () => { void refresh() })
    void refresh()
    return () => {
      disposed = true
      disposeListener()
      clearDynamicSkills()
      clearTeamSkill()
      runStore.dispose()
    }
  })

  const syncSubagentAllowlist = async (routesInput) => {
    const incoming = Array.isArray(routesInput)
      ? routesInput
        .filter(r => r && typeof r.provider === 'string' && typeof r.model === 'string' && r.provider.trim() && r.model.trim())
        .map(r => ({ provider: r.provider.trim(), model: r.model.trim() }))
      : []

    const { editor, entry } = findConfigEntry('subagent-model-selection-settings')
    if (!editor || !entry) {
      throw new Error('当前 DSH 环境未挂载 subagent-model-selection-settings，无法同步子 Agent 模型白名单。')
    }

    let changed = false
    let syncedCount = 0
    let finalEnabled = false
    let finalAllowedModels = []

    const stateBefore = readAllowlistState({})
    const existingSet = new Set(stateBefore.allowedModels.map(routeKey))
    const newUniqueCount = new Set(incoming.map(routeKey)).size
    const hasNewRoutes = incoming.some(r => !existingSet.has(routeKey(r)))

    if (stateBefore.allowedModels.length === 0 && newUniqueCount === 0) {
      return {
        ok: true,
        changed: false,
        syncedCount: 0,
        allowlist: readAllowlistState(readConfigValues(config).nodes),
      }
    }

    if (stateBefore.enabled && !hasNewRoutes) {
      return {
        ok: true,
        changed: false,
        syncedCount: 0,
        allowlist: readAllowlistState(readConfigValues(config).nodes),
      }
    }

    await editor.edit(entry, (current, inherited) => {
      const base = {
        ...(inherited && typeof inherited === 'object' ? inherited : {}),
        ...(current && typeof current === 'object' ? current : {}),
      }
      const existing = Array.isArray(base.allowedModels)
        ? base.allowedModels
          .filter(r => r && typeof r.provider === 'string' && typeof r.model === 'string' && r.provider && r.model)
          .map(r => ({ provider: r.provider, model: r.model }))
        : []
      const seen = new Set(existing.map(routeKey))
      const merged = [...existing]
      for (const route of incoming) {
        const key = routeKey(route)
        if (!seen.has(key)) {
          seen.add(key)
          merged.push({ provider: route.provider, model: route.model })
          syncedCount++
        }
      }
      if (merged.length === 0) {
        finalEnabled = Boolean(base.enabled)
        finalAllowedModels = []
        return base
      }
      changed = !Boolean(base.enabled) || syncedCount > 0
      finalEnabled = true
      finalAllowedModels = merged
      return {
        ...base,
        enabled: true,
        allowedModels: merged,
      }
    })

    await refresh()
    return {
      ok: true,
      changed,
      syncedCount,
      enabled: finalEnabled,
      allowedModels: finalAllowedModels,
      allowlist: latestAllowlist,
    }
  }

  const parse = async (instructions, overrideRoute = {}) => {
    const savedValues = readConfigValues(config)
    const currentNodes = savedValues.nodes.map(node => ({
      id: node.id,
      name: node.name,
      enabled: node.enabled,
      skill: node.skill,
      source: node.source,
      phase: node.phase,
    }))

    const reqProvider = String(overrideRoute?.provider || '').trim()
    const reqModel = String(overrideRoute?.model || '').trim()
    let route = null
    if (reqProvider && reqModel) {
      route = { provider: reqProvider, model: reqModel }
    } else if (savedValues.parseProvider && savedValues.parseModel) {
      route = { provider: savedValues.parseProvider, model: savedValues.parseModel }
    } else {
      route = ctx.agentDefaultModel?.currentSelection?.()
    }

    if (!route?.provider || !route?.model) {
      return { error: '当前 DSH 未配置默认模型，也未指定 AI 解析模型，无法使用大模型解析。' }
    }

    const providers = ctx.llm?.listProviders?.()
    if (Array.isArray(providers) && !providers.some(p => p.id === route.provider)) {
      return { error: `模型提供商「${route.provider}」当前未启用或不可用，请在下方切换 AI 解析模型后重试。` }
    }

    const localScan = scanCoreSkillLibraries()
    const localSkillNames = localScan.skills.map(item => item.name)
    const localSkillListText = localSkillNames.length
      ? localSkillNames.join(', ')
      : '（未扫描到本机 Skill）'
    const libraryNames = CORE_SKILL_LIBRARIES.map(lib => lib.label).join(' / ')
    const system = [
      '你是研发流程节点配置解析器。输入包含用户写的自然语言说明、当前已配置的节点列表（id、name、skill、source、phase），以及本机核心技能库中可用的 Skill 名称列表。',
      '从中判断应更新哪些现有节点的 Skill/来源/名称，以及用户是否要求新增节点。',
      '节点数量与生命周期阶段均不固定，阶段名可使用任意自由文本。',
      '输出严格的 JSON，不要输出其他内容。JSON 结构：',
      '{"updates":[{"id":"<现有节点 id>","name":"<可选，节点名称>","skill":"<kebab-case 名称>","source":"<目录路径或bundled或空>","phase":"<可选，自由阶段名>"}],"additions":[{"name":"<新节点名称，必填>","skill":"<kebab-case 名称>","source":"<目录路径或bundled或空>","phase":"<可选，自由阶段名>","enabled":true}]}',
      '规则：',
      '1. 只更新用户说明中提到的现有节点，用现有节点 id 匹配；未提到的节点不要输出。',
      '2. 当用户要求增加/新增一个节点（如“再加一个安全审查节点，使用 xxx Skill”）时，放入 additions，且 name 必须填写清楚的中文/英文节点名称。',
      '3. skill 名称优先使用用户说明中明确给出的名称；若用户只描述用途，则从「本机可用 Skill 列表」中选择最匹配的名称。不要编造列表和说明中都不存在的 Skill 名称。',
      '4. source 可留空：插件会自动在 DSH Catalog 和本机核心技能库（' + libraryNames + '）中按 skill 名称查找。只有当用户明确给出路径时才填写 source；内置 Skill 用 "bundled"。',
      '5. phase 为可选的自由生命周期标记（例如 architecture、review、delivery），不限枚举。',
      '6. 若完全无法识别，输出 {"updates":[],"additions":[]}。',
    ].join('\n')
    const user = `当前节点列表：${JSON.stringify(currentNodes)}\n本机可用 Skill 列表（来自 ${libraryNames}）：${localSkillListText}\n用户说明：${instructions}`
    let text = ''
    let finishKind = ''
    const chunkLog = []
    try {
      const stream = ctx.llm.stream({
        provider: route.provider,
        model: route.model,
        messages: [
          { role: 'system', content: [{ type: 'text', text: system }] },
          { role: 'user', content: [{ type: 'text', text: user }] },
        ],
        maxTokens: 4096,
      })
      const deltas = []
      const blocks = []
      let sawTextDelta = false
      for await (const chunk of stream) {
        const kind = chunk?.type
        if (kind) chunkLog.push(kind)
        if (kind === 'text-delta' && typeof chunk.text === 'string') { deltas.push(chunk.text); sawTextDelta = true }
        if (kind === 'block-end' && chunk.block?.type === 'text' && typeof chunk.block.text === 'string') { blocks.push(chunk.block.text) }
        if (kind === 'finish') {
          finishKind = chunk.reason?.kind || 'finish'
          if (finishKind === 'error' || finishKind === 'aborted') {
            return { error: `模型调用失败：${chunk.reason.failure?.code || finishKind}（${chunk.reason.failure?.message || '无详细错误'}）` }
          }
          if (finishKind === 'max-tokens') {
            return { error: `模型输出因 token 上限被截断（finish=max-tokens），JSON 未写完。已将上限提高到 4096；若仍截断请更换为非推理模型或减少说明长度。原始文本（前 200 字符）：${(deltas.join('') || blocks.join('')).slice(0, 200)}` }
          }
        }
      }
      text = (sawTextDelta ? deltas.join('') : blocks.join('')).trim()
      if (!text && deltas.length) text = deltas.join('').trim()
      if (!text) text = blocks.join('').trim()
    } catch (error) {
      return { error: `模型调用失败：${error.message}` }
    }
    if (!text) {
      return { error: `模型调用成功但未返回文本。finish=${finishKind || '未知'}；收到的块类型：${chunkLog.join(',') || '无'}。请重试或检查模型设置。` }
    }
    const extractJson = (raw) => {
      const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i)
      const candidate = fenced ? fenced[1].trim() : raw.trim()
      const braceStart = candidate.indexOf('{')
      const braceEnd = candidate.lastIndexOf('}')
      if (braceStart >= 0 && braceEnd > braceStart) {
        const sliced = candidate.slice(braceStart, braceEnd + 1)
        try { return { value: JSON.parse(sliced) } } catch (e) { return { error: e.message, sliced } }
      }
      return { error: '未找到 JSON 对象边界', sliced: candidate }
    }
    const parsedResult = extractJson(text)
    if (parsedResult.error) {
      return {
        error: `模型返回的 JSON 无法解析：${parsedResult.error}。finish=${finishKind || '未知'}；输出可能被截断。原始返回文本（前 800 字符）：${text.slice(0, 800)}`,
      }
    }
    try {
      const value = parsedResult.value && typeof parsedResult.value === 'object' ? parsedResult.value : {}
      const knownIds = new Set(savedValues.nodes.map(node => node.id))
      const knownNames = new Set(savedValues.nodes.map(node => node.name).filter(Boolean))
      const updates = []
      const seenUpdateIds = new Set()

      const pushUpdate = (id, raw) => {
        if (!id || !knownIds.has(id) || seenUpdateIds.has(id)) return
        if (!raw || typeof raw !== 'object') return
        const skill = typeof raw.skill === 'string' ? raw.skill.trim() : ''
        if (!skill) return
        const patch = { id, skill, source: typeof raw.source === 'string' ? raw.source.trim() : '' }
        if (typeof raw.name === 'string' && raw.name.trim()) patch.name = raw.name.trim()
        if (typeof raw.phase === 'string' && raw.phase.trim()) patch.phase = raw.phase.trim()
        if (typeof raw.agentPreset === 'string' && raw.agentPreset.trim()) patch.agentPreset = raw.agentPreset.trim()
        updates.push(patch)
        seenUpdateIds.add(id)
      }

      if (Array.isArray(value.updates)) {
        for (const item of value.updates) {
          if (!item || typeof item !== 'object') continue
          pushUpdate(String(item.id || '').trim(), item)
        }
      }
      if (value.fill && typeof value.fill === 'object' && !Array.isArray(value.fill)) {
        for (const [id, item] of Object.entries(value.fill)) pushUpdate(String(id).trim(), item)
      }

      const additions = []
      const seenAdditionNames = new Set()
      if (Array.isArray(value.additions)) {
        for (const item of value.additions) {
          if (!item || typeof item !== 'object') continue
          const name = typeof item.name === 'string' ? item.name.trim() : ''
          const skill = typeof item.skill === 'string' ? item.skill.trim() : ''
          if (!name || !skill || knownNames.has(name) || seenAdditionNames.has(name)) continue
          additions.push({
            name,
            skill,
            source: typeof item.source === 'string' ? item.source.trim() : '',
            phase: typeof item.phase === 'string' ? item.phase.trim() : '',
            agentPreset: typeof item.agentPreset === 'string' ? item.agentPreset.trim() : '',
            enabled: item.enabled === false ? false : true,
          })
          seenAdditionNames.add(name)
        }
      }
      return { updates, additions, route }
    } catch (error) {
      return { error: `结果处理失败：${error.message}` }
    }
  }

  const readJsonBody = async (request, maxBytes = 1024 * 1024) => {
    const chunks = []
    let total = 0
    for await (const chunk of request) {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
      total += buf.length
      if (total > maxBytes) {
        const err = new Error('payload too large')
        err.code = 'PAYLOAD_TOO_LARGE'
        throw err
      }
      chunks.push(buf)
    }
    const raw = Buffer.concat(chunks).toString('utf8')
    return raw ? JSON.parse(raw) : {}
  }

  const previewCache = new Map()
  const PREVIEW_CACHE_LIMIT = 20
  const MAX_PREVIEW_BYTES = 5 * 1024 * 1024

  const buildPreviewBoardConfig = (cfg) => ({
    ledgerDir: normalizeLedgerDir(cfg?.ledgerDir),
    nodes: Array.isArray(cfg?.nodes) ? cfg.nodes : undefined,
    requireNativeTeam: cfg?.requireNativeTeam !== false,
    maxParallel: Number(cfg?.maxParallel) || 4,
    sharedLedger: cfg?.sharedLedger !== false,
    peerReview: cfg?.peerReview !== false,
    dynamicReplan: cfg?.dynamicReplan !== false,
    verificationGate: cfg?.verificationGate !== false,
  })

  const sendJson = (response, status, body) => {
    response.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' })
    response.end(JSON.stringify(body))
  }

  const hasWebAuthProvider = () => {
    if (String(process.env.RD_AGENT_TEAM_AUTH || '').trim().toLowerCase() === 'required') return true
    try {
      if (typeof ctx.webServer?.hasAuthorizer === 'function' && ctx.webServer.hasAuthorizer()) return true
    } catch {}
    try {
      if (ctx.get?.('webAuth') || ctx.get?.('authentication')) return true
    } catch {}
    // Legacy Cordis hook fallback for DSH 0.3.x builds without a public capability flag.
    return Boolean(ctx.events?._hooks?.['webserver/authorize']?.length)
  }

  const BOARD_SECURITY_HEADERS = Object.freeze({
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
    'content-security-policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none';",
  })

  // Require DSH owner authentication when host auth is active; fall back to
  // strict same-origin loopback admission in headless/no-auth environments.
  const protectedAuth = (request) => {
    if (hasWebAuthProvider()) return 'required'
    const remoteAddr = String(request?.socket?.remoteAddress || '')
    if (remoteAddr && remoteAddr !== '127.0.0.1' && remoteAddr !== '::1' && remoteAddr !== '::ffff:127.0.0.1') {
      return 'deny'
    }
    const rawOrigin = request?.headers?.origin
    if (typeof rawOrigin === 'string' && rawOrigin && rawOrigin !== 'dsh-app://app') {
      try {
        const originUrl = new URL(rawOrigin)
        const hostHeader = String(request?.headers?.host || '')
        if (hostHeader && originUrl.host !== hostHeader) return 'deny'
      } catch {
        return 'deny'
      }
    }
    return 'anonymous'
  }

  const assertOwnerPeer = (response, peer) => {
    if (peer && peer.principal?.kind && peer.principal.kind !== 'owner') {
      sendJson(response, 403, { error: 'forbidden' })
      return false
    }
    return true
  }

  const readConfigPayload = async () => {
    if (activeRefreshPromise) await activeRefreshPromise
    else if (!Object.keys(latestStatuses).length) await refresh()
    return {
      value: readConfigValues(config),
      writable: true,
      revision: Date.now(),
      statuses: latestStatuses,
      allowlist: latestAllowlist,
      presetPolicy: latestPresetPolicy,
    }
  }

  ctx.effect(() => {
    const dispose = ctx.webServer?.register?.({
      kind: 'exact',
      path: '/_rd-agent-team/board.html',
      auth: 'anonymous',
      handler: async (request, response) => {
        if (request.method !== 'GET') {
          response.writeHead(405, { 'content-type': 'text/plain; charset=utf-8' })
          response.end('GET only')
          return
        }
        try {
          const html = readFileSync(fileURLToPath(new URL('./board.html', import.meta.url)), 'utf8')
          response.writeHead(200, {
            'content-type': 'text/html; charset=utf-8',
            'cache-control': 'no-store',
            'x-content-type-options': 'nosniff',
            'referrer-policy': 'no-referrer',
          })
          response.end(html)
        } catch (error) {
          response.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' })
          response.end(String(error?.message || error))
        }
      },
    })
    return () => { dispose?.() }
  })

  ctx.effect(() => {
    const dispose = ctx.webServer?.register?.({
      kind: 'exact',
      path: '/_rd-agent-team/recent-runs',
      auth: protectedAuth,
      handler: async (request, response, peer) => {
        if (!assertOwnerPeer(response, peer)) return
        if (request.method !== 'GET') { sendJson(response, 405, { error: 'GET only' }); return }
        try {
          const cfg = readConfigValues(config)
          const registry = workspaceRegistryRef || ctx.get?.('workspaceRegistry') || null
          const runs = await findRecentRuns(8, cfg?.ledgerDir, registry)
          sendJson(response, 200, { runs })
        } catch (error) {
          sendJson(response, 500, { error: String(error?.message || error) })
        }
      },
    })
    return () => { dispose?.() }
  })

  ctx.effect(() => {
    const dispose = ctx.webServer?.register?.({
      kind: 'exact',
      path: '/_rd-agent-team/runtime',
      auth: protectedAuth,
      handler: async (request, response, peer) => {
        if (!assertOwnerPeer(response, peer)) return
        if (request.method !== 'GET') { sendJson(response, 405, { error: 'GET only' }); return }
        const url = request.url instanceof URL ? request.url : new URL(request.url, 'http://localhost')
        const sessionId = url.searchParams.get('sessionId') || ''
        try {
          const runtime = readRuntimeInfo(sessionId)
          sendJson(response, 200, { ok: true, ...runtime })
        } catch (error) {
          sendJson(response, 500, { error: String(error?.message || error) })
        }
      },
    })
    return () => { dispose?.() }
  })

  const serializeRunItem = ({ runId, mission, mtime, ledgerPath, eventsPath, hasTasks, structured, rootSessionId, status }) => ({
    runId,
    mission,
    mtime,
    ledgerPath,
    ...(eventsPath ? { eventsPath } : {}),
    hasTasks,
    structured: Boolean(structured),
    ...(rootSessionId ? { rootSessionId } : {}),
    ...(status ? { status } : {}),
  })

  const matchesSession = (runSessionId, querySessionId) => {
    if (!runSessionId || !querySessionId) return false
    const a = String(runSessionId).replace(/^session-/, '')
    const b = String(querySessionId).replace(/^session-/, '')
    return Boolean(a && a === b)
  }

  ctx.effect(() => {
    const dispose = ctx.webServer?.register?.({
      kind: 'exact',
      path: '/_rd-agent-team/current-run',
      auth: protectedAuth,
      handler: async (request, response, peer) => {
        if (!assertOwnerPeer(response, peer)) return
        if (request.method !== 'GET') { sendJson(response, 405, { error: 'GET only' }); return }
        const url = request.url instanceof URL ? request.url : new URL(request.url, 'http://localhost')
        const sessionId = url.searchParams.get('sessionId')
        const requestedRunId = url.searchParams.get('runId')
        if (!sessionId) { sendJson(response, 400, { error: 'missing sessionId' }); return }
        const cfg = readConfigValues(config)
        const boardConfig = buildPreviewBoardConfig(cfg)
        const runtime = readRuntimeInfo(sessionId)
        const workspacePath = runtime.workspacePath
        if (!workspacePath) {
          sendJson(response, 404, { error: `未找到会话 ${sessionId} 对应的工作区`, runtime })
          return
        }
        try {
          const { ledgerRoot, runs, missing } = await listWorkspaceRuns(workspacePath, boardConfig.ledgerDir)
          const serializedRuns = runs.map(serializeRunItem)
          if (requestedRunId && !isValidRunId(requestedRunId)) {
            sendJson(response, 200, {
              ok: false,
              error: `非法的运行记录标识：${requestedRunId}`,
              runs: serializedRuns,
              config: boardConfig,
              runtime,
            })
            return
          }
          if (missing || !runs.length) {
            sendJson(response, 200, {
              ok: false,
              error: missing ? `当前工作区暂无运行账本（${boardConfig.ledgerDir}）` : `运行账本目录 ${ledgerRoot} 为空`,
              runs: [],
              config: boardConfig,
              runtime,
            })
            return
          }
          let selected = null
          if (requestedRunId) {
            selected = runs.find((item) => item.runId === requestedRunId) || null
            if (!selected) {
              sendJson(response, 200, {
                ok: false,
                error: `未找到指定的运行记录：${requestedRunId}`,
                runs: serializedRuns,
                config: boardConfig,
                runtime,
              })
              return
            }
          } else {
            selected = runs.find((item) => matchesSession(item.rootSessionId, sessionId))
              || runs.find((item) => item.hasTasks)
              || null
            if (!selected) {
              sendJson(response, 200, {
                ok: false,
                error: `在 ${ledgerRoot} 中未找到包含任务表的运行记录`,
                runs: serializedRuns,
                config: boardConfig,
                runtime,
              })
              return
            }
          }
          const bundle = await runStore.readRunBundle(workspacePath, boardConfig.ledgerDir, selected.runId)
          const text = bundle.text || (bundle.structured
            ? renderTeamRunMarkdown({ runMeta: bundle.runMeta || { runId: selected.runId }, events: bundle.events })
            : '')
          sendJson(response, 200, {
            ok: true,
            runId: selected.runId,
            structured: bundle.structured,
            runMeta: bundle.runMeta,
            events: bundle.events,
            ledgerPath: selected.ledgerPath,
            eventsPath: selected.eventsPath || '',
            mtime: selected.mtime,
            text,
            runs: serializedRuns,
            config: boardConfig,
            runtime,
          })
        } catch (error) {
          sendJson(response, 500, { error: String(error?.message || error) })
        }
      },
    })
    return () => { dispose?.() }
  })

  ctx.effect(() => {
    const dispose = ctx.webServer?.register?.({
      kind: 'exact',
      path: '/_rd-agent-team/preview',
      auth: 'anonymous',
      handler: async (request, response) => {
        if (request.method !== 'GET') {
          response.writeHead(405, { 'content-type': 'text/plain; charset=utf-8' })
          response.end('GET only')
          return
        }
        const url = request.url instanceof URL ? request.url : new URL(request.url, 'http://localhost')
        const key = String(url.searchParams.get('id') || '').replace(/[^A-Za-z0-9_.-]/g, '').slice(0, 80)
        const token = String(url.searchParams.get('token') || '')
        const entry = key ? previewCache.get(key) : null
        let validToken = false
        if (entry && entry.token && token && token.length === entry.token.length) {
          try {
            validToken = timingSafeEqual(Buffer.from(token, 'utf8'), Buffer.from(entry.token, 'utf8'))
          } catch {
            validToken = false
          }
        }
        if (!entry || !validToken) {
          response.writeHead(404, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' })
          response.end('<!doctype html><meta charset="utf-8"><body style="font-family:-apple-system,sans-serif;padding:32px;color:#333">预览已过期或不存在，请回到 DSH 团队看板重新点击「在浏览器打开」。</body>')
          return
        }
        response.writeHead(200, {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'no-store',
          ...BOARD_SECURITY_HEADERS,
        })
        response.end(entry.html)
      },
    })
    return () => { dispose?.() }
  })

  ctx.effect(() => {
    const dispose = ctx.webServer?.register?.({
      kind: 'exact',
      path: '/_rd-agent-team/open-preview',
      auth: protectedAuth,
      handler: async (request, response, peer) => {
        if (!assertOwnerPeer(response, peer)) return
        if (request.method !== 'POST') { sendJson(response, 405, { error: 'POST only' }); return }
        let body
        try {
          body = await readJsonBody(request, MAX_PREVIEW_BYTES)
        } catch (error) {
          const status = error?.code === 'PAYLOAD_TOO_LARGE' ? 413 : 400
          sendJson(response, status, { error: error?.code === 'PAYLOAD_TOO_LARGE' ? '预览内容过大' : 'invalid JSON body' })
          return
        }
        const html = typeof body?.html === 'string' ? body.html : ''
        if (!html) { sendJson(response, 400, { error: 'html required' }); return }
        const safeKey = String(body?.sessionId || body?.runId || 'latest').replace(/[^A-Za-z0-9_.-]/g, '').slice(0, 80) || 'latest'
        const hostHeader = String(request.headers?.host || '').trim()
        const isLoopback = /^(127\.0\.0\.1|localhost|\[::1\]):\d+$/.test(hostHeader)
        try {
          if (isLoopback) {
            const token = randomBytes(16).toString('hex')
            previewCache.delete(safeKey)
            previewCache.set(safeKey, { html, token, createdAt: Date.now() })
            while (previewCache.size > PREVIEW_CACHE_LIMIT) {
              const oldestKey = previewCache.keys().next().value
              previewCache.delete(oldestKey)
            }
            const url = `http://${hostHeader}/_rd-agent-team/preview?id=${encodeURIComponent(safeKey)}&token=${token}`
            let opened = true
            let warning = ''
            try {
              await openExternalTarget(url)
            } catch (openErr) {
              opened = false
              warning = String(openErr?.message || openErr)
              try { ctx.logger?.warn?.('[dsh-rd-agent-team] openExternalTarget failed:', warning) } catch {}
            }
            sendJson(response, 200, { ok: true, mode: 'url', target: url, opened, ...(warning ? { warning } : {}) })
            return
          }
          const tmpDir = join(getDshHome(), 'rd-agent-team-preview')
          await mkdirAsync(tmpDir, { recursive: true })
          await cleanupLegacyPreviews(tmpDir)
          const file = join(tmpDir, `preview-${safeKey}.html`)
          await writeFileAsync(file, html, 'utf8')
          let opened = true
          let warning = ''
          try {
            await openExternalTarget(file)
          } catch (openErr) {
            opened = false
            warning = String(openErr?.message || openErr)
            try { ctx.logger?.warn?.('[dsh-rd-agent-team] openExternalTarget failed:', warning) } catch {}
          }
          sendJson(response, 200, { ok: true, mode: 'file', target: file, opened, ...(warning ? { warning } : {}) })
        } catch (error) {
          sendJson(response, 500, { error: String(error?.message || error) })
        }
      },
    })
    return () => { dispose?.() }
  })


  ctx.effect(() => {
    const dispose = ctx.webServer?.register?.({
      kind: 'exact',
      path: '/_rd-agent-team/parse',
      auth: protectedAuth,
      handler: async (request, response, peer) => {
        if (!assertOwnerPeer(response, peer)) return
        if (request.method !== 'POST') { sendJson(response, 405, { error: 'POST only' }); return }
        let body
        try { body = await readJsonBody(request) } catch { sendJson(response, 400, { error: 'invalid JSON body' }); return }
        const instructions = typeof body.instructions === 'string' ? body.instructions : ''
        if (!instructions.trim()) { sendJson(response, 400, { error: 'empty instructions' }); return }
        const result = await parse(instructions, { provider: body.provider, model: body.model })
        sendJson(response, 200, result)
      },
    })
    return () => { dispose?.() }
  })

  const mapReasoning = (info) => {
    const reasoning = info?.reasoning
    if (!reasoning) return { reasoningEfforts: [], defaultReasoningEffort: '' }
    const rawEfforts = Array.isArray(reasoning.efforts) ? reasoning.efforts : []
    return {
      reasoningEfforts: rawEfforts
        .filter(effort => effort !== null && effort !== undefined)
        .map((effort) => {
          if (typeof effort === 'string') return { id: effort, name: effort }
          return { id: effort.id, name: effort.name || effort.id }
        })
        .filter(effort => Boolean(effort.id)),
      defaultReasoningEffort: reasoning.defaultEffort || '',
    }
  }

  ctx.effect(() => {
    const dispose = ctx.webServer?.register?.({
      kind: 'exact',
      path: '/_rd-agent-team/models',
      auth: protectedAuth,
      handler: async (request, response, peer) => {
        if (!assertOwnerPeer(response, peer)) return
        if (request.method !== 'GET') { sendJson(response, 405, { error: 'GET only' }); return }
        const defaultRoute = ctx.agentDefaultModel?.currentSelection?.() || null
        const providers = Array.isArray(ctx.llm?.listProviders?.()) ? ctx.llm.listProviders() : []
        const settled = await Promise.allSettled(
          providers.map(async (provider) => {
            const models = await ctx.llm.listModels(provider.id)
            const mappedModels = await Promise.all((Array.isArray(models) ? models : []).map(async (m) => {
              let info = null
              try {
                if (typeof ctx.llm?.resolveModelInfo === 'function') {
                  info = await ctx.llm.resolveModelInfo(provider.id, m.id)
                }
              } catch {
                // fall back to metadata returned by listModels
              }
              const reasoning = mapReasoning(info && info.reasoning ? info : m)
              return {
                id: m.id,
                name: m.name || m.id,
                description: m.description || '',
                reasoningEfforts: reasoning.reasoningEfforts,
                defaultReasoningEffort: reasoning.defaultReasoningEffort,
              }
            }))
            return {
              provider: provider.id,
              name: provider.name || provider.id,
              builtin: provider.id === 'deepseek-account',
              models: mappedModels,
            }
          }),
        )

        const groups = []
        const partialErrors = []
        settled.forEach((item, index) => {
          const provider = providers[index]
          if (item.status === 'fulfilled') {
            groups.push(item.value)
          } else {
            partialErrors.push({
              provider: provider?.id || 'unknown',
              name: provider?.name || provider?.id || 'unknown',
              error: String(item.reason?.message || item.reason || 'listModels failed'),
            })
          }
        })

        // Keep "DSH built-in" (DeepSeek account) models at the top for quick selection.
        if (defaultRoute?.provider && defaultRoute?.model) {
          let group = groups.find(g => g.provider === defaultRoute.provider)
          if (!group) {
            group = {
              provider: defaultRoute.provider,
              name: defaultRoute.provider === 'deepseek-account' ? 'DeepSeek' : defaultRoute.provider,
              builtin: defaultRoute.provider === 'deepseek-account',
              models: [],
            }
            groups.unshift(group)
          }
          if (!group.models.some(m => m.id === defaultRoute.model)) {
            group.models.unshift({
              id: defaultRoute.model,
              name: defaultRoute.model,
              description: '',
              reasoningEfforts: [],
              defaultReasoningEffort: '',
            })
          }
        }
        groups.sort((a, b) => Number(Boolean(b.builtin)) - Number(Boolean(a.builtin)))

        sendJson(response, 200, { defaultRoute, groups, partialErrors })
      },
    })
    return () => { dispose?.() }
  })

  ctx.effect(() => {
    const dispose = ctx.webServer?.register?.({
      kind: 'exact',
      path: '/_rd-agent-team/local-skills',
      auth: protectedAuth,
      handler: async (request, response, peer) => {
        if (!assertOwnerPeer(response, peer)) return
        if (request.method !== 'GET') { sendJson(response, 405, { error: 'GET only' }); return }
        const scanned = scanCoreSkillLibraries({ refresh: true })
        sendJson(response, 200, {
          scannedAt: scanned.scannedAt,
          libraries: scanned.libraries,
          skills: scanned.skills.map(item => ({
            name: item.name,
            libraryKey: item.libraryKey,
            libraryLabel: item.libraryLabel,
            displayPath: item.displayPath,
          })),
        })
      },
    })
    return () => { dispose?.() }
  })

  ctx.effect(() => {
    const dispose = ctx.webServer?.register?.({
      kind: 'exact',
      path: '/_rd-agent-team/validate',
      auth: protectedAuth,
      handler: async (request, response, peer) => {
        if (!assertOwnerPeer(response, peer)) return
        if (request.method !== 'POST') { sendJson(response, 405, { error: 'POST only' }); return }
        let body
        try { body = await readJsonBody(request) } catch { sendJson(response, 400, { error: 'invalid JSON body' }); return }
        const draftValues = body?.config && typeof body.config === 'object' ? body.config : readConfigValues(config)
        const nodes = extractNodesFromValues(draftValues)
        const catalogMap = await listCatalogMap(true)
        const allowlist = readAllowlistState(nodes)
        const presetPolicy = readPresetSelectionState()
        const evalMap = evaluateNodes(nodes, { catalogMap, allowlist, bundledMap, presetPolicy })
        sendJson(response, 200, { statuses: serializeStatuses(evalMap), allowlist, presetPolicy })
      },
    })
    return () => { dispose?.() }
  })

  ctx.effect(() => {
    const dispose = ctx.webServer?.register?.({
      kind: 'exact',
      path: '/_rd-agent-team/sync-allowlist',
      auth: protectedAuth,
      handler: async (request, response, peer) => {
        if (!assertOwnerPeer(response, peer)) return
        if (request.method !== 'POST') { sendJson(response, 405, { error: 'POST only' }); return }
        let body
        try { body = await readJsonBody(request) } catch { sendJson(response, 400, { error: 'invalid JSON body' }); return }
        let routes = []
        if (Array.isArray(body?.routes)) {
          routes = body.routes
        } else {
          const sourceConfig = body?.config && typeof body.config === 'object' ? body.config : readConfigValues(config)
          routes = collectEnabledRoutes(extractNodesFromValues(sourceConfig))
        }
        try {
          const result = await syncSubagentAllowlist(routes)
          sendJson(response, 200, result)
        } catch (error) {
          sendJson(response, 500, { error: String(error?.message || error) })
        }
      },
    })
    return () => { dispose?.() }
  })

  ctx.effect(() => {
    const dispose = ctx.webServer?.register?.({
      kind: 'exact',
      path: '/_rd-agent-team/config',
      auth: protectedAuth,
      handler: async (request, response, peer) => {
        if (!assertOwnerPeer(response, peer)) return
        if (request.method === 'GET') {
          sendJson(response, 200, await readConfigPayload())
          return
        }
        if (request.method !== 'POST') {
          sendJson(response, 405, { error: 'GET or POST only' })
          return
        }
        let body
        try { body = await readJsonBody(request) } catch { sendJson(response, 400, { error: 'invalid JSON body' }); return }
        const ops = Array.isArray(body.ops) ? body.ops : []
        if (!ops.length) { sendJson(response, 400, { error: 'empty ops' }); return }

        const values = readConfigValues(config)
        let nodesTouched = false
        let schemaVersionTouched = false
        for (const op of ops) {
          const key = Array.isArray(op?.path) && op.path.length === 1 ? op.path[0] : ''
          if (!key || !(key in schema)) {
            sendJson(response, 400, { error: `unsupported op: ${JSON.stringify(op)}` })
            return
          }
          if (op.op === 'set') {
            if (key === 'nodes') {
              values.nodes = normalizeNodeList(op.value)
              nodesTouched = true
              if (!schemaVersionTouched) values.schemaVersion = 2
            } else if (key === 'schemaVersion') {
              values.schemaVersion = normalizeConfigValue(key, op.value)
              schemaVersionTouched = true
            } else {
              values[key] = normalizeConfigValue(key, op.value)
            }
          } else if (op.op === 'unset') {
            if (key === 'nodes') {
              values.nodes = []
              nodesTouched = true
              if (!schemaVersionTouched) values.schemaVersion = 0
            } else if (key === 'schemaVersion') {
              values.schemaVersion = getFieldDefault(key)
              schemaVersionTouched = true
            } else {
              values[key] = getFieldDefault(key)
            }
          } else {
            sendJson(response, 400, { error: `unsupported op: ${JSON.stringify(op)}` })
            return
          }
        }
        if (nodesTouched && !schemaVersionTouched) values.schemaVersion = 2
        values.nodes = extractNodesFromValues(values)

        const entry = ctx.fiber?.entry
        const editor = ctx.get('configEditor')
        if (!entry || !editor) { sendJson(response, 500, { error: 'configEditor unavailable' }); return }

        let allowlistSyncResult = null
        let allowlistSyncError = ''
        try {
          await editor.edit(entry, (current) => ({ ...current, ...values }))
          if (values.autoSyncSubagentModels) {
            const routes = collectEnabledRoutes(extractNodesFromValues(values))
            if (routes.length > 0) {
              try {
                allowlistSyncResult = await syncSubagentAllowlist(routes)
              } catch (syncError) {
                allowlistSyncError = String(syncError?.message || syncError)
              }
            }
          }
          await refresh()
          sendJson(response, 200, {
            ok: true,
            ...(await readConfigPayload()),
            allowlistSynced: Boolean(allowlistSyncResult?.changed),
            allowlistSyncError,
          })
        } catch (error) {
          sendJson(response, 500, { error: String(error?.message || error) })
        }
      },
    })
    return () => { dispose?.() }
  })
}
