# AI 研发协作团队 (`dsh-rd-agent-team`)

[English](./README.en.md) | 中文

一个用于 DeepSeek Harness (DSH) 的研发协作编排插件：把需求设计、开发集成、测试验证、提测与研发成果沉淀编排为 Agent Team 任务。节点数量任意、生命周期自由填写，每个节点可独立选择 DSH 模型与推理强度，并在右侧栏查看实时团队看板。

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

## 功能

### 1. 节点任意增删、生命周期不限

- 可手动「添加节点」「删除节点」「上移 / 下移」，也可由自然语言说明经 AI 解析自动新增节点。
- 每个节点必须填写**节点名称**（用于界面展示与 Leader 派发，不允许重复）；「生命周期 / 阶段」为自由文本，可留空，不限固定枚举。
- 每个节点独立配置启用状态、使用前校验、Skill 名称、来源路径、执行模型与推理强度。
- 节点卡片支持展开 / 收起（默认收起）；「全部展开」「全部收起」可批量操作，新增节点自动展开。
- 兼容旧版固定 7 节点配置，首次保存后自动迁移为动态 `nodes` 列表（`schemaVersion: 2`）。

### 2. 节点独立模型与推理强度

- 每个节点可选择「跟随 Leader 默认模型」或指定 DSH 已配置的具体模型（`provider/model`）及 `reasoningEffort`。
- Leader 本身使用当前会话选择的模型；派发成员时按节点配置传入对应模型参数。
- 「保存时自动同步选中模型到 DSH 子 Agent 模型白名单」或「立即同步到 DSH 白名单」会把模型合并追加到 `subagent-model-selection-settings` 并开启（**新开会话生效**）。

### 3. 节点校验与本机核心技能库扫描

- 节点卡片实时显示状态：`✅` 就绪、`❌` 校验失败、`🔎` 需要 Catalog / 项目查找、`⏸` 已停用、`⚪` 跳过校验，并显示解析到的实际 `SKILL.md` 路径。
- `source` 留空时自动查找 DSH Skill Catalog 和本机核心技能库：`~/.skills-manager/skills`、`~/.claude/skills`、`~/.dsh/skills`、`~/.agents/skills`、`~/.codex/skills`（按名称匹配 `<库>/<skill>/SKILL.md`）。
- `source` 填父目录（如 `~/.skills-manager/skills/`）时自动尝试 `<目录>/<skill>/SKILL.md`。
- 配置页展示扫描统计，Skill 名称输入框提供本机技能库的候选列表。

### 4. AI 自动填充

- 支持选择 DSH 内置模型（如 DeepSeek 账号）或任意已配置提供商的模型；默认跟随 DSH 默认模型。
- AI 解析可更新现有节点的 Skill / 来源 / 阶段，也可按说明新增节点；提示词会附带本机核心技能库的可用 Skill 列表。
- 模型不可用时回退到规则解析；解析结果需在界面核对后保存，不会自动改动手动停用的节点。

### 5. 团队协作协议与运行账本

- 优先使用 DSH 原生 `team_task_*` 共享任务板、`subagent` 成员与 `send_message` 直连通信；严格模式下未启用原生 Agent Teams 会暂停并提示。
- 默认在当前工作区维护运行账本 `.dsh/rd-agent-team/<runId>/team-run.md`（目录可配置）。只由 Leader 写入，记录任务、成员、交接 / 消息、重规划、门禁、证据与任务摘要。
- 支持成员持久化与互审、动态重规划、写入范围隔离与验收门禁。相关配置项：`requireNativeTeam`、`sharedLedger`、`ledgerDir`、`peerReview`、`dynamicReplan`、`verificationGate`、`maxParallel`。

### 6. 侧边栏团队看板

- 右侧栏新增「团队看板」标签页，并在新标签引导页和会话头部提供入口。
- 点击会话头部「看板」按钮，或右侧栏「+」→「团队看板」打开。按钮默认保持安静，仅当当前工作区的运行账本包含任务时才亮起流水动画和蓝点提示。
- 看板从当前工作区最新一次运行的 `team-run.md` 读取数据（通过 Session 授权的 `remote.workspaceFiles`，只读工作区内账本），每 5 秒检查更新。
- 包含：KPI、角色泳道与关键交接、团队成员、任务与产物、交付产物汇总、证据记录、重规划记录、验收门禁、协作协议和运行日志；支持任务详情抽屉与点击复制产物路径。
- 团队成员只展示配置中已启用的节点对应的成员：停用节点不展示，账本成员表中缺失的启用节点会生成占位并标记为「未参与」。

### 7. 内置 Skill

- 内置 `release-test-email` 提测邮件草稿技能，按模板输出 HTML 到项目 `docs/` 目录。
- 其余节点默认引用 `feature-dev`、`python-fastapi-test`、`micro-innovation-article`、`micro-patent-mining`、`micro-software-copyright-mining` 等 Skill 名称；如果本机没有对应 Skill，可在配置页替换为任意 Skill 或关闭节点。

## 使用方式

1. 在配置页设置节点与模型，保存并确认所有启用节点显示 `✅`（或按需处理 `🔎`）。
2. 在会话中调用 `rd-agent-team` 技能（例如输入 `/rd-agent-team` 并描述需求），Leader 会按节点配置拆分任务、派发成员并写入运行账本。
3. 任务运行后，点击会话头部「看板」按钮在右侧栏查看实时团队看板。

## 数据与权限

- **读取**：本机核心技能库下的 `SKILL.md`、DSH 的 Skill Catalog 与模型目录；当前工作区的运行账本 `.dsh/rd-agent-team/<runId>/team-run.md`。
- **写入**：插件配置保存在当前 DSH profile；开启自动同步时修改 DSH 的 `subagent-model-selection-settings` 白名单；运行期间 Leader Agent 会在当前工作区写运行账本。
- **AI 解析**：仅当你点击「自动填充」时，把自然语言说明发给所选模型提供商；插件自身不发送其他网络请求。
- **关闭插件**：不再注册 `rd-agent-team` 技能、配置页、团队看板标签页及相关 HTTP 接口。已有运行账本文件不会被删除。

## 开发

```bash
npm install
npm test
```

测试会创建临时 HOME 与技能夹具，不依赖本机真实技能库。

```text
index.js              Host 入口：配置 Schema、HTTP 接口、技能注册
client.js             Web 配置页、侧边栏看板标签页与会话头部按钮
board.html            团队看板页面（iframe 渲染）
skills/               内置 Skill（release-test-email）与 Leader 编排提示词
locale/               中英文插件元信息
test/verify.mjs       自包含验证测试
docs/                 预览图与发布资料
```

## 发布到插件市场

见 [docs/MARKETPLACE.md](docs/MARKETPLACE.md)。

## License

[MIT](./LICENSE)
