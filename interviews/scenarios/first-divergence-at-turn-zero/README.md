---
id: first-divergence-at-turn-zero
title: 对比错会话导致的不稳定智能体检查
card: scenarios
kind: incident
level: 3
roles: [ai-evaluation-reliability-engineer, agentic-ai-engineer]
rounds: [debugging, design-review]
tags: [agents, regression-test, sessions, cassettes, determinism]
minutes: 25
lessons: []
manuals: [docker-sandboxes-101#s-session-db-sessions-diff-and-eval]
practice: []
cheatsheet: []
related: [scenarios/eval-failed-with-zero-cost]
updated: 2026-11-03
system:
  version: docker-agent v1.149.0 and sbx v0.47.0
  model: a recorded cassette of ai/qwen3:4b, replayed with no model
  hardware: one Mac, no GPU
source:
  - manuals/docker-sandboxes-101/capture/out/21-two-runs.txt
  - manuals/docker-sandboxes-101/capture/out/18-transcript.txt
  - manuals/docker-sandboxes-101/capture/out/21-sessions-diff.txt
  - manuals/docker-sandboxes-101/capture/out/21-sessions-diff.json
  - manuals/docker-sandboxes-101/capture/out/20-restricted.txt
  - manuals/docker-sandboxes-101/capture/out/21-session-db.txt
  - manuals/docker-sandboxes-101/sections/5-6-session-db-sessions-diff-and-eval.md
---

## Situation

某团队维护了一个小型智能体，用于列出仓库文件并统计代码行数。每次修改其智能体文件都要经过一项检查：运行该智能体，然后用 `sessions diff` 将最新会话与前一次会话进行对比，若两者存在差异则令任务失败。然而在一周之内，这项检查给出了三种截然不同的结果。一次它打印出 `Error: unknown shorthand flag: '1' in -1`。一次它通过了。还有一次它因 `sessions diverged` 失败，并指出首次分歧发生在第 0 轮，其中一侧调用了 `list_directory`，而另一侧调用了 `shell`。

团队将这三种结果视为智能体具有非确定性的证据，甚至有拉取请求提议直接删掉这项检查。你手头拿到了相关命令行、三次对比的输出结果，以及执行这些运行的机器上的会话存储。

## Evidence

- [基于同一回放盒带运行两次文件智能体](evidence/two-replays-of-one-cassette.txt)
- [回放盒带所重放的完整交互记录](evidence/the-five-turns.txt)
- [按帮助文本给出的格式进行的首次尝试](evidence/the-help-form.txt)
- [两次回放的对比结果](evidence/identical-over-five-turns.txt)
- [带 CI 标志对比最新会话与倒数第三个会话](evidence/the-divergence.txt)
- [受限运行的守卫智能体的第一轮交互](evidence/the-third-newest-session.txt)
- [会话表及五个最新会话的标题](evidence/the-sessions-table.txt)

## Questions

1. 这三种结果中，哪些反映了智能体的行为，哪些反映的是命令本身的问题？
2. 来自同一份录制的两次运行彼此一致。回放盒带（cassette）固定住了什么，又留下了哪些自由度？
3. 分歧点指出了第 0 轮的 `list_directory` 对战 `shell`。这两个会话分别是什么，你是如何判断的？
4. 该对比究竟在比较什么，又为什么在发现第一个差异时就停下来？
5. 请重写这项检查，确保任何分歧都只能源于对智能体本身的修改。

## Walkthrough

1. **查看两次运行。** 相同的标志、相同的工作目录、相同的回放盒带、相同的两条用户消息，以及两次完全相同的最终回答。回放盒带保存了录制好的模型回复，而 `--fake` 会在不调用模型的情况下重放这些回复。模型已经被排除在循环之外，因此剩下的自由部分只有操作数和度量方式。
2. **统计轮数。** 回放盒带重放的交互记录包含五次模型回复：一次 `list_directory` 调用、一次回答、一次被用户拒绝的 `shell` 调用、一次 `read_file` 调用，以及一次回答。这五次回复就是对比报告中的五轮（turns）。
3. **查看失败的命令。** 帮助文本给出了带裸负数引用的命令形式，而参数解析器把第一个负数引用读成了短标志。报错信息只指向了标志解析器，与智能体无关。正如第二个命令所示，在引用前加上 `--` 即可。这个结果不能说明智能体的任何问题。
4. **查看通过的那次。** 两次回放对比在全部五轮上完全一致，JSON 格式输出计数为 `turns_a` 5、`turns_b` 5、`turns_matched` 5。这正是该检查存在的目的。
5. **查看失败的那次。** 这次对比的对象是拥有 5 轮的最新会话，以及拥有 6 轮的倒数第三个会话。最新会话首先调用了 `list_directory`。倒数第三个会话则首先调用了 `shell` 并执行 `echo m101-ok`。这第一次调用恰好匹配了另一个智能体文件（即守卫智能体）的受限运行，它响应的是另一条完全不同的用户消息。引用 `-3` 根本没有指向文件智能体的某次运行。
6. **查看会话存储。** 相对引用会按创建时间计算同一个 `session.db` 中的所有会话，而该表保存了所有智能体文件的运行记录以及团队运行时的子会话。最新的五行记录标题全都是 `Running agent`，因此仅靠标题无法区分不同的运行。在这台机器上最后运行的是什么，`-1` 就指向什么。
7. **弄清对比度量的是什么。** 它对比的是工具调用序列，并忽略助手的散文回复文本。一旦出现第一个差异，之后每一轮都处于其下游，因此它报告一处分歧后便会停止。

## Resolution

智能体并没有发生变化。不稳定的结果来自操作数：指向共享会话存储（其中混杂了其他智能体的运行记录）的相对引用，以及一条来自帮助文本却被解析器拒绝的命令形式。唯一诚实的那次对比（基于同一回放盒带的两次重放）在全部五轮上都完全匹配。

修复后的检查需要固定三件事。第一是固定模型：使用 `--record=PATH` 和 `--models-gateway` 录制一个回放盒带，再用 `--fake` 重放两侧，每次消息仅包含一次工具调用，因为同一轮中包含两次并行调用在重放时会返回 500。第二是固定操作数：通过 `--data-dir` 为检查分配专属的数据目录，使其 `session.db` 只保存自身的运行记录，并在引用前加上 `--`。第三是固定度量方式：运行 `sessions diff --fail-on-divergence`，并只读取第一处分歧。现有通过的结果就是明证：当两侧使用同一份回放盒带时，报告统计出 5 轮中匹配 5 轮，退出码为 0。

## Wrong turns

- "智能体具有非确定性，因此删掉这项检查。" 基于同一回放盒带的两次重放已经在全部五轮上完全匹配。失败的那次对比实际上比较了两个不同的智能体。
- "把引用写成带引号的 `'-1'` 来修复标志报错。" 解析器依然会看到前导连字符。必须使用 `--` 来终止标志解析。
- "改为对比助手文本而不是工具调用。" 散文文本在实时运行之间本来就会变化，对比故意忽略它。工具调用序列才是智能体的行为。
- "继续读取第 0 轮之后的轮次来寻找更多缺陷。" 第一个分歧之后的所有内容都处于其下游，不再具有可比性，因此不会继续对比。

## Generalize

针对智能体的回归测试需要固定三件事：模型回复、操作数和度量指标。回放盒带固定第一项。私有会话存储与显式引用固定第二项。仅比较工具调用并在第一处差异处停止的比对方式固定第三项。当一项检查在通过与失败之间反复横跳时，先弄清楚它到底在比较什么，再去责怪它所度量的对象。

## Taught in

[会话管理章节](../../../manuals/docker-sandboxes-101/sections/5-6-session-db-sessions-diff-and-eval.md#sessions-diff)展示了帮助命令形式、实际可用的命令形式以及这次分歧。
