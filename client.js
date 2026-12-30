window.__ModuleLoader__.load({
  id: 'dsh-rd-agent-team',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const legacyNodeDefaults = {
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
      agentPreset: '',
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
        sharedLedger: '启用共享运行账本（结构化 events.jsonl + 自动生成只读 team-run.md）',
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
        agentPresetLabel: 'Agent Preset（可选 · 角色权限预设）',
        agentPresetHint: '留空继承父会话预设；仅当宿主 tool-subagent 配置了 allowedAgentPresets 时生效',
        agentPresetAllowed: '✓ 已在宿主 allowedAgentPresets 白名单中',
        agentPresetSoftWarn: 'ℹ️ 宿主尚未开放 allowedAgentPresets（软提示：派发时自动省略该参数，不阻塞运行）',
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
        sharedLedger: 'Enable shared run ledger (structured events.jsonl + read-only team-run.md)',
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
        agentPresetLabel: 'Agent Preset (optional · capability preset)',
        agentPresetHint: 'Leave blank to inherit parent preset; active when host tool-subagent sets allowedAgentPresets',
        agentPresetAllowed: '✓ Allowed by host allowedAgentPresets',
        agentPresetSoftWarn: 'ℹ️ Host allowedAgentPresets is not configured yet (soft hint: omitted at dispatch without blocking)',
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
          agentPreset: String(raw.agentPreset ?? '').trim(),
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
          agentPreset: '',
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
    let boardHtmlPromise = null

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
            presetPolicy: data.presetPolicy || null,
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
        presetPolicy: state?.presetPolicy || null,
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
        if (state?.statuses || state?.allowlist || state?.presetPolicy) {
          setValidation(old => ({
            statuses: state.statuses || old.statuses,
            allowlist: state.allowlist || old.allowlist,
            presetPolicy: state.presetPolicy || old.presetPolicy,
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
            setValidation(old => ({
              statuses: data.statuses || {},
              allowlist: data.allowlist || null,
              presetPolicy: data.presetPolicy || old.presetPolicy || null,
              error: '',
            }))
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
          nodeField(node, 'agentPreset', t('agentPresetLabel'), t('agentPresetHint'), { list: 'rd-agent-team-presets' }),
          node.agentPreset
            ? h('div', {
              key: `${node.id}:presetStatus`,
              style: {
                marginTop: 4,
                fontSize: 12,
                color: statusItem?.presetAllowed === true ? '#2e7d32' : 'var(--dsw-alias-label-secondary)',
              },
            }, statusItem?.presetAllowed === true ? t('agentPresetAllowed') : t('agentPresetSoftWarn'))
            : null,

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
      const presetChoices = Array.isArray(validation.presetPolicy?.availablePresets)
        ? validation.presetPolicy.availablePresets
        : (Array.isArray(validation.presetPolicy?.allowedAgentPresets) ? validation.presetPolicy.allowedAgentPresets : [])
      const presetOptions = presetChoices.map(id => h('option', { key: id, value: id }, id))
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
      h('datalist', { id: 'rd-agent-team-presets' }, ...presetOptions),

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
    "openBoardRunning": "团队正在运行 · 点击查看看板",
    "guideTitle": "团队看板",
    "guideDescription": "查看角色协作、任务、产物与门禁",
    "loading": "正在读取运行账本…",
    "noLedger": "未找到运行账本",
    "noLedgerHint": "请先运行一次 rd-agent-team，或在插件配置中检查账本目录。",
    "currentWorkspace": "当前工作区",
    "latestRun": "最近一次运行",
    "noRecentRun": "未在其他工作区发现运行账本",
    "boardLoadFailed": "看板加载失败：{error}",
    "retry": "重试",
    "refreshFailed": "刷新失败：{error}",
    "refresh": "刷新",
    "openInBrowser": "在浏览器打开",
    "openingInBrowser": "正在打开…",
    "openedInBrowser": "已在浏览器打开",
    "openBrowserCopied": "无图形界面，已复制预览地址",
    "openBrowserManual": "请手动打开：{target}",
    "openBrowserFailed": "打开失败：{error}",
    "selectRun": "切换运行记录",
    "latestOption": "最新",
    "currentSessionBadge": "本会话",
    "syncedAt": "同步于 {time}",
    "enableTeam": "开启 Agent Teams",
    "enablingTeam": "正在开启…",
    "teamEnabled": "已开启 Agent Teams",
    "enableTeamFailed": "开启失败：{error}",
    "capacity": "并发 {running}/{limit}",
    "teamDisabledHint": "当前会话尚未开启原生 Agent Teams。开启后可实时同步共享任务板与成员状态。"
  },
  "en": {
    "tabTitle": "Team board",
    "headerButton": "Board",
    "openBoard": "Open team board in sidebar",
    "openBoardLive": "New run available · open the team board",
    "openBoardRunning": "Team is running · click to view board",
    "guideTitle": "Team board",
    "guideDescription": "Roles, tasks, artifacts, and gates",
    "loading": "Reading the run ledger…",
    "noLedger": "No run ledger found",
    "noLedgerHint": "Run rd-agent-team once, or check the ledger directory in plugin settings.",
    "currentWorkspace": "Current workspace",
    "latestRun": "Latest run",
    "noRecentRun": "No run ledger found in other workspaces",
    "boardLoadFailed": "Failed to load board: {error}",
    "retry": "Retry",
    "refreshFailed": "Refresh failed: {error}",
    "refresh": "Refresh",
    "openInBrowser": "Open in browser",
    "openingInBrowser": "Opening…",
    "openedInBrowser": "Opened in browser",
    "openBrowserCopied": "No GUI browser; preview URL copied",
    "openBrowserManual": "Open manually: {target}",
    "openBrowserFailed": "Failed: {error}",
    "selectRun": "Switch run",
    "latestOption": "Latest",
    "currentSessionBadge": "This session",
    "syncedAt": "Synced {time}",
    "enableTeam": "Enable Agent Teams",
    "enablingTeam": "Enabling…",
    "teamEnabled": "Agent Teams enabled",
    "enableTeamFailed": "Enable failed: {error}",
    "capacity": "Slots {running}/{limit}",
    "teamDisabledHint": "Native Agent Teams is off for this session. Enable it for live shared tasks and teammate status."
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
  const isMeaningfulSection = (lines) => {
    const bodyLines = (Array.isArray(lines) ? lines : [])
      .map((line) => String(line).trim())
      .filter((line) => line && !/^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/.test(line) && !/^<!--.*-->$/.test(line));
    if (!bodyLines.length) return false;
    return bodyLines.some((line) => !/^\|?\s*(暂无|—|-|无|待执行)\s*(\|\s*(暂无|—|-|无|待执行)\s*)*\|?$/.test(line));
  };
  const presentSections = requiredSections.filter((keyword) => isMeaningfulSection(sectionBy(keyword))).length;
  const evidencePct = Math.round((presentSections / requiredSections.length) * 100);
  const runStatus = tasks.some((task) => task.status === 'running')
    ? 'running'
    : tasks.some((task) => task.status === 'gate')
      ? 'gate'
      : (tasks.length && tasks.every((task) => task.status === 'done'))
        ? 'done'
        : 'queued';
  const events = [];
  for (const item of evidence) {
    events.push({
      time: item.time || '',
      kind: '证据',
      tone: 'acid',
      text: [item.check, item.result].filter(Boolean).join(' · '),
    });
  }
  for (const item of handoffs) {
    events.push({
      time: item.time || '',
      kind: '交接',
      tone: 'cyan',
      text: `${item.from} → ${item.to}${item.label ? `：${item.label}` : ''}`,
    });
  }
  for (const item of replans) {
    events.push({
      time: item.time || '',
      kind: '重规划',
      tone: 'amber',
      text: [item.trigger, item.change].filter(Boolean).join(' · '),
    });
  }
  events.sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')));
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
      presentSections,
      totalSections: requiredSections.length,
      mtime: options.mtime || '',
      runStatus,
    },
    protocol,
    agents,
    tasks,
    gates,
    handoffs,
    replans,
    evidence,
    summaries,
    events,
    runs: Array.isArray(options.runs) ? options.runs : [],
    telemetry: null,
  };
}

function formatShortClock(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function formatElapsedMs(ms) {
  if (!Number.isFinite(ms) || ms < 0) return '';
  const sec = Math.round(ms / 1000);
  if (sec < 60) return `${sec}s`;
  const min = Math.floor(sec / 60);
  const rem = sec % 60;
  if (min < 60) return rem ? `${min}m ${rem}s` : `${min}m`;
  const hr = Math.floor(min / 60);
  const remMin = min % 60;
  return remMin ? `${hr}h ${remMin}m` : `${hr}h`;
}

function parseStructuredRunBundle(body, options = {}) {
  const runMeta = (body && body.runMeta && typeof body.runMeta === 'object') ? body.runMeta : {};
  const rawEvents = Array.isArray(body && body.events) ? body.events.filter(Boolean) : [];
  const fallbackData = body && body.text ? parseTeamRunLedger(body.text, options) : null;
  const config = options.config || {};
  const configuredNodes = Array.isArray(options.nodes)
    ? options.nodes
    : (Array.isArray(runMeta.nodeSnapshot) ? runMeta.nodeSnapshot : null);

  const artifactsByTask = new Map();
  const handoffs = [];
  const replans = [];
  const evidence = [];
  const gatesByKey = new Map();
  const observedTasks = new Map();
  const taskTimings = new Map();
  const events = [];
  let latestScopeCheck = null;

  const touchTiming = (taskId, status, ts) => {
    const id = String(taskId || '').trim();
    if (!id) return;
    const prev = taskTimings.get(id) || { firstAt: ts || '', startedAt: '', completedAt: '', updatedAt: ts || '' };
    if (!prev.firstAt && ts) prev.firstAt = ts;
    if (ts) prev.updatedAt = ts;
    const s = String(status || '').toLowerCase();
    if ((s === 'in_progress' || s === 'running') && !prev.startedAt && ts) prev.startedAt = ts;
    if ((s === 'completed' || s === 'done') && ts) {
      if (!prev.startedAt) prev.startedAt = prev.firstAt || ts;
      prev.completedAt = ts;
    }
    if (s === 'pending' || s === 'in_progress' || s === 'running') {
      if (s !== 'completed' && s !== 'done') prev.completedAt = '';
    }
    taskTimings.set(id, prev);
  };

  for (const evt of rawEvents) {
    const ts = typeof evt.ts === 'string' ? evt.ts : '';
    const clock = formatShortClock(ts);
    const actor = String(evt.actor || 'lead');
    const taskId = typeof evt.taskId === 'string' ? evt.taskId.trim() : '';
    const p = (evt.payload && typeof evt.payload === 'object') ? evt.payload : {};

    if (evt.type === 'run_started') {
      events.push({ time: clock, kind: '系统', tone: 'cyan', taskId: '', text: `启动运行：${p.mission || runMeta.mission || body.runId || ''}` });
    } else if (evt.type === 'task_state' && taskId) {
      touchTiming(taskId, p.status, ts);
      const prev = observedTasks.get(taskId) || { id: taskId };
      observedTasks.set(taskId, {
        ...prev,
        id: taskId,
        revision: typeof p.revision === 'number' ? p.revision : prev.revision,
        title: p.subject || prev.title || taskId,
        subject: p.description || p.subject || prev.subject || taskId,
        description: p.description || prev.description || '',
        owner: p.owner !== undefined ? p.owner : (prev.owner || ''),
        status: mapNativeTaskStatus(p.status || 'pending'),
        blockedBy: Array.isArray(p.blockedBy) ? p.blockedBy : (prev.blockedBy || []),
        writeScopes: Array.isArray(p.writeScopes) ? p.writeScopes : (prev.writeScopes || []),
      });
      events.push({ time: clock, kind: '交接', tone: 'cyan', taskId, text: `${taskId} 状态更新 → ${p.status || 'pending'}${p.owner ? ` (${p.owner})` : ''}` });
    } else if (evt.type === 'artifact') {
      const art = {
        name: p.name || p.kind || p.path || '产物',
        path: p.path || p.pathOrRef || '',
        status: ['done', 'draft', 'pending'].includes(p.status) ? p.status : 'done',
        summary: p.summary || '',
      };
      if (taskId) {
        if (!artifactsByTask.has(taskId)) artifactsByTask.set(taskId, []);
        const list = artifactsByTask.get(taskId);
        const idx = list.findIndex((a) => (art.path && a.path === art.path) || (!art.path && a.name === art.name));
        if (idx >= 0) list[idx] = art;
        else list.push(art);
        if (!taskTimings.has(taskId)) touchTiming(taskId, 'in_progress', ts);
      }
      events.push({ time: clock, kind: '产物', tone: 'cyan', taskId, text: `${actor}${taskId ? ` [${taskId}]` : ''} 交付产物：${art.name}${art.path ? ` (${art.path})` : ''}` });
    } else if (evt.type === 'evidence') {
      const resText = [p.result, typeof p.exitCode === 'number' ? `exit=${p.exitCode}` : '', p.summary].filter(Boolean).join(' · ');
      evidence.push({
        time: clock,
        taskId,
        actor,
        check: p.command || '检查',
        result: resText || p.result || 'pass',
        artifact: p.artifactPath || '—',
      });
      if (taskId && !taskTimings.has(taskId)) touchTiming(taskId, 'in_progress', ts);
      events.push({ time: clock, kind: '证据', tone: 'acid', taskId, text: `${taskId ? `[${taskId}] ` : ''}${p.command || '检查'} · ${resText}` });
    } else if (evt.type === 'handoff') {
      const targets = Array.isArray(p.to) ? p.to : String(p.to || '').split(/[,，;\s]+/).filter(Boolean);
      for (const to of (targets.length ? targets : ['lead'])) {
        handoffs.push({
          from: actor,
          to,
          time: clock,
          task: taskId,
          label: p.summary || '',
          actionNeeded: p.actionNeeded || '',
          status: 'done',
        });
      }
      events.push({ time: clock, kind: '交接', tone: 'cyan', taskId, text: `${actor} → ${(targets.length ? targets : ['lead']).join(', ')}${taskId ? ` [${taskId}]` : ''}：${p.summary || ''}` });
    } else if (evt.type === 'gate') {
      const key = p.gateId || (taskId ? `gate:${taskId}` : evt.id || `gate-${gatesByKey.size + 1}`);
      const status = (p.result === 'pass' || p.result === 'conditional') ? 'pass' : (p.result === 'fail' || p.result === 'blocked') ? 'fail' : 'pending';
      const detailParts = [];
      if (taskId) detailParts.push(`任务：${taskId}`);
      if (p.owner) detailParts.push(`负责：${p.owner}`);
      if (p.summary) detailParts.push(p.summary);
      detailParts.push(`复核：${actor}`);
      if (p.waiverReason) detailParts.push(`豁免：${p.waiverReason}`);
      gatesByKey.set(key, {
        name: key,
        taskId,
        reviewer: actor,
        owner: p.owner || '',
        detail: detailParts.join(' · '),
        status,
      });
      events.push({ time: clock, kind: '门禁', tone: status === 'fail' ? 'amber' : 'magenta', taskId, text: `${key} (${p.result || status}) · 复核人 ${actor}：${p.summary || ''}` });
    } else if (evt.type === 'replan') {
      replans.push({
        time: clock,
        trigger: p.trigger || '',
        change: p.changes || '',
        reason: p.reason || '',
        confirmed: p.userConfirmed === true ? '已确认' : p.userConfirmed === false ? '内部调整' : String(p.userConfirmed || '—'),
      });
      events.push({ time: clock, kind: '重规划', tone: 'amber', taskId: (Array.isArray(p.affectedTaskIds) && p.affectedTaskIds[0]) || '', text: `${p.trigger || '重规划'} · ${p.changes || ''}` });
    } else if (evt.type === 'scope_check') {
      latestScopeCheck = {
        time: clock,
        actor,
        taskId,
        clean: Boolean(p.clean),
        gitAvailable: p.gitAvailable !== false,
        changedFiles: Array.isArray(p.changedFiles) ? p.changedFiles : [],
        declaredScopes: Array.isArray(p.declaredScopes) ? p.declaredScopes : [],
        outOfScopeFiles: Array.isArray(p.outOfScopeFiles) ? p.outOfScopeFiles : [],
        summary: p.summary || '',
      };
      events.push({ time: clock, kind: '门禁', tone: latestScopeCheck.clean ? 'acid' : 'amber', taskId, text: `范围核验：${latestScopeCheck.summary}` });
    } else if (evt.type === 'run_finished') {
      events.push({ time: clock, kind: '系统', tone: p.status === 'completed' ? 'acid' : 'amber', taskId: '', text: `运行结束 (${p.status || 'completed'})：${p.summary || ''}` });
    }
  }

  const snapTasks = Array.isArray(runMeta.finalTasksSnapshot) && runMeta.finalTasksSnapshot.length
    ? runMeta.finalTasksSnapshot
    : (Array.isArray(runMeta.latestTasksSnapshot) && runMeta.latestTasksSnapshot.length ? runMeta.latestTasksSnapshot : []);

  let tasks = [];
  if (snapTasks.length) {
    tasks = snapTasks.filter((t) => t && t.status !== 'deleted').map((t) => ({
      id: String(t.id),
      revision: t.revision,
      title: t.subject || t.title || String(t.id),
      subject: (t.description || t.subject || '').split(/\r?\n/)[0] || String(t.id),
      description: t.description || '',
      owner: t.ownerName || t.owner || '',
      status: mapNativeTaskStatus(t.status),
      blockedBy: Array.isArray(t.blockedBy) ? t.blockedBy : [],
      writeScopes: Array.isArray(t.writeScopes) ? t.writeScopes : [],
      writeScopeWarnings: Array.isArray(t.writeScopeWarnings) ? t.writeScopeWarnings : [],
      artifacts: artifactsByTask.get(String(t.id)) || [],
    }));
  } else if (observedTasks.size) {
    tasks = [...observedTasks.values()].map((t) => ({
      ...t,
      artifacts: artifactsByTask.get(t.id) || [],
    }));
  } else if (fallbackData && fallbackData.tasks.length) {
    tasks = fallbackData.tasks.map((t) => ({
      ...t,
      artifacts: artifactsByTask.get(t.id) || t.artifacts || [],
    }));
  }

  for (const [artTaskId, list] of artifactsByTask.entries()) {
    if (!tasks.some((t) => t.id === artTaskId)) {
      tasks.push({
        id: artTaskId,
        title: artTaskId,
        subject: list[0]?.summary || artTaskId,
        owner: '',
        status: 'running',
        blockedBy: [],
        writeScopes: [],
        artifacts: list,
      });
    }
  }

  for (const g of gatesByKey.values()) {
    if (g.taskId && g.status === 'fail') {
      const target = tasks.find((t) => t.id === g.taskId);
      if (target && target.status !== 'done') target.status = 'gate';
    }
  }

  const runStartMs = runMeta.startedAt ? Date.parse(runMeta.startedAt) : (rawEvents[0]?.ts ? Date.parse(rawEvents[0].ts) : NaN);
  const lastEventMs = rawEvents.length && rawEvents[rawEvents.length - 1]?.ts ? Date.parse(rawEvents[rawEvents.length - 1].ts) : NaN;
  const runEndMs = runMeta.finishedAt
    ? Date.parse(runMeta.finishedAt)
    : (runMeta.status === 'running' ? Math.max(Date.now(), Number.isFinite(lastEventMs) ? lastEventMs : 0) : lastEventMs);
  const spanMs = (Number.isFinite(runStartMs) && Number.isFinite(runEndMs) && runEndMs > runStartMs) ? (runEndMs - runStartMs) : 0;
  const elapsedText = spanMs >= 1000 ? formatElapsedMs(spanMs) : '';
  let hasRealTimestamps = false;

  tasks.forEach((task, idx) => {
    const timing = taskTimings.get(task.id);
    const tStart = timing?.startedAt ? Date.parse(timing.startedAt) : (timing?.firstAt ? Date.parse(timing.firstAt) : NaN);
    const tEnd = timing?.completedAt
      ? Date.parse(timing.completedAt)
      : (task.status === 'running' && Number.isFinite(runEndMs) ? runEndMs : (timing?.updatedAt ? Date.parse(timing.updatedAt) : NaN));
    if (spanMs >= 1000 && Number.isFinite(tStart)) {
      hasRealTimestamps = true;
      const sPct = Math.max(0, Math.min(92, Math.round(((tStart - runStartMs) / spanMs) * 100)));
      const ePct = Number.isFinite(tEnd) && tEnd >= tStart
        ? Math.max(sPct + 8, Math.min(100, Math.round(((tEnd - runStartMs) / spanMs) * 100)))
        : Math.min(100, sPct + 20);
      task.start = sPct;
      task.end = ePct;
      task.startedAt = timing.startedAt || timing.firstAt || '';
      task.completedAt = timing.completedAt || '';
      if (Number.isFinite(tEnd) && tEnd >= tStart) task.durationText = formatElapsedMs(tEnd - tStart);
    } else {
      const total = Math.max(1, tasks.length);
      task.start = Math.round((idx / total) * 100);
      task.end = Math.round(((idx + 1) / total) * 100);
    }
    task.progress = task.status === 'done' ? 100 : task.status === 'running' ? 60 : task.status === 'gate' ? 80 : 0;
  });

  const agents = [];
  const seenHandles = new Set();
  if (Array.isArray(configuredNodes) && configuredNodes.length) {
    for (const node of configuredNodes) {
      if (!node || node.enabled === false) continue;
      const handle = String(node.id || node.name || '').trim();
      if (!handle || seenHandles.has(handle)) continue;
      seenHandles.add(handle);
      const owned = tasks.filter((t) => t.owner === handle || (node.name && t.owner === node.name));
      let status = owned.length ? 'queued' : 'idle';
      if (owned.some((t) => t.status === 'running')) status = 'running';
      else if (owned.some((t) => t.status === 'gate')) status = 'gate';
      else if (owned.length && owned.every((t) => t.status === 'done')) status = 'done';
      const load = owned.length ? Math.min(1, owned.reduce((s, t) => s + Number(t.progress || 0), 0) / owned.length / 100) : 0;
      agents.push({
        id: handle,
        name: node.name || handle,
        code: ledgerInitials(handle, node.name || handle),
        handle,
        taskId: owned[0]?.id || '',
        skill: node.skill || '',
        agentPreset: node.agentPreset || '',
        status,
        load,
      });
    }
  }
  for (const t of tasks) {
    if (!t.owner || seenHandles.has(t.owner) || t.owner === 'lead') continue;
    seenHandles.add(t.owner);
    const owned = tasks.filter((x) => x.owner === t.owner);
    agents.push({
      id: t.owner,
      name: t.owner,
      code: ledgerInitials(t.owner, t.owner),
      handle: t.owner,
      taskId: owned[0]?.id || '',
      skill: '',
      agentPreset: '',
      status: owned.some((x) => x.status === 'running') ? 'running' : (owned.every((x) => x.status === 'done') ? 'done' : 'queued'),
      load: owned.every((x) => x.status === 'done') ? 1 : 0.4,
    });
  }

  const gates = [...gatesByKey.values()];
  if (latestScopeCheck) {
    gates.push({
      name: '写入范围 Git 核验',
      taskId: latestScopeCheck.taskId || '',
      detail: latestScopeCheck.summary,
      status: latestScopeCheck.clean ? 'pass' : 'pending',
    });
  }

  const summaries = { ...(fallbackData?.summaries || {}) };
  for (const t of tasks) {
    if (!summaries[t.id]) {
      const artSummary = (t.artifacts || []).map((a) => a.summary).filter(Boolean).join('；');
      if (artSummary) summaries[t.id] = artSummary;
    }
  }

  const dimensions = [
    Boolean(runMeta.mission || body.runId),
    tasks.length > 0,
    agents.length > 0,
    handoffs.length > 0,
    true,
    gates.length > 0,
    evidence.length > 0,
    Object.keys(summaries).length > 0 || Boolean(runMeta.summary),
  ];
  const presentSections = dimensions.filter(Boolean).length;
  const evidencePct = Math.round((presentSections / dimensions.length) * 100);

  const runStatus = runMeta.status === 'completed' || (tasks.length && tasks.every((t) => t.status === 'done'))
    ? 'done'
    : tasks.some((t) => t.status === 'running')
      ? 'running'
      : tasks.some((t) => t.status === 'gate')
        ? 'gate'
        : 'queued';

  return {
    meta: {
      run: body.runId || runMeta.runId || '',
      rootSessionId: runMeta.rootSessionId || '',
      structured: true,
      mission: runMeta.mission || fallbackData?.meta?.mission || body.runId || '',
      branch: runMeta.branch || fallbackData?.meta?.branch || '',
      commit: runMeta.commit || fallbackData?.meta?.commit || '',
      protocol: 'v0.9.0',
      mode: String(runMeta.mode || 'native-team').toUpperCase(),
      ledger: body.eventsPath || body.ledgerPath || '',
      snapshotLedger: body.ledgerPath || '',
      source: '结构化日志',
      evidencePct,
      presentSections,
      totalSections: dimensions.length,
      mtime: body.mtime || runMeta.updatedAt || '',
      elapsedText,
      hasRealTimestamps,
      runStatus,
      finalSummary: runMeta.summary || '',
    },
    protocol: {
      teamMode: config.requireNativeTeam === false ? 'DEGRADED' : 'STRICT',
      maxParallel: Number(config.maxParallel) || 4,
      ledger: config.sharedLedger !== false,
      peerReview: config.peerReview !== false,
      replan: config.dynamicReplan !== false,
      verificationGate: config.verificationGate !== false,
      retryLimit: 2,
    },
    agents,
    tasks,
    gates,
    handoffs,
    replans,
    evidence,
    summaries,
    events,
    scopeCheck: latestScopeCheck,
    runs: Array.isArray(body.runs) ? body.runs : [],
    telemetry: null,
  };
}

async function loadBoardForSession(ctx, sessionId, signal, options = {}) {
  const runId = typeof options === 'string' ? options : (options && options.runId ? String(options.runId) : '');
  const query = `sessionId=${encodeURIComponent(String(sessionId || ''))}${runId ? `&runId=${encodeURIComponent(runId)}` : ''}`;
  const response = await fetch(`/_rd-agent-team/current-run?${query}`, { signal: signal || undefined });
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('插件路由尚未加载，请重启 DSH NEXT 后重试');
    }
    let message = `读取运行账本失败：HTTP ${response.status}`;
    try {
      const body = await response.json();
      if (body && body.error) message = body.error;
    } catch {}
    throw new Error(message);
  }
  const body = await response.json();
  if (!body || !body.ok) {
    const err = new Error((body && body.error) || '暂无运行账本');
    if (body && Array.isArray(body.runs)) err.runs = body.runs;
    throw err;
  }
  const isStructured = Boolean(body.structured && (body.runMeta || (Array.isArray(body.events) && body.events.length)));
  if (!isStructured && !body.text) {
    throw new Error('暂无运行账本');
  }
  let configValue = body.config && typeof body.config === 'object' ? body.config : null;
  if (!configValue) {
    configValue = {};
    try {
      const cfgResponse = await fetch('/_rd-agent-team/config', { signal: signal || undefined });
      if (cfgResponse.ok) {
        const payload = await cfgResponse.json();
        if (payload && payload.value) configValue = payload.value;
      }
    } catch {}
  }
  const parseOpts = {
    runId: body.runId,
    ledgerPath: body.ledgerPath,
    mtime: body.mtime,
    runs: body.runs,
    nodes: Array.isArray(configValue.nodes) ? configValue.nodes : undefined,
    config: configValue,
  };
  const data = isStructured
    ? parseStructuredRunBundle(body, parseOpts)
    : parseTeamRunLedger(body.text, parseOpts);
  if (body.runtime && typeof body.runtime === 'object') data.runtime = body.runtime;
  return data;
}

const nativeBridge = {
  sessionsSvc: null,
  agentTeamsRemote: null,
  getSnapshot(sessionId) {
    if (!sessionId || !this.sessionsSvc || !this.sessionsSvc.list || typeof this.sessionsSvc.list.getSnapshot !== 'function') {
      return { available: false, team: null, subagents: [] };
    }
    try {
      const snap = this.sessionsSvc.list.getSnapshot();
      const bySession = snap && snap.projectionsBySession ? snap.projectionsBySession : {};
      const entry = bySession[sessionId];
      const values = entry && entry.values ? entry.values : {};
      const team = values.agentTeam || null;
      const catalog = values.subagentCatalog;
      const entries = Array.isArray(catalog && catalog.entries) ? catalog.entries : [];
      const subagents = entries.map((item) => ({
        sessionId: item.childSessionId || item.sessionId || '',
        parentSessionId: sessionId,
        name: item.name || '',
        label: item.label || item.name || '',
        mode: item.mode || 'spawn',
        activity: item.activity || 'inactive',
      })).filter((item) => Boolean(item.sessionId));
      return {
        available: true,
        team,
        subagents,
        canEnableTeam: Boolean(this.agentTeamsRemote && typeof this.agentTeamsRemote.setEnabled === 'function'),
      };
    } catch {
      return { available: false, team: null, subagents: [], canEnableTeam: false };
    }
  },
  subscribe(listener) {
    if (!this.sessionsSvc || !this.sessionsSvc.list || typeof this.sessionsSvc.list.subscribe !== 'function') {
      return () => {};
    }
    try {
      return this.sessionsSvc.list.subscribe(listener) || (() => {});
    } catch {
      return () => {};
    }
  },
  async enableTeam(sessionId) {
    if (!this.agentTeamsRemote || typeof this.agentTeamsRemote.setEnabled !== 'function') {
      throw new Error('当前环境不支持远程开启 Agent Teams');
    }
    const res = await this.agentTeamsRemote.setEnabled(sessionId, true);
    if (res && res.ok === false) {
      throw new Error((res.error && res.error.message) || '开启失败');
    }
    return true;
  },
};

function detectHostTheme() {
  try {
    const docEl = typeof document !== 'undefined' ? document.documentElement : null;
    if (docEl) {
      const attr = String(docEl.getAttribute('data-theme') || docEl.getAttribute('data-color-mode') || '').toLowerCase();
      if (attr.includes('dark')) return 'dark';
      if (attr.includes('light')) return 'light';
      if (docEl.classList && docEl.classList.contains('dark')) return 'dark';
      if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
        const bg = window.getComputedStyle(document.body || docEl).backgroundColor || '';
        const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        if (m) {
          const lum = (Number(m[1]) * 0.299 + Number(m[2]) * 0.587 + Number(m[3]) * 0.114);
          return lum < 128 ? 'dark' : 'light';
        }
      }
    }
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {}
  return 'light';
}

function mapNativeTaskStatus(status) {
  if (status === 'completed') return 'done';
  if (status === 'in_progress') return 'running';
  return 'queued';
}

function mergeNativeProjections(baseData, nativeSnap, runtimeInfo, options = {}) {
  const hasNative = Boolean(nativeSnap && nativeSnap.available);
  const team = hasNative ? nativeSnap.team : null;
  const subagents = hasNative && Array.isArray(nativeSnap.subagents) ? nativeSnap.subagents : [];
  const nativeTasks = Array.isArray(team && team.tasks) ? team.tasks.filter((t) => t && t.status !== 'deleted') : [];
  const base = baseData ? { ...baseData } : null;

  if (!base && !nativeTasks.length && !subagents.length) return null;

  const runtime = runtimeInfo || (base && base.runtime) || {};
  const runningSubagents = subagents.filter((s) => s.activity === 'running').length;
  const capacity = runtime && runtime.capacity
    ? runtime.capacity
    : (runtime && typeof runtime.maxActiveSubagents === 'number'
      ? { running: runningSubagents, limit: runtime.maxActiveSubagents }
      : null);

  const data = base || {
    meta: {
      run: options.sessionId ? `live-${String(options.sessionId).slice(-6)}` : 'live',
      mission: '原生实时任务板',
      branch: '',
      commit: '',
      protocol: 'native',
      mode: 'NATIVE-TEAM',
      ledger: '',
      source: '原生投影',
      evidencePct: 0,
      presentSections: 0,
      totalSections: 8,
      runStatus: nativeTasks.some((t) => t.status === 'in_progress') ? 'running' : 'done',
    },
    protocol: {
      teamMode: 'NATIVE',
      maxParallel: capacity ? capacity.limit : 8,
      ledger: false,
      peerReview: true,
      replan: true,
      verificationGate: true,
      retryLimit: 2,
    },
    agents: [],
    tasks: [],
    gates: [],
    handoffs: [],
    replans: [],
    evidence: [],
    summaries: {},
    events: [],
    runs: [],
    telemetry: null,
  };

  // Overlay live native tasks when not viewing a historical archived run
  const overlayTasks = !options.isHistoricalRun && nativeTasks.length > 0;
  let mergedTasks = Array.isArray(data.tasks) ? data.tasks.map((t) => ({ ...t })) : [];
  if (overlayTasks) {
    const baseById = new Map(mergedTasks.map((t) => [t.id, t]));
    const total = nativeTasks.length || 1;
    mergedTasks = nativeTasks.map((nt, idx) => {
      const existing = baseById.get(nt.id) || {};
      const status = existing.status === 'gate' && nt.status === 'pending' ? 'gate' : mapNativeTaskStatus(nt.status);
      const start = typeof existing.start === 'number' ? existing.start : Math.round((idx / total) * 72);
      const end = typeof existing.end === 'number' ? existing.end : Math.min(100, start + Math.max(18, Math.round(68 / total)));
      const owner = nt.ownerName || existing.owner || '';
      return {
        ...existing,
        id: nt.id,
        revision: nt.revision,
        title: existing.title || nt.subject || nt.id,
        subject: nt.subject || existing.subject || '',
        description: nt.description || existing.description || '',
        owner,
        status,
        progress: status === 'done' ? 100 : status === 'running' ? (existing.progress && existing.progress < 100 ? existing.progress : 55) : 0,
        start,
        end,
        blockedBy: Array.isArray(nt.blockedBy) ? nt.blockedBy.slice() : (existing.blockedBy || []),
        writeScopes: Array.isArray(nt.writeScopes) ? nt.writeScopes.slice() : [],
        writeScopeWarnings: Array.isArray(nt.writeScopeWarnings) ? nt.writeScopeWarnings.slice() : [],
        ready: Boolean(nt.ready),
        artifacts: Array.isArray(existing.artifacts) ? existing.artifacts : [],
      };
    });
  }

  // Overlay live subagent catalog onto agents
  const mergedAgents = Array.isArray(data.agents) ? data.agents.map((a) => ({ ...a })) : [];
  const findSubagent = (agent) => subagents.find((s) =>
    (s.name && (s.name === agent.handle || s.name === agent.id)) ||
    (s.label && s.label === agent.name)
  );
  for (const agent of mergedAgents) {
    const match = findSubagent(agent);
    if (match) {
      agent.subagent = {
        sessionId: match.sessionId,
        parentSessionId: match.parentSessionId,
        mode: match.mode || 'spawn',
        activity: match.activity,
        name: match.name,
      };
      if (!options.isHistoricalRun) {
        if (match.activity === 'running') agent.status = 'running';
        else if (agent.status === 'idle') agent.status = 'queued';
      }
    }
  }
  for (const sub of subagents) {
    const already = mergedAgents.some((a) => a.subagent && a.subagent.sessionId === sub.sessionId);
    if (already) continue;
    const label = sub.name || sub.label || sub.sessionId.slice(0, 8);
    const code = String(label).replace(/[^A-Za-z0-9\u4e00-\u9fa5]/g, '').slice(0, 2).toUpperCase() || 'AG';
    const ownedTask = mergedTasks.find((t) => t.owner && (t.owner === sub.name || t.owner === label));
    mergedAgents.push({
      id: sub.name || sub.sessionId,
      name: sub.label && sub.label !== sub.name ? sub.label : label,
      code,
      handle: sub.name || sub.sessionId.slice(0, 8),
      taskId: ownedTask ? ownedTask.id : '',
      skill: '',
      status: sub.activity === 'running' ? 'running' : (ownedTask && ownedTask.status === 'done' ? 'done' : 'queued'),
      load: sub.activity === 'running' ? 0.6 : (ownedTask && ownedTask.status === 'done' ? 1 : 0),
      subagent: {
        sessionId: sub.sessionId,
        parentSessionId: sub.parentSessionId,
        mode: sub.mode || 'spawn',
        activity: sub.activity,
        name: sub.name,
      },
    });
  }

  const baseSource = (data.meta && data.meta.source) || '账本';
  const nextMeta = {
    ...(data.meta || {}),
    source: overlayTasks ? (base ? `${baseSource} + 原生实时` : '原生实时') : baseSource,
  };
  return {
    ...data,
    meta: nextMeta,
    agents: mergedAgents,
    tasks: mergedTasks,
    theme: options.theme || detectHostTheme(),
    embedded: Boolean(options.embedded),
    native: {
      available: hasNative,
      teamEnabled: team ? Boolean(team.enabled) : null,
      teamFailure: team && team.failure ? String(team.failure) : '',
      canEnableTeam: Boolean(nativeSnap && nativeSnap.canEnableTeam),
      capacity,
      maxDepth: typeof runtime.maxDepth === 'number' ? runtime.maxDepth : null,
      allowlist: runtime.allowlist || null,
      liveOverlay: overlayTasks,
      subagentCount: subagents.length,
    },
  };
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

async function fetchRecentRuns() {
  try {
    const response = await fetch('/_rd-agent-team/recent-runs');
    if (!response.ok) return null;
    const data = await response.json();
    return Array.isArray(data?.runs) ? data.runs : null;
  } catch (error) {
    return null;
  }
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

const seenRunsBySession = new Map();
function markRunSeen(sessionId, runId) {
  if (!sessionId || !runId) return;
  seenRunsBySession.set(sessionId, runId);
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(`rdat:seenRun:${sessionId}`, runId);
  } catch {}
}
function getSeenRun(sessionId) {
  if (!sessionId) return '';
  if (seenRunsBySession.has(sessionId)) return seenRunsBySession.get(sessionId);
  try {
    if (typeof localStorage !== 'undefined') {
      const val = localStorage.getItem(`rdat:seenRun:${sessionId}`) || '';
      if (val) seenRunsBySession.set(sessionId, val);
      return val;
    }
  } catch {}
  return '';
}

function formatSyncTime() {
  try {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  } catch {
    return '';
  }
}

function TeamBoardTab(props) {
  const loadBoard = props.loadBoard;
  const fetchBoardHtmlProp = props.fetchBoardHtml;
  const sessionId = props.sessionId || '';
  const openSubagent = props.openSubagent;
  const t = (key) => pluginCtx ? pluginCtx.locale.bind('rdAgentTeamBoard')(key) : key;
  const [template, setTemplate] = React.useState('');
  const [templateError, setTemplateError] = React.useState('');
  const [state, setState] = React.useState({ status: 'loading', data: null, serialized: '', error: '' });
  const [recentRuns, setRecentRuns] = React.useState(null);
  const [selectedRunId, setSelectedRunId] = React.useState('');
  const [workspaceRuns, setWorkspaceRuns] = React.useState([]);
  const [syncedAt, setSyncedAt] = React.useState('');
  const [openState, setOpenState] = React.useState({ status: 'idle', message: '' });
  const [teamActionState, setTeamActionState] = React.useState({ status: 'idle', message: '' });
  const [nativeVersion, setNativeVersion] = React.useState(0);
  const [tick, setTick] = React.useState(0);
  const loadRef = React.useRef(loadBoard);
  loadRef.current = loadBoard;
  const rawLedgerRef = React.useRef(null);
  const runtimeRef = React.useRef(null);
  const iframeRef = React.useRef(null);
  const initialSrcDocRef = React.useRef({ template: '', doc: '' });
  const latestDataRef = React.useRef({ data: null, error: '', syncedAt: '' });
  latestDataRef.current = { data: state.data, error: state.error, syncedAt };

  const pushUpdate = (payload) => {
    try {
      const win = iframeRef.current && iframeRef.current.contentWindow;
      if (win && typeof win.postMessage === 'function') {
        win.postMessage({ type: 'rdat:update', ...payload }, '*');
      }
    } catch {}
  };

  // Subscribe to native DSH session projections for instant updates
  React.useEffect(() => {
    const off = nativeBridge.subscribe(() => {
      setNativeVersion((v) => v + 1);
    });
    return () => { try { off(); } catch {} };
  }, [sessionId]);

  const computeMerged = (ledgerData, runtimeInfo, runIdOverride) => {
    const snap = nativeBridge.getSnapshot(sessionId);
    const merged = mergeNativeProjections(ledgerData, snap, runtimeInfo || runtimeRef.current, {
      sessionId,
      isHistoricalRun: Boolean(runIdOverride),
      theme: detectHostTheme(),
      embedded: true,
    });
    return merged;
  };

  // Immediately re-merge when native projection updates
  React.useEffect(() => {
    if (nativeVersion === 0) return;
    const merged = computeMerged(rawLedgerRef.current, runtimeRef.current, selectedRunId);
    if (!merged) return;
    const serialized = JSON.stringify(merged);
    setSyncedAt(formatSyncTime());
    setState((old) => {
      if (old.status === 'ready' && old.serialized === serialized && !old.error) return old;
      return { status: 'ready', data: merged, serialized, error: '' };
    });
  }, [nativeVersion, selectedRunId, sessionId]);

  React.useEffect(() => {
    let active = true;
    setTemplateError('');
    fetchBoardHtmlProp()
      .then((html) => { if (active) setTemplate(html); })
      .catch((error) => { if (active) setTemplateError(String(error?.message || error)); });
    fetchRecentRuns().then((runs) => { if (active) setRecentRuns(runs); });
    return () => { active = false; };
  }, [tick]);

  React.useEffect(() => {
    let active = true;
    let inFlight = false;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const signal = controller ? controller.signal : undefined;
    const load = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        const ledger = await loadRef.current(signal, selectedRunId || undefined);
        if (!active) return;
        rawLedgerRef.current = ledger;
        if (ledger && ledger.runtime) runtimeRef.current = ledger.runtime;
        const now = formatSyncTime();
        setSyncedAt(now);
        if (Array.isArray(ledger?.runs)) setWorkspaceRuns(ledger.runs);
        if (ledger?.meta?.run && !selectedRunId) markRunSeen(sessionId, ledger.meta.run);
        const merged = computeMerged(ledger, ledger?.runtime || runtimeRef.current, selectedRunId);
        const serialized = JSON.stringify(merged || null);
        setState((old) => {
          if (old.status === 'ready' && old.serialized === serialized && !old.error) return old;
          return { status: 'ready', data: merged, serialized, error: '' };
        });
      } catch (error) {
        if (!active) return;
        if (error && (error.name === 'AbortError' || signal?.aborted)) return;
        const message = String(error?.message || error || 'unknown error');
        if (error && Array.isArray(error.runs)) setWorkspaceRuns(error.runs);
        // Even if no ledger exists yet, show native live board if tasks or subagents exist
        const merged = computeMerged(null, runtimeRef.current, selectedRunId);
        if (merged) {
          const serialized = JSON.stringify(merged);
          setSyncedAt(formatSyncTime());
          setState((old) => {
            if (old.status === 'ready' && old.serialized === serialized && !old.error) return old;
            return { status: 'ready', data: merged, serialized, error: '' };
          });
          return;
        }
        setState((old) => old.status === 'ready'
          ? { ...old, error: message }
          : { status: 'error', data: null, serialized: '', error: message });
      } finally {
        inFlight = false;
      }
    };
    load();
    const timer = setInterval(load, 8000);
    return () => {
      active = false;
      clearInterval(timer);
      if (controller) controller.abort();
    };
  }, [tick, selectedRunId, sessionId]);

  React.useEffect(() => {
    if (state.status !== 'ready' || !state.data) return;
    if (!initialSrcDocRef.current.doc) return;
    pushUpdate({ data: state.data, syncError: state.error, syncedAt });
  }, [state.serialized, state.error, syncedAt]);

  React.useEffect(() => {
    if (openState.status !== 'ok' && openState.status !== 'error') return undefined;
    const timer = setTimeout(() => setOpenState({ status: 'idle', message: '' }), 2800);
    return () => clearTimeout(timer);
  }, [openState.status, openState.message]);

  React.useEffect(() => {
    if (teamActionState.status !== 'ok' && teamActionState.status !== 'error') return undefined;
    const timer = setTimeout(() => setTeamActionState({ status: 'idle', message: '' }), 3000);
    return () => clearTimeout(timer);
  }, [teamActionState.status, teamActionState.message]);

  const retry = () => setTick((value) => value + 1);
  const handleRunChange = (event) => {
    const nextRunId = event && event.target ? String(event.target.value || '') : '';
    setSelectedRunId(nextRunId);
  };
  const handleEnableTeam = async () => {
    setTeamActionState({ status: 'loading', message: t('enablingTeam') });
    try {
      await nativeBridge.enableTeam(sessionId);
      setTeamActionState({ status: 'ok', message: t('teamEnabled') });
      setNativeVersion((v) => v + 1);
    } catch (error) {
      const msg = String(error?.message || error || 'unknown error');
      setTeamActionState({ status: 'error', message: t('enableTeamFailed').replace('{error}', msg) });
    }
  };
  const handleOpenInBrowser = async () => {
    setOpenState({ status: 'opening', message: t('openingInBrowser') });
    try {
      const browserData = { ...(state.data || {}), embedded: false };
      const html = buildBoardSrcdoc(template, browserData);
      const response = await fetch('/_rd-agent-team/open-preview', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ html, sessionId, runId: state.data?.meta?.run || selectedRunId }),
      });
      let payload = null;
      try { payload = await response.json(); } catch {}
      if (!response.ok || (payload && payload.ok === false)) {
        throw new Error((payload && payload.error) || `HTTP ${response.status}`);
      }
      if (payload && payload.opened === false && payload.target) {
        let copied = false;
        try {
          if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(payload.target);
            copied = true;
          }
        } catch {}
        setOpenState({
          status: 'ok',
          message: copied ? t('openBrowserCopied') : t('openBrowserManual').replace('{target}', payload.target),
        });
      } else {
        setOpenState({ status: 'ok', message: t('openedInBrowser') });
      }
    } catch (error) {
      const msg = String(error?.message || error || 'unknown error');
      setOpenState({ status: 'error', message: t('openBrowserFailed').replace('{error}', msg) });
    }
  };

  // Listen for interactive actions posted from board.html iframe
  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return undefined;
    const onMessage = (ev) => {
      const frameWin = iframeRef.current && iframeRef.current.contentWindow;
      if (!frameWin || ev.source !== frameWin) return;
      const msg = ev && ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'rdat:openSubagent' && msg.childSessionId && typeof openSubagent === 'function') {
        try { openSubagent(msg.parentSessionId || sessionId, msg.childSessionId, msg.mode || 'spawn'); } catch {}
      } else if (msg.type === 'rdat:enableTeam') {
        handleEnableTeam();
      } else if (msg.type === 'rdat:refresh') {
        retry();
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [sessionId, openSubagent]);

  const snapNow = nativeBridge.getSnapshot(sessionId);
  const capNow = state.data && state.data.native && state.data.native.capacity;
  const teamDisabled = snapNow.available && snapNow.team && snapNow.team.enabled === false;
  const wrapStyle = { position: 'relative', display: 'flex', flexDirection: 'column', width: '100%', height: '100%', minHeight: 0, background: 'var(--dsw-alias-bg-layer-1, #f8f9fa)', color: 'var(--dsw-alias-label-primary, #202124)' };
  const stateStyle = { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, flex: 1, padding: 24, textAlign: 'center', font: 'inherit', color: 'var(--dsw-alias-label-secondary, #5f6368)', background: 'var(--dsw-alias-bg-layer-1, #f8f9fa)' };
  const buttonStyle = { padding: '4px 10px', border: '1px solid var(--dsw-alias-border-l2, #dadce0)', borderRadius: 999, background: 'var(--dsw-alias-bg-layer-2, #fff)', color: 'var(--dsw-alias-label-primary, #202124)', font: 'inherit', fontSize: 11.5, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap' };
  const primaryButtonStyle = { ...buttonStyle, borderColor: '#1a73e8', background: '#1a73e8', color: '#fff' };

  if (templateError) {
    return h('div', { style: wrapStyle }, h('div', { style: stateStyle },
      h('div', { style: { fontSize: 14, fontWeight: 600, color: 'var(--dsw-alias-label-primary, #202124)' } }, t('boardLoadFailed').replace('{error}', templateError)),
      h('button', { type: 'button', onClick: retry, style: buttonStyle }, t('retry'))));
  }
  if (state.status === 'loading') {
    return h('div', { style: wrapStyle }, h('div', { style: stateStyle }, h('div', { style: { fontSize: 13 } }, t('loading'))));
  }
  if (state.status === 'error') {
    const runInfo = recentRuns && recentRuns[0];
    return h('div', { style: wrapStyle }, h('div', { style: stateStyle },
      h('div', { style: { fontSize: 14, fontWeight: 600, color: 'var(--dsw-alias-label-primary, #202124)' } }, t('noLedger')),
      h('div', { style: { fontSize: 12, maxWidth: 420, lineHeight: 1.6 } }, teamDisabled ? t('teamDisabledHint') : (state.error || t('noLedgerHint'))),
      teamDisabled && snapNow.canEnableTeam ? h('button', { type: 'button', onClick: handleEnableTeam, disabled: teamActionState.status === 'loading', style: { ...primaryButtonStyle, marginTop: 6 } }, teamActionState.status === 'loading' ? teamActionState.message : t('enableTeam')) : null,
      teamActionState.message && teamActionState.status !== 'idle' ? h('div', { style: { fontSize: 11, color: teamActionState.status === 'error' ? '#d93025' : '#1e8e3e' } }, teamActionState.message) : null,
      runInfo ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: 5, marginTop: 12, padding: 12, borderRadius: 12, border: '1px solid var(--dsw-alias-border-l2, #dadce0)', background: 'var(--dsw-alias-bg-layer-2, #fff)', maxWidth: 420, textAlign: 'left' } },
        h('div', { style: { fontSize: 11, fontWeight: 600, color: 'var(--dsw-alias-label-primary, #202124)' } }, `${t('latestRun')}：`),
        h('div', { style: { fontSize: 11.5, lineHeight: 1.5, color: 'var(--dsw-alias-label-primary, #202124)' } }, runInfo.mission || runInfo.runId),
        h('div', { style: { fontSize: 10.5, color: 'var(--dsw-alias-label-tertiary, #80868b)', wordBreak: 'break-all' } }, runInfo.workspace),
        h('div', { style: { fontSize: 10.5, color: 'var(--dsw-alias-label-tertiary, #80868b)' } }, runInfo.mtime)) : null,
      h('button', { type: 'button', onClick: retry, style: { ...buttonStyle, marginTop: 12 } }, t('retry'))));
  }
  if (!template) {
    return h('div', { style: wrapStyle }, h('div', { style: stateStyle }, h('div', { style: { fontSize: 13 } }, t('loading'))));
  }
  if (!initialSrcDocRef.current.doc || initialSrcDocRef.current.template !== template) {
    initialSrcDocRef.current = { template, doc: buildBoardSrcdoc(template, state.data) };
  }
  const openBtnLabel = openState.status === 'idle' ? t('openInBrowser') : openState.message;
  const openBtnColor = openState.status === 'error' ? '#d93025' : openState.status === 'ok' ? '#1e8e3e' : 'var(--dsw-alias-label-primary, #202124)';
  return h('div', { style: wrapStyle },
    h('div', { style: { flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, padding: '7px 10px', borderBottom: '1px solid var(--dsw-alias-border-l2, #dadce0)', background: 'var(--dsw-alias-bg-layer-2, #fff)' } },
      h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, flex: '1 1 150px' } },
        workspaceRuns.length > 0 ? h('select', {
          'aria-label': t('selectRun'),
          value: selectedRunId,
          onChange: handleRunChange,
          style: { maxWidth: 220, minWidth: 0, flex: '0 1 auto', padding: '4px 8px', border: '1px solid var(--dsw-alias-border-l2, #dadce0)', borderRadius: 8, background: 'var(--dsw-alias-bg-layer-1, #f8f9fa)', color: 'var(--dsw-alias-label-primary, #202124)', font: 'inherit', fontSize: 11 },
        },
        h('option', { value: '' }, `${t('latestOption')} · ${workspaceRuns[0].runId}${workspaceRuns[0].rootSessionId && String(workspaceRuns[0].rootSessionId).replace(/^session-/, '') === String(sessionId).replace(/^session-/, '') ? ` [${t('currentSessionBadge')}]` : ''}`),
        workspaceRuns.slice(1).map((run) => {
          const isSameSession = Boolean(run.rootSessionId && String(run.rootSessionId).replace(/^session-/, '') === String(sessionId).replace(/^session-/, ''));
          return h('option', { key: run.runId, value: run.runId }, `${run.runId}${isSameSession ? ` [${t('currentSessionBadge')}]` : ''}${run.mission ? ` · ${run.mission}` : ''}`);
        })) : null,
        capNow ? h('span', { style: { padding: '2px 7px', borderRadius: 999, background: 'rgba(26,115,232,.12)', color: '#1a73e8', fontSize: 10.5, fontWeight: 600, whiteSpace: 'nowrap' } }, t('capacity').replace('{running}', String(capNow.running)).replace('{limit}', String(capNow.limit))) : null,
        syncedAt ? h('span', { style: { fontSize: 10.5, color: 'var(--dsw-alias-label-tertiary, #80868b)', whiteSpace: 'nowrap' } }, syncedAt) : null),
      h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, flex: 'none' } },
        h('button', {
          type: 'button',
          onClick: handleOpenInBrowser,
          disabled: openState.status === 'opening',
          title: t('openInBrowser'),
          style: { ...buttonStyle, color: openBtnColor, opacity: openState.status === 'opening' ? 0.65 : 1 },
        }, openBtnLabel),
        h('button', {
          type: 'button',
          onClick: retry,
          title: t('refresh'),
          style: buttonStyle,
        }, '↻ ' + t('refresh')))),
    teamActionState.message && teamActionState.status !== 'idle' ? h('div', { style: { padding: '4px 10px', fontSize: 11, color: teamActionState.status === 'error' ? '#d93025' : '#1e8e3e', background: teamActionState.status === 'error' ? 'rgba(217,48,37,.08)' : 'rgba(30,142,62,.08)', textAlign: 'center' } }, teamActionState.message) : null,
    state.error ? h('div', { style: { padding: '4px 10px', fontSize: 11, color: '#b06000', background: 'rgba(249,171,0,.14)', textAlign: 'center' } }, t('refreshFailed').replace('{error}', state.error)) : null,
    h('iframe', {
      ref: iframeRef,
      title: t('tabTitle'),
      sandbox: 'allow-scripts',
      srcDoc: initialSrcDocRef.current.doc,
      onLoad: () => {
        if (latestDataRef.current.data) {
          pushUpdate({ data: latestDataRef.current.data, syncError: latestDataRef.current.error, syncedAt: latestDataRef.current.syncedAt });
        }
      },
      style: { display: 'block', width: '100%', height: '100%', flex: '1 1 auto', border: '0', background: 'var(--dsw-alias-bg-layer-1, #f8f9fa)' },
    }));
}

function BoardTabTitle() {
  const t = (key) => pluginCtx ? pluginCtx.locale.bind('rdAgentTeamBoard')(key) : key;
  return h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 6 } }, t('tabTitle'));
}

const BOARD_BUTTON_CSS = `
.rdat-board-btn {
  box-sizing: border-box;
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 11px 0 9px;
  border-radius: 999px;
  border: 0.5px solid var(--dsw-alias-border-l2);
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
  right: 4px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #0071e3;
  box-shadow: 0 0 0 1.5px var(--dsw-alias-bg-layer-1);
  z-index: 5;
}

/* Google M3 restrained live pill */
.rdat-board-btn.is-live {
  border-color: rgba(26, 115, 232, 0.34);
  background: linear-gradient(135deg, #e8f0fe 0%, #e6f4ea 52%, #fef7e0 100%);
  color: #174ea6;
  font-weight: 600;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.72), 0 1px 2px rgba(26, 115, 232, 0.12);
}
.rdat-board-btn.is-live .rdat-board-label {
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.65);
}
.rdat-board-btn.is-live::before {
  content: '';
  position: absolute;
  inset: -30% -12%;
  border-radius: inherit;
  background-image: repeating-linear-gradient(
    102deg,
    rgba(26, 115, 232, 0) 0px,
    rgba(66, 133, 244, 0.42) 32px,
    rgba(52, 168, 83, 0.34) 66px,
    rgba(251, 188, 4, 0.28) 100px,
    rgba(26, 115, 232, 0) 136px
  );
  background-size: 136px 100%;
  animation: rdat-water-drift 5.2s linear infinite, rdat-water-swell 7.2s ease-in-out infinite;
  filter: blur(7px);
  opacity: 0.85;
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
  const sessionId = props.sessionId || '';
  const t = (key) => pluginCtx ? pluginCtx.locale.bind('rdAgentTeamBoard')(key) : key;
  const [liveState, setLiveState] = React.useState({ active: false, unseen: false, runId: '' });
  const hasContent = Boolean(liveState.active || liveState.unseen);
  React.useEffect(() => {
    if (typeof loadBoard !== 'function') return undefined;
    let active = true;
    let inFlight = false;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const checkNative = () => {
      const snap = nativeBridge.getSnapshot(sessionId);
      if (!snap.available) return false;
      const tasks = Array.isArray(snap.team?.tasks) ? snap.team.tasks : [];
      const runningTask = tasks.some((task) => task && task.status === 'in_progress');
      const runningSub = Array.isArray(snap.subagents) && snap.subagents.some((s) => s.activity === 'running');
      if (runningTask || runningSub) {
        if (active) setLiveState((old) => ({ ...old, active: true }));
        return true;
      }
      return false;
    };
    const check = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        const nativeActive = checkNative();
        const data = await loadBoard(controller ? controller.signal : undefined);
        if (!active) return;
        const tasks = Array.isArray(data?.tasks) ? data.tasks : [];
        const isRunning = nativeActive || tasks.some((task) => task && (task.status === 'running' || task.status === 'gate'));
        const runId = data?.meta?.run || '';
        const seenRunId = getSeenRun(sessionId);
        const isUnseen = Boolean(tasks.length && runId && runId !== seenRunId);
        setLiveState({ active: isRunning, unseen: isUnseen, runId });
      } catch (error) {
        if (!active) return;
        const nativeActive = checkNative();
        setLiveState((old) => ({ active: nativeActive, unseen: false, runId: nativeActive ? old.runId : '' }));
      } finally {
        inFlight = false;
      }
    };
    check();
    const offNative = nativeBridge.subscribe(() => { checkNative(); });
    const timer = setInterval(check, 12000);
    return () => {
      active = false;
      clearInterval(timer);
      try { offNative(); } catch {}
      if (controller) controller.abort();
    };
  }, [loadBoard, sessionId]);
  const title = liveState.active
    ? t('openBoardRunning')
    : liveState.unseen
      ? t('openBoardLive')
      : t('openBoard');
  return h(React.Fragment, null,
    h('style', null, BOARD_BUTTON_CSS),
    h('button', {
      type: 'button',
      className: hasContent ? 'rdat-board-btn is-live' : 'rdat-board-btn',
      title,
      'aria-label': title,
      'aria-live': hasContent ? 'polite' : undefined,
      onClick: () => {
        if (liveState.runId) {
          markRunSeen(sessionId, liveState.runId);
          setLiveState((old) => ({ ...old, unseen: false }));
        }
        try { openBoard(); } catch (error) {}
      },
    },
    h(BoardHeaderGlyph, null),
    h('span', { className: 'rdat-board-label' }, t('headerButton')),
    hasContent ? h('span', { className: 'rdat-board-dot', 'aria-hidden': 'true' }) : null));
}

    return {
      inject: ['slots', 'locale', 'sidebarRightTabs', 'sidebarRight'],
      apply(ctx) {
        pluginCtx = ctx
        if (typeof ctx.inject === 'function') {
          try {
            ctx.inject(['sessions'], (scope) => {
              nativeBridge.sessionsSvc = scope.sessions || null
              return () => { if (nativeBridge.sessionsSvc === scope.sessions) nativeBridge.sessionsSvc = null }
            })
          } catch {}
          try {
            ctx.inject(['remote', 'remote.agentTeams'], (scope) => {
              nativeBridge.agentTeamsRemote = scope.remote?.agentTeams || null
              return () => { if (nativeBridge.agentTeamsRemote === scope.remote?.agentTeams) nativeBridge.agentTeamsRemote = null }
            })
          } catch {}
        }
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
            sessionId,
            loadBoard: (signal, runId) => loadBoardForSession(ctx, sessionId, signal, { runId }),
            fetchBoardHtml: () => fetchBoardHtml(),
            openSubagent: (parentId, childId, mode) => {
              if (!ctx.sidebarRight || typeof ctx.sidebarRight.openResource !== 'function') return
              const q = `parent=${encodeURIComponent(String(parentId || sessionId))}&mode=${encodeURIComponent(String(mode || 'spawn'))}`
              ctx.sidebarRight.openResource(`dsh-resource://subagentchat/session/${encodeURIComponent(String(childId))}?${q}`)
            },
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
            sessionId,
            openBoard: () => ctx.sidebarRight.openTabIn(sessionId, BOARD_TAB_KIND),
            loadBoard: signal => loadBoardForSession(ctx, sessionId, signal),
          }),
        }, BoardHeaderButton))
      },
      __rdAgentTeamTest: {
        parseTeamRunLedger,
        parseStructuredRunBundle,
        mergeNativeProjections,
        loadBoardForSession,
        buildBoardSrcdoc,
        boardLabels,
      },
    }
  },
})
