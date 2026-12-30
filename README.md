# AI 研发协作团队 (`dsh-rd-agent-team`)

[English](./README.en.md) | 中文

一个用于 DeepSeek Harness (DSH) 的原生优先研发协作编排插件：把架构设计、开发集成、测试验证、提测与研发成果沉淀编排为 DSH 原生 Agent Team 任务。节点数量任意、生命周期自由填写，每个节点可独立选择 DSH 模型、推理强度与可选 Agent Preset，通过 `rd_team_*` 结构化工具自动沉淀补充日志，并在右侧栏与独立浏览器提供 **Google Material 3 深浅色双形态实时团队看板**。

![团队看板预览](docs/preview.png)

## 安装

需要 **DSH `^0.3.0-rc.3`**（Node `^22.19.0 || >=24.0.0`）。

- **插件市场**：在 DSH 中打开 **Plugins → Discover**，搜索 `dsh-rd-agent-team` 后安装。
- **命令行**：`dsh plugin --profile <profile> add dsh-rd-agent-team`；或直接从 GitHub 源码安装：`dsh plugin --profile <profile> add github:vector4wang/dsh-rd-agent-team`。
- 安装后在 Plugins 页面确认 **AI 研发协作团队** 已启用；如未生效，重载或重启 DSH。

## 配置入口

两处入口功能一致，修改保存后立即生效：

- **设置 → AI 研发协作团队配置**
- **Plugins → Installed plugins → AI 研发协作团队 → Configure**

## 核心特性（v0.9.0 原生优先混合架构）

### 1. 原生投影直连 + `rd_team_*` 结构化补充层

- **任务与成员实时态直接订阅 DSH 原生投影**：前端渐进订阅 `sessions.list` 中的 `agentTeam` 与 `subagentCatalog` 投影，共享任务状态、`revision`、`blockedBy`、`writeScopeWarnings` 与成员活跃态 `running / limit` 秒级实时响应，无需手抄 Markdown 表格。
- **8 个 `rd_team_*` 结构化工具（按 Team 会话动态挂载）**：
  - Leader 专用：`rd_team_start_run`（记录 `rootSessionId`、分支/commit、节点快照）、`rd_team_record_replan`、`rd_team_finish_run`；
  - 成员直写（自动携带真实 `agentName` 与精确时间戳，Host 进程内 Promise 串行追加无并发冲突）：`rd_team_record_artifact`、`rd_team_record_evidence`、`rd_team_log_handoff`；
  - 独立互审与范围软门禁：`rd_team_record_gate`（强制校验 `owner ≠ reviewer`，无豁免理由禁止自审放行）、`rd_team_check_scopes`（用 `git status/diff` 对比原生 `writeScopes`，高亮越界文件但不强制卡死）。
- **自动渲染只读 `team-run.md` 快照 + 完整历史兼容**：补充层唯一真源为 `.dsh/rd-agent-team/<runId>/events.jsonl`（配 `run.json`），插件防抖自动生成人类可读的只读 `team-run.md`；同时完整兼容旧版（v0.6–v0.8）纯 `team-run.md` 历史账本浏览。
- **全量渐进增强**：所有可选宿主/客户端服务均按需通过 `ctx.inject` 探测挂载，缺失任一服务时平滑降级为历史只读模式，绝不阻塞插件启动。

### 2. Google Material 3 双形态团队看板

- **侧边栏紧凑视图**（默认嵌入 DSH 右侧栏）：单层状态栏 + 带计数徽章的 M3 分区 Tab（总览 / 任务 / 成员 / 门禁 / 证据 / 日志），任务双行紧凑卡片不隐藏负责人与产物角标。
- **浏览器大屏视图**（点击「在浏览器打开」）：完整 Bento 网格同屏总览；本地 loopback 直接通过带随机访问令牌的内存预览路由秒开，零临时垃圾文件。
- **深度协同交互**：
  - **泳道 ↔ SVG 依赖拓扑图（DAG）** 一键切换；接入 `events.jsonl` 后自动按真实耗时投影时间轴；
  - **一键开启 Agent Teams**：检测到会话未开启 Team 模式时顶部直接引导开启；
  - **直达成员子会话**：点击成员右侧 `↗` 直接在侧边栏打开 `dsh-resource://subagentchat/session/...` 真实子会话对话；
  - **多维筛选与增量刷新**：支持同会话多轮复跑与历史 `runId` 下拉切换、任务 5 态 + 搜索 + 负责人联动筛选、日志按类型过滤并点击直跳任务详情抽屉；基于 `postMessage` 增量刷新，不丢滚动与抽屉状态；
  - **深浅色自适应**：自动跟随 DSH 主题，大屏模式支持手动切换深/浅色。

### 3. 节点任意增删、独立模型与可选 Agent Preset

- 可手动增删排序节点，也可通过自然语言经 AI 解析自动新增节点；生命周期 `phase` 自由填写。
- 每个节点可跟随 Leader 默认模型或独立指定 `provider/model` + `reasoningEffort`，支持一键或保存时自动合并同步到 DSH `subagent-model-selection-settings` 白名单。
- 每个节点支持可选填写 **Agent Preset**（角色权限预设）：自动探测宿主 `tool-subagent` 的 `allowedAgentPresets`，未开放时给出软提示并在派发时自动省略，不阻塞运行。
- 自动扫描 DSH Skill Catalog 与 5 大本机核心技能库（`~/.skills-manager/skills`、`~/.claude/skills`、`~/.dsh/skills`、`~/.agents/skills`、`~/.codex/skills`），内置 `release-test-email` 提测邮件草稿技能。

## 使用方式

1. 在配置页设置节点、Skill、模型（及可选 Agent Preset），保存并确认启用节点显示 `✅`。
2. 在项目会话输入 `/rd-agent-team 你的需求`；若未开启原生 Agent Teams，可直接在右侧看板顶部点击「开启 Agent Teams」。
3. 运行期间点击会话顶栏「看板」按钮实时查看任务、DAG 依赖、门禁与证据，或点击成员卡片直达子会话对话。

## 数据、权限与安全

- **读取**：本机核心技能库 `SKILL.md`、DSH Skill/模型目录、当前工作区 `.dsh/rd-agent-team/<runId>/` 及 Git 工作树状态（调用 `rd_team_check_scopes` 时通过 `execFile('git', ...)` 只读检查）。
- **写入**：插件配置保存在当前 DSH profile；开启自动同步时更新 `subagent-model-selection-settings`；运行期间 `RunStore` 在工作区 `<ledgerDir>/<runId>/` 串行写入 `run.json`、`events.jsonl` 与只读 `team-run.md`。
- **路由安全**：内部配置与运行接口默认启用 DSH Owner 鉴权（无鉴权宿主回退严格同源 loopback 校验），外部浏览器预览使用 128-bit 随机能力令牌，且严格校验 `ledgerDir` 与 `runId` 防止路径穿越。

## 开发

```bash
npm ci
npm test
```

```text
index.js              Host 入口：配置 Schema、鉴权路由、技能与可选服务装配
lib/run-store.js      RunStore 串行追加队列、run.json/events.jsonl 读写与 Git 范围核验
lib/snapshot.js       结构化状态聚合与只读 team-run.md 快照渲染
lib/tools.js          8 个 rd_team_* 工具定义与 AgentToolRegistry 动态挂载
client.js             Web 配置页、原生投影融合、侧边栏看板容器与顶栏按钮
board.html            Google Material 3 双形态深浅色团队看板（泳道/DAG/抽屉）
skills/               内置 Skill（release-test-email）与精简编排提示词
test/verify.mjs       自包含全链路自动化验证套件
```

## 发布到插件市场

见 [docs/MARKETPLACE.md](docs/MARKETPLACE.md)。

## License

[MIT](./LICENSE)
