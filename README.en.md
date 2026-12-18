# AI development team (`dsh-rd-agent-team`)

English | [中文](./README.md)

A DeepSeek Harness (DSH) plugin that orchestrates R&D Agent Teams: requirements and architecture design, implementation, testing, release handoff, and R&D output drafting. Nodes are fully customizable, lifecycle phases are free-form, each node can use its own DSH model and reasoning effort, and a right-sidebar team board shows live progress.

![Team board preview](docs/preview.png)

## Installation

Requires **DSH `^0.3.0-rc.3`** (Node `^22.19.0 || >=24.0.0`).

- **Plugin market**: open **Plugins → Discover** in DSH and search for `dsh-rd-agent-team`.
- **Command line**: `dsh plugin --profile <profile> add dsh-rd-agent-team`, or install from GitHub source: `dsh plugin --profile <profile> add github:vector4wang/dsh-rd-agent-team`.
- After installation, confirm **AI development team** is enabled on the Plugins page; reload or restart DSH if it is not active yet.

## Where to configure

Both entries edit the same settings and apply immediately on save:

- **Settings → AI development team configuration**
- **Plugins → Installed plugins → AI development team → Configure**

## Features

### 1. Any number of nodes, free-form lifecycle phases

- Add, remove, reorder nodes manually, or let AI parsing add nodes from a natural-language description.
- Every node needs a unique **node name** (shown in the UI and used for Leader dispatch). Its lifecycle / phase is optional free text.
- Each node has its own enabled state, validation toggle, Skill name, source path, model and reasoning effort.
- Node cards expand / collapse (collapsed by default); use **Expand all** / **Collapse all**, and newly added nodes expand automatically.
- Legacy fixed 7-node configs are migrated on first save to the dynamic `nodes` list (`schemaVersion: 2`).

### 2. Per-node model and reasoning effort

- A node can follow the Leader default model or pick any model configured in DSH (`provider/model`) with its `reasoningEffort`.
- The Leader still uses the current session model; members are dispatched with the node model parameters.
- **Automatically sync selected node models to DSH subagent allowlist on save** or **Sync DSH allowlist now** merges the routes into `subagent-model-selection-settings` and enables it (effective in new sessions).

### 3. Validation and local core Skill libraries

- Each node card shows live status: `✅` ready, `❌` invalid, `🔎` needs catalog / project lookup, `⏸` disabled, `⚪` validation skipped, plus the resolved `SKILL.md` path.
- When `source` is empty the plugin searches the DSH Skill Catalog and the local core Skill libraries: `~/.skills-manager/skills`, `~/.claude/skills`, `~/.dsh/skills`, `~/.agents/skills`, `~/.codex/skills` by exact name (`<library>/<skill>/SKILL.md`).
- A parent directory in `source` (for example `~/.skills-manager/skills/`) also resolves `<dir>/<skill>/SKILL.md`.
- The config page shows library scan statistics and offers local Skill candidates for the Skill name input.

### 4. AI autofill

- Choose a DSH built-in model (for example DeepSeek account) or any configured provider model; defaults to the DSH default model.
- AI parsing updates existing nodes (Skill, source, phase) and can add new nodes; the prompt includes available local Skill names.
- Falls back to rule-based parsing when the model is unavailable. Review the result before saving; manually disabled nodes stay disabled.

### 5. Team collaboration protocol and run ledger

- Prefers the native DSH `team_task_*` shared task board, `subagent` members and direct `send_message` communication. In strict mode, if native Agent Teams is not enabled the Leader pauses and asks you to enable it.
- Keeps a run ledger at `.dsh/rd-agent-team/<runId>/team-run.md` in the current workspace (directory configurable). Only the Leader writes it; it records tasks, members, handoffs / messages, replans, gates, evidence and summaries.
- Supports member persistence and peer review, dynamic replanning, write-scope isolation and verification gates. Settings: `requireNativeTeam`, `sharedLedger`, `ledgerDir`, `peerReview`, `dynamicReplan`, `verificationGate`, `maxParallel`.

### 6. Right-sidebar team board

- Adds a **Team board** tab to the right sidebar, plus entries on the new-tab guide page and in the session header.
- Open it with the session header **Board** button or the right-sidebar **+** → **Team board**. The header button stays quiet until the current workspace ledger contains tasks, then shows a flowing animation and a blue dot.
- Reads the newest run ledger from the current workspace through Session-authorized `remote.workspaceFiles` (workspace files only) and checks for updates every 5 seconds.
- Shows KPIs, role swimlanes and key handoffs, team members, tasks and artifacts, artifact summary, evidence, replans, verification gates, collaboration protocol and run log. Task rows open a detail drawer; artifact chips copy their path.
- Team members are limited to members belonging to enabled configured nodes: disabled nodes are hidden, and enabled nodes missing from the ledger member table get an **Idle** placeholder.

### 7. Bundled Skill

- Bundles `release-test-email` to produce a release-test email HTML draft under the project `docs/` directory.
- Default nodes reference Skill names such as `feature-dev`, `python-fastapi-test`, `micro-innovation-article`, `micro-patent-mining` and `micro-software-copyright-mining`; replace them with any Skill you have or disable the node if it is missing on your machine.

## Usage

1. Configure nodes and models, save, and make sure enabled nodes show `✅` (or handle `🔎` lookups).
2. In a session invoke the `rd-agent-team` Skill (for example `/rd-agent-team` with your request). The Leader splits tasks by node configuration, dispatches members and writes the run ledger.
3. Click the session header **Board** button to follow the run in the right sidebar.

## Data and permissions

- **Reads**: `SKILL.md` files in the local core Skill libraries, the DSH Skill Catalog and model catalog, and the workspace run ledger `.dsh/rd-agent-team/<runId>/team-run.md`.
- **Writes**: plugin settings in the current DSH profile; the DSH `subagent-model-selection-settings` allowlist when auto-sync is enabled; the run ledger is written by the Leader Agent in the workspace during a run.
- **AI parsing**: only when you click Autofill are your instructions sent to the selected model provider; the plugin makes no other network requests on its own.
- **Disabling the plugin** removes the `rd-agent-team` Skill, config page, team board tab and HTTP endpoints. Existing ledger files are left untouched.

## Development

```bash
npm install
npm test
```

Tests run against a temporary HOME with fixture Skill libraries and do not touch your real skill directories.

## Publishing

See [docs/MARKETPLACE.md](docs/MARKETPLACE.md).

## License

[MIT](./LICENSE)
