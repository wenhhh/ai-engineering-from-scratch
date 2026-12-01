# 系统提示词

> `create_agent` 每次调用模型时都会把系统提示词放在消息最前面，且从不将其存入状态，因此修改提示词后会立即作用于所有线程的下一次调用。

你用检查点器保存了一段对话，改了代码里的系统提示词，然后恢复运行该线程。模型立刻遵从了新提示词。你翻看保存下来的状态想找旧提示词，却发现里面根本没有它。

读完本节后，你将能够说出系统提示词在运行期间存放在哪里，并学会从运行时上下文动态设置它。你还可以找到固定版本下提示词库（Prompt Hub）的正确入口。

## 字符串或 SystemMessage {#s-the-system-prompt-a-string-or-a-systemmessage}

**系统提示词（System prompt）：** 智能体在每次发起模型请求时置于最前方的指令。

智能体文档页说明，该参数接收字符串或 `SystemMessage`，而需要在运行时动态构建的提示词则需要借助中间件实现 {{docs oss/python/langchain/agents}}。`create_agent` 在构建图时会一次性把传入的字符串转换为 `SystemMessage` {{code libs/langchain_v1/langchain/agents/factory.py}}。

## 不会存进状态里 {#s-the-system-prompt-not-in-the-state}

model 节点会在每次调用模型时把这条系统消息拼到请求中，但不会把它写入 `messages`。[第 1.3 节](#s-one-create-agent-run)已经展示了这一机制的两面：两次调用时模型都在最前面收到了 `system: You add numbers.`，而最终状态里只有四条消息，并不包含 `SystemMessage`：

```listing
title: 模型在第二次调用时收到的完整消息列表
source: capture/out/06-agent-run.txt
lang: json
note: 仅展示第 2 次调用的 messages 字段。
---
    "call": 2,
    "messages": [
      "system: You add numbers.",
      "human: What is 2 + 3?",
      "ai: calls add",
      "tool: 5"
    ],
```

[Figure](#fig-3-5) 绘制了模型节点每次组装请求的过程，由此直接推导出三条结论。

```figure
id: fig-3-5
kind: flow
title: 模型节点如何组装每一次请求
claim: 每次模型请求都是智能体的系统提示词加上状态中的消息列表，但只有模型的新回复会被写回状态。
caption: 自左向右逐行阅读，每一行代表一次模型调用。虚线紫色线代表系统提示词，每次都排在最前发送但从不保存；青色线代表已保存的状态。梅红色箭头表示模型调用，青色箭头仅将模型的回复追加回状态。数据来自 capture/out/06-agent-run.txt 与 capture/out/18-mw-selection-emulation.txt。
```

- 检查点中不保存系统提示词。线程由新版本代码恢复时，从下一次模型调用起就会改用新提示词。
- 两个使用不同系统提示词的智能体可以共享同一个线程，各自携带自己的提示词拼上共享的历史消息。
- 每次调用都会为系统提示词支付输入 Token，因为它每次都会被重新发送。过长的提示词成本会随对话步数成倍放大。

不过，如果你在调用输入消息里手动塞入一条 `SystemMessage`，情况就不同了：它会被当作普通消息由 `add_messages` 存入状态，之后每一次调用都会再次发送它。

## 从运行时上下文动态生成提示词 {#s-the-system-prompt-a-prompt-from-runtime-context}

`dynamic_prompt` 装饰器可以把一个接收模型请求的函数变成中间件，在每次调用前动态设定系统提示词。捕获套件中演示了从运行时上下文读取用户名：

```listing
title: 动态系统提示词示例
source: capture/s_middleware.py
lang: python
note: 截取自中间件场景，所用模型为 Ollama 上的 Qwen3 4B。
---
    @dynamic_prompt
    def by_user(request):
        return f"You are helping {request.runtime.context['user']}."
…
    out = create_agent(m, middleware=[by_user]).invoke(ask("hi, who are you helping?"), context={"user": "Ada"})
```

模型确实收到了填充好用户名的系统提示词：

```listing
title: 带动态提示词的请求内容
source: capture/out/18-mw-selection-emulation.txt
lang: json
note: 截取自该文件末尾部分，仅保留消息列表。
---
    "messages": [
      "system: You are helping Ada.",
      "human: hi, who are you helping?"
    ]
```

尽管如此，模型在回答中并没有用到这个名字，而是回复了 `Hi! I'm here to help you with any questions or tasks you might have.` 等内容。系统提示词决定的是模型能读到什么，并不保证它会如何作答。

如需更精细的控制，可以编写 `wrap_model_call` 中间件来读取并替换每次请求的提示词。自定义中间件文档页建议通过 `ModelRequest` 的 `system_message` 字段来读取和修改提示词 {{docs oss/python/langchain/middleware/custom}}。第 4 部分将详细讲解各个中间件钩子及其执行顺序。

## 提示词库（Prompt Hub） {#s-the-system-prompt-the-prompt-hub}

在文档提交 `04d4d4a` 处的 LangChain 文档中，已经没有专门介绍 Python 智能体提示词模板的页面了，提示词库已经迁至 LangSmith。相关页面说明该功能原本由已弃用的 `langchainhub` 包提供 {{docs langsmith/manage-prompts-programmatically}}，不过同一页面中仍展示着 `from langchain_classic import hub`——这正是[第 3.1 节](#s-install-and-the-package-map)列出的旧版兼容路径。现在应使用 `langsmith` 客户端来推送与拉取提示词，再将得到的文本作为字符串传给 `create_agent`。

```takeaways
- 把系统提示词直接传给 create_agent，不要放进输入消息列表里。
- 线程恢复后会使用当前恢复代码里的系统提示词，而非创建线程时的旧提示词。
- 估算开销时，把系统提示词的 Token 数乘以运行中的模型调用总次数。
- 需要根据运行时上下文动态生成提示词时，使用 dynamic_prompt。
- 使用 langsmith 客户端拉取共享提示词，不要再使用旧版 hub 模块。
```

Sources: 捕获输出与源码 capture/out/06-agent-run.txt, capture/out/18-mw-selection-emulation.txt, capture/s_middleware.py；docs.langchain.com（文档提交 04d4d4a：oss/python/langchain/agents, oss/python/langchain/middleware/custom, langsmith/manage-prompts-programmatically）；libs/langchain_v1/langchain/agents/factory.py（langchain==1.5.0）。
