# 中间件：六大钩子及其执行顺序

> 每个中间件提供六个钩子，其中四个节点钩子会变成图中的节点；进入时 `before_*` 按列表正序执行，返回时 `after_*` 按列表逆序执行。

你为智能体添加了一个日志中间件和一个脱敏中间件。结果日志里记下的输入已经是脱敏后的文本，而输出却仍然是未脱敏的原始文本。造成这个现象的正是 `middleware` 列表的排列顺序，而且它在进入和退出两个方向上按相反顺序生效。

读完本节后，你将能够编写自定义中间件，并准确指出它的每个钩子在图中何处运行。你还可以预测多个中间件组合时的钩子执行顺序，并判断改变顺序会破坏什么逻辑。

## 六个钩子 {#s-middleware-hooks-and-their-order-the-six-hooks}

**中间件（Middleware）：** `AgentMiddleware` 子类的实例，由 `create_agent` 在智能体循环的固定节点上调度运行。

**节点钩子（Node hook）：** 会被 `create_agent` 编译为独立图节点的钩子。它接收当前状态与运行时对象，返回状态更新字典或 `None`。

**包装钩子（Wrap hook）：** 接收请求与 `handler` 回调，并通过调用 handler 来执行模型或工具的钩子。它可以改写请求、重复调用 handler，或直接返回结果而不调用下层。

| 钩子 | 类型 | 运行时机 | 返回值 |
|---|---|---|---|
| `before_agent` | 节点 | 每次运行开始时执行一次 | 状态更新或 `None` |
| `before_model` | 节点 | 每次模型调用之前 | 状态更新或 `None` |
| `wrap_model_call` | 包装 | 在 `model` 节点内部包裹每次模型调用 | `ModelResponse`、`AIMessage` 或 `ExtendedModelResponse` |
| `after_model` | 节点 | 每次模型调用之后 | 状态更新或 `None` |
| `wrap_tool_call` | 包装 | 在 `tools` 节点内部包裹每次工具调用 | `ToolMessage` 或 `Command` |
| `after_agent` | 节点 | 每次运行结束时执行一次 | 状态更新或 `None` |

每个钩子都有一个以 `a` 开头的异步版本，例如 `abefore_model`。只实现了同步 `wrap_model_call` 的中间件如果放到 `ainvoke` 下运行，会直接抛出 `NotImplementedError` {{code libs/langchain_v1/langchain/agents/middleware/types.py}}。中间件还可以声明 `tools` 与 `state_schema`，`create_agent` 会把它们一并合入智能体。

套件中的 `Traced` 中间件会在每个钩子执行时写入一行日志，它的模型包装钩子展示了所有包装钩子的标准写法：

```listing
title: 一个 wrap_model_call 钩子示例
source: capture/s_agents.py
lang: python
note: Traced 中间件的一个方法，其余钩子各自追加一行日志。
---
    def wrap_model_call(self, request, handler):
        self.log.append(f"{self.label}.wrap_model_call enter")
        response = handler(request)
        self.log.append(f"{self.label}.wrap_model_call exit")
        return response
```

如果只需要一两个钩子，可以直接使用 `before_model`、`after_model`、`before_agent`、`after_agent`、`wrap_model_call`、`wrap_tool_call` 与 `dynamic_prompt` 等装饰器把单个函数变成中间件。

## 钩子如何变成图节点 {#s-middleware-hooks-and-their-order-hooks-become-nodes}

套件用三个 `Traced` 实例构建了 `middleware=[A, B, C]`。每个节点钩子都变成了一个名为 `<middleware name>.<hook>` 的图节点。进入方向上的边按列表正序依次串联它们：

```listing
title: 进入 model 节点前的边连接
source: capture/out/09-middleware-order.txt
lang: json
note: 仅保留从 __start__ 到 model 的边。
---
  "A.before_agent -> B.before_agent",
  "A.before_model -> B.before_model",
…
  "B.before_agent -> C.before_agent",
  "B.before_model -> C.before_model",
…
  "C.before_agent -> A.before_model",
  "C.before_model -> model",
…
  "__start__ -> A.before_agent",
```

退出方向上，`model` 之后的边首先指向列表里的最后一个中间件：

```listing
title: 离开 model 节点后的边连接
source: capture/out/09-middleware-order.txt
lang: json
note: 仅保留 after_model 相关的边。
---
  "A.after_model -> A.before_model",
  "A.after_model -> C.after_agent",
  "A.after_model -> tools",
…
  "B.after_model -> A.after_model",
…
  "C.after_model -> B.after_model",
…
  "model -> C.after_model",
```

`A.after_model` 是模型调用后最后一个执行的节点钩子。它的三条出边分别通往 `tools`、经由 `C.after_agent` 通往结束节点，或因跳转回到 `A.before_model`。`tools` 执行完毕后，循环会直接回到 `A.before_model`，因此 `before_agent` 钩子在每次运行中只会执行一次。

[Figure](#fig-4-5b) 根据 Mermaid 文本绘制了同一张图：前置钩子向下串联进入 `model`，后置钩子则按逆序串联走向结束。

```figure
id: fig-4-5b
kind: structure
title: 挂载中间件 A、B、C 后的图结构
claim: 前置钩子按列表顺序串入 model，after_model 钩子按逆序串联，再由 A.after_model 决定去往 tools、结束还是回到 A.before_model。
caption: 从顶部的 __start__ 开始阅读。蓝色方框为钩子节点。两侧的虚线琥珀色通道会折返至 A.before_model。数据来自 capture/out/49-draw-middleware.txt。
```

## 单次工具往返的完整执行顺序 {#s-middleware-hooks-and-their-order-the-order-of-one-tool-round-trip}

套件运行了一个包含一次工具调用的问题，并记录了每一个钩子的触发顺序：

```listing
title: 单次工具往返的钩子执行顺序
source: capture/out/09-middleware-order.txt
lang: json
note: 仅展示第一次模型调用与工具调用；第二次模型调用会重复模型部分，最后由三个 after_agent 钩子结束运行。
---
  "A.before_agent",
  "B.before_agent",
  "C.before_agent",
  "A.before_model",
  "B.before_model",
  "C.before_model",
  "A.wrap_model_call enter",
  "B.wrap_model_call enter",
  "C.wrap_model_call enter",
  "  model called",
  "C.wrap_model_call exit",
  "B.wrap_model_call exit",
  "A.wrap_model_call exit",
  "C.after_model",
  "B.after_model",
  "A.after_model",
  "A.wrap_tool_call enter add",
  "B.wrap_tool_call enter add",
  "C.wrap_tool_call enter add",
  "C.wrap_tool_call exit",
  "B.wrap_tool_call exit",
  "A.wrap_tool_call exit",
…
  "C.after_agent",
  "B.after_agent",
  "A.after_agent"
```

这一执行顺序遵循三条简洁的规则，[figure](#fig-4-5) 对其进行了可视化展示：

1. `before_agent` 与 `before_model` 钩子按列表正序执行（A、然后 B、然后 C）。
2. `after_model` 与 `after_agent` 钩子按列表逆序执行（C、然后 B、然后 A）。
3. 包装钩子呈洋葱式嵌套。列表中的第一个中间件位于最外层，因此 A 最先进入、最后退出。

```figure
id: fig-4-5
kind: flow
title: 三个中间件的钩子执行顺序
claim: 节点钩子在模型前按 A、B、C 执行，在模型后按 C、B、A 执行；包装钩子则嵌套执行且 A 处于最外层。
caption: 自左向右阅读轨迹。每个圆点代表对应泳道 A、B 或 C 中的一个节点钩子，每个横条代表一个包装钩子从进入至退出。下方按编号标注了各个阶段，最底行展示了围绕 model 节点的边。数据来自 capture/out/09-middleware-order.txt。
```

自定义中间件文档页也陈述了这三条规则 {{docs oss/python/langchain/middleware/custom}}，我们的捕获实测在固定版本下与其完全一致。

## 顺序改变会带来什么影响 {#s-middleware-hooks-and-their-order-what-the-order-changes}

如果某个中间件必须看到最原始的请求以及最终的响应，请把它放在列表第一位。排在最前面的包装钩子能观察到后续所有中间件的改动；排在最前面的节点钩子会在模型前最先运行、在模型后最后运行。

但 `after_model` 的逆序执行也有副作用：如果在 `after_model` 中设置 `jump_to`，它会在所有排在它前面的中间件的 `after_model` 钩子之前运行。如果排在前面的正好是 `HumanInTheLoopMiddleware`，这次跳转就会直接绕过人工审核。而反过来排在 batched 模式下也同样出过问题：被拒绝的工具调用竟然还是执行了。[第 6.5 节](#s-human-in-the-loop-batched-and-per-call)演示了这两种情形（参见 issue langchain#40492），并证明 per_call 模式在两种顺序下都安全 {{issue langchain#40492}}。人机协同文档页也建议把 `HumanInTheLoopMiddleware` 放在重试和错误处理中间件之前 {{docs oss/python/langchain/human-in-the-loop}}。

**jump_to：** 节点钩子返回的特殊键，用于将执行流跳转至 `model`、`tools` 或 `end`。钩子必须通过 `hook_config(can_jump_to=...)` 或装饰器的 `can_jump_to` 选项显式声明目标，才能使用该键。

## 中间件名称必须唯一 {#s-middleware-hooks-and-their-order-names-must-be-unique}

`create_agent` 通过中间件的 `name` 属性来命名它，而该属性默认为类名。同一个类的两个实例会拥有相同的名称，智能体会直接拒绝它们：

```listing
title: 传入两个同名中间件时的报错
source: capture/out/09-middleware-order.txt
lang: text
---
create_agent(middleware=[A, A]):

raised builtins.AssertionError: Please remove duplicate middleware instances.
```

如果需要在同一个智能体中使用同一中间件类的两个实例，必须为每个实例赋予唯一的 `name`。套件中的 `Traced` 中间件就把自身的 label 作为名称返回：

```listing
title: 自定义 name 属性示例
source: capture/s_agents.py
lang: python
---
    @property
    def name(self):
        return self.label
```

[第 8.3 节](#s-cost-the-framework-against-a-plain-sdk-loop)给出了每个中间件钩子的实测时间开销。

```takeaways
- 当中间件需要看到最原始的请求和最终的响应时，把它放在 middleware 列表的第一位。
- 牢记 after_model 钩子按列表逆序执行。
- 当存在其他在 after_model 中设置 jump_to 的中间件时，使用 per-call 审核模式。
- 为每一个中间件实例提供唯一的 name。
- 当智能体在 ainvoke 下运行时，务必为所有包装钩子实现对应的异步版本。
```

Sources: 捕获代码与输出 capture/s_agents.py, capture/out/09-middleware-order.txt, capture/out/49-draw-middleware.txt；docs.langchain.com（文档提交 04d4d4a：oss/python/langchain/middleware/custom, oss/python/langchain/human-in-the-loop）；issue langchain#40492；源码位置 libs/langchain_v1/langchain/agents/middleware/types.py 与 libs/langchain_v1/langchain/agents/factory.py（langchain==1.5.0）。
