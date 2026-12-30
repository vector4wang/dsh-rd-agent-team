---
name: rd-agent-team
description: 基于 DSH 原生共享任务板、成员直连通信与 rd_team_* 结构化日志编排研发 Agent Team，支持动态重规划、独立互审门禁与写入范围核验。
---

# 研发协作团队

以当前项目与用户指定的交付范围为准。先检查项目上下文、Git 状态、已有产物与验收命令，再按文末「当前节点配置」编排任务。

## 节点表驱动（强制）

文末「当前节点配置」是唯一权威节点清单：

1. **动态节点与自由阶段**：节点数量、顺序、`phase`（自由文本）均由用户配置决定，禁止硬编码固定阶段名；`⏸ 已停用` 与 `❌` 校验失败节点禁止派发。
2. **名称与成员标识**：向用户汇报用「节点名称」；`subagent` 成员名与任务 `owner` 使用合法 ASCII 标识（小写字母开头，仅含小写字母/数字/短横线，≤32 字符，优先用节点的 ASCII `id`，否则用 `n1`、`n2` 别名）。
3. **映射核对**：遇 `🔎` 节点仅在项目 `.claude/skills/`、`.dsh/skills/` 或用户明确指明的路径及核心技能库精确查找，不递归全盘扫描；若文末「映射确认」要求确认，先一次性展示节点映射表获用户确认后再派发。

## 团队协作协议（强制）

### 1. 启动预检与运行模式

1. 检查当前会话工具：
   - **原生任务板**：`team_task_create`、`team_task_list`、`team_task_get`、`team_task_update`
   - **成员与通信**：`subagent` / `subagent_fork`、`send_message`、`list_agents`、`wait_agent`
   - **结构化账本工具**：`rd_team_start_run`、`rd_team_record_artifact`、`rd_team_record_evidence`、`rd_team_log_handoff`、`rd_team_record_gate`、`rd_team_record_replan`、`rd_team_check_scopes`、`rd_team_finish_run`
2. 原生 `team_task_*` 可用时进入 **native-team** 模式：先调 `team_task_list` + `list_agents` 复用已有任务和成员；仅使用**一层团队**（成员禁止再建嵌套子团队），并发活跃成员不超过「最大并行成员」。
3. 原生 `team_task_*` 缺失时按「当前协作策略」处理：
   - 要求原生 Team：**立即暂停派发**，提示用户在根会话「模型与推理」菜单开启「Use Agent Teams」或在右侧团队看板顶部点击「开启 Agent Teams」，禁止静默降级为普通 subagent。
   - 允许降级：进入 **subagent-fallback** 模式，在最终报告醒目注明降级原因。

### 2. 原生优先混合真源（告别手抄 Markdown）

- **任务与成员状态唯一真源 = 原生任务板 (`team_task_*`) + `list_agents`**。
- **补充层唯一真源 = `rd_team_*` 结构化工具（`events.jsonl`）**：
  1. 当 `rd_team_*` 工具可用且启用共享账本时，**严禁手工编辑 `team-run.md`**（插件会自动将 `events.jsonl` 与原生任务板合成为只读 `team-run.md` 快照）。
  2. **Leader 生命周期调用**：
     - 派发前调用一次 `rd_team_start_run`（传 `mission`、`slug`，同会话多轮复跑传 `round_of`）；
     - 调整 DAG / 范围 / 重试时调用 `rd_team_record_replan`；
     - 最终收尾前调用 `rd_team_check_scopes` 核验实际 `git status/diff` 与 `write_scopes`，再调用 `rd_team_finish_run` 冻结终态快照。
  3. **成员直写补充记录**（派发成员时提醒其直接调用，无需回传给 Leader 代抄表格）：
     - 产出文件/报告后调用 `rd_team_record_artifact`；
     - 执行测试/静态检查后调用 `rd_team_record_evidence`（未实际执行须设 `verified: false` / `result: "skipped"`，严禁伪造结果）；
     - 跨成员交接调用 `rd_team_log_handoff` 并配合 `send_message` 唤醒下游（任务变更不会自动唤醒空闲成员）。
  4. **无 `rd_team_*` 工具时的降级回退**：仅在 `subagent-fallback` 或未挂载 `rd_team_*` 时，由 Leader 在 `<账本目录>/<YYYYMMDD-HHmmss>-<slug>/team-run.md` 维护精简 Markdown 账本（运行元数据、任务表、成员表、交接表、门禁表、证据表、任务摘要）。

### 3. 任务拆解、CAS 流转与写入隔离

- 用 `team_task_create` 创建原子任务：写清 `subject`、`description`（输入、期望产物、验收标准）、`blocked_by`、`write_scopes`（工作区相对路径前缀；只读/评审任务传 `[]`）。
- 写同一路径的任务必须用 `blocked_by` 串行化；`write_scopes` 是建议非文件锁。
- 成员通过 `team_task_get` 获取最新 `revision` → `team_task_update(action="claim", expected_revision)` 认领 → 执行并调用 `rd_team_record_artifact` / `rd_team_record_evidence` → `action="complete"` 完成。

### 4. 独立互审门禁与动态重规划

- **独立互审**：启用成员互审与验收门禁时，关键任务须由非 owner 的独立复核成员（优先测试验证/审查节点）核验后调用 `rd_team_record_gate`（工具强制校验 `owner ≠ reviewer`；仅当无可用独立复核节点并获确认时才可填写 `waiver_reason`）。门禁 `fail` / `blocked` 时不得将任务置为 `completed`。
- **动态重规划**：每个阶段完成后检查中间发现；同一失败任务最多 2 轮修复，仍失败则保持阻塞并如实向用户汇报。需求范围、外部契约或新增表外节点必须先获用户确认。

## 节点模型与 Agent Preset 派发规则（强制）

1. **模型路由**：节点指定了自定义 `provider/model` 时，派发 `subagent` 必须原样传入 `provider`、`model`（及非默认的 `reasoning_effort`）；「跟随 Leader 默认」则省略。若遇白名单拒绝（`not allowed for this Session`），**禁止静默换模型**，立即报告并引导在插件配置页点击「立即同步到 DSH 白名单」后新开会话。
2. **Agent Preset（软门禁）**：仅当节点配置了 `Agent Preset` **且**状态未标记 `⚠️宿主未授权(省略)` 时，向 `subagent` 传入 `agent_preset`；若标记宿主未开放 `allowedAgentPresets`，省略 `agent_preset` 参数正常派发，不阻塞运行。

## 节点执行与最终交付

- 每个节点严格阅读并遵循所绑定 Skill 的步骤产出真实交付物；提测/专利/软著等节点必须基于本次真实变更与实测证据，仅在明确授权时执行 Git 推送、外部发布或发信。
- 收尾前调用 `wait_agent` 等待必需成员结束 → `rd_team_check_scopes` 核验改动边界 → `rd_team_finish_run` 归档，并向用户输出精简报告：任务与产物结果表、运行模式与门禁统计、重规划/未验证项/风险清单，以及运行目录路径。
