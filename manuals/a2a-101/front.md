# 如何阅读本手册

> 本手册中的每一项论断都可追溯至分级来源，而每一条请求、响应与流式数据帧均来自你可以亲自运行的抓取套件。

本手册以 1.0.1 版本的 Agent2Agent 协议（A2A）为对象，通过同一个完整系统来讲解它：一个规划器向三个无法窥探内部实现的智能体派发工作。

## 读者对象 {#s-front-who-this-manual-is-for}

你已经构建过会调用工具或模型 API 的智能体，也熟悉 HTTP 与 JSON。现在你想把任务交给由另一支团队维护的智能体。

读完最后一部分后，你将能够：

- 读懂一张智能体卡片，说明该智能体提供哪些能力、如何访问它，以及发送请求前需要满足哪些条件。
- 预测任务在运行任意时刻所处的状态，以及客户端接下来可以执行什么操作。
- 针对具体作业，在阻塞调用、轮询、流式传输与推送通知之间做出选择。
- 在任一 JSON 绑定格式下，逐行读懂任意 A2A 请求、响应或流式数据帧。
- 指出客户端必须处理的错误类型，以及服务端可能在不知情下违反的规则。

[A2A 协议课程](phases/13-tools-and-protocols/19-a2a-protocol)早于 1.0 版本编写，因此当两者存在差异时，请以本手册为准。

## 编写依据 {#s-front-how-it-was-made}

本手册锁定 A2A 仓库的 `v1.0.1` 标签，对应提交 `3303592`。在请求与卡片中，该发行版对应的协议版本号为 `1.0`，因为请求、响应与 Agent Card 不应携带补丁版本号 {{spec §3.6}}。手册中的事实也对照了 2026-10-05 的 main 分支提交 `679ab3a` 进行核对，截至该时间点 v1.0.1 仍是最新发布版本。

所有事实均来自按权威性排序的五类来源。当其中两类来源存在冲突时，以位阶更高者为准，并在正文中明确说明。

| 位阶 | 来源 | 本手册从中采信的内容 | 来源标记 |
|---|---|---|---|
| 1 | v1.0.1 下的 `specification/a2a.proto` | 所有对象、字段、枚举值与方法 | `proto` 及消息或枚举名称 |
| 2 | v1.0.1 下的 `docs/specification.md` | 所有行为规则，以手册自己的话术重述 | `spec` 及章节编号 |
| 3 | v1.0.1 下的项目文档页面 | 项目自身的表述框架，页面过时会另行标注 | `docs` 及页面名称 |
| 4 | 参考 SDK a2a-python 1.2.2 | 在规范保持沉默之处展示生产级实现的行为 | `sdk` 及源文件路径 |
| 5 | `capture/` 中的抓取套件 | 手册展示的每一条请求、响应与流式数据帧 | 抓取文件名 |

上述 proto 文件、规范与文档页面均已原封不动地归档[在仓库中](manuals/a2a-101/research/sources)。

规范自身或其与 proto 之间存在几处矛盾：例如[`SubscribeToTask` 的 HTTP 动词](#s-json-rpc)（[冲突 D1](#s-ref-sources)）以及[发送操作是否阻塞等待](#s-send-message)（[冲突 D2](#s-ref-sources)）。规范在[流何时关闭](#s-input-required-and-auth-required)（[冲突 D3](#s-ref-sources)）和[卡片安全字段的名称](#s-security-schemes-and-in-task-authorization)（[冲突 D6](#s-ref-sources)）上也自相矛盾。[来源参考](#s-ref-sources)列出了全部四十处冲突及其所在章节。

## 抓取套件 {#s-front-the-capture-kit}

抓取套件可在你的本机运行三个远端智能体与一个负责录制的客户端，仅依赖 Python 标准库，无需联网或配置密钥。

| 智能体 | 端口 | 职责 | 其运行输出展示的内容 |
|---|---|---|---|
| `test-runner` | 41241 | 运行测试套件并流式输出日志 | 流式传输、分块 Artifact、轮询、取消、推送通知、两种 JSON 绑定 |
| `code-reviewer` | 41242 | 对照基准分支审查代码差异 | 直接消息回复、`TASK_STATE_INPUT_REQUIRED`、拒收不支持的内容类型、不支持推送 |
| `deployer` | 41243 | 经操作员批准后将构建部署至预发环境 | Bearer 鉴权、带 A2A 外部审批的 `TASK_STATE_AUTH_REQUIRED`、拒绝执行、扩展卡片与签名卡片 |

[客户端实现](#s-a-client)会带你逐行阅读[真实的规划器代码](manuals/a2a-101/capture/planner.py)。

固定种子的 ID 与固定时钟使两次运行的输出在字节级别完全一致。[套件说明](manuals/a2a-101/capture/README.md)列出了该套件与参考 SDK 存在差异之处。

## 阅读约定 {#s-front-conventions}

每一节都会在手册源文件中记录其来源，由审计脚本据此核对每一处引述与数字。正文渲染时不显示这些来源行，而是汇总列在来源参考中。

代码清单（listing）会原样复制抓取文件中的行，其中的 `…` 表示省略，并由下方注释加以说明。

字段名与枚举值在网络传输时采用原样，均以代码字体排印（如 `messageId`）。插图中会将任务 ID 与上下文 ID 缩短至 8 个字符，因此 `728ba084-97eb-422b-b94b-b0fe9153ce2c` 会显示为 `728ba084`。

插图在网页端支持动画，点击重放（Replay）按钮即可再次播放步骤；而在打印版或开启减弱动态效果时则直接显示最后一帧。

## 首次运行 {#s-front-a-first-run}

该套件需要 Python 3 以及 `127.0.0.1` 上的四个空闲端口：41241 至 41243 供三个智能体使用，41250 供 Webhook 接收器使用。在仓库根目录运行并校验：

```bash
cd manuals/a2a-101
python3 capture/run.py
python3 capture/run.py --check
```

请先打开 `capture/out/02-message-reply.http`：这是发给 `code-reviewer` 的一次询问及直接答复，未创建任务。接着打开 `capture/out/05-streaming.http`，发往 `test-runner` 的请求开启了一条包含九行 `data:` 的事件流：

```listing
title: 事件流的起始部分
source: capture/out/05-streaming.http
lang: http
note: 此处省略了请求体与第一帧的其余字段；文件中的第 2 至第 9 帧紧随其后。
---
POST /a2a/jsonrpc HTTP/1.1
Host: localhost:41241
Content-Type: application/json
A2A-Version: 1.0
Accept: text/event-stream
…
HTTP/1.1 200 OK
Content-Type: text/event-stream

data: {"jsonrpc": "2.0", "id": 1, "result": {"task": {"id": "728ba084-97eb-422b-b94b-b0fe9153ce2c", … "state": "TASK_STATE_SUBMITTED", …
```

第一帧即是 `task` 本身，而[逐请求剖析单个任务](#s-one-task-request-by-request)会带你逐帧读完这九帧。

## 章节编排 {#s-front-how-the-parts-are-ordered}

第 1 部分先给出协议全貌。第 2 至第 6 部分逐层深入，从 AgentCard 一直讲到安全与扩展；第 7 部分则亲手构建一个客户端与一个服务端：

```parts
```

## 插图配色 {#s-front-colour-in-figures}

每种颜色在全书所有插图中始终代表同一种含义：

```palette
```

[图](#fig-reading-a-sequence)展示了八种箭头样式中的七种。图中未出现实线梅红色（plum），因为 A2A 协议本身永远不会直接传输模型调用。

```figure
id: fig-reading-a-sequence
kind: sequence
title: 如何读懂本手册中的时序图
claim: 七种箭头样式分别对应一种交互类型，每条箭头上的标签均取自抓取套件真实运行产生的名称。
caption: 请按编号顺序自箭尾向箭头方向阅读每一行。标签下方的说明标注了箭头样式及其含义。各行数据分别来自 03-blocking-task.http、05-streaming.http、15-push.http、19-planner.log 与 11-errors.http，其中任务存储区位于 test-runner 内部。
```

Sources: spec §3.6, §3.7 (research/sources/specification.md); proto TaskState (research/sources/a2a.proto); docs life-of-a-task (research/sources/docs.md); sdk src/a2a/server/tasks/task_manager.py; manual.json; research/sources/README.md; research/brief-spec.md §12.2; research/brief-docs.md; research/sources/specification-main.md (main 分支 679ab3a); capture/README.md, capture/run.py, capture/agents.py, capture/a2a_ref.py, capture/planner.py; capture/out/02-message-reply.http, 03-blocking-task.http, 05-streaming.http, 11-errors.http, 15-push.http, 19-planner.log
