---
id: clone-mode-and-the-hidden-hook
title: git diff 干干净净，.git/hooks 里却多了个脚本
card: sandboxes
kind: debug
level: 2
roles: [agentic-ai-engineer, applied-ai-engineer, forward-deployed-ai-engineer]
rounds: [debugging, system-design]
tags: [sandbox, workspace, clone-mode, git, supply-chain]
minutes: 8
lessons: []
manuals: [docker-sandboxes-101#s-clone-and-run-sandbox-source]
practice: []
cheatsheet: [docker-sandboxes, coding-agents]
related: [sandboxes/hypervisor-is-the-boundary]
updated: 2026-11-03
---

你让智能体在默认工作区挂载模式下连夜在沙箱里改造一个仓库。早上回来一看，`git diff` 干干净净，但 `.git/hooks/pre-commit` 下却多出了一个新文件。解释智能体是如何写出一个 `diff` 完全看不见的文件的、哪种工作区模式能阻止它，以及在该模式下智能体的提交记录如何回到宿主机。

## Short answer

默认挂载方式是将宿主机目录以读写模式直接挂载到虚拟机同一绝对路径下，因此智能体可以修改目录树里的任何东西，包括 Git 钩子、CI 配置、`package.json` 脚本和智能体设置，而 `.git/hooks` 下的钩子永远不会出现在 `git diff` 里。创建时加上 `--clone` 会让智能体在私有克隆体上工作，宿主机仓库则以只读方式挂载在 `/run/sandbox/source`，从而拒绝一切回推修改。提交记录通过 `sbx` 在虚拟机内部启动并在宿主机回环端口暴露的 git daemon 回传，宿主机仓库会自动注册名为 `sandbox-<name>` 的远程仓库，在删除沙箱前执行一次 `fetch` 即可拉回所有提交。

## Full answer

### 三种工作区模式

| 模式 | 智能体看到什么 | 它能修改宿主机上的什么 |
|---|---|---|
| 直接挂载 | 同路径下的宿主机目录，`virtiofs`，可读写 | 目录树内一切文件，包括 Git 钩子 |
| 无挂载 | 模板自带的工作目录 `/home/agent/workspace` | 什么都改不了 |
| `--clone` | 同路径下位于独立 ext4 卷的私有克隆体，`origin` 指向 `/run/sandbox/source` | 什么都改不了，源目录挂载为只读 |

追加路径遵循第一个路径的模式，加上 `:ro` 可将单个目录甚至单个文件设为只读。`sbx run` 不传路径参数时会默认挂载当前目录，这正是本题踩中的陷阱。

### 实测克隆模式记录的现象

在沙箱内执行 `touch /run/sandbox/source/x` 会报 `Read-only file system`，向 `origin` 执行 `git push` 则会因 `remote unpack failed` 被拒。虚拟机内的 git daemon 监听 9418 端口，CLI 会在宿主机的 `.git/config` 写入两条 fetch 引用规范，因此一次拉取即可更新 `refs/remotes/sandbox-<name>/<branch>` 和 `refs/sandboxes/<name>/<branch>`。执行 `sbx rm` 会移除该远程仓库与 daemon 并打印恢复命令，而此前拉取过的 `refs/sandboxes` 副本在删除后依然保留。`sbx stop` 会停止 daemon，重启后会分配新端口并重写远程 URL。

### 克隆模式拦不住什么

它只阻断写入，不阻断读取。仓库目录下未跟踪的 `.env` 文件在克隆环境里依然可读，因此切勿将敏感凭据放进准备克隆进沙箱的仓库中。该标志在 v0.31.0 取代了 `--branch`，且在重新连接已有沙箱时无效，必须在 `sbx create` 时就选定。

## Follow-ups

- **Level 2:** 能把一个已经建好的沙箱切换成克隆模式吗？ Expected: 不能；模式在创建时就已固定，重连时传入该标志不起任何作用，必须删除重建。
- **Level 3:** 智能体在沙箱内的 `main` 分支做了提交，宿主机 `fetch` 后这个提交落在哪里？ Expected: 落在 `refs/remotes/sandbox-<name>/main` 和 `refs/sandboxes/<name>/main`，而不会直接改动宿主机本地的 `main`。
- **Level 3:** 你拉取过一次后删除了沙箱，还能找回什么？ Expected: 已拉取的提交全都能找回；`refs/sandboxes/<name>/<branch>` 在删除后依然留存，可用 `git branch <local> refs/sandboxes/<name>/<branch>` 恢复，但最后一次拉取之后的新提交会随克隆卷销毁，因此要在 `sbx rm` 前先拉取。
- **Level 4:** 克隆模式还留着哪类风险？如何封堵？ Expected: 读取泄漏风险；诸如 `.env` 之类的未跟踪文件仍可通过只读挂载被读取，应把密钥移出仓库或只挂载更窄的子路径。

## Wrong answers

- "跑一下 `git status` 就能看见那个钩子文件。" `.git/` 目录下的文件不属于工作树，`status` 和 `diff` 都不会列出它们。
- "把仓库以 `:ro` 挂载就能保护钩子又能让智能体提交。" 只读挂载会连智能体自己的本地提交也一并阻断；克隆模式才能既给它可写副本又保住宿主机只读。
- "加上 `--branch` 让智能体在单独分支上改代码。" 该标志已被移除，现在执行只会报错并提示改用 `--clone`。

## Taught in

手册中的 [克隆模式章节](../../../manuals/docker-sandboxes-101/sections/3-2-clone-and-run-sandbox-source.md) 记录了被拒绝的推送、两条 refspec 以及删除后留存的引用。
