# `sbx skills add` 与 `skills: true`

> 一个共享技能存储默认以只读方式接入所有受支持智能体的沙箱，而 `docker-agent` 在启用 `skills: true` 时不读取该存储，改为扫描自身约定的技能目录。

你在笔记本的 `~/.claude/skills` 下保存了一个 `pdf` 技能，但沙箱内部的智能体拥有独立的主目录，根本看不到它。共享技能存储正是为你集中存放技能、并让每个受支持智能体沙箱自动读取而设的唯一目录。

读完本节后，你可以向共享存储填充技能、选择每个沙箱挂载该存储的方式，并为 `docker-agent` 开启同样的技能加载。

## 共享技能存储 {#s-sbx-skills-add-and-skills-true-the-store}

**技能（Skill）：** 包含 `SKILL.md` 的目录。智能体会先将其元数据读入系统提示词，并在任务匹配时按需加载正文 {{docs-agent How Skills Work}}。

**共享技能存储（Shared skills store）：** `sbx` 链接进每个受支持智能体沙箱的宿主机目录。在实录宿主机上该目录初始为空：

```listing
title: 添加任何技能之前的存储状态
source: capture/out/15-skills-ls.json
lang: json
---
{
  "store": "$HOME/Library/Application Support/com.docker.sandboxes/sandboxes/agent-skills",
  "skills": []
}
```

Linux 上该存储位于 `~/.local/state/sandboxes/sandboxes/agent-skills`，Windows 上位于 `%LOCALAPPDATA%\DockerSandboxes\sandboxes\state\agent-skills` {{docs-sbx Import skills from the host}}。执行 `sbx reset` 会清空共享技能存储 {{docs-sbx Shared store behavior}}。

## add、import、ls、rm 与 update {#s-sbx-skills-add-and-skills-true-add-import-ls-rm-and-update}

`sbx skills add <repository>` 从 Git URL 或 GitHub 的 `owner/repository` 安装技能，要求仓库至少包含一个合法的 `SKILL.md` 文件 {{help-sbx sbx skills add}}。`--skill NAME` 可按名称挑选技能（支持重复传参或逗号分隔），例如 `sbx skills add anthropics/skills --skill pdf`。由于该步骤需要联网访问 GitHub，采集套件未录制 `add`。`sbx skills update` 只会更新由 `add` 安装的技能，`sbx skills rm` 则会在删除前请求确认 {{help-sbx sbx skills update}}。

`sbx skills import` 从宿主机已有位置复制技能，按以下顺序扫描六个目录，若出现重名则最先扫描到的副本胜出 {{help-sbx sbx skills import}}：

| 宿主机来源目录 | 对应智能体 | 沙箱内挂载目标 |
|---|---|---|
| `~/.agents/skills` | Codex 与 Devin | `/home/agent/.agents/skills` |
| `~/.claude/skills` | Claude Code | `/home/agent/.claude/skills` |
| `~/.config/opencode/skills` | OpenCode | 文档表格未列出 |
| `~/.copilot/skills` | Copilot | `/home/agent/.copilot/skills` |
| `~/.cursor/skills` | Cursor | `/home/agent/.cursor/skills` |
| `~/.factory/skills` | Droid | `/home/agent/.factory/skills` |

扫描顺序来自帮助文本，挂载目标来自官方文档 {{docs-sbx Import skills from the host}}。Claude、Codex、Copilot、Cursor、Droid 与 OpenCode 均可使用导入的技能 {{help-sbx sbx skills import}}。`sbx skills import` 于 v0.37.0 引入，`add`、`update` 与 `rm` 则于 v0.42.0 引入 {{rel-sbx v0.42.0}}。

## 沙箱如何看到存储内容 {#s-sbx-skills-add-and-skills-true-how-a-sandbox-sees-the-store}

默认情况下，存储中的各条目会以只读方式链接到智能体的技能目录中，而该目录本身依然保持可写，以便套件在旁边安装其他技能 {{help-sbx sbx skills}}。这些链接是在容器启动时建立的 {{help-sbx sbx skills}}，因此修改已有技能会立即生效，但向存储新增条目需要沙箱下次启动才能看到 {{help-sbx sbx skills}}；删除某项技能则会立刻使其链接失效。

在 `sbx run` 或 `sbx create` 上使用 `--skills off|readonly|readwrite` 可按沙箱选择模式；`readwrite` 会直接将整个存储覆盖挂载到目标目录，使沙箱内的写入共享回宿主机。默认模式为 `readonly`（即 `skills.defaultMode` 设置的值，实录宿主机保持默认值，[见实录](manuals/docker-sandboxes-101/capture/out/02-settings.txt)）。这一三选一标志于 v0.43.0 取代了旧的 `--no-share-skills` {{rel-sbx v0.43.0}}。采集套件未在沙箱内部列出该目录，因此不展示链接的具体形态。

在 v3 套件中，由于运行时无法事先知晓任意智能体的技能读取位置，需要由智能体通过 `agent-skills@1` 自行声明路径 {{kitcap agent-skills@1}}。省略 `mode` 时，运行时必须使用 `readonly` {{kitcap agent-skills@1}}。最终生效的访问权限取宿主机设置与套件 `mode` 中较严格的一方，而将路径提升为 `readwrite` 属于权限放宽，会触发审批停顿，详见[能力声明一节](#s-com-docker-sandbox-capabilities)。

## docker-agent 与 skills: true {#s-sbx-skills-add-and-skills-true-docker-agent-and-skills-true}

`docker-agent` 不读取 sbx 的共享技能存储，而是自行扫描约定的目录（其中 `~/.claude/skills/` 与 `~/.agents/skills/` 恰好也是上文的导入来源）。Docker Agent 会在标准目录中查找 `SKILL.md` 文件 {{docs-agent How Skills Work}}，并将每项技能的名称与描述注入系统提示词 {{docs-agent How Skills Work}}：

| 路径 | 扫描方式 |
|---|---|
| `~/.codex/skills/` | 递归扫描 |
| `~/.claude/skills/` | 仅扫描直接子目录 |
| `~/.agents/skills/` | 递归扫描 |
| `.claude/skills/` | 仅扫描当前目录 |
| `.github/skills/` | 从 git 根目录到当前目录逐级扫描 |
| `.agents/skills/` | 从 git 根目录到当前目录逐级扫描 |

在智能体文件中，设置 `skills: true` 会加载全部发现的技能，传入列表则限定范围，设为 `false` 则关闭 {{docs-agent Filtering Skills}}。列表中的元素若为 `local` 或 `http://`/`https://` URL 则视为技能来源，其他字符串则作为技能名称。如果某个名称未匹配到任何已发现的技能，启动时会打印警告并忽略该条目 {{docs-agent Filtering Skills}}。智能体需要启用 `filesystem` 工具集才能读取技能文件，详见[工具集一节](#s-toolsets-and-mcps)。技能前置元数据中的 `context: fork` 会指示智能体在隔离的子智能体中运行该技能 {{docs-agent Running a Skill as a Sub-Agent}}。

## 在 docker-agent 沙箱中 {#s-sbx-skills-add-and-skills-true-in-a-docker-agent-sandbox}

当运行 `docker-agent run --sandbox` 时，微虚拟机内部无法直接看到上述宿主机路径。为此，Docker Agent 会在沙箱启动前构建一个临时套件，并以只读方式按相同路径挂载进微虚拟机 {{docs-agent Auto-Kit}}，同时把在宿主机找到的所有 `SKILL.md` 复制到 `<kit>/skills/<skill-name>/` 下 {{docs-agent What gets staged}}。每个文本文件都会经过密钥脱敏处理，传入 `--no-kit` 可关闭该暂存流程。[端到端一节](#s-docker-agent-run-sandbox-end-to-end)展示了实际暂存内容的摘要输出。

```takeaways
- 使用 `sbx skills add` 或 `sbx skills import` 一次性填充共享存储，需要看到新增条目时重启或重建沙箱。
- 保持默认的 `readonly` 模式，仅在确实需要沙箱反向修改共享技能时才启用 `readwrite`。
- 在智能体文件中同时配置 `skills: true` 与 `filesystem` 工具集。
- 宿主机运行 `docker-agent` 时把技能放进它自扫的六个目录，因为它不读取共享技能存储。
- 运行 `--sandbox` 时不要加 `--no-kit`，以便把智能体文件所需的技能一并带入微虚拟机。
```

Sources: 参考来源：help-sbx sbx skills, sbx skills add, sbx skills import, sbx skills update (research/sources/help-sbx.md); docs-sbx Share agent skills, skills.defaultMode (research/sources/docs-sandboxes.md); docs-agent Skills, Sandbox Mode Auto-Kit (research/sources/docs-docker-agent.md); kitcap agent-skills@1 (research/sources/kit-capabilities.md); rel-sbx v0.37.0, v0.42.0, v0.43.0 (research/sources/sbx-releases.md); capture/out/02-settings.txt, 15-skills-ls.json, 15-skills-ls.txt
