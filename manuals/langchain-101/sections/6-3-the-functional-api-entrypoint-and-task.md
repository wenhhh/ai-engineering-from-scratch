# 函数式 API：@entrypoint 与 @task

> 被 `@entrypoint` 装饰的函数在每次恢复时都会从头开始重跑，但暂停前已经完成的每个 `@task` 会直接返回已保存的结果，而不会再次执行。

你手上已经有一个串联调用三个外部服务的普通 Python 函数。现在你希望它能暂停下来等待人工确认，并且在进程重启后继续执行。如果把它拆改成节点与边，就得动掉本来运转良好的代码。函数式 API 允许你保留原有函数形态，只在外部调用周围加上检查点。

读完本节后，你将能够把普通函数改造成带 `@task` 调用的 `@entrypoint`、准确预测恢复时哪些调用会重跑，并在多次运行之间持久化状态值。

## entrypoint 与其 task {#s-the-functional-api-entrypoint-and-task-the-entrypoint-and-its-tasks}

**Entrypoint（入口函数）：** 使用 `@entrypoint` 装饰的函数。LangGraph 会把它当作一个单节点图来运行；只要传入检查点器，它就会在对应线程上保存检查点。

**Task（任务函数）：** 使用 `@task` 装饰的函数。调用它会立即返回一个 future 对象，LangGraph 会在任务完成时自动保存它的返回值。

捕获套件的工作流在三个任务中分别将数字翻倍、求和，然后向人确认是否保留该总和。询问动作放在任务内部的 `interrupt` 中：

```listing
title: 包含三个任务与一次人工询问的 entrypoint
source: capture/s_graph.py
lang: python
---
    @task
    def double(x: int) -> int:
        runs.append(f"double({x})")
        return x * 2

    @task
    def ask_human(total: int) -> str:
        return interrupt({"total": total, "question": "Keep it?"})

    @entrypoint(checkpointer=InMemorySaver())
    def workflow(numbers: list[int]) -> dict:
        futures = [double(n) for n in numbers]
        total = sum(f.result() for f in futures)
        answer = ask_human(total).result()
        return {"total": total, "answer": answer}
```

三次 `double` 调用会在第一个 `result()` 执行之前同时启动全部三个任务，而每次 `result()` 会阻塞等待对应任务完成。

官方文档的 functional API 页面对这种写法规定了三条规则 {{docs oss/python/langgraph/functional-api}}：入口函数只接受一个位置参数；当配置了检查点器时，入口函数的输入输出以及每个任务的输出都必须可 JSON 序列化；任务只能从入口函数、另一个任务或图节点内部发起调用。

## 首次运行在任务内部暂停 {#s-the-functional-api-entrypoint-and-task-the-first-run-stops-inside-a-task}

首次运行将 1、2、3 分别翻倍并相加得到 12，然后停在了询问处。搭配 `version="v2"` 调用 `invoke` 时，返回值与中断信息会分开呈现：

```listing
title: 工作流的首次运行输出
source: capture/out/35-functional-api.txt
lang: json
---
{
  "value": {},
  "interrupts": [
    {
      "value": {
        "total": 12,
        "question": "Keep it?"
      },
      "id": "<hex-1>",
      "response_schema": null
    }
  ]
}

task runs:
[
  "double(1)",
  "double(2)",
  "double(3)"
]
```

这里的值为空，因为函数尚未执行到 return 语句。

## 恢复时会直接还原已完成的任务 {#s-the-functional-api-entrypoint-and-task-the-resume-restores-finished-tasks}

在同一线程上传入 `Command(resume="yes")` 后，`workflow` 会从第一行重新开始运行。三次 `double` 调用直接拿回之前保存的结果，`double` 函数体并不会重新执行；`ask_human` 中的 `interrupt` 拿到 `"yes"` 并返回，随后整个工作流顺利结束：

```listing
title: 工作流恢复后的输出
source: capture/out/35-functional-api.txt
lang: json
---
{
  "total": 12,
  "answer": "yes"
}

task runs:
[
  "double(1)",
  "double(2)",
  "double(3)"
]
```

任务运行记录列表中依然只有三条记录。官方文档也给出了同样说明：恢复时会从入口函数顶部重新开始，检查点器负责返回已完成任务的结果 {{docs oss/python/langgraph/functional-api}}。[图](#fig-6-3)完整画出了这两次运行。

```figure
id: fig-6-3
kind: sequence
title: 同一个 entrypoint 的两次运行过程
claim: 恢复时会从 workflow 顶部重新执行，三个 double 任务直接返回已保存结果而不重跑，只有 ask_human 再次执行。
caption: 上半部分为第 1 次运行，下半部分为第 2 次运行。青绿色箭头表示已保存的返回值，琥珀色行表示中断。右侧一列记录了实际执行过的任务函数体日志。数据源自 capture/out/35-functional-api.txt。
```

写在入口函数自身内部、却不在 task 中的代码，在每次恢复时都会重新执行（文档亦如此提醒）。捕获套件里的求和代码就属于此类，套件只记录了任务体本身的运行。因此务必把每个副作用放进 task 中，让恢复过程从已保存结果往下走。若任务在执行副作用之后、结果落盘之前发生崩溃，该任务仍可能重跑；请像[第 5.3 节](#s-durability-modes-and-a-crash-between-two-steps)演示的那样把副作用本身也做成幂等的。

新运行期间，`updates` 流会为每个完成的新任务产出一个以任务名为键的数据块：以 `[5]` 为输入时，流先产出了 `{"double": 10}`，随后产出了 `__interrupt__` 数据块。

## 留在线程上的状态值 {#s-the-functional-api-entrypoint-and-task-a-value-that-stays-on-the-thread}

**entrypoint.final：** 入口函数的一种返回值包装，可将“返回给调用方的值”与“保存在线程上的值”分离开来。后者会在下一次运行时作为 `previous` 参数传回。

捕获套件中的计数器将每次输入累加到已保存的总和上，同时返回一句说明文字并保存最新数值：

```listing
title: 跨轮次保留总数的计数器
source: capture/s_graph.py
lang: python
---
    @entrypoint(checkpointer=InMemorySaver())
    def counter(n: int, *, previous: int | None = None) -> entrypoint.final[int, int]:
        total = (previous or 0) + n
        return entrypoint.final(value=f"added {n} to {previous}, saved {total}", save=total)
```

在同一线程上连续传入 3、4、5 调用三次，返回了如下结果：

```listing
title: 计数器的三次调用结果
source: capture/out/35-functional-api.txt
lang: json
---
three calls:
[
  "added 3 to None, saved 3",
  "added 4 to 3, saved 7",
  "added 5 to 7, saved 12"
]
```

第一次调用收到的 `previous` 为 `None`，之后每次调用都拿到了前一次保存的数字。注意捕获套件里的返回类型注解 `entrypoint.final[int, int]` 与实际返回的字符串并不一致，但代码照样运行无误，因为 LangGraph 不会在运行时检查这个类型注解。

## 单节点，而非多节点组成的图 {#s-the-functional-api-entrypoint-and-task-one-node-not-a-graph-of-nodes}

该工作流编译出来的图只有三个节点：`__start__`、`workflow` 与 `__end__`。由于任务并不是图节点，绘图时完全看不到任何任务。官方文档的 functional API 页面建议：开发新智能体或新工作流时优先选用图 API，而函数式 API 更适合把已有的外部智能体代码快速包装并运行到 Agent Server 上 {{docs oss/python/langgraph/functional-api}}。

[图](#fig-6-3b)根据 Mermaid 文本绘制了这张图的结构。

```figure
id: fig-6-3b
kind: structure
title: entrypoint 编译后的图结构
claim: 一个 entrypoint 只会编译成位于 __start__ 与 __end__ 之间的单个节点，所有任务都在该节点内部运行而没有独立图节点。
caption: 从顶部向下阅读。workflow 节点负责执行整个函数，每次任务调用均在其内部发生。数据源自 capture/out/51-draw-functional.txt。
```

任务还支持传入 `retry_policy`、`cache_policy` 与 `timeout` 参数 {{code libs/langgraph/langgraph/func/__init__.py}}。其中 `timeout` 仅对异步任务生效，传入同步任务时会抛出 `ValueError`。捕获套件尚未测试任务上的这些参数，相关捕获将在下一版补充，详见[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)。

```takeaways
- 把每个副作用都放进 task 中，因为 entrypoint 本身的代码会在每次恢复时重新运行。
- 要预期 entrypoint 编译出的图只包含单个节点，而不会显示各个 task。
- 当配置了检查点器时，保证 entrypoint 与 task 的值都可 JSON 序列化。
- 使用 entrypoint.final 与 previous 在同一线程的多次运行间保留状态值。
- 新建智能体优先选用图 API，改造或包装已有代码时再选用函数式 API。
```

Sources: capture/s_graph.py, capture/out/35-functional-api.txt, capture/out/51-draw-functional.txt; libs/langgraph/langgraph/func/__init__.py（langgraph 1.2.22）; docs.langchain.com（docs 提交 04d4d4a：oss/python/langgraph/functional-api）。
