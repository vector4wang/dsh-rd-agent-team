window.__ModuleLoader__.load({
  id: 'dsh-rd-agent-team',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const legacyNodeDefaults = {
      architecture: { enabled: true, validate: true, skill: 'feature-dev', source: '', phase: 'architecture', provider: '', model: '', reasoningEffort: '' },
      implementation: { enabled: true, validate: true, skill: 'feature-dev', source: '', phase: 'implementation', provider: '', model: '', reasoningEffort: '' },
      testing: { enabled: true, validate: true, skill: 'python-fastapi-test', source: '', phase: 'testing', provider: '', model: '', reasoningEffort: '' },
      release: { enabled: true, validate: true, skill: 'release-test-email', source: 'bundled', phase: 'release', provider: '', model: '', reasoningEffort: '' },
      innovation: { enabled: false, validate: true, skill: 'micro-innovation-article', source: '', phase: 'innovation', provider: '', model: '', reasoningEffort: '' },
      patent: { enabled: false, validate: true, skill: 'micro-patent-mining', source: '', phase: 'patent', provider: '', model: '', reasoningEffort: '' },
      softwareCopyright: { enabled: false, validate: true, skill: 'micro-software-copyright-mining', source: '', phase: 'software-copyright', provider: '', model: '', reasoningEffort: '' },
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

    const legacyStages = Object.keys(legacyNodeDefaults)

    const nodeTerms = {
      architecture: ['架构', '设计', 'architecture'],
      implementation: ['开发', '集成', '实现', 'implementation', 'develop'],
      testing: ['测试', '验证', 'test'],
      release: ['提测', '发布', 'release', 'email'],
      innovation: ['微创新', 'innovation'],
      patent: ['专利', 'patent'],
      softwareCopyright: ['软著', '著作权', 'copyright'],
    }

    const defaultNodes = legacyStages.map(id => ({
      id,
      name: legacyNodeNames[id],
      ...legacyNodeDefaults[id],
    }))

    const emptyNode = () => ({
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
    })

    const legacyFlatKeys = []
    for (const id of legacyStages) {
      legacyFlatKeys.push(
        `${id}Enabled`, `${id}Validate`, `${id}Skill`, `${id}Source`,
        `${id}Phase`, `${id}Provider`, `${id}Model`, `${id}ReasoningEffort`,
      )
    }

    const defaults = {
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
      schemaVersion: 2,
      nodes: defaultNodes,
    }

    const labels = {
      zh: {
        title: 'AI 研发协作团队配置',
        summary: '配置 Agent Team 节点的名称、生命周期、Skill、来源、执行模型、推理强度与校验策略。',
        intro: '配置保存在当前 DSH profile，保存后立即生效；子 Agent 模型白名单变更在新开会话中生效。',
        discovery: '自然语言 Skill 来源说明',
        discoveryHint: '例如：架构和开发使用 feature-dev，路径在 ~/.skills-manager/skills/；测试使用 python-fastapi-test；提测使用 release-test-email；再加一个安全审查节点，使用 security-review。',
        parseModelLabel: 'AI 自动填充所用模型',
        parseModelDefault: '跟随 DSH 默认模型',
        builtinGroupPrefix: '内置模型',
        autofill: '自动填充（AI 解析）',
        autofillBusy: '正在用大模型解析…',
        autofillDone: '已更新 {updated} 个节点、新增 {added} 个节点并完成校验，请核对后保存。',
        autofillNone: '没有识别到可填充的节点。请在说明中写明 Skill 名称、节点名称和所在目录。',
        autofillFallback: '大模型不可用，已用规则解析回填并校验。',
        confirm: '使用前确认 Skill 映射',
        autoSyncAllowlist: '保存时自动同步选中模型到 DSH 子 Agent 模型白名单',
        collaboration: '团队协作协议',
        teamModeHint: '原生 Team 工具需在根会话的「模型与推理」菜单选择「Use Agent Teams」开启；强制模式下若未开启，插件会暂停并提示，不会静默降级为普通 subagent 编排。',
        requireNativeTeam: '强制原生 Agent Teams（未开启时暂停并提示，不自动降级）',
        sharedLedger: '启用共享运行账本（Leader 独占写入，成员只读）',
        ledgerDir: '运行账本目录（工作区相对路径）',
        peerReview: '启用成员直接通信与互审',
        dynamicReplan: '启用动态重规划（增删/调整任务、重试、改依赖）',
        verificationGate: '强制验收门禁（测试/复核通过后才收尾）',
        maxParallel: '最大并行成员数',
        validateNow: '立即校验',
        validating: '校验中…',
        syncAllowlist: '立即同步到 DSH 白名单',
        syncingAllowlist: '同步中…',
        syncAllowlistDone: '已同步 {count} 个模型到 DSH 子 Agent 白名单（新开会话生效）。',
        syncAllowlistAlready: 'DSH 子 Agent 模型白名单已包含当前所需模型并处于开启状态。',
        syncAllowlistEmpty: '当前未为任何已启用节点指定自定义模型，无需同步白名单。',
        syncAllowlistFailed: '同步子 Agent 白名单失败：{error}',
        savedWithSync: '已保存，并已同步子 Agent 模型白名单（新开会话生效）。',
        summaryCounts: '校验汇总：已启用 {enabled} 个 · 就绪 {ok} · 异常 {error} · 待探测 {lookup}',
        allowlistReady: 'DSH 子 Agent 模型白名单已授权所有已选自定义模型（共 {count} 个可用路由）。',
        allowlistDefaultOnly: '当前全部已启用节点均跟随 Leader 默认模型。',
        allowlistMissing: '以下节点指定了自定义模型但尚未在 DSH 子 Agent 白名单授权：{routes}。保存时将自动同步，或点击右侧按钮立即同步（新开会话生效）。',
        allowlistUnavailable: '当前环境未提供子 Agent 模型白名单服务；若跨模型派发受限请检查 DSH 版本或会话设置。',
        modelsLoading: '正在读取 DSH 可用模型列表…',
        modelsError: '读取模型列表失败：{error}',
        modelsPartial: '部分模型提供商读取失败：{providers}',
        localLibrariesHint: '已扫描本机核心技能库：{libraries}（source 留空时自动匹配）',
        skillPlaceholder: '输入 Skill 名称，可从本机技能库选择',
        nodes: '节点映射与模型分配',
        nodeCountLabel: '共 {count} 个节点',
        addNode: '添加节点',
        removeNode: '删除节点',
        moveUp: '上移',
        moveDown: '下移',
        expandNode: '展开节点',
        collapseNode: '收起节点',
        expandAll: '全部展开',
        collapseAll: '全部收起',
        collapsedSummary: 'Skill：{skill} · 生命周期：{phase} · 模型：{model}',
        notSet: '未设置',
        nodeName: '节点名称（必填）',
        nodeNamePlaceholder: '用于界面展示与派发，例如：安全审查',
        nodeNameRequired: '有节点尚未填写名称，请先填写所有节点名称。',
        nodeNameDuplicate: '节点名称不能重复：{name}',
        unnamedNode: '未命名节点',
        nodesEmpty: '暂无节点，点击「添加节点」或通过 AI 解析新增。',
        enabled: '启用节点',
        validate: '使用前校验',
        skill: 'Skill 名称',
        source: '来源路径',
        phase: '生命周期 / 阶段（自由填写）',
        phaseHint: '不限固定阶段，可留空，例如 architecture、review、delivery',
        modelLabel: '节点执行模型',
        modelFollowLeader: '跟随 Leader 默认模型',
        modelUnavailableSuffix: '（当前不可用）',
        reasoningLabel: '推理强度',
        reasoningDefault: '模型默认',
        resolvedPathLabel: '解析路径：',
        suggestedPrefix: '检测到本机存在：',
        applySuggested: '填入本机路径',
        modelAuthorized: '✓ 已在 DSH 子 Agent 白名单中',
        modelPendingSync: '⚠️ 待同步至 DSH 子 Agent 白名单（保存后新会话生效）',
        modelPartialWarn: '⚠️ 检测到不完整的模型配置，保存前请重新选择模型。',
        sourceHint: '留空表示从当前 DSH Skill Catalog 按名称查找；release-test-email 使用 bundled。',
        save: '保存',
        reset: '恢复默认',
        saving: '正在保存…',
        saved: '已保存。',
        readOnly: '当前 profile 为只读。',
        unavailable: '配置暂未从 Host 加载。',
        failed: '保存失败；草稿仍保留，请检查后重试。',
        architecture: '架构设计',
        implementation: '开发 / 算法集成',
        testing: '测试验证',
        release: '提测',
        innovation: '微创新',
        patent: '专利',
        softwareCopyright: '软件著作权',
      },
      en: {
        title: 'AI development team configuration',
        summary: 'Configure Agent Team node names, lifecycle stages, Skills, sources, models, reasoning efforts, and validation.',
        intro: 'Settings are saved to this DSH profile and apply immediately; subagent model allowlist updates take effect in new sessions.',
        discovery: 'Natural-language Skill source instructions',
        discoveryHint: 'Example: use feature-dev at ~/.skills-manager/skills/ for architecture and implementation; use python-fastapi-test for testing; use release-test-email for release; also add a security review node using security-review.',
        parseModelLabel: 'Model for AI autofill',
        parseModelDefault: 'Follow DSH default model',
        builtinGroupPrefix: 'Built-in models',
        autofill: 'Autofill (AI parsing)',
        autofillBusy: 'Parsing with the model…',
        autofillDone: 'Updated {updated} nodes, added {added} nodes, and validated. Review them, then save.',
        autofillNone: 'No node could be filled. Name each node, Skill, and directory in the instructions.',
        autofillFallback: 'Model unavailable; filled with rule-based parsing and validated.',
        confirm: 'Confirm Skill mapping before use',
        autoSyncAllowlist: 'Automatically sync selected node models to DSH subagent model allowlist on save',
        collaboration: 'Team collaboration protocol',
        teamModeHint: 'Native Team tools require selecting “Use Agent Teams” in the root session\'s model and reasoning menu. In strict mode the plugin pauses and prompts when they are unavailable instead of silently degrading to plain subagents.',
        requireNativeTeam: 'Require native Agent Teams (pause and prompt when unavailable)',
        sharedLedger: 'Enable shared run ledger (Leader writes; members read)',
        ledgerDir: 'Run ledger directory (workspace-relative)',
        peerReview: 'Enable direct member communication and peer review',
        dynamicReplan: 'Enable dynamic replanning (tasks, retries, dependencies)',
        verificationGate: 'Require verification gates before completion',
        maxParallel: 'Maximum parallel members',
        validateNow: 'Validate now',
        validating: 'Validating…',
        syncAllowlist: 'Sync DSH allowlist now',
        syncingAllowlist: 'Syncing…',
        syncAllowlistDone: 'Synced {count} models to the DSH subagent allowlist (takes effect in new sessions).',
        syncAllowlistAlready: 'DSH subagent allowlist already enables and authorizes all selected models.',
        syncAllowlistEmpty: 'No enabled node specifies a custom model yet.',
        syncAllowlistFailed: 'Failed to sync subagent allowlist: {error}',
        savedWithSync: 'Saved and synced subagent model allowlist (effective in new sessions).',
        summaryCounts: 'Validation summary: {enabled} enabled · {ok} ready · {error} failed · {lookup} catalog lookup',
        allowlistReady: 'DSH subagent allowlist authorizes all selected models ({count} routes total).',
        allowlistDefaultOnly: 'All enabled nodes currently inherit the Leader default model.',
        allowlistMissing: 'Custom models not yet authorized in DSH subagent allowlist: {routes}. They will sync on save, or click to sync now (effective in new sessions).',
        allowlistUnavailable: 'Subagent allowlist service is unavailable in this environment.',
        modelsLoading: 'Loading available DSH models…',
        modelsError: 'Failed to load models: {error}',
        modelsPartial: 'Some providers failed to list models: {providers}',
        localLibrariesHint: 'Scanned local core skill libraries: {libraries} (auto-matched when source is empty)',
        skillPlaceholder: 'Type a Skill name or pick from local libraries',
        nodes: 'Node mappings & model routing',
        nodeCountLabel: '{count} nodes',
        addNode: 'Add node',
        removeNode: 'Remove node',
        moveUp: 'Move up',
        moveDown: 'Move down',
        expandNode: 'Expand node',
        collapseNode: 'Collapse node',
        expandAll: 'Expand all',
        collapseAll: 'Collapse all',
        collapsedSummary: 'Skill: {skill} · Lifecycle: {phase} · Model: {model}',
        notSet: 'Not set',
        nodeName: 'Node name (required)',
        nodeNamePlaceholder: 'Shown in UI and dispatch, e.g. Security review',
        nodeNameRequired: 'Some nodes have no name; fill in every node name first.',
        nodeNameDuplicate: 'Node names must be unique: {name}',
        unnamedNode: 'Unnamed node',
        nodesEmpty: 'No nodes yet. Add one manually or via AI parsing.',
        enabled: 'Enable node',
        validate: 'Validate before use',
        skill: 'Skill name',
        source: 'Source path',
        phase: 'Lifecycle / phase (free text)',
        phaseHint: 'Any stage; optional, e.g. architecture, review, delivery',
        modelLabel: 'Execution model',
        modelFollowLeader: 'Follow Leader default model',
        modelUnavailableSuffix: ' (currently unavailable)',
        reasoningLabel: 'Reasoning effort',
        reasoningDefault: 'Model default',
        resolvedPathLabel: 'Resolved path: ',
        suggestedPrefix: 'Detected locally: ',
        applySuggested: 'Use local path',
        modelAuthorized: '✓ Authorized in DSH subagent allowlist',
        modelPendingSync: '⚠️ Pending sync to DSH subagent allowlist (effective in new sessions)',
        modelPartialWarn: '⚠️ Incomplete model route detected; re-select a model before saving.',
        sourceHint: 'Leave blank to look up the name in the current DSH Skill Catalog; release-test-email uses bundled.',
        save: 'Save',
        reset: 'Reset defaults',
        saving: 'Saving…',
        saved: 'Saved.',
        readOnly: 'This profile is read-only.',
        unavailable: 'Configuration has not loaded from the Host.',
        failed: 'Save failed; the draft is kept so you can retry.',
        architecture: 'Architecture',
        implementation: 'Implementation / algorithm integration',
        testing: 'Testing',
        release: 'Release handoff',
        innovation: 'Micro-innovation',
        patent: 'Patent',
        softwareCopyright: 'Software copyright',
      },
    }

    const inputStyle = {
      boxSizing: 'border-box',
      width: '100%',
      minWidth: 0,
      padding: '8px 10px',
      border: '1px solid var(--dsw-alias-border-l2)',
      borderRadius: 8,
      background: 'var(--dsw-alias-bg-layer-1)',
      color: 'var(--dsw-alias-label-primary)',
      font: 'inherit',
    }
    const buttonStyle = {
      padding: '7px 13px',
      border: '1px solid var(--dsw-alias-border-l2)',
      borderRadius: 8,
      background: 'var(--dsw-alias-bg-layer-2)',
      color: 'var(--dsw-alias-label-primary)',
      font: 'inherit',
      cursor: 'pointer',
    }
    const primaryButtonStyle = {
      ...buttonStyle,
      fontWeight: 600,
    }
    const smallButtonStyle = {
      ...buttonStyle,
      padding: '4px 10px',
      fontSize: 12,
    }

    const stateColors = {
      ok: { bg: 'rgba(46, 125, 50, 0.12)', border: 'rgba(46, 125, 50, 0.35)', text: '#2e7d32' },
      error: { bg: 'rgba(211, 47, 47, 0.12)', border: 'rgba(211, 47, 47, 0.35)', text: '#c62828' },
      lookup: { bg: 'rgba(237, 108, 2, 0.12)', border: 'rgba(237, 108, 2, 0.35)', text: '#b25e09' },
      disabled: { bg: 'var(--dsw-alias-bg-layer-2)', border: 'var(--dsw-alias-border-l2)', text: 'var(--dsw-alias-label-secondary)' },
      unchecked: { bg: 'var(--dsw-alias-bg-layer-2)', border: 'var(--dsw-alias-border-l2)', text: 'var(--dsw-alias-label-secondary)' },
    }

    function encodeRoute(provider, model) {
      return provider && model ? `${provider}\u0000${model}` : ''
    }

    function decodeRoute(encoded) {
      const raw = String(encoded || '')
      if (!raw) return { provider: '', model: '' }
      const idx = raw.indexOf('\u0000')
      if (idx <= 0 || idx >= raw.length - 1) return { provider: '', model: '' }
      return { provider: raw.slice(0, idx), model: raw.slice(idx + 1) }
    }

    function toBool(value, fallback = true) {
      if (typeof value === 'boolean') return value
      if (typeof value === 'string') {
        if (/^(true|1|yes|on)$/i.test(value.trim())) return true
        if (/^(false|0|no|off)$/i.test(value.trim())) return false
      }
      return value === undefined || value === null ? fallback : Boolean(value)
    }

    function normalizeNodeList(list) {
      if (!Array.isArray(list)) return []
      const usedIds = new Set()
      const result = []
      for (let i = 0; i < list.length; i++) {
        const raw = list[i]
        if (!raw || typeof raw !== 'object') continue
        const name = String(raw.name ?? '').trim()
        const rawId = String(raw.id ?? '').trim()
        const baseId = rawId || `node-${i + 1}`
        let id = baseId
        let suffix = 2
        while (usedIds.has(id)) id = `${baseId}-${suffix++}`
        usedIds.add(id)
        result.push({
          id,
          name,
          enabled: toBool(raw.enabled, true),
          validate: toBool(raw.validate, true),
          skill: String(raw.skill ?? '').trim(),
          source: String(raw.source ?? '').trim(),
          phase: String(raw.phase ?? '').trim(),
          provider: String(raw.provider ?? '').trim(),
          model: String(raw.model ?? '').trim(),
          reasoningEffort: String(raw.reasoningEffort ?? '').trim(),
        })
      }
      return result
    }

    function deriveNodesFromLegacy(value) {
      const src = value || {}
      return legacyStages.map(id => {
        const d = legacyNodeDefaults[id]
        return {
          id,
          name: legacyNodeNames[id],
          enabled: toBool(src[`${id}Enabled`] ?? d.enabled, d.enabled),
          validate: toBool(src[`${id}Validate`] ?? d.validate, d.validate),
          skill: String(src[`${id}Skill`] ?? d.skill).trim(),
          source: String(src[`${id}Source`] ?? d.source).trim(),
          phase: String(src[`${id}Phase`] ?? d.phase).trim() || d.phase,
          provider: String(src[`${id}Provider`] ?? d.provider).trim(),
          model: String(src[`${id}Model`] ?? d.model).trim(),
          reasoningEffort: String(src[`${id}ReasoningEffort`] ?? d.reasoningEffort).trim(),
        }
      })
    }

    function makeDraft(accepted) {
      const value = accepted || {}
      const nodes = Array.isArray(value.nodes) ? normalizeNodeList(value.nodes) : deriveNodesFromLegacy(value)
      return {
        discoveryInstructions: value.discoveryInstructions ?? '',
        confirmSkillMapping: value.confirmSkillMapping ?? true,
        parseProvider: value.parseProvider ?? '',
        parseModel: value.parseModel ?? '',
        autoSyncSubagentModels: value.autoSyncSubagentModels ?? true,
        requireNativeTeam: value.requireNativeTeam ?? true,
        sharedLedger: value.sharedLedger ?? true,
        ledgerDir: value.ledgerDir ?? '.dsh/rd-agent-team',
        peerReview: value.peerReview ?? true,
        dynamicReplan: value.dynamicReplan ?? true,
        verificationGate: value.verificationGate ?? true,
        maxParallel: Number.isFinite(Number(value.maxParallel)) ? Math.max(1, Math.min(8, Number(value.maxParallel))) : 4,
        schemaVersion: 2,
        nodes: nodes.length ? nodes : (Array.isArray(value.nodes) ? [] : defaultNodes.map(n => ({ ...n }))),
      }
    }

    function makeNodeId(name, existingIds) {
      const base = String(name || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'custom-node'
      let id = base
      let i = 2
      while (existingIds.has(id)) id = `${base}-${i++}`
      return id
    }

    function parseInstructions(text, nodes) {
      const existing = Array.isArray(nodes) ? nodes : []
      const result = { updates: {}, additions: [] }
      const lines = String(text || '').split(/\n|；|;/).map(line => line.trim()).filter(Boolean)
      const directoryPattern = /((?:~\/|\/|\.\.?\/)[^\s，,。；;`"']+)/g
      const quotedSkillPattern = /[`"']([a-z0-9][a-z0-9_-]{1,})[`"']/gi
      const kebabSkillPattern = /\b([a-z0-9]+(?:-[a-z0-9]+)+)\b/g
      const keywordSkillPattern = /(?:使用|用|use)\s+([a-z][a-z0-9_-]{2,})\b/gi

      for (const line of lines) {
        const directories = [...line.matchAll(directoryPattern)].map(match => match[1])
        const directory = directories[0] || ''
        const withoutDirs = line.replace(directoryPattern, ' ')

        const seenSkills = []
        const addSkill = (raw) => {
          const name = String(raw || '').trim()
          if (name && !seenSkills.includes(name)) seenSkills.push(name)
        }
        for (const m of withoutDirs.matchAll(quotedSkillPattern)) addSkill(m[1])
        for (const m of withoutDirs.matchAll(kebabSkillPattern)) addSkill(m[1])
        for (const m of withoutDirs.matchAll(keywordSkillPattern)) addSkill(m[1])

        if (!seenSkills.length && directory) {
          const cleanDir = directory.replace(/\/SKILL\.md$/i, '').replace(/\/+$/, '')
          const tail = cleanDir.split('/').filter(Boolean).pop() || ''
          if (/^[a-z0-9][a-z0-9_-]{1,}$/i.test(tail) && tail !== 'skills') addSkill(tail)
        }

        if (!seenSkills.length) continue
        const skill = seenSkills[0]

        const addMatch = withoutDirs.match(/(?:增加|新增|添加|再加|追加|add)\s*(?:一个|1个|个)?\s*[「“"']?([^\s，,。；;：:`"']{1,30}?)[」”"']?\s*(?:节点|阶段|node)/i)
        if (addMatch) {
          const name = addMatch[1].trim()
          if (name && !existing.some(n => n.name === name) && !result.additions.some(a => a.name === name)) {
            result.additions.push({ name, skill, source: directory, phase: '' })
          }
          continue
        }

        let matchedId = ''
        const lower = withoutDirs.toLowerCase()
        for (const node of existing) {
          if (node.name && lower.includes(String(node.name).toLowerCase())) { matchedId = node.id; break }
          if (node.id && lower.includes(String(node.id).toLowerCase())) { matchedId = node.id; break }
        }
        if (!matchedId) {
          for (const legacyId of legacyStages) {
            if (!(legacyId in nodeTerms)) continue
            const node = existing.find(n => n.id === legacyId)
            if (node && nodeTerms[legacyId].some(term => lower.includes(term))) { matchedId = legacyId; break }
          }
        }
        if (matchedId) result.updates[matchedId] = { skill, source: directory }
      }
      return result
    }

    let pluginCtx = null

    function SettingsSection() {
      const t = pluginCtx ? pluginCtx.locale.bind('rdAgentTeamConfig') : key => key
      return h(SettingsPage, { t })
    }

    function SettingsPage({ t }) {
      const [state, setState] = React.useState(null)
      const [error, setError] = React.useState('')
      const load = React.useCallback(async () => {
        try {
          const response = await fetch('/_rd-agent-team/config', { method: 'GET' })
          const data = await response.json()
          if (data.error) { setError(data.error); return }
          setState({
            status: 'ready',
            writable: data.writable !== false,
            revision: data.revision,
            value: data.value,
            statuses: data.statuses || null,
            allowlist: data.allowlist || null,
          })
        } catch (e) {
          setError(String(e))
        }
      }, [])
      React.useEffect(() => { load() }, [load])
      if (error) return h('div', { role: 'alert', style: { color: 'var(--dsw-alias-label-primary)' } }, error)
      if (!state) return h('div', { role: 'status' }, t('unavailable'))
      return h(ConfigPage, {
        view: 'page',
        t,
        form: {
          state,
          syncsAllowlist: true,
          mutate: async (ops, rev) => {
            try {
              const response = await fetch('/_rd-agent-team/config', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ ops, revision: rev }),
              })
              const data = await response.json()
              if (data.error) return false
              await load()
              return data
            } catch {
              return false
            }
          },
        },
      })
    }

    function ConfigPage({ view, form, t }) {
      if (view === 'summary') return t('summary')
      const state = form?.state
      const accepted = state?.value
      const [draft, setDraft] = React.useState(() => makeDraft(accepted))
      const [saving, setSaving] = React.useState(false)
      const [autofilling, setAutofilling] = React.useState(false)
      const [validating, setValidating] = React.useState(false)
      const [syncingAllowlist, setSyncingAllowlist] = React.useState(false)
      const [message, setMessage] = React.useState('')
      const [modelCatalog, setModelCatalog] = React.useState({
        loading: true,
        defaultRoute: null,
        groups: [],
        partialErrors: [],
        error: '',
      })
      const [validation, setValidation] = React.useState({
        statuses: state?.statuses || {},
        allowlist: state?.allowlist || null,
        error: '',
      })
      const [localSkills, setLocalSkills] = React.useState({
        loading: true,
        libraries: [],
        skills: [],
      })
      const [expandedNodes, setExpandedNodes] = React.useState(() => new Set())

      React.useEffect(() => {
        setDraft(makeDraft(accepted))
        if (state?.statuses || state?.allowlist) {
          setValidation(old => ({
            statuses: state.statuses || old.statuses,
            allowlist: state.allowlist || old.allowlist,
            error: '',
          }))
        }
      }, [state?.revision])

      React.useEffect(() => {
        let active = true
        fetch('/_rd-agent-team/models', { method: 'GET' })
          .then(res => res.json())
          .then((data) => {
            if (!active) return
            if (data.error) {
              setModelCatalog({ loading: false, defaultRoute: null, groups: [], partialErrors: [], error: data.error })
              return
            }
            const groups = Array.isArray(data.groups) ? [...data.groups] : []
            groups.sort((a, b) => Number(Boolean(b.builtin)) - Number(Boolean(a.builtin)))
            setModelCatalog({
              loading: false,
              defaultRoute: data.defaultRoute || null,
              groups,
              partialErrors: Array.isArray(data.partialErrors) ? data.partialErrors : [],
              error: '',
            })
          })
          .catch((err) => {
            if (!active) return
            setModelCatalog({ loading: false, defaultRoute: null, groups: [], partialErrors: [], error: String(err) })
          })
        return () => { active = false }
      }, [])

      React.useEffect(() => {
        let active = true
        fetch('/_rd-agent-team/local-skills', { method: 'GET' })
          .then(res => res.json())
          .then((data) => {
            if (!active) return
            setLocalSkills({
              loading: false,
              libraries: Array.isArray(data.libraries) ? data.libraries : [],
              skills: Array.isArray(data.skills) ? data.skills : [],
            })
          })
          .catch(() => {
            if (!active) return
            setLocalSkills({ loading: false, libraries: [], skills: [] })
          })
        return () => { active = false }
      }, [])

      const validateDraft = React.useCallback(async (targetDraft) => {
        setValidating(true)
        try {
          const response = await fetch('/_rd-agent-team/validate', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ config: targetDraft }),
          })
          const data = await response.json()
          if (data.error) {
            setValidation(old => ({ ...old, error: data.error }))
          } else {
            setValidation({
              statuses: data.statuses || {},
              allowlist: data.allowlist || null,
              error: '',
            })
          }
        } catch (err) {
          setValidation(old => ({ ...old, error: String(err) }))
        } finally {
          setValidating(false)
        }
      }, [])

      React.useEffect(() => {
        if (state?.status === 'ready' && !state?.statuses) {
          validateDraft(makeDraft(accepted))
        }
      }, [state?.status, state?.revision])

      const findModelInfo = React.useCallback((provider, model) => {
        if (!provider || !model) return null
        const group = modelCatalog.groups.find(g => g.provider === provider)
        if (!group) return null
        return group.models.find(m => m.id === model) || null
      }, [modelCatalog.groups])

      const applyDraft = (updater, revalidate = true) => {
        const next = updater(draft)
        setDraft(next)
        setMessage('')
        if (revalidate) validateDraft(next)
      }

      const updateNode = (id, patch, revalidate = true) => {
        applyDraft(old => ({
          ...old,
          nodes: old.nodes.map(node => node.id === id ? { ...node, ...patch } : node),
        }), revalidate)
      }

      const toggleNodeExpanded = (id) => {
        setExpandedNodes(old => {
          const next = new Set(old)
          if (next.has(id)) next.delete(id)
          else next.add(id)
          return next
        })
      }

      const expandAllNodes = () => {
        setExpandedNodes(new Set(draft.nodes.map(node => node.id)))
      }

      const collapseAllNodes = () => {
        setExpandedNodes(new Set())
      }

      const addNode = () => {
        const ids = new Set(draft.nodes.map(n => n.id))
        const id = makeNodeId('', ids)
        setExpandedNodes(old => new Set(old).add(id))
        applyDraft(old => ({
          ...old,
          nodes: [...old.nodes, { ...emptyNode(), id }],
        }))
      }

      const removeNode = (id) => {
        setExpandedNodes(old => {
          if (!old.has(id)) return old
          const next = new Set(old)
          next.delete(id)
          return next
        })
        applyDraft(old => ({ ...old, nodes: old.nodes.filter(node => node.id !== id) }))
      }

      const moveNode = (id, delta) => {
        applyDraft(old => {
          const index = old.nodes.findIndex(node => node.id === id)
          const target = index + delta
          if (index < 0 || target < 0 || target >= old.nodes.length) return old
          const nodes = [...old.nodes]
          const [item] = nodes.splice(index, 1)
          nodes.splice(target, 0, item)
          return { ...old, nodes }
        })
      }

      const updateGlobal = (key, value, revalidate = false) => {
        setDraft(old => ({ ...old, [key]: value }))
        setMessage('')
        if (revalidate) {
          const next = { ...draft, [key]: value }
          validateDraft(next)
        }
      }

      const renderModelSelect = (encodedValue, onChange, defaultText) => {
        const current = decodeRoute(encodedValue)
        const currentInCatalog = current.provider && current.model
          ? Boolean(findModelInfo(current.provider, current.model))
          : true

        const options = [
          h('option', { key: '__default__', value: '' }, defaultText),
        ]
        if (!currentInCatalog) {
          options.push(
            h('option', {
              key: `missing:${encodedValue}`,
              value: encodedValue,
            }, `${current.provider} / ${current.model}${t('modelUnavailableSuffix')}`),
          )
        }
        for (const group of modelCatalog.groups) {
          if (!Array.isArray(group.models) || !group.models.length) continue
          const groupName = group.builtin
            ? `${t('builtinGroupPrefix')} · ${group.name || group.provider}`
            : `${group.name || group.provider}`
          options.push(
            h('optgroup', {
              key: `group:${group.provider}`,
              label: `${groupName} (${group.provider})`,
            }, group.models.map(m => h('option', {
              key: `${group.provider}\u0000${m.id}`,
              value: encodeRoute(group.provider, m.id),
            }, m.name && m.name !== m.id ? `${m.name} (${m.id})` : m.id))),
          )
        }
        return h('select', {
          value: encodedValue,
          style: inputStyle,
          onChange,
        }, options)
      }

      const nodeField = (node, field, label, hint = '', extraProps = {}) => h('label', {
        key: `${node.id}:${field}`,
        style: { display: 'grid', gap: 5, marginTop: 10, minWidth: 0 },
      },
      h('span', { style: { fontWeight: 600 } }, label),
      h('input', {
        ...extraProps,
        type: 'text',
        value: node[field] ?? '',
        placeholder: hint,
        style: inputStyle,
        onChange: e => updateNode(node.id, { [field]: e.target.value }, false),
        onBlur: () => validateDraft(draft),
      }))

      const nodeToggle = (node, field, label) => h('label', {
        key: `${node.id}:${field}`,
        style: { display: 'inline-flex', alignItems: 'center', gap: 8, marginRight: 18, cursor: 'pointer' },
      },
      h('input', {
        type: 'checkbox',
        checked: Boolean(node[field]),
        onChange: (e) => updateNode(node.id, { [field]: e.target.checked }),
      }),
      h('span', null, label))

      const toggle = (key, label) => h('label', {
        key,
        style: { display: 'inline-flex', alignItems: 'center', gap: 8, marginRight: 18, cursor: 'pointer' },
      },
      h('input', {
        type: 'checkbox',
        checked: Boolean(draft[key] ?? defaults[key]),
        onChange: (e) => updateGlobal(key, e.target.checked),
      }),
      h('span', null, label))

      const mergeParsed = (baseDraft, parsedUpdates, parsedAdditions) => {
        const nodes = baseDraft.nodes.map(n => ({ ...n }))
        let updated = 0
        let added = 0
        const addedIds = []
        const applyPatch = (node, patch) => {
          if (!patch || typeof patch !== 'object') return false
          let changed = false
          const nextSkill = typeof patch.skill === 'string' ? patch.skill.trim() : ''
          if (nextSkill && node.skill !== nextSkill) {
            node.skill = nextSkill
            node.enabled = true
            changed = true
          }
          if (typeof patch.source === 'string' && node.source !== patch.source.trim()) {
            node.source = patch.source.trim()
            changed = true
          }
          if (typeof patch.name === 'string' && patch.name.trim() && node.name !== patch.name.trim()) {
            node.name = patch.name.trim()
            changed = true
          }
          if (typeof patch.phase === 'string' && node.phase !== patch.phase.trim()) {
            node.phase = patch.phase.trim()
            changed = true
          }
          return changed
        }

        const updateEntries = Array.isArray(parsedUpdates)
          ? parsedUpdates.map(item => [item?.id, item]).filter(([id]) => id)
          : Object.entries(parsedUpdates && typeof parsedUpdates === 'object' ? parsedUpdates : {})
        for (const [id, patch] of updateEntries) {
          const node = nodes.find(n => n.id === id)
          if (node && applyPatch(node, patch)) updated++
        }

        const usedIds = new Set(nodes.map(n => n.id))
        for (const raw of Array.isArray(parsedAdditions) ? parsedAdditions : []) {
          if (!raw || typeof raw !== 'object') continue
          const name = typeof raw.name === 'string' ? raw.name.trim() : ''
          const skill = typeof raw.skill === 'string' ? raw.skill.trim() : ''
          if (!name || !skill) continue
          const existing = nodes.find(n => n.name === name)
          if (existing) {
            if (applyPatch(existing, { skill, source: raw.source, phase: raw.phase })) updated++
            continue
          }
          const id = makeNodeId(name, usedIds)
          usedIds.add(id)
          nodes.push({
            ...emptyNode(),
            id,
            name,
            skill,
            source: typeof raw.source === 'string' ? raw.source.trim() : '',
            phase: typeof raw.phase === 'string' ? raw.phase.trim() : '',
            enabled: raw.enabled === false ? false : true,
          })
          addedIds.push(id)
          added++
        }
        return { draft: { ...baseDraft, nodes }, updated, added, addedIds }
      }

      const autofill = async () => {
        const instructions = draft.discoveryInstructions || ''
        if (!instructions.trim()) { setMessage(t('autofillNone')); return }
        setAutofilling(true)
        setMessage(t('autofillBusy'))
        let parsedUpdates = {}
        let parsedAdditions = []
        let usedFallback = false
        let modelError = ''

        try {
          const response = await fetch('/_rd-agent-team/parse', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              instructions,
              provider: draft.parseProvider || '',
              model: draft.parseModel || '',
            }),
          })
          if (response.ok) {
            const data = await response.json()
            if (data.error) {
              modelError = data.error
            } else {
              parsedUpdates = data.updates || data.fill || {}
              parsedAdditions = Array.isArray(data.additions) ? data.additions : []
            }
          } else {
            modelError = `HTTP ${response.status}`
          }
        } catch (err) {
          modelError = String(err)
        }

        if (modelError) {
          const fallbackParsed = parseInstructions(instructions, draft.nodes)
          if (Object.keys(fallbackParsed.updates).length > 0 || fallbackParsed.additions.length > 0) {
            parsedUpdates = fallbackParsed.updates
            parsedAdditions = fallbackParsed.additions
            usedFallback = true
          } else {
            setAutofilling(false)
            setMessage(modelError)
            return
          }
        }

        const merged = mergeParsed(draft, parsedUpdates, parsedAdditions)
        if (!merged.updated && !merged.added) {
          setAutofilling(false)
          setMessage(t('autofillNone'))
          return
        }
        setDraft(merged.draft)
        if (merged.addedIds.length > 0) {
          setExpandedNodes(old => {
            const next = new Set(old)
            for (const id of merged.addedIds) next.add(id)
            return next
          })
        }
        setAutofilling(false)
        const summary = t('autofillDone')
          .replace('{updated}', String(merged.updated))
          .replace('{added}', String(merged.added))
        setMessage(usedFallback ? `${t('autofillFallback')} ${summary}` : summary)
        validateDraft(merged.draft)
      }

      const syncAllowlistNow = async (silent = false) => {
        setSyncingAllowlist(true)
        try {
          const response = await fetch('/_rd-agent-team/sync-allowlist', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ config: draft }),
          })
          const data = await response.json()
          if (!response.ok || data.error) {
            if (!silent) setMessage(t('syncAllowlistFailed').replace('{error}', data.error || `HTTP ${response.status}`))
            return { ok: false, error: data.error || `HTTP ${response.status}` }
          }
          await validateDraft(draft)
          if (!silent) {
            const enabledRoutes = draft.nodes.filter(n => n.enabled && n.provider && n.model)
            if (!enabledRoutes.length) setMessage(t('syncAllowlistEmpty'))
            else if (data.changed) setMessage(t('syncAllowlistDone').replace('{count}', String(data.syncedCount || enabledRoutes.length)))
            else setMessage(t('syncAllowlistAlready'))
          }
          return data
        } catch (err) {
          if (!silent) setMessage(t('syncAllowlistFailed').replace('{error}', String(err)))
          return { ok: false, error: String(err) }
        } finally {
          setSyncingAllowlist(false)
        }
      }

      if (!state || state.status !== 'ready') return h('div', { role: 'status' }, t('unavailable'))
      if (!state.writable) return h('div', { role: 'status' }, t('readOnly'))

      const save = async () => {
        const mutate = form?.mutate
        if (!mutate) { setMessage(t('failed')); return }

        const names = draft.nodes.map(n => String(n.name || '').trim())
        if (names.some(name => !name)) { setMessage(t('nodeNameRequired')); return }
        const seenNames = new Set()
        for (const name of names) {
          if (seenNames.has(name)) { setMessage(t('nodeNameDuplicate').replace('{name}', name)); return }
          seenNames.add(name)
        }

        const ops = []
        const scalarKeys = ['discoveryInstructions', 'confirmSkillMapping', 'parseProvider', 'parseModel', 'autoSyncSubagentModels', 'requireNativeTeam', 'sharedLedger', 'ledgerDir', 'peerReview', 'dynamicReplan', 'verificationGate', 'maxParallel', 'schemaVersion']
        for (const key of scalarKeys) {
          const prev = accepted?.[key] ?? defaults[key]
          const next = draft[key] ?? defaults[key]
          if (!Object.is(prev, next)) ops.push({ op: 'set', path: [key], value: next })
        }
        const acceptedNodes = Array.isArray(accepted?.nodes)
          ? normalizeNodeList(accepted.nodes)
          : normalizeNodeList(deriveNodesFromLegacy(accepted))
        if (JSON.stringify(normalizeNodeList(draft.nodes)) !== JSON.stringify(acceptedNodes)) {
          ops.push({ op: 'set', path: ['nodes'], value: normalizeNodeList(draft.nodes) })
        }

        const hasCustomRoutes = draft.nodes.some(n => n.enabled && n.provider && n.model)
        setSaving(true)
        setMessage('')
        try {
          let synced = false
          let syncErr = ''
          if (ops.length > 0) {
            const res = await mutate(ops, state.revision)
            if (!res) { setMessage(t('failed')); return }
            if (typeof res === 'object') {
              synced = Boolean(res.allowlistSynced)
              syncErr = res.allowlistSyncError || ''
            }
          }
          if (!form?.syncsAllowlist && draft.autoSyncSubagentModels && hasCustomRoutes) {
            const syncRes = await syncAllowlistNow(true)
            if (syncRes?.ok && syncRes.changed) synced = true
            else if (syncRes?.error) syncErr = syncRes.error
          } else if (ops.length === 0 && draft.autoSyncSubagentModels && hasCustomRoutes && validation.allowlist?.missingRoutes?.length) {
            const syncRes = await syncAllowlistNow(true)
            if (syncRes?.ok && syncRes.changed) synced = true
            else if (syncRes?.error) syncErr = syncRes.error
          }
          await validateDraft(draft)
          if (syncErr) setMessage(`${t('saved')} ${t('syncAllowlistFailed').replace('{error}', syncErr)}`)
          else setMessage(synced ? t('savedWithSync') : t('saved'))
        } catch {
          setMessage(t('failed'))
        } finally {
          setSaving(false)
        }
      }

      const reset = async () => {
        const mutate = form?.mutate
        if (!mutate) { setMessage(t('failed')); return }
        setSaving(true)
        setMessage('')
        try {
          const scalarKeys = ['discoveryInstructions', 'confirmSkillMapping', 'parseProvider', 'parseModel', 'autoSyncSubagentModels', 'requireNativeTeam', 'sharedLedger', 'ledgerDir', 'peerReview', 'dynamicReplan', 'verificationGate', 'maxParallel', 'schemaVersion']
          const ops = [...scalarKeys, 'nodes', ...legacyFlatKeys].map(key => ({ op: 'unset', path: [key] }))
          const ok = await mutate(ops, state.revision)
          if (ok) {
            const resetDraft = makeDraft(defaults)
            setDraft(resetDraft)
            await validateDraft(resetDraft)
          }
          setMessage(ok ? t('saved') : t('failed'))
        } catch {
          setMessage(t('failed'))
        } finally {
          setSaving(false)
        }
      }

      const statusValues = Object.values(validation.statuses || {})
      const enabledCount = draft.nodes.filter(n => n.enabled).length
      const okCount = statusValues.filter(s => s?.state === 'ok').length
      const errorCount = statusValues.filter(s => s?.state === 'error').length
      const lookupCount = statusValues.filter(s => s?.state === 'lookup').length
      const summaryText = t('summaryCounts')
        .replace('{enabled}', String(enabledCount))
        .replace('{ok}', String(okCount))
        .replace('{error}', String(errorCount))
        .replace('{lookup}', String(lookupCount))

      const allowlist = validation.allowlist
      const missingRoutes = Array.isArray(allowlist?.missingRoutes) ? allowlist.missingRoutes : []
      const hasAnyCustomRoute = draft.nodes.some(n => n.enabled && n.provider && n.model)

      let allowlistBanner = null
      if (allowlist) {
        if (!allowlist.available) {
          allowlistBanner = h('div', {
            style: { padding: '8px 12px', borderRadius: 8, border: '1px solid var(--dsw-alias-border-l2)', background: 'var(--dsw-alias-bg-layer-2)', fontSize: 12, color: 'var(--dsw-alias-label-secondary)' },
          }, t('allowlistUnavailable'))
        } else if (missingRoutes.length > 0) {
          const routeText = missingRoutes.map(r => `${r.provider}/${r.model}`).join(', ')
          allowlistBanner = h('div', {
            style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '10px 12px', borderRadius: 8, border: '1px solid rgba(237, 108, 2, 0.45)', background: 'rgba(237, 108, 2, 0.10)', fontSize: 12 },
          },
          h('span', { style: { flex: '1 1 280px' } }, t('allowlistMissing').replace('{routes}', routeText)),
          h('button', {
            type: 'button',
            style: smallButtonStyle,
            disabled: syncingAllowlist,
            onClick: () => syncAllowlistNow(false),
          }, syncingAllowlist ? t('syncingAllowlist') : t('syncAllowlist')))
        } else if (hasAnyCustomRoute && allowlist.enabled) {
          allowlistBanner = h('div', {
            style: { padding: '8px 12px', borderRadius: 8, border: '1px solid rgba(46, 125, 50, 0.35)', background: 'rgba(46, 125, 50, 0.08)', fontSize: 12, color: '#2e7d32' },
          }, t('allowlistReady').replace('{count}', String(allowlist.allowedModels?.length || 0)))
        } else {
          allowlistBanner = h('div', {
            style: { padding: '8px 12px', borderRadius: 8, border: '1px solid var(--dsw-alias-border-l2)', background: 'var(--dsw-alias-bg-layer-2)', fontSize: 12, color: 'var(--dsw-alias-label-secondary)' },
          }, t('allowlistDefaultOnly'))
        }
      }

      const defaultRouteLabel = modelCatalog.defaultRoute?.provider && modelCatalog.defaultRoute?.model
        ? `${t('modelFollowLeader')} (${modelCatalog.defaultRoute.provider}/${modelCatalog.defaultRoute.model})`
        : t('modelFollowLeader')
      const parseDefaultLabel = modelCatalog.defaultRoute?.provider && modelCatalog.defaultRoute?.model
        ? `${t('parseModelDefault')} (${modelCatalog.defaultRoute.provider}/${modelCatalog.defaultRoute.model})`
        : t('parseModelDefault')

      const panels = draft.nodes.map((node, index) => {
        const statusItem = validation.statuses?.[node.id]
        const palette = stateColors[statusItem?.state || 'disabled'] || stateColors.disabled
        const selectedProvider = node.provider ?? ''
        const selectedModel = node.model ?? ''
        const selectedEffort = node.reasoningEffort ?? ''
        const encodedModel = encodeRoute(selectedProvider, selectedModel)
        const modelInfo = findModelInfo(selectedProvider, selectedModel)
        const efforts = Array.isArray(modelInfo?.reasoningEfforts) ? modelInfo.reasoningEfforts : []
        const showEffortSelect = Boolean(selectedProvider && selectedModel && (efforts.length > 0 || selectedEffort))

        const effortOptions = [
          h('option', { key: '__default__', value: '' },
            modelInfo?.defaultReasoningEffort
              ? `${t('reasoningDefault')} (${modelInfo.defaultReasoningEffort})`
              : t('reasoningDefault')),
        ]
        if (selectedEffort && !efforts.some(e => e.id === selectedEffort)) {
          effortOptions.push(h('option', { key: `extra:${selectedEffort}`, value: selectedEffort }, selectedEffort))
        }
        for (const effort of efforts) {
          effortOptions.push(h('option', { key: effort.id, value: effort.id }, effort.name || effort.id))
        }

        const expanded = expandedNodes.has(node.id)
        const modelSummary = selectedProvider && selectedModel
          ? `${selectedProvider}/${selectedModel}${selectedEffort ? ` · ${selectedEffort}` : ''}`
          : t('modelFollowLeader')
        const collapsedSummary = t('collapsedSummary')
          .replace('{skill}', node.skill || t('notSet'))
          .replace('{phase}', node.phase || t('notSet'))
          .replace('{model}', modelSummary)

        const legendButton = h('button', {
          type: 'button',
          onClick: () => toggleNodeExpanded(node.id),
          'aria-expanded': expanded,
          title: expanded ? t('collapseNode') : t('expandNode'),
          style: {
            display: 'inline-flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 8,
            padding: 0,
            border: 'none',
            background: 'transparent',
            color: 'inherit',
            font: 'inherit',
            fontWeight: 650,
            cursor: 'pointer',
            textAlign: 'left',
          },
        },
        h('span', { 'aria-hidden': true }, expanded ? '▾' : '▸'),
        h('span', null, `${index + 1}. ${node.name || t('unnamedNode')}`),
        statusItem
          ? h('span', {
            style: {
              fontSize: 12,
              fontWeight: 500,
              padding: '2px 8px',
              borderRadius: 999,
              border: `1px solid ${palette.border}`,
              background: palette.bg,
              color: palette.text,
            },
          }, `${statusItem.badge} ${statusItem.text}`)
          : null)

        const actionRow = h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 } },
          h('button', {
            type: 'button',
            style: smallButtonStyle,
            'aria-expanded': expanded,
            onClick: () => toggleNodeExpanded(node.id),
          }, expanded ? t('collapseNode') : t('expandNode')),
          h('button', {
            type: 'button',
            style: smallButtonStyle,
            disabled: index === 0,
            onClick: () => moveNode(node.id, -1),
          }, t('moveUp')),
          h('button', {
            type: 'button',
            style: smallButtonStyle,
            disabled: index === draft.nodes.length - 1,
            onClick: () => moveNode(node.id, 1),
          }, t('moveDown')),
          h('button', {
            type: 'button',
            style: smallButtonStyle,
            onClick: () => removeNode(node.id),
          }, t('removeNode')))

        const detailChildren = [
          h('div', { key: `${node.id}:toggles`, style: { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 } },
            nodeToggle(node, 'enabled', t('enabled')),
            nodeToggle(node, 'validate', t('validate'))),

          statusItem?.resolvedPath
            ? h('div', {
              key: `${node.id}:resolved`,
              style: { marginTop: 8, fontSize: 12, color: 'var(--dsw-alias-label-secondary)', wordBreak: 'break-all' },
            },
            h('span', null, t('resolvedPathLabel')),
            h('code', { style: { fontFamily: 'monospace' } }, statusItem.resolvedPath))
            : null,

          statusItem?.suggestedSource
            ? h('div', {
              key: `${node.id}:suggested`,
              style: {
                marginTop: 8,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 8,
                padding: '6px 10px',
                borderRadius: 8,
                border: '1px solid var(--dsw-alias-border-l2)',
                background: 'var(--dsw-alias-bg-layer-2)',
                fontSize: 12,
              },
            },
            h('span', { style: { wordBreak: 'break-all' } }, `${t('suggestedPrefix')}${statusItem.suggestedSource}`),
            h('button', {
              type: 'button',
              style: smallButtonStyle,
              onClick: () => updateNode(node.id, { source: statusItem.suggestedSource }),
            }, t('applySuggested')))
            : null,

          nodeField(node, 'name', t('nodeName'), t('nodeNamePlaceholder')),
          nodeField(node, 'skill', t('skill'), t('skillPlaceholder'), { list: 'rd-agent-team-local-skills' }),
          nodeField(node, 'source', t('source'), t('sourceHint')),
          nodeField(node, 'phase', t('phase'), t('phaseHint')),

          h('div', {
            key: `${node.id}:model`,
            style: {
              display: 'grid',
              gridTemplateColumns: showEffortSelect ? 'minmax(0, 2fr) minmax(0, 1fr)' : 'minmax(0, 1fr)',
              gap: 10,
              marginTop: 10,
            },
          },
          h('label', { style: { display: 'grid', gap: 5, minWidth: 0 } },
            h('span', { style: { fontWeight: 600 } }, t('modelLabel')),
            renderModelSelect(encodedModel, (e) => {
              const { provider, model } = decodeRoute(e.target.value)
              const nextModelInfo = findModelInfo(provider, model)
              const supportsCurrentEffort = Boolean(
                provider && model && selectedEffort
                && Array.isArray(nextModelInfo?.reasoningEfforts)
                && nextModelInfo.reasoningEfforts.some(item => item.id === selectedEffort),
              )
              updateNode(node.id, {
                provider,
                model,
                reasoningEffort: supportsCurrentEffort ? selectedEffort : '',
              })
            }, defaultRouteLabel)),

          showEffortSelect
            ? h('label', { style: { display: 'grid', gap: 5, minWidth: 0 } },
              h('span', { style: { fontWeight: 600 } }, t('reasoningLabel')),
              h('select', {
                value: selectedEffort,
                style: inputStyle,
                onChange: e => updateNode(node.id, { reasoningEffort: e.target.value }),
              }, effortOptions))
            : null),

          statusItem?.hasPartialRoute
            ? h('div', { key: `${node.id}:partial`, style: { marginTop: 6, fontSize: 12, color: '#b25e09' } }, t('modelPartialWarn'))
            : null,

          selectedProvider && selectedModel && statusItem?.modelAuthorized !== null && statusItem?.modelAuthorized !== undefined
            ? h('div', {
              key: `${node.id}:auth`,
              style: {
                marginTop: 6,
                fontSize: 12,
                color: statusItem.modelAuthorized ? '#2e7d32' : '#b25e09',
              },
            }, statusItem.modelAuthorized ? t('modelAuthorized') : t('modelPendingSync'))
            : null,
        ]

        return h('fieldset', {
          key: node.id,
          style: {
            border: '1px solid var(--dsw-alias-border-l2)',
            borderRadius: 10,
            padding: '12px 14px',
            margin: '12px 0 0',
            minWidth: 0,
          },
        },
        h('legend', {
          style: { display: 'inline-flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, padding: '0 6px', fontWeight: 650 },
        }, legendButton),
        actionRow,
        expanded
          ? detailChildren
          : h('div', {
            style: { marginTop: 8, fontSize: 12, color: 'var(--dsw-alias-label-secondary)', wordBreak: 'break-word' },
          }, collapsedSummary))
      })

      const librarySummary = (localSkills.libraries || [])
        .filter(lib => lib && lib.exists !== false && Number(lib.total ?? lib.count) > 0)
        .map(lib => `${lib.label} ${lib.total ?? lib.count}`)
        .join(' · ')
      const localSkillOptions = (localSkills.skills || []).map(item => h('option', {
        key: item.name,
        value: item.name,
      }, item.libraryLabel ? `${item.libraryLabel} · ${item.name}` : item.name))
      const parseEncoded = encodeRoute(draft.parseProvider, draft.parseModel)

      return h('div', {
        style: {
          maxWidth: 900,
          display: 'grid',
          gap: 12,
          color: 'var(--dsw-alias-label-primary)',
          fontFamily: 'inherit',
          fontSize: 13,
          lineHeight: 1.5,
        },
      },
      h('div', null,
        h('h2', { style: { margin: '0 0 4px', fontSize: 18 } }, t('title')),
        h('p', { style: { margin: 0, color: 'var(--dsw-alias-label-secondary)' } }, t('intro'))),

      h('div', {
        style: {
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          padding: '10px 12px',
          borderRadius: 10,
          border: '1px solid var(--dsw-alias-border-l2)',
          background: 'var(--dsw-alias-bg-layer-2)',
        },
      },
      h('span', { style: { fontWeight: 600 } }, summaryText),
      h('button', {
        type: 'button',
        style: smallButtonStyle,
        disabled: validating,
        onClick: () => validateDraft(draft),
      }, validating ? t('validating') : t('validateNow'))),

      allowlistBanner,

      modelCatalog.loading
        ? h('div', { style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } }, t('modelsLoading'))
        : null,
      modelCatalog.error
        ? h('div', { style: { fontSize: 12, color: '#c62828' } }, t('modelsError').replace('{error}', modelCatalog.error))
        : null,
      modelCatalog.partialErrors?.length
        ? h('div', { style: { fontSize: 12, color: '#b25e09' } },
          t('modelsPartial').replace('{providers}', modelCatalog.partialErrors.map(p => `${p.name || p.provider}: ${p.error}`).join('; ')))
        : null,

      h('label', { style: { display: 'grid', gap: 6 } },
        h('span', { style: { fontWeight: 650 } }, t('discovery')),
        h('textarea', {
          rows: 4,
          value: draft.discoveryInstructions ?? '',
          placeholder: t('discoveryHint'),
          style: { ...inputStyle, resize: 'vertical' },
          onChange: e => updateGlobal('discoveryInstructions', e.target.value),
        }),
        h('span', { style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } }, t('discoveryHint'))),

      h('div', { style: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 10, alignItems: 'end' } },
        h('label', { style: { display: 'grid', gap: 5, minWidth: 0 } },
          h('span', { style: { fontWeight: 600 } }, t('parseModelLabel')),
          renderModelSelect(parseEncoded, (e) => {
            const { provider, model } = decodeRoute(e.target.value)
            setDraft(old => ({ ...old, parseProvider: provider, parseModel: model }))
            setMessage('')
          }, parseDefaultLabel)),
        h('button', {
          type: 'button',
          style: buttonStyle,
          disabled: autofilling,
          onClick: autofill,
        }, autofilling ? t('autofillBusy') : t('autofill'))),

      message ? h('div', { role: 'status', 'aria-live': 'polite', style: { fontSize: 12.5 } }, message) : null,

      h('div', {
        style: {
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          padding: '8px 0',
          borderBottom: '1px solid var(--dsw-alias-border-l2)',
        },
      },
      toggle('confirmSkillMapping', t('confirm')),
      toggle('autoSyncSubagentModels', t('autoSyncAllowlist'))),

      h('fieldset', {
        style: {
          border: '1px solid var(--dsw-alias-border-l2)',
          borderRadius: 10,
          padding: '10px 12px',
          margin: 0,
          minWidth: 0,
        },
      },
      h('legend', { style: { fontWeight: 650, padding: '0 4px' } }, t('collaboration')),
      h('div', {
        style: {
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          padding: '4px 0',
        },
      },
      toggle('requireNativeTeam', t('requireNativeTeam')),
      toggle('sharedLedger', t('sharedLedger')),
      toggle('peerReview', t('peerReview')),
      toggle('dynamicReplan', t('dynamicReplan')),
      toggle('verificationGate', t('verificationGate'))),
      h('div', {
        style: { display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'end', padding: '8px 0 4px' },
      },
      h('label', { style: { display: 'grid', gap: 5, minWidth: 220, flex: '1 1 240px' } },
        h('span', { style: { fontWeight: 600 } }, t('ledgerDir')),
        h('input', {
          type: 'text',
          value: draft.ledgerDir ?? defaults.ledgerDir,
          style: inputStyle,
          onChange: e => updateGlobal('ledgerDir', e.target.value),
        })),
      h('label', { style: { display: 'grid', gap: 5, minWidth: 140 } },
        h('span', { style: { fontWeight: 600 } }, t('maxParallel')),
        h('input', {
          type: 'number',
          min: 1,
          max: 8,
          value: draft.maxParallel ?? defaults.maxParallel,
          style: inputStyle,
          onChange: e => updateGlobal('maxParallel', Number(e.target.value) || 1),
        }))),
      h('div', { style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } }, t('teamModeHint'))),

      h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 } },
        h('h3', { style: { margin: '6px 0 0', fontSize: 15 } }, `${t('nodes')} · ${t('nodeCountLabel').replace('{count}', String(draft.nodes.length))}`),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 } },
          h('button', {
            type: 'button',
            style: smallButtonStyle,
            onClick: expandAllNodes,
          }, t('expandAll')),
          h('button', {
            type: 'button',
            style: smallButtonStyle,
            onClick: collapseAllNodes,
          }, t('collapseAll')),
          h('button', {
            type: 'button',
            style: buttonStyle,
            onClick: addNode,
          }, `＋ ${t('addNode')}`))),

      librarySummary
        ? h('div', { style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } },
          t('localLibrariesHint').replace('{libraries}', librarySummary))
        : null,

      h('datalist', { id: 'rd-agent-team-local-skills' }, ...localSkillOptions),

      draft.nodes.length === 0
        ? h('div', { style: { fontSize: 12.5, color: 'var(--dsw-alias-label-secondary)' } }, t('nodesEmpty'))
        : null,
      ...panels,

      h('div', { style: { display: 'flex', alignItems: 'center', gap: 10, marginTop: 12 } },
        h('button', { type: 'button', style: primaryButtonStyle, disabled: saving, onClick: save }, saving ? t('saving') : t('save')),
        h('button', { type: 'button', style: buttonStyle, disabled: saving, onClick: reset }, t('reset'))))
    }

    const BOARD_TAB_ID = 'dsh-rd-agent-team#board'

    const BOARD_TAB_KIND = 'rd-agent-team-board'

    const boardLabels = {
  "zh": {
    "tabTitle": "团队看板",
    "headerButton": "看板",
    "openBoard": "在侧边栏打开团队看板",
    "openBoardLive": "有新的运行内容 · 打开团队看板",
    "guideTitle": "团队看板",
    "guideDescription": "查看角色协作、任务、产物与门禁",
    "loading": "正在读取运行账本…",
    "noLedger": "未找到运行账本",
    "noLedgerHint": "请先运行一次 rd-agent-team，或在插件配置中检查账本目录。",
    "boardLoadFailed": "看板加载失败：{error}",
    "retry": "重试",
    "refreshFailed": "刷新失败：{error}"
  },
  "en": {
    "tabTitle": "Team board",
    "headerButton": "Board",
    "openBoard": "Open team board in sidebar",
    "openBoardLive": "New run available · open the team board",
    "guideTitle": "Team board",
    "guideDescription": "Roles, tasks, artifacts, and gates",
    "loading": "Reading the run ledger…",
    "noLedger": "No run ledger found",
    "noLedgerHint": "Run rd-agent-team once, or check the ledger directory in plugin settings.",
    "boardLoadFailed": "Failed to load board: {error}",
    "retry": "Retry",
    "refreshFailed": "Refresh failed: {error}"
  }
};

function ledgerCleanCell(value) {
  return String(value ?? '').replace(/`/g, '').replace(/\*\*/g, '').replace(/<br\s*\/?>/gi, ' ').replace(/\s+/g, ' ').trim();
}

function ledgerPickCell(row, ...keywords) {
  const keys = Object.keys(row || {});
  for (const keyword of keywords) {
    const needle = String(keyword).toLowerCase();
    const found = keys.find((key) => key.toLowerCase().includes(needle));
    if (found) return ledgerCleanCell(row[found]);
  }
  return '';
}

function ledgerParseTable(lines) {
  const rowLines = (Array.isArray(lines) ? lines : []).filter((line) => /^\s*\|/.test(line));
  if (rowLines.length < 2) return { headers: [], rows: [] };
  const splitRow = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
  const headers = splitRow(rowLines[0]);
  const rows = [];
  for (let i = 1; i < rowLines.length; i++) {
    const cells = splitRow(rowLines[i]);
    if (cells.every((cell) => /^:?-{2,}:?$/.test(cell))) continue;
    const row = {};
    headers.forEach((header, index) => { row[header] = cells[index] ?? ''; });
    rows.push(row);
  }
  return { headers, rows };
}

function ledgerParseSummaries(lines) {
  const collected = {};
  let currentId = '';
  for (const rawLine of Array.isArray(lines) ? lines : []) {
    const heading = rawLine.match(/^###\s+(.+?)\s*$/);
    if (heading) {
      const idMatch = heading[1].match(/task-[A-Za-z0-9_-]+/i);
      currentId = idMatch ? idMatch[0].toLowerCase() : heading[1].trim();
      collected[currentId] = [];
      continue;
    }
    if (!currentId) continue;
    const text = rawLine.trim();
    if (!text) continue;
    collected[currentId].push(text.replace(/^[-*]\s+/, ''));
  }
  const result = {};
  for (const [id, values] of Object.entries(collected)) result[id] = values.join('\n');
  return result;
}

function ledgerNormalizeTaskStatus(raw) {
  const text = ledgerCleanCell(raw).toLowerCase();
  if (!text) return 'queued';
  if (/(pending|queued|todo|waiting|待执行|待处理|待开始|待分配|未开始|未完成)/.test(text)) return 'queued';
  if (/(gate|门禁|验收)/.test(text)) return 'gate';
  if (/(completed|complete|done|finished|已完成|完成|通过)/.test(text)) return 'done';
  if (/(running|in[_ -]?progress|进行中|执行中|working)/.test(text)) return 'running';
  return 'queued';
}

function ledgerNormalizeGateStatus(raw) {
  const text = ledgerCleanCell(raw).toLowerCase();
  if (/(fail|failed|失败|不通过|打回)/.test(text)) return 'fail';
  if (/(pass|passed|通过|成功|ok|完成|已确认)/.test(text) && !/(未通过|不通过|待|pending|未完成)/.test(text)) return 'pass';
  return 'pending';
}

function ledgerExtractPath(text) {
  const match = String(text || '').match(/((?:~?\/)?(?:[A-Za-z0-9_.\-\u4e00-\u9fff]+\/)+[A-Za-z0-9_.\-\u4e00-\u9fff]+\.[A-Za-z0-9]{1,6}|[A-Za-z0-9_.-]+\.(?:md|html?|json|ya?ml|pdf|docx|xlsx|png|txt))/i);
  return match ? match[1].replace(/^[`'"]|[`'"]$/g, '') : '';
}

function ledgerArtifactsFromCell(cell, taskStatus) {
  const text = ledgerCleanCell(cell);
  if (!text || text === '—' || text === '-' || /^待执行$/.test(text) || /^暂无$/.test(text)) return [];
  let name = text.split(/[；;]/)[0].trim();
  name = name.replace(/(?:已回传|已生成|已提交|已落盘|待补发|待执行).*$/, '').trim();
  if (!name) name = text.split(/[；;]/)[0].trim();
  if (!name) return [];
  const path = ledgerExtractPath(text);
  let status = taskStatus === 'done' ? 'done' : taskStatus === 'running' ? 'draft' : 'pending';
  if (/(未落盘|待补|待执行|待生成|尚未)/.test(text)) status = 'draft';
  if (/^待执行$/.test(text)) status = 'pending';
  return [{ name: name.slice(0, 40), path, status }];
}

function ledgerInitials(handle, name) {
  const source = String(handle || name || '??').replace(/[^A-Za-z0-9]+/g, ' ').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  const word = parts[0] || String(name || '??');
  return word.slice(0, 2).toUpperCase();
}

function ledgerSplitList(value) {
  return ledgerCleanCell(value)
    .split(/[,，、;；]/)
    .map((item) => item.trim())
    .filter((item) => item && item !== '—' && item !== '-' && item !== '无' && item !== 'None' && item !== 'null');
}

function parseTeamRunLedger(text, options = {}) {
  const sections = {};
  let current = '';
  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const heading = rawLine.match(/^##\s+(.+?)\s*$/);
    if (heading) { current = heading[1].trim(); sections[current] = []; continue; }
    if (current) sections[current].push(rawLine);
  }
  const sectionBy = (...keywords) => {
    for (const [name, lines] of Object.entries(sections)) {
      if (keywords.some((keyword) => name.includes(keyword))) return lines;
    }
    return [];
  };
  const metaMap = {};
  for (const line of sectionBy('运行元数据').map((item) => item.trim()).filter((item) => item.startsWith('-'))) {
    const match = line.match(/^-\s*([^：:]+)[：:]\s*(.*)$/);
    if (match) metaMap[match[1].trim()] = match[2].trim();
  }
  const metaValue = (...keywords) => {
    for (const keyword of keywords) {
      const key = Object.keys(metaMap).find((name) => name.includes(keyword));
      if (key) return ledgerCleanCell(metaMap[key]);
    }
    return '';
  };
  const configuredNodes = Array.isArray(options.nodes) ? options.nodes : null;
  const configNodes = configuredNodes || [];
  const configByName = new Map();
  const configById = new Map();
  for (const node of configNodes) {
    if (!node) continue;
    if (node.name) configByName.set(ledgerCleanCell(node.name), node);
    if (node.id) configById.set(String(node.id), node);
  }

  const taskRows = ledgerParseTable(sectionBy('任务表')).rows;
  const tasks = [];
  const seenTaskIds = new Set();
  taskRows.forEach((row, index) => {
    const rawId = ledgerPickCell(row, '任务 ID', '任务ID', 'ID', '编号');
    let id = (rawId || `task-${index + 1}`).replace(/\s+/g, '').toLowerCase();
    while (seenTaskIds.has(id)) id = `${id}-x`;
    seenTaskIds.add(id);
    const title = ledgerPickCell(row, '节点名称', '节点', '名称') || id;
    const rawOwner = ledgerPickCell(row, 'owner', '负责人');
    const owner = rawOwner && !/待分配|未分配|^—$|^-$/.test(rawOwner) ? rawOwner : '';
    const status = ledgerNormalizeTaskStatus(ledgerPickCell(row, '状态', 'status'));
    const blockedBy = ledgerSplitList(ledgerPickCell(row, 'blockedBy', '依赖', '前置')).map((item) => item.toLowerCase());
    const acceptance = ledgerPickCell(row, '验收标准', '验收', '标准', '摘要') || title;
    const artifacts = ledgerArtifactsFromCell(ledgerPickCell(row, '产物', '交付物'), status);
    tasks.push({ id, title, subject: acceptance, owner, status, blockedBy, artifacts, rawOwner, start: 0, end: 0, progress: 0 });
  });

  const members = [];
  const memberTableRows = ledgerParseTable(sectionBy('成员表')).rows;
  for (const row of memberTableRows) {
    const handle = ledgerPickCell(row, '成员名', '成员', 'owner');
    if (!handle) continue;
    const nodeName = ledgerPickCell(row, '节点名称', '节点') || handle;
    const taskCell = ledgerPickCell(row, '当前任务', '任务');
    const taskIds = [...taskCell.matchAll(/task-[A-Za-z0-9_-]+/gi)].map((match) => match[0].toLowerCase());
    members.push({
      handle,
      name: nodeName,
      taskIds,
      taskId: taskIds[0] || '',
      model: ledgerPickCell(row, '模型', '推理'),
      statusText: ledgerPickCell(row, '状态'),
    });
  }

  const memberOwnerByTask = new Map();
  for (const member of members) {
    for (const taskId of member.taskIds) if (!memberOwnerByTask.has(taskId)) memberOwnerByTask.set(taskId, member.handle);
  }
  for (const task of tasks) {
    if (!task.owner) {
      const mapped = memberOwnerByTask.get(task.id);
      if (mapped) task.owner = mapped;
    }
  }

  const totalTasks = tasks.length;
  tasks.forEach((task, index) => {
    task.start = Math.round((index / Math.max(1, totalTasks)) * 100);
    task.end = Math.round(((index + 1) / Math.max(1, totalTasks)) * 100);
    task.progress = task.status === 'done' ? 100 : task.status === 'running' ? 50 : 0;
  });

  const makeAgent = (handle, name, taskIds, model) => {
    const owned = tasks.filter((task) => task.owner === handle);
    let status = 'queued';
    if (owned.some((task) => task.status === 'running')) status = 'running';
    else if (owned.some((task) => task.status === 'done')) status = 'done';
    else if (owned.some((task) => task.status === 'gate')) status = 'gate';
    else if (!owned.length) status = 'queued';
    const progressSum = owned.reduce((sum, task) => sum + Number(task.progress || 0), 0);
    const load = owned.length ? Math.min(1, progressSum / owned.length / 100) : 0;
    const configNode = configByName.get(ledgerCleanCell(name)) || configById.get(String(handle));
    return {
      id: handle,
      name: name || handle,
      code: ledgerInitials(handle, name),
      handle,
      taskId: taskIds?.[0] || owned[0]?.id || '',
      skill: configNode?.skill || model || '',
      status,
      load,
    };
  };

  const agents = [];
  const seenHandles = new Set();
  if (configuredNodes) {
    for (const node of configuredNodes) {
      if (!node || node.enabled === false) continue;
      const nodeName = ledgerCleanCell(node.name || node.id || '');
      if (!nodeName) continue;
      const nodeId = ledgerCleanCell(node.id || '');
      const matched = members.find((member) => ledgerCleanCell(member.name).toLowerCase() === nodeName.toLowerCase() || (nodeId && member.handle.toLowerCase() === nodeId.toLowerCase()));
      if (matched) {
        if (seenHandles.has(matched.handle)) continue;
        seenHandles.add(matched.handle);
        const agent = makeAgent(matched.handle, nodeName, matched.taskIds, matched.model);
        agent.skill = node.skill || agent.skill;
        agents.push(agent);
      } else {
        const baseId = nodeId || node.name || nodeName;
        let handle = baseId;
        let suffix = 2;
        while (seenHandles.has(handle)) handle = `${baseId}-${suffix++}`;
        seenHandles.add(handle);
        agents.push({
          id: handle,
          name: nodeName,
          code: ledgerInitials(handle, nodeName),
          handle,
          taskId: '',
          skill: node.skill || '',
          status: 'idle',
          load: 0,
        });
      }
    }
  } else if (members.length) {
    for (const member of members) {
      if (seenHandles.has(member.handle)) continue;
      seenHandles.add(member.handle);
      agents.push(makeAgent(member.handle, member.name, member.taskIds, member.model));
    }
  } else {
    const fallbackOwners = new Map();
    for (const task of tasks) {
      if (!task.owner || fallbackOwners.has(task.owner)) continue;
      fallbackOwners.set(task.owner, tasks.filter((item) => item.owner === task.owner).map((item) => item.id));
    }
    for (const [owner, taskIds] of fallbackOwners.entries()) {
      seenHandles.add(owner);
      agents.push(makeAgent(owner, owner, taskIds, ''));
    }
  }
  if (!configuredNodes) {
    for (const task of tasks) {
      if (!task.owner || seenHandles.has(task.owner) || /lead|待分配/i.test(task.owner)) continue;
      seenHandles.add(task.owner);
      const ownedIds = tasks.filter((item) => item.owner === task.owner).map((item) => item.id);
      agents.push(makeAgent(task.owner, task.owner, ownedIds, ''));
    }
  }

  const handoffRows = ledgerParseTable(sectionBy('交接', '消息表')).rows;
  const handoffs = [];
  for (const row of handoffRows) {
    const time = ledgerPickCell(row, '时间');
    const fromRaw = ledgerPickCell(row, 'from', '发送', '来源');
    const toRaw = ledgerPickCell(row, 'to', '接收', '目标');
    const summary = ledgerPickCell(row, '摘要', '内容');
    const action = ledgerPickCell(row, '需要的动作', '动作', '行动');
    if (!fromRaw && !toRaw && !summary) continue;
    const from = fromRaw || 'lead';
    const recipients = ledgerSplitList(toRaw);
    const targets = recipients.length ? recipients : [''];
    const combined = `${summary} ${action}`;
    const mentionedTasks = [...new Set((combined.match(/task-[A-Za-z0-9_-]+/gi) || []).map((item) => item.toLowerCase()))];
    const taskId = mentionedTasks.length === 1 && !/task-\d+\s*[~～-]\s*task-\d+/i.test(combined) ? mentionedTasks[0] : '';
    for (const to of targets) {
      handoffs.push({ from, to, time, task: taskId, label: summary, status: 'done' });
    }
  }

  const replans = ledgerParseTable(sectionBy('重规划表')).rows.map((row) => ({
    time: ledgerPickCell(row, '时间'),
    trigger: ledgerPickCell(row, '触发'),
    change: ledgerPickCell(row, '变更'),
    reason: ledgerPickCell(row, '原因'),
    confirmed: ledgerPickCell(row, '用户确认', '确认'),
  })).filter((item) => item.change && item.change !== '—' && item.change !== '-' && item.change !== '暂无');

  const gates = ledgerParseTable(sectionBy('门禁表')).rows.map((row) => {
    const name = ledgerPickCell(row, '门禁', '名称');
    if (!name) return null;
    const responsible = ledgerPickCell(row, '负责', 'owner');
    const evidenceText = ledgerPickCell(row, '证据', '依据');
    const result = ledgerPickCell(row, '结果', '状态');
    const reviewer = ledgerPickCell(row, '复核人', '复核');
    const detailParts = [];
    if (responsible) detailParts.push(`负责：${responsible}`);
    if (evidenceText) detailParts.push(evidenceText === '待执行' ? '证据：待执行' : evidenceText);
    if (reviewer) detailParts.push(`复核：${reviewer}`);
    return { name, detail: detailParts.join(' · '), status: ledgerNormalizeGateStatus(result || reviewer) };
  }).filter(Boolean);

  const evidence = ledgerParseTable(sectionBy('证据表')).rows.map((row) => {
    let time = ledgerPickCell(row, '时间');
    time = time.replace(/^\d{4}-\d{2}-\d{2}\s+/, '');
    return {
      time,
      check: ledgerPickCell(row, '命令/检查', '命令', '检查'),
      result: ledgerPickCell(row, '结果'),
      artifact: ledgerPickCell(row, '产物路径', '产物'),
    };
  }).filter((item) => item.check || item.result);

  const summariesRaw = ledgerParseSummaries(sectionBy('任务摘要'));
  const summaries = {};
  for (const task of tasks) if (summariesRaw[task.id]) summaries[task.id] = summariesRaw[task.id];

  const titleLine = String(text || '').match(/^#\s+(.+)$/m);
  let mission = titleLine ? titleLine[1].replace(/^Team Run Ledger\s*[—:-]?\s*/i, '').trim() : '';
  mission = mission.replace(/[（(][^（）()]*协议[）)]\s*$/, '').trim();
  const projectRaw = metaValue('项目');
  if (!mission) mission = projectRaw.split('/').filter(Boolean).pop() || options.runId || '';
  let branch = metaValue('分支', 'commit');
  let commit = '';
  if (branch.includes('@')) {
    const parts = branch.split('@').map((item) => item.trim());
    branch = parts[0] || '';
    commit = parts[1] || '';
  }
  branch = branch.replace(/`/g, '');
  commit = commit.replace(/`/g, '');
  const protocolRaw = metaValue('协议', '插件版本');
  const protocolMatch = protocolRaw.match(/v?\d+(?:\.\d+)+/);
  const protocolVersion = protocolMatch ? (protocolMatch[0].startsWith('v') ? protocolMatch[0] : `v${protocolMatch[0]}`) : '';
  const modeRaw = metaValue('运行模式') || 'native-team';
  const mode = (modeRaw.split(/[（(：:]/)[0].trim() || 'native-team').toUpperCase();
  const config = options.config || {};
  const protocol = {
    teamMode: config.requireNativeTeam === false ? 'DEGRADED' : 'STRICT',
    maxParallel: Number(config.maxParallel) || 4,
    ledger: config.sharedLedger !== false,
    peerReview: config.peerReview !== false,
    replan: config.dynamicReplan !== false,
    verificationGate: config.verificationGate !== false,
    retryLimit: 2,
  };
  const requiredSections = ['运行元数据', '任务表', '成员表', '交接', '重规划', '门禁', '证据', '任务摘要'];
  const presentSections = requiredSections.filter((keyword) => sectionBy(keyword).some((line) => String(line).trim())).length;
  const evidencePct = Math.round((presentSections / requiredSections.length) * 100);
  return {
    meta: {
      run: options.runId || '',
      mission,
      branch,
      commit,
      protocol: protocolVersion,
      mode,
      ledger: options.ledgerPath || '',
      source: '账本',
      evidencePct,
    },
    protocol,
    agents,
    tasks,
    gates,
    handoffs,
    replans,
    evidence,
    summaries,
    events: [],
    telemetry: {},
  };
}

async function readWorkspaceText(workspaceFiles, sessionId, path, signal) {
  const bytes = await workspaceFiles.readBytes(sessionId, path, {}, signal);
  if (bytes && bytes.ok) {
    const data = bytes.value?.data;
    return new TextDecoder().decode(data instanceof Uint8Array ? data : new Uint8Array(data || []));
  }
  let offset = 1;
  let text = '';
  for (let page = 0; page < 200; page++) {
    const result = await workspaceFiles.read(sessionId, path, { offset, limit: 500 }, signal);
    if (!result || !result.ok) return null;
    const value = result.value || {};
    text += value.text || '';
    if (value.eof) return text;
    const lines = Number(value.lines) || 0;
    if (!lines) break;
    offset += lines;
  }
  return text || null;
}

async function loadBoardForSession(ctx, sessionId, signal) {
  const workspaceFiles = ctx?.remote?.workspaceFiles;
  if (!workspaceFiles || typeof workspaceFiles.list !== 'function') {
    throw new Error('当前环境不支持读取工作区文件');
  }
  let configValue = {};
  try {
    const response = await fetch('/_rd-agent-team/config', { signal: signal || undefined });
    if (response.ok) {
      const payload = await response.json();
      if (payload && payload.value) configValue = payload.value;
    }
  } catch {}
  const normalizedDir = String(configValue.ledgerDir || '.dsh/rd-agent-team').trim().replace(/^\/+|\/+$/g, '') || '.dsh/rd-agent-team';
  const listed = await workspaceFiles.list(sessionId, normalizedDir, signal || undefined);
  if (!listed || !listed.ok) {
    const reason = listed?.error?.message || listed?.error?.code || '未知错误';
    throw new Error(`未找到运行账本目录 ${normalizedDir}（${reason}）`);
  }
  const entries = Array.isArray(listed.value?.entries) ? listed.value.entries : [];
  const runDirs = entries
    .filter((entry) => entry && (!entry.type || entry.type === 'directory'))
    .map((entry) => entry.name)
    .filter(Boolean)
    .sort((a, b) => String(b).localeCompare(String(a)));
  if (!runDirs.length) throw new Error(`运行账本目录 ${normalizedDir} 为空`);
  for (const runName of runDirs) {
    const ledgerPath = `${normalizedDir}/${runName}/team-run.md`;
    let text = null;
    try {
      text = await readWorkspaceText(workspaceFiles, sessionId, ledgerPath, signal);
    } catch (error) {
      if (error && (error.name === 'AbortError' || signal?.aborted)) throw error;
    }
    if (!text) continue;
    const data = parseTeamRunLedger(text, {
      runId: runName,
      ledgerPath,
      nodes: Array.isArray(configValue.nodes) ? configValue.nodes : undefined,
      config: configValue,
    });
    if (data && data.tasks.length) return data;
  }
  throw new Error(`在 ${normalizedDir} 中未找到包含任务表的 team-run.md`);
}

function fetchBoardHtml() {
  if (!boardHtmlPromise) {
    boardHtmlPromise = fetch('/_rd-agent-team/board.html')
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.text();
      })
      .catch((error) => {
        boardHtmlPromise = null;
        throw error;
      });
  }
  return boardHtmlPromise;
}

function buildBoardSrcdoc(template, data) {
  if (!template) return '';
  const json = JSON.stringify(data || {}).replace(/</g, '\\u003c');
  const injected = '<script>window.SCHEDULER_DATA = ' + json + ';</' + 'script>';
  const marker = '<script>';
  const index = template.indexOf(marker);
  if (index < 0) return template;
  return template.slice(0, index) + injected + '\n' + template.slice(index);
}

function TeamBoardTab(props) {
  const loadBoard = props.loadBoard;
  const fetchBoardHtmlProp = props.fetchBoardHtml;
  const t = (key) => pluginCtx ? pluginCtx.locale.bind('rdAgentTeamBoard')(key) : key;
  const [template, setTemplate] = React.useState('');
  const [templateError, setTemplateError] = React.useState('');
  const [state, setState] = React.useState({ status: 'loading', data: null, serialized: '', error: '' });
  const [tick, setTick] = React.useState(0);
  const loadRef = React.useRef(loadBoard);
  loadRef.current = loadBoard;
  React.useEffect(() => {
    let active = true;
    setTemplateError('');
    fetchBoardHtmlProp()
      .then((html) => { if (active) setTemplate(html); })
      .catch((error) => { if (active) setTemplateError(String(error?.message || error)); });
    return () => { active = false; };
  }, [tick]);
  React.useEffect(() => {
    let active = true;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const signal = controller ? controller.signal : undefined;
    const load = async () => {
      try {
        const data = await loadRef.current(signal);
        if (!active) return;
        const serialized = JSON.stringify(data || null);
        setState((old) => {
          if (old.status === 'ready' && old.serialized === serialized) return old;
          return { status: 'ready', data, serialized, error: '' };
        });
      } catch (error) {
        if (!active) return;
        if (error && (error.name === 'AbortError' || signal?.aborted)) return;
        const message = String(error?.message || error || 'unknown error');
        setState((old) => old.status === 'ready'
          ? { ...old, error: message }
          : { status: 'error', data: null, serialized: '', error: message });
      }
    };
    load();
    const timer = setInterval(load, 5000);
    return () => {
      active = false;
      clearInterval(timer);
      if (controller) controller.abort();
    };
  }, [tick]);
  const retry = () => setTick((value) => value + 1);
  const wrapStyle = { display: 'flex', flexDirection: 'column', width: '100%', height: '100%', minHeight: 0, background: '#f5f5f7', color: 'var(--dsw-alias-label-primary)' };
  const stateStyle = { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, flex: 1, padding: 24, textAlign: 'center', font: 'inherit', color: 'var(--dsw-alias-label-secondary)', background: '#f5f7fa' };
  const buttonStyle = { padding: '6px 14px', border: '1px solid var(--dsw-alias-border-l2)', borderRadius: 999, background: '#fff', color: 'var(--dsw-alias-label-primary)', font: 'inherit', fontSize: 12, cursor: 'pointer' };
  if (templateError) {
    return h('div', { style: wrapStyle }, h('div', { style: stateStyle },
      h('div', { style: { fontSize: 14, fontWeight: 600, color: 'var(--dsw-alias-label-primary)' } }, t('boardLoadFailed').replace('{error}', templateError)),
      h('button', { type: 'button', onClick: retry, style: buttonStyle }, t('retry'))));
  }
  if (state.status === 'loading') {
    return h('div', { style: wrapStyle }, h('div', { style: stateStyle }, h('div', { style: { fontSize: 13 } }, t('loading'))));
  }
  if (state.status === 'error') {
    return h('div', { style: wrapStyle }, h('div', { style: stateStyle },
      h('div', { style: { fontSize: 14, fontWeight: 600, color: 'var(--dsw-alias-label-primary)' } }, t('noLedger')),
      h('div', { style: { fontSize: 12, maxWidth: 360, lineHeight: 1.6 } }, state.error || t('noLedgerHint')),
      h('button', { type: 'button', onClick: retry, style: buttonStyle }, t('retry'))));
  }
  if (!template) {
    return h('div', { style: wrapStyle }, h('div', { style: stateStyle }, h('div', { style: { fontSize: 13 } }, t('loading'))));
  }
  return h('div', { style: wrapStyle },
    state.error ? h('div', { style: { padding: '6px 10px', fontSize: 11, color: '#b25000', background: 'rgba(255,159,10,.12)', textAlign: 'center' } }, t('refreshFailed').replace('{error}', state.error)) : null,
    h('iframe', { title: t('tabTitle'), srcDoc: buildBoardSrcdoc(template, state.data), style: { display: 'block', width: '100%', height: '100%', flex: '1 1 auto', border: '0', background: '#f5f5f7' } }));
}

function BoardTabTitle() {
  const t = (key) => pluginCtx ? pluginCtx.locale.bind('rdAgentTeamBoard')(key) : key;
  return h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 6 } }, t('tabTitle'));
}

const BOARD_BUTTON_CSS = `
.rdat-board-btn {
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px 5px 10px;
  border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  white-space: nowrap;
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.24s ease, box-shadow 0.28s ease, transform 0.16s ease, color 0.24s ease, background 0.24s ease;
}
.rdat-board-btn:hover {
  border-color: rgba(0, 113, 227, 0.42);
  color: #0a63c7;
  background: rgba(0, 113, 227, 0.06);
  transform: translateY(-1px);
}
.rdat-board-btn:active { transform: translateY(0); }
.rdat-board-btn:focus-visible {
  outline: 2px solid rgba(0, 113, 227, 0.5);
  outline-offset: 2px;
}
.rdat-board-btn .rdat-board-icon {
  position: relative;
  z-index: 4;
  display: inline-flex;
  flex: none;
  color: currentColor;
}
.rdat-board-btn .rdat-board-icon svg { display: block; }
.rdat-board-btn .rdat-board-label { position: relative; z-index: 4; }
.rdat-board-btn .rdat-board-dot {
  position: absolute;
  top: 3px;
  right: 5px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #0071e3;
  box-shadow: 0 0 0 2px var(--dsw-alias-bg-layer-1);
  z-index: 5;
}

/* 有运行内容时才亮起流水效果 */
.rdat-board-btn.is-live {
  border-color: rgba(0, 113, 227, 0.26);
  background: linear-gradient(135deg, #eaf3ff 0%, #e7ecff 48%, #e4f7ff 100%);
  color: #0a63c7;
  font-weight: 600;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85), 0 1px 2px rgba(10, 99, 199, 0.08);
}
.rdat-board-btn.is-live .rdat-board-label {
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.7);
}
.rdat-board-btn.is-live::before {
  content: '';
  position: absolute;
  inset: -30% -12%;
  border-radius: inherit;
  background-image: repeating-linear-gradient(
    100deg,
    rgba(0, 113, 227, 0) 0px,
    rgba(0, 138, 240, 0.62) 32px,
    rgba(0, 198, 200, 0.55) 66px,
    rgba(96, 96, 220, 0.50) 100px,
    rgba(0, 113, 227, 0) 136px
  );
  background-size: 136px 100%;
  animation: rdat-water-drift 4.6s linear infinite, rdat-water-swell 6.8s ease-in-out infinite;
  filter: blur(6px);
  opacity: 0.92;
  z-index: 1;
  pointer-events: none;
}
.rdat-board-btn.is-live::after {
  content: '';
  position: absolute;
  inset: -40% -14%;
  border-radius: inherit;
  background-image: repeating-linear-gradient(
    108deg,
    rgba(255, 255, 255, 0) 0px,
    rgba(255, 255, 255, 0.92) 36px,
    rgba(255, 255, 255, 0.22) 74px,
    rgba(255, 255, 255, 0) 112px
  );
  background-size: 112px 100%;
  animation: rdat-water-drift-slow 7.4s linear infinite reverse;
  filter: blur(5px);
  opacity: 0.7;
  z-index: 2;
  pointer-events: none;
}
@keyframes rdat-water-drift {
  from { background-position: 0 0; }
  to { background-position: -136px 0; }
}
@keyframes rdat-water-drift-slow {
  from { background-position: 0 0; }
  to { background-position: -112px 0; }
}
@keyframes rdat-water-swell {
  0%, 100% { transform: translateY(0) scaleY(1); }
  50% { transform: translateY(-3%) scaleY(1.08); }
}
@media (prefers-reduced-motion: reduce) {
  .rdat-board-btn.is-live::before,
  .rdat-board-btn.is-live::after { animation: none; }
}
`

function BoardHeaderGlyph() {
  return h('span', { className: 'rdat-board-icon', 'aria-hidden': 'true' },
    h('svg', { width: 13, height: 13, viewBox: '0 0 16 16', fill: 'none' },
      h('rect', { x: 1.5, y: 1.5, width: 5.2, height: 5.2, rx: 1.4, stroke: 'currentColor', strokeWidth: 1.3 }),
      h('rect', { x: 9.3, y: 1.5, width: 5.2, height: 5.2, rx: 1.4, stroke: 'currentColor', strokeWidth: 1.3 }),
      h('rect', { x: 1.5, y: 9.3, width: 5.2, height: 5.2, rx: 1.4, stroke: 'currentColor', strokeWidth: 1.3 }),
      h('rect', { x: 9.3, y: 9.3, width: 5.2, height: 5.2, rx: 1.4, stroke: 'currentColor', strokeWidth: 1.3, fill: 'currentColor', fillOpacity: 0.35 }),
    ))
}

function BoardHeaderButton(props) {
  const openBoard = props.openBoard;
  const loadBoard = props.loadBoard;
  const t = (key) => pluginCtx ? pluginCtx.locale.bind('rdAgentTeamBoard')(key) : key;
  const [hasContent, setHasContent] = React.useState(false);
  React.useEffect(() => {
    if (typeof loadBoard !== 'function') return undefined;
    let active = true;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const check = async () => {
      try {
        const data = await loadBoard(controller ? controller.signal : undefined);
        if (!active) return;
        setHasContent(Boolean(data && Array.isArray(data.tasks) && data.tasks.length));
      } catch (error) {
        if (active) setHasContent(false);
      }
    };
    check();
    const timer = setInterval(check, 12000);
    return () => {
      active = false;
      clearInterval(timer);
      if (controller) controller.abort();
    };
  }, [loadBoard]);
  const title = hasContent ? t('openBoardLive') : t('openBoard');
  return h(React.Fragment, null,
    h('style', null, BOARD_BUTTON_CSS),
    h('button', {
      type: 'button',
      className: hasContent ? 'rdat-board-btn is-live' : 'rdat-board-btn',
      title,
      'aria-label': title,
      'aria-live': hasContent ? 'polite' : undefined,
      onClick: () => { try { openBoard(); } catch (error) {} },
    },
    h(BoardHeaderGlyph, null),
    h('span', { className: 'rdat-board-label' }, t('headerButton')),
    hasContent ? h('span', { className: 'rdat-board-dot', 'aria-hidden': 'true' }) : null));
}

    return {
      inject: ['slots', 'locale', 'sidebarRightTabs', 'sidebarRight', 'remote'],
      apply(ctx) {
        pluginCtx = ctx
        ctx.effect(() => ctx.locale.register('rdAgentTeamConfig', labels), 'rd-agent-team: config locale')
        ctx.effect(() => ctx.locale.register('rdAgentTeamBoard', boardLabels), 'rd-agent-team: board locale')
        ctx.slots.inject('plugins.row.config', () => ctx.slots.register({
          name: 'plugins.row.config',
          key: 'dsh-rd-agent-team#rd-agent-team',
          locale: 'rdAgentTeamConfig',
        }, ConfigPage))
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'rd-agent-team',
          order: 60,
          label: () => ctx.locale.bind('rdAgentTeamConfig')('title'),
        }, SettingsSection))
        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: BOARD_TAB_ID,
          kind: BOARD_TAB_KIND,
          title: () => ctx.locale.bind('rdAgentTeamBoard')('tabTitle'),
          guide: [{
            id: 'rd-agent-team-board',
            order: 45,
            title: () => ctx.locale.bind('rdAgentTeamBoard')('guideTitle'),
            description: () => ctx.locale.bind('rdAgentTeamBoard')('guideDescription'),
          }],
        }), 'rd-agent-team: board tab type')
        ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: BOARD_TAB_ID,
          locale: 'rdAgentTeamBoard',
          inject: sessionId => ({
            loadBoard: signal => loadBoardForSession(ctx, sessionId, signal),
            fetchBoardHtml: () => fetchBoardHtml(),
          }),
        }, TeamBoardTab))
        ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab.title',
          key: BOARD_TAB_ID,
          locale: 'rdAgentTeamBoard',
        }, BoardTabTitle))
        ctx.slots.inject('conversation.session.header.actions', () => ctx.slots.register({
          name: 'conversation.session.header.actions',
          id: 'rd-agent-team-board',
          order: 40,
          locale: 'rdAgentTeamBoard',
          inject: sessionId => ({
            openBoard: () => ctx.sidebarRight.openTabIn(sessionId, BOARD_TAB_KIND),
            loadBoard: signal => loadBoardForSession(ctx, sessionId, signal),
          }),
        }, BoardHeaderButton))
      },
      __rdAgentTeamTest: {
        parseTeamRunLedger,
        loadBoardForSession,
        buildBoardSrcdoc,
        boardLabels,
      },
    }
  },
})
