# AI development team (`dsh-rd-agent-team`)

English | [中文](./README.md)

A native-first DeepSeek Harness (DSH) plugin for orchestrating R&D Agent Teams across architecture design, implementation, testing, release handoff, and R&D knowledge capture. Define any number of role nodes with free-form lifecycle stages, per-node DSH models, reasoning efforts, and optional Agent Presets—backed by `rd_team_*` structured run logs and a **Google Material 3 light/dark dual-mode Team Board**.

![Team board preview](docs/preview.png)

## Installation

Requires **DSH `^0.3.0-rc.3`** (Node `^22.19.0 || >=24.0.0`).

- **Plugin market**: open **Plugins → Discover** in DSH and search for `dsh-rd-agent-team`.
- **Command line**: `dsh plugin --profile <profile> add dsh-rd-agent-team`, or install from GitHub: `dsh plugin --profile <profile> add github:vector4wang/dsh-rd-agent-team`.

## Core features (v0.9.0 Native-First Hybrid Architecture)

### 1. Live native projections + `rd_team_*` structured ledger

- **Zero-lag native task & subagent sync**: progressively subscribes to DSH `agentTeam` and `subagentCatalog` projections for instant task states, `revision`, `blockedBy`, `writeScopeWarnings`, and subagent concurrency `running / limit`—eliminating fragile manual Markdown transcription by the LLM.
- **8 `rd_team_*` structured tools (mounted dynamically in Team sessions)**:
  - Lead-only: `rd_team_start_run` (captures `rootSessionId`, Git branch/commit, node snapshot), `rd_team_record_replan`, `rd_team_finish_run`;
  - Teammate direct writes (serialized per-run Promise queue with authentic `agentName` and ISO timestamps): `rd_team_record_artifact`, `rd_team_record_evidence`, `rd_team_log_handoff`;
  - Peer-review & Git scope soft gates: `rd_team_record_gate` (enforces `owner !== reviewer` unless an explicit `waiver_reason` is supplied) and `rd_team_check_scopes` (`git status/diff` compared against native `writeScopes`).
- **Auto-rendered read-only `team-run.md` + legacy compatibility**: `.dsh/rd-agent-team/<runId>/events.jsonl` (paired with `run.json`) is the single supplementary source of truth and automatically renders `team-run.md` for human/Git review, while preserving full compatibility with legacy `team-run.md`-only runs.
- **Graceful progressive enhancement**: all optional host and client services attach via `ctx.inject`, degrading cleanly to read-only history mode if any service is absent.

### 2. Google Material 3 dual-mode Team Board

- **Compact sidebar mode** (embedded in DSH right sidebar): single status bar + M3 section tabs with live counts (Overview / Tasks / Members / Gates / Evidence / Log) and two-line compact task cards.
- **Wide browser mode** (`Open in browser`): full Bento grid served over loopback with a 128-bit capability token (zero temporary file clutter).
- **Interactive workflow controls**: Swimlane ↔ SVG Dependency DAG toggle, real wall-clock task timeline, one-click **Enable Agent Teams** banner, direct `↗` jump to each teammate's `subagentchat` tab, multi-run switcher, 5-state + owner + search filtering, and `postMessage` incremental updates that preserve scroll and open drawers.

### 3. Dynamic nodes, model routing, and optional Agent Presets

- Add, remove, reorder nodes manually or via AI natural-language autofill; scan local core Skill libraries (`~/.skills-manager/skills`, `~/.claude/skills`, `~/.dsh/skills`, `~/.agents/skills`, `~/.codex/skills`), sync custom models into `subagent-model-selection-settings`, and optionally assign per-node `agentPreset` (advisory soft gate when host `allowedAgentPresets` is unset).

## Development

```bash
npm ci
npm test
```

## Publishing

See [docs/MARKETPLACE.md](docs/MARKETPLACE.md).

## License

[MIT](./LICENSE)
