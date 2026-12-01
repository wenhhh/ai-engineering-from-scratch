# 消息与内容块

> 每次模型输入与输出都是由四种消息类型构成的列表，而 `content_blocks` 可以将任意模型提供商的内容读取为统一类型的块。

你把智能体从一个模型提供商切换到另一个，结果读取模型推理文本的代码立刻崩溃了。一个提供商把推理文本放在 `thinking` 块里，另一个则放在 `reasoning` 块里。两者都依然是 `AIMessage` 的 `content`，只是长成了两种不同的形状。

读完本节后，你将能够构建每一种消息类型并从 `AIMessage` 中读取工具调用。你还可以借助跨提供商保持一致的标准内容块来读取消息内容。

## 四种消息类型 {#s-messages-and-content-blocks-the-four-message-types}

**消息（Message）：** 对话中的一条记录，包含类型、`content` 以及可选的 `id`。

`SystemMessage` 保存指令，`HumanMessage` 保存用户输入，`AIMessage` 保存模型输出，`ToolMessage` 保存工具结果。下面是一段完整对话的字典表示：

```listing
title: 作为消息对象表示的一段对话
source: capture/out/02-messages.txt
lang: json
note: 截取自该文件第一部分，省略了 SystemMessage。
---
  {
    "type": "HumanMessage",
    "content": "What is 2 + 3?"
  },
  {
    "type": "AIMessage",
    "content": "",
    "tool_calls": [
      {
        "name": "add",
        "args": {
          "a": 2,
          "b": 3
        },
        "id": "call_1",
        "type": "tool_call"
      }
    ]
  },
  {
    "type": "ToolMessage",
    "content": "5",
    "name": "add",
    "tool_call_id": "call_1",
    "status": "success"
  },
  {
    "type": "AIMessage",
    "content": "The sum is 5.",
    "usage_metadata": {
      "input_tokens": 12,
      "output_tokens": 6,
      "total_tokens": 18
    }
  }
```

**工具调用（Tool call）：** `AIMessage.tool_calls` 中的一条记录，包含 `name`、已解析的 `args` 与 `id`。作答该调用的 `ToolMessage` 必须在 `tool_call_id` 中携带相同的 ID。

发起工具调用的 `AIMessage` 其 `content` 为空，请求内容保存在 `tool_calls` 中（已从提供商返回的 JSON 文本中解析出来）。当提供商上报 Token 计数时，`usage_metadata` 会保存这些统计值。[Figure](#fig-3-3) 标出了各个字段的位置。

```figure
id: fig-3-3
kind: structure
title: AIMessage 与其对应的 ToolMessage 中的字段分布
claim: 工具调用存放在 AIMessage.tool_calls 而非 content 中，作答它的 ToolMessage 则在 tool_call_id 中重复同一个 ID。
caption: 左侧卡片为请求调用 add 的 AIMessage，右侧卡片为作答它的 ToolMessage，连线关联起共同持有 call_1 的两个字段。数据来自 capture/out/02-messages.txt 与 capture/out/06-agent-run.txt。
```

你也可以直接传入普通字典与元组。`create_agent` 以及所有对话模型都会把 `{"role": "user", "content": "hi"}` 转换为 `HumanMessage`，把 `("assistant", "hello")` 转换为 `AIMessage`：

```listing
title: 经 convert_to_messages 转换后的字典与元组
source: capture/out/02-messages.txt
lang: json
---
  {
    "type": "HumanMessage",
    "content": "hi"
  },
  {
    "type": "AIMessage",
    "content": "hello"
  },
  {
    "type": "SystemMessage",
    "content": "be brief"
  }
```

## 内容块 {#s-messages-and-content-blocks-content-blocks}

**内容块（Content block）：** 消息中带有类型的组成部分，是一个包含 `type`（如 `text`、`reasoning`、`image`、`file` 或 `tool_call`）的字典。

文档指出每条消息都拥有一个 `content_blocks` 属性，在你读取它时会自动把 `content` 解析为标准的类型化块 {{docs oss/python/langchain/messages}}。同一页面也明确说明，内容块是对 `content` 的补充而非替代 {{docs oss/python/langchain/messages}}。因此 `content` 会继续保留提供商原有的格式，而 `content_blocks` 为你提供跨提供商的统一视图。

捕获套件构造了一条采用 Anthropic 格式的 `AIMessage`：先是一个带签名的 `thinking` 块，然后是一个文本块。通过 `content_blocks` 读取时，它们会呈现为标准块：

```listing
title: 将提供商原生内容读取为标准内容块
source: capture/out/02-messages.txt
lang: json
---
  {
    "type": "reasoning",
    "reasoning": "Add the numbers.",
    "extras": {
      "signature": "sig"
    }
  },
  {
    "type": "text",
    "text": "The sum is 5."
  }
]

.text -> 'The sum is 5.'
```

其中的 `thinking` 块转换成了 `reasoning`，而提供商特有的无标准对应字段则被归入 `extras`。`.text` 会把所有文本块拼接成单个字符串。在固定版本下它是一个属性（Property）；调用 `.text()` 的旧代码目前仍能运行，但会发出弃用警告。

对于带有工具调用且内容为空的 `AIMessage`，`content_blocks` 会为每一次调用生成一个 `tool_call` 块。因此只需遍历一次 `content_blocks`，就能按顺序读出文本、推理内容与工具调用。

## 多模态输入 {#s-messages-and-content-blocks-multimodal-input}

`HumanMessage` 可以在 `content` 中存放标准内容块列表。捕获套件发送了一个文本块、一个通过 URL 传入的图片，以及一个 Base64 编码的 PDF：

```listing
title: 一条多模态人类消息
source: capture/out/02-messages.txt
lang: json
note: 仅展示该消息的 content 列表。
---
      {
        "type": "text",
        "text": "Describe this image."
      },
      {
        "type": "image",
        "url": "https://example.com/cat.png"
      },
      {
        "type": "file",
        "base64": "JVBERi0=",
        "mime_type": "application/pdf"
      }
```

各提供商包会自行把这些标准块转换成各自 API 所需的请求格式。模型配置文件中的 `image_inputs` 和 `pdf_inputs` 等字段标明了模型支持哪些输入类型，[第 3.2 节](#s-init-chat-model-and-model-profiles)展示了一份配置文件示例。

## 消息块（Chunks） {#s-messages-and-content-blocks-chunks}

**消息块（Chunk）：** 模型在流式输出时返回的片段，例如 `AIMessageChunk`。多个消息块可以用 `+` 运算符拼接成一条完整消息。

工具调用同样会分片流式传输。每个 `tool_call_chunk` 以文本形式携带参数片段。当这些块相加合并时，片段会拼接起来，解析后的完整调用随之出现在 `tool_calls` 中：

```listing
title: 相加合并后的工具调用分片
source: capture/out/02-messages.txt
lang: json
---
{
  "tool_call_chunks": [
    {
      "name": "add",
      "args": "{\"a\": 2, \"b\": 3}",
      "id": "call_1",
      "index": 0,
      "type": "tool_call_chunk"
    }
  ],
  "tool_calls": [
    {
      "name": "add",
      "args": {
        "a": 2,
        "b": 3
      },
      "id": "call_1",
      "type": "tool_call"
    }
  ]
}
```

`langchain-core` 1.7.0 改变了流式输出在工具调用参数到达期间的上报方式。第 5 部分将展示固定版本下的实际流式事件。

## 消息裁剪 {#s-messages-and-content-blocks-trimming}

`trim_messages` 会保留满足 Token 预算的末尾几条消息。设定 `max_tokens=3` 且每条消息计 1 个 Token 时，它保留了系统消息和最后两条消息；而在加入 `start_on="human"` 后，由于没有任何符合条件的切片是以人类消息开头的，它最终只保留了系统消息：

```listing
title: 指定 start_on="human" 时的 trim_messages 结果
source: capture/out/02-messages.txt
lang: json
---
the same with start_on='human':
[
  {
    "type": "SystemMessage",
    "content": "You are terse."
  }
]
```

第一种未限制起点的裁剪结果是以一条 `ToolMessage` 开头的，而对应的 `AIMessage` 已经被裁掉了。绝大多数模型提供商都会拒绝缺少对应工具调用的工具结果消息。因此请务必按完整对话轮次边界进行裁剪，并测试裁剪后的实际返回列表。

```takeaways
- 从 AIMessage.tool_calls 中读取工具调用，不要从 content 中读取。
- 当代码需要兼容多个模型提供商时，统一通过 content_blocks 读取消息内容。
- 在裁剪或编辑消息时，确保每条 ToolMessage 都与其所回答的 AIMessage 成对保留。
- 将 .text 作为属性访问，不要带括号调用。
- 发送图片或文件前，先检查模型配置文件确认是否支持。
```

Sources: 捕获输出 capture/out/02-messages.txt, capture/out/06-agent-run.txt；docs.langchain.com（文档提交 04d4d4a：oss/python/langchain/messages, oss/python/releases/changelog）；源码位置 libs/core/langchain_core/messages（langchain==1.5.0）。
