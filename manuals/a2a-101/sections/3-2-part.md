# Part

> A2A 中的每一份内容都是一个 `Part`，它恰好持有 `text`、`raw`、`url` 或 `data` 之一，并用 `mediaType` 说明如何解析它。

你的规划器请 `code-reviewer` 评审一个 diff。请求中带有一条指令和作为文件的 diff，而回答中带有需要规划器代码自行解析的评审发现。A2A 将这三者都放进同一种容器结构——Part，并为每一份标注媒体类型。

学完本节后，你将能够构造全部四种类型的 Part，并预判智能体是否会接受它们。

## 一个容器，四种内容 {#s-part-one-container-four-contents}

**Part：** 消息或产物中最小的内容单元 {{spec §2.2}}。在 proto 中，`Part` 将其内容声明为一个包含四个成员的 `oneof` {{proto Part}}：

- `text` 保存一段字符串。
- `raw` 保存文件的原始字节。在 JSON 中，这些字节编码为 base64 字符串 {{proto Part}}。
- `url` 保存指向文件内容的 URL {{proto Part}}。
- `data` 保存任意结构化 JSON 值：对象、数组、字符串、数字、布尔值或 null {{proto Part}}。

与内容并列的是三个可选字段：`mediaType`、`filename` 和 `metadata`，其中 `mediaType` 适用于每一种 Part {{proto Part}}。套件的评审请求在一条消息里同时发送了两种 Part：

```listing
title: 一条消息，两种 Part
source: capture/out/06-input-required.http
lang: json
note: 规划器发往 code-reviewer 的首条消息的 parts 数组。raw 的 base64 值在 236 个字符中的第 36 个字符后截断。
---
      "parts": [
        {
          "text": "Review this diff of payments-api."
        },
        {
          "raw": "LS0tIGEvcGF5bWVudHMvcmVmdW5kcy5weQor…",
          "filename": "refunds.diff",
          "mediaType": "text/x-diff"
        }
      ]
```

Base64 会放大体积：`payments/refunds.py` 原本 175 字节的 diff 在 JSON 请求体中变成了 236 个字符。使用 `url` 类型的 Part 可以让消息保持精简，并将下载及其安全风险留给接收方处理。

## 没有 kind，没有嵌套 {#s-part-no-kind-no-nesting}

在 0.3 版本中，Part 在 `kind` 字段中声明类型，并将文件包裹在嵌套的 `file` 对象里。1.0 版本移除了这两者。`kind` 字段已不再属于协议，发送方不应写入它 {{spec §A.2.1}}。

文件 Part 现在是扁平的：`raw` 或 `url` 直接与 `filename` 和 `mediaType` 并列。规范自身的文件 Part 示例虽然采用了这种结构，却不是合法的 JSON {{spec §6.7}}（[冲突 D24](#s-ref-sources)）。务必从 proto 复制 Part 结构，切勿照抄规范中的示例。

读取 Part 时应检测哪个内容成员存在，且绝不要同时发送两个内容成员。参考 SDK 会在任何智能体代码运行前就将包含两个成员的 Part 判定为无效参数 `-32602` 并拒绝 {{sdk src/a2a/server/routes/jsonrpc_dispatcher.py}}。它会按规范要求忽略多余的 `kind` 字段：实现应当忽略它不认识的字段 {{spec §5.7}}。

```figure
id: fig-four-parts
kind: structure
title: 套件中的四种 Part
claim: 套件的捕获文件用到了全部四种 Part，只有 `image/png` 的那个 Part 失败了，因为 `code-reviewer` 不接受该媒体类型。
caption: 顶部一行为每个 Part 的通用结构。下面每一行对应一个捕获到的 Part，按捕获中发送的顺序排列。左侧为内容成员，绿色为媒体类型，下方为发送方。review.json 产物同时包含供人阅读的 text Part 和供代码解析的 data Part。出自 capture/out/06-input-required.http 与 capture/out/11-errors.http。
```

## 谁来声明媒体类型 {#s-part-who-declares-media-types}

媒体类型在四个位置声明，且技能的模式会覆盖名片的默认设置 {{proto AgentSkill}}：

| 字段 | 所在位置 | 由谁设置 | 套件中的 `code-reviewer` |
|---|---|---|---|
| `defaultInputModes` | 智能体名片 | 智能体 | `text/plain`, `text/x-diff` |
| `defaultOutputModes` | 智能体名片 | 智能体 | `text/plain`, `application/json` |
| `inputModes`, `outputModes` | 名片上的每个技能 | 智能体 | `review-diff` 接收 `text/x-diff` 和 `text/plain` |
| `acceptedOutputModes` | 发送请求的 `configuration` | 客户端 | 套件中任何地方都未发送 |
| `mediaType` | 每个 Part | 发送该 Part 的一方 | `refunds.diff` 上为 `text/x-diff` |

客户端能设置的唯一字段是 `acceptedOutputModes`，而对智能体的要求只是 SHOULD：智能体应当根据该字段塑造其输出 {{proto SendMessageConfiguration}}。参考 SDK 的请求处理器从不读取该字段 {{sdk src/a2a/server/request_handlers/default_request_handler_v2.py}}，因此请检查你收到的每个 Part 的 `mediaType`。

## 当媒体类型不匹配时 {#s-part-when-the-media-type-does-not-fit}

**ContentTypeNotSupportedError：** 智能体或被调用的技能不支持消息 Part 提供的或产物隐含的媒体类型 {{spec §3.3.2}}。它的 JSON-RPC 错误码是 `-32005` {{spec §5.4}}，[错误](#s-errors) 列出了它在其他绑定中的形式。

在套件中，规划器将一张截图作为标注为 `image/png` 的 `url` Part 发给 `code-reviewer`，智能体在创建任务前便拒绝了请求：

```listing
title: 智能体不接受的媒体类型
source: capture/out/11-errors.http
lang: json
note: 第 5 次交互，裁剪至只保留发送的 Part 以及在 HTTP 200 响应内返回的错误。
---
      "parts": [
        {
          "url": "https://example.com/screenshot.png",
          "mediaType": "image/png"
        }
      ]
…
  "error": {
    "code": -32005,
    "message": "Content type not supported",
    "data": [
      {
        "@type": "type.googleapis.com/google.rpc.ErrorInfo",
        "reason": "CONTENT_TYPE_NOT_SUPPORTED",
        "domain": "a2a-protocol.org",
        "metadata": {
          "mediaType": "image/png"
        }
```

不同服务端的校验方式并不一致，因为规范没有为未标注类型的 Part 指定默认媒体类型。参考 SDK 仅在服务端显式开启校验时才检查，且会跳过所有不含 `mediaType` 的 Part {{sdk src/a2a/utils/input_mode_validator.py}}。套件则会为未标注的 Part 赋予一个默认类型，并对照名片的 `defaultInputModes` 进行检查，正如[套件 README](manuals/a2a-101/capture/README.md) 所列出的那样。同一个未标注类型的 Part 可能在一个服务端通过，而在另一个服务端失败。

安全规则要求智能体拒绝它们不期望的媒体类型 {{spec §13.4}}。对于 `url` 类型的 Part，必须针对服务端请求伪造（SSRF）进行校验 {{spec §14.1.1}}，正如[安全要求](#s-security-requirements) 所解释的那样。

```takeaways
- 根据 Part 所持有的内容成员来读取它，绝不同时发送两个内容成员或写入 `kind` 字段。
- 为每个 Part 设置 `mediaType`，并且只使用名片或技能列表中声明过的媒体类型。
- 将需要代码解析的内容放进 `data` 类型的 Part。
- 将 `-32005` 视为内容不匹配信号：修改 Part 或改选其他智能体。
```

Sources: 本节参考来源：spec §2.2, §3.3.2, §5.4, §5.7, §6.7, §13.4, §14.1.1, §A.2.1 (research/sources/specification.md); proto Part, AgentCard, AgentSkill, SendMessageConfiguration (research/sources/a2a.proto); sdk src/a2a/server/routes/jsonrpc_dispatcher.py, src/a2a/server/request_handlers/default_request_handler_v2.py, src/a2a/utils/input_mode_validator.py at a2a-python 1.2.2; capture/out/01-agent-cards.http, 06-input-required.http, 11-errors.http; capture/a2a_ref.py, capture/README.md
