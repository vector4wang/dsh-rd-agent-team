# 发布到 GitHub 与插件市场

插件已经按 DSH 插件市场和 community 索引的要求准备好：

- npm 包名 `dsh-rd-agent-team`，版本 `0.9.0`，MIT License，`engines.dsh: ^0.3.0-rc.3`
- 清单包含 `dsh.bundle.patch`、`dsh.client`、`lib`、`locale/*.json`、`icon.svg`、`README.md`、`README.en.md`、`LICENSE` 与 `docs/preview.png`
- 运行测试：`npm test`（自包含，不依赖本机安装的 Skill）
- 打包检查：`npm pack --dry-run`

## 1. 发布到 GitHub

仓库地址预填为 `https://github.com/vector4wang/dsh-rd-agent-team`。

```bash
git init -b main
git add -A
git commit -m "feat: release v0.9.0 native-first hybrid architecture"
git tag v0.9.0
# 在 GitHub 创建空仓库 dsh-rd-agent-team 后：
git remote add origin https://github.com/vector4wang/dsh-rd-agent-team.git
git push -u origin main --tags
```

> 当前机器的 `gh` 尚未登录 GitHub，需要先 `gh auth login` 或手动在网页创建仓库。

## 2. 发布到 npm

先用 npm 账号登录，再发布：

```bash
npm login
npm whoami
npm publish --access public
```

发布前可检查 tarball 文件列表：

```bash
npm pack --dry-run
```

## 3. 提交到插件市场索引

DSH 的社区市场（`realguan/dsh-plugin-market` 与 `dsh-plugin-catalog`）数据来自 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)。

1. Fork `awesome-dsh-plugin/awesome-dsh-plugin`。
2. 在 `data/plugins/` 新增文件 `vector4wang__dsh-rd-agent-team.yml`，内容见 [docs/awesome-dsh-plugin-entry.yml](./awesome-dsh-plugin-entry.yml)。
3. 提交 PR，等待维护者审核并合并。
4. 合并后市场索引每日重建；也可以在 DSH **Plugins → Discover** 里搜索 `dsh-rd-agent-team` 验证。

若暂时不发布 npm，市场索引生成器也可以直接使用 GitHub 仓库与 `v0.9.0` 标签作为 Git 来源（仓库需公开、`package.json` 不再有 `private: true`）。

## 发布前检查清单

- [ ] `npm test` 通过
- [ ] `npm pack --dry-run` 只包含预期文件，不含 `.DS_Store` / `node_modules` / 测试临时文件 / 维护者内部文档
- [ ] GitHub 仓库已创建并推送 `main` 与 `v0.9.0` 标签
- [ ] `assets/icon-180.png` 可访问（市场卡片图标，raw.githubusercontent.com）
- [ ] npm 已发布 `dsh-rd-agent-team@0.9.0`
- [ ] 在 DSH 中通过 **Plugins → Add plugin** 或 `dsh plugin add dsh-rd-agent-team` 实际安装验证
