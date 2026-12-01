# 时间旅行：重放、update_state 与分叉

> 从过去某个检查点重放（Replay）会重新运行之后的每一个节点，而 `update_state` 会在旧分支旁新建一条分支——两者都不会读取历史缓存结果，也不会抹除已有历史。

智能体扣了一次款，而你想看看如果当时换一条指令它会怎么做。你从历史里挑出一个更早的检查点重新运行，结果银行卡又被扣了一次款——因为重放并不会复用旧的工具返回值，而是实打实地重新调用了工具。

读完本节后，你将能够列出线程的历史检查点、从任意检查点重放、使用 `update_state` 分叉线程，并准确说出哪些节点会重新运行。

## 线程的历史记录 {#s-time-travel-replay-update-state-and-forks-the-history-of-a-thread}

**状态历史（State history）：** 调用 `get_state_history(config)` 返回的单个线程的检查点列表，按从新到旧排列。

捕获套件中的智能体配有一个 `charge` 工具，用来记录每次扣款金额。一轮输入 `Charge 10.` 的对话保存了五个检查点，每个检查点都指向其父检查点，而最新的检查点没有下一个待执行节点：

```listing
title: 一轮对话的检查点历史
source: capture/out/30-state-history-forks.txt
lang: json
note: 节略为前两个检查点的 step、source、next 与 ID，messages 已节略。
---
  "step": 3,
  "source": "loop",
  "next": [],
  "checkpoint_id": "<uuid-1>",
  "parent_checkpoint_id": "<uuid-2>",
…
  "step": 2,
  "source": "loop",
  "next": [
    "model"
  ],
  "checkpoint_id": "<uuid-2>",
  "parent_checkpoint_id": "<uuid-3>",
```

每一条历史记录的 `config` 都包含 `thread_id`、`checkpoint_ns` 和 `checkpoint_id`。下文所有操作都以这份配置作为检查点的定位地址。

## 重放 {#s-time-travel-replay-update-state-and-forks-replay}

**重放（Replay）：** 以过去某个检查点的 `config` 调用 `invoke(None, config)`。运行会从该检查点出发，重新执行其 `next` 指向的节点及之后的所有步骤。

捕获套件从 `next` 为 `tools` 的检查点开始重放，结果工具又运行了一次，该线程的检查点总数也从 5 个增加到了 8 个：

```listing
title: 从 tools 之前的检查点重放
source: capture/out/30-state-history-forks.txt
lang: text
---
charge calls so far (the tool ran again on replay):
[
  10,
  10
]

checkpoints on the thread now: 8
```

重放时模型收到了与首次运行完全相同的消息列表；在温度为 0 时，它给出了相同的回答 `The card has been successfully charged with 10 units.`，银行卡也因此被扣款两次。如果模型开启了随机采样，重放时甚至可能给出不同的回答。官方文档的 time travel 页面说明一致：重放会重新运行这些节点，包括其中的模型调用、API 请求以及中断 {{docs oss/python/langgraph/use-time-travel}}。

## update_state 会创建分叉 {#s-time-travel-replay-update-state-and-forks-update-state-makes-a-fork}

**分叉（Fork）：** 以某个历史检查点为父节点生成的新检查点。从它继续运行会在旧分支旁边生长出一条新分支，而所有旧检查点都会保留原样。

`update_state(config, values)` 会把 `values` 写入 `config` 所指定检查点之后的一个新检查点中；该更新会经过归约器处理，就像某个节点返回了这份更新一样。捕获套件在首个 `model` 检查点处插入了一条新的人类消息：

```listing
title: 插入一条人类消息创建一个分叉
source: capture/s_persist.py
lang: python
---
    first_model = next(s for s in reversed(states) if s.next == ("model",))
    forked = agent.update_state(first_model.config, {"messages": [{"role": "user", "content": "Actually, charge 99."}]})
```

新检查点的来源（source）为 `update`、步数（step）为 1，其父检查点正是第 0 步的那个检查点，而它的 `next` 依然是 `model`。从这个新分叉继续运行后完成了 99 的扣款，同时第一条分支上的扣款记录依然完整保留在列表里：

```listing
title: 分叉检查点及从它继续运行的结果
source: capture/out/30-state-history-forks.txt
lang: json
note: 分叉节点仅保留 step、source、next 与 parent，后附运行后的扣款列表。
---
  "step": 1,
  "source": "update",
  "next": [
    "model"
  ],
  "checkpoint_id": "<uuid-6>",
  "parent_checkpoint_id": "<uuid-4>",
…
charge calls:
[
  10,
  10,
  99
]
```

time travel 页面特别提醒：`update_state` 并不会把线程“回滚”抹去过去 {{docs oss/python/langgraph/use-time-travel}}。现在这条线程上已经并存着三条分支：首次运行、重放分支，以及更新分叉。

## 使用 as_node 冒充某个节点写入 {#s-time-travel-replay-update-state-and-forks-write-as-a-node-with-as-node}

`update_state` 支持传入 `as_node`，指明这次更新算作由哪个节点产生，随后 LangGraph 就会按该节点刚运行完的路由规则去决定下一个节点。捕获套件利用 `interrupt_before=["tools"]` 让智能体在进入 `tools` 前暂停，接着以 `tools` 节点的名义手工写入一条工具结果，随后运行直接继续前往 `model`：

```listing
title: 手工写入一条工具执行结果
source: capture/out/30-state-history-forks.txt
lang: json
---
[
  "human: Charge 5.",
  "ai: ",
  "tool: charged 5 by hand",
  "ai: It seems there was a misunderstanding. I cannot perform actions like charging a card manually. If you'd like, I can assist you with other tasks or help guide you through the correct process. Let me know how I can assist!"
]

charge calls (unchanged):
[
  10,
  10,
  99
]
```

工具本身并没有运行。这里模型回答自己无法手动扣款，是因为它误解了手工写入的那句结果文案；实际使用时请用工具平常返回的标准措辞（比如 `charged 5`）。当你把本应由工具完成的工作在智能体外部由人工代劳时，就可以用这一招。注意写入的 `ToolMessage` 必须携带正在等待的那个调用的 `tool_call_id`。

## 地址信息必须完整 {#s-time-travel-replay-update-state-and-forks-the-address-must-be-complete}

`update_state` 需要完整的检查点地址。实验脚本在调用它时只传了 `thread_id` 和 `checkpoint_id`，结果抛出了 `KeyError: 'checkpoint_ns'`。务必直接传入 `get_state_history` 返回条目的 `config`，或者对于不含子图的普通图显式加上 `"checkpoint_ns": ""`。

## 实验计数结果 {#s-time-travel-replay-update-state-and-forks-what-the-lab-counted}

**我们实测了**重放与分叉的具体行为：环境为 Mac，使用 `InMemorySaver`，每种情况运行一次。图依次串联了 `a`、`b`、`c` 三个节点，每个节点给 `x` 加 1。首次运行保存了 5 个检查点。从 `b` 之前的检查点重放时，`b` 运行 1 次、`c` 运行 1 次、`a` 运行 0 次，并新增了 3 个检查点，其中第一个的来源为 `fork`。

对同一个检查点调用 `update_state` 将 `x` 设为 100 时，没有运行任何节点，而是新增了一个来源为 `update` 的检查点并保留了所有旧检查点；随后从它继续运行，将 `b` 和 `c` 各跑一遍，最终 `x` 等于 102。此时线程中一共存有 11 个检查点，分布在三条分支上。[图](#fig-6-6)画出了这三条分支。

```figure
id: fig-6-6
kind: tree
title: 同一线程上的三条分支
claim: 从 b 之前的检查点发起的重放与 update_state 各自在首次运行旁开出一条新分支，且所有旧检查点全部保留。
caption: 从顶部的输入检查点向下阅读。每个方框表示一个检查点，标注了 step 与 x 的值。琥珀色方框为重放产生的分叉，紫色方框为 update 产生的分叉。数据源自 capture/lab/summary/replay-fork-mac.json。
```

我们在 x86 服务器虚拟机上用 Qwen3 4B 和单工具智能体跑了 3 次，每次得到的调用次数都完全一致：从 `next` 为 `model` 的 step 0 重放会发起 2 次模型调用和 1 次工具调用；从 `next` 为 `tools` 的 step 1 重放会发起 1 次模型调用和 1 次工具调用。也就是说，重放的开销等同于从该检查点往后重新跑一遍原流程。在重放前，务必确保该检查点之后的每个节点都可安全重复执行。

官方文档指出无法对默认子图的内部节点之间进行时间旅行 {{docs oss/python/langgraph/use-time-travel}}。实验尚未实测子图内部的时间旅行，该部分将在下一版补充，详见[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)。

```takeaways
- 按从新到旧读取 get_state_history，并直接用条目的 config 作为检查点地址。
- 要预期重放会重新运行该检查点之后的每一个节点，包括其中的模型与工具调用。
- 使用 update_state 分叉线程，并记住所有历史检查点都不会被删除。
- 传入 as_node="tools" 以记录由人工代为产生的工具结果。
- 调用 update_state 时传入 history 提供的完整 config（包含 checkpoint_ns）。
```

Sources: capture/s_persist.py, capture/out/30-state-history-forks.txt; capture/lab/summary/replay-fork-mac.json, capture/lab/T17-claims-mac/02-replay-and-fork.jsonl, capture/lab/summary/replay-fork-x86.json, capture/lab/T17-claims-x86/01-claims.jsonl; libs/langgraph/langgraph/pregel/main.py 与 libs/checkpoint/langgraph/checkpoint/memory/__init__.py（langgraph 1.2.22）; docs.langchain.com（docs 提交 04d4d4a：oss/python/langgraph/use-time-travel）。
