---
id: conformance-score-of-32-percent
title: 仅 32.3% 的一致性测试得分
card: scenarios
kind: incident
level: 4
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer, forward-deployed-ai-engineer]
rounds: [design-review, debugging]
tags: [a2a, conformance, tck, test-defects, binding-equivalence, release-gate]
minutes: 30
lessons: [phases/14-agent-engineering/26-failure-modes-agentic]
manuals: []
practice: []
cheatsheet: [a2a]
related: [scenarios/task-not-found-in-two-bindings]
updated: 2026-11-03
system:
  version: A2A 1.0.1 with the manual's capture kit (the test-runner, code-reviewer and deployer agents)
  model: no model; the agents are deterministic fixtures
  hardware: one machine, localhost, no network
source:
  - manuals/a2a-101/research/tck-run.md
  - manuals/a2a-101/research/tck-summary.txt
  - manuals/a2a-101/sections/7-3-conformance-testing.md
  - manuals/a2a-101/sections/5-5-errors.md
  - manuals/a2a-101/sections/4-6-push-notification-configs.md
---

## Situation

团队的 A2A 服务端已准备就绪并迎来首次发布。发布门禁针对该服务端运行了官方一致性测试套件 `a2a-tck`（标签为 `1.0.0.alpha2`），要求得分达标才能放行。然而看板显示整体兼容性只有百分之 32.3，发布门禁直接标红。工程负责人开了一张标题为“修复 63 个失败的 JSON-RPC 检查项”的工单，让你评估工作量。

被测服务端就是套件里的 `test-runner` 智能体。它的卡片声明支持 JSON-RPC 与 HTTP+JSON 两种接口、流式输出和推送通知，但不支持 gRPC。你手头有同一天针对它执行两次运行的记录：第一次直接运行原版发布的 TCK；第二次对 TCK 自身的 JSON-RPC 客户端做了两行修改，并在服务端修复一处问题后重跑。你的任务是分辨哪些失败属于服务端、哪些属于测试套件，以及发布门禁真正应该看什么。

## Evidence

- [来自 compatibility.json 与 pytest 的两次运行数据](evidence/two-runs.txt)
- [为什么会有第二次运行：TCK 将 JSON-RPC 请求发往了哪里](evidence/why-run-2.txt)
- [TCK 改变读数方式的两条计数规则](evidence/two-accounting-facts.txt)
- [按规范级别分类、在真实断言上失败的十项需求](evidence/the-ten-real-failures.txt)
- [修复后各绑定下的推送需求判定结果](evidence/push-rows.txt)
- [本次运行在服务端发现的唯一缺陷及其修复](evidence/the-kit-defect.txt)
- [按影响程度排序的 TCK 偏离规范清单](evidence/departures-in-order.txt)

## Questions

1. 哪一个单一原因解释了首次运行中的绝大多数失败，这个缺陷属于谁？
2. 第二次运行之后，为什么剩下的大部分失败需求仍然不能说明服务端有问题？
3. 在因真实断言而失败的需求中，有多少条算在服务端头上，分别属于什么规范级别？
4. 推送相关需求在一种绑定下通过、在另一种绑定下失败。TCK 为每项各自记录了什么，原因何在？
5. 本次发现的唯一真实服务端缺陷是什么，它违反了哪条规则，修复又是如何验证的？
6. 请拟定发布规则：门禁应当读取什么数据，遇到属于测试套件自身的失败时又该如何处理？

## Walkthrough

1. **查看两次运行结果。** 第一次运行得分为百分之 32.3：在 129 项需求中，30 项通过、63 项失败、11 项跳过、25 项未测试。在 JSON-RPC 传输层的 85 条记录中，12 条通过、63 条失败、10 条跳过。第二次运行得分为百分之 66.7：62 项通过、31 项失败、11 项跳过、25 项未测试；JSON-RPC 传输层 102 条记录变为 66 通过、29 失败、7 跳过。两次运行中全部 72 条 gRPC 记录均被跳过，因为卡片没有声明 gRPC 接口。除了推送接口修复之外，服务端在两个分数之间没有任何改动，而且推送修复并未改变那两项总体得分数字。
2. **理解第二次运行的缘由。** TCK 的 JSON-RPC 客户端把请求发往一个以接口 URL 为基址的 HTTP 客户端路径 `/` 上。该 HTTP 库会在基址后追加斜杠，导致每个请求都打到了卡片 URL 加上末尾斜杠的新地址。服务端按精确 URL 路由 JSON-RPC 请求，于是对带斜杠的路径统一返回 404 及 "No such path"。第一次运行 85 条 JSON-RPC 记录中有 63 条仅仅因为这一原因失败或跳过。TCK 自己的参考服务端把接口挂在主机根路径上，根路径加不加斜杠是同一个地址，因此套件从未暴露自己的这个缺陷。规范只要求接口声明其 URL，并不要求服务端同时兼容带末尾斜杠的 URL。只改两行代码，把 `/` 换成基址本身后，这些记录全部通过。
3. **核对统计规则。** 该标签版本会把测试体内部主动抛出的跳过（skip）记为失败。TCK 主分支后来修复了这一问题并解释了原因：把它记成失败会严重扭曲事实。在第二次运行中，31 项失败需求里有 21 项其实是此类跳过，主要源自一条前提条件：用例期望被测智能体能把任务停留在 `input-required` 状态，而 `test-runner` 从不进入该状态。按主分支规则计算，第二次运行结果实际上是 62 通过、10 失败、32 跳过、25 未测试：总体通过率百分之 86.1，MUST 级别需求通过率百分之 89.4。第二条统计规则是：每个传输层条目的状态取的是最后一条写入记录，因此同一需求可能出现传输层显示通过但总判定为失败的情况。
4. **逐条排查那十项失败。** 在 MUST 级别上，没有任何一项属于服务端的责任。其中七项是 TCK 的问题：一个本应出现的 Content-Type 错误被算成了失败；两项 Content-Type 子串检查硬性要求 `application/json`，而规范推荐的是 `application/a2a+json`；一项发送非 JSON 请求体的测试期待收到 -32005，但规范规定应返回 -32700；创建推送配置时发送了蛇形命名的 `task_id`；以及一项测试对 MAY 级别条款做了强制断言。另有两项源于 TCK 自带的示例智能体剧情，它期待某些固定输出，而当前智能体并不产出这些内容。最后两项则是服务端已明确记录在文档中的 SHOULD 级省略：卡片响应未带 `Cache-Control` 与 `ETag`。
5. **查看推送行记录。** 六项推送需求显示 `http_json=PASS`、`jsonrpc=FAIL`，总判定为 FAIL，因为只要任意一种传输绑定失败，整条需求就判为失败。JSON-RPC 侧失败是因为 TCK 发送了 `task_id`，而规范的驼峰命名规则要求的是 `taskId`。服务端按 `taskId` 读取，找不到任务便返回 -32001。HTTP+JSON 客户端发送了驼峰命名因而通过。`PUSH-GET-002` 在 JSON-RPC 上通过也是出于同样的错误原因：服务端对任何配置 ID 都返回未找到，测试根本没有真正核对到一个真实配置。
6. **定位那处真实缺陷。** 修复前，HTTP+JSON 绑定没有提供 `tasks/{id}/pushNotificationConfigs` 下的路由，而卡片却声明两种绑定都支持推送通知。规范第 5.1 节明确要求所有受支持的协议必须提供完全相同的操作集合。测试运行将其记录为 `PUSH-CREATE-001` 在 HTTP+JSON 上报 "404 Method not found" 失败，并连带五条依赖用例被跳过。修复方案是在相同的能力守卫之后补齐这四个 REST 路由。重跑第二次运行使六条 HTTP+JSON 记录转为通过，pytest 通过数从 113 升至 119，并通过八项手工校验覆盖了创建、获取、列表、缺失 ID、删除、删除后获取、重复删除以及未知任务。
7. **盘点所有偏离之处。** 按影响程度排序共有八项：末尾多余斜杠、蛇形命名参数、Content-Type 子串匹配、某条需求缺失预期错误、非 JSON 请求体错误码、对 SHOULD 和 MAY 测试做硬断言、把跳过记为失败，以及在规范要求 400、400 和 500 时潜在返回 409、415 和 502 状态码。这八项中有两项已在 TCK 主分支修复。

## Resolution

百分之 32.3 衡量的只是 TCK 怎么拼接 URL，而百分之 66.7 衡量的则是它怎么统计跳过用例。按规范条款逐项核对，服务端没有违反任何一条 MUST 要求。第二次运行发现的唯一真实缺陷是 HTTP+JSON 缺少推送路由，该修复已通过六条测试记录和八项手工核查验证。剩下的两项 SHOULD 级省略已写入文档说明。发布门禁规则应当逐条读取 `compatibility.json` 中的需求，绝不看总百分比。门禁需将每项未通过条目归类为服务端问题、TCK 问题、示例智能体假设问题、按设计不支持或未测试；仅当出现属于服务端自身的 MUST 级失败时才拦截发布，同时持续跟踪 SHOULD 级省略，并附上报文抓包校验记录向上游提交每一项 TCK 缺陷。此外，团队还需维护一份该标签下 TCK 并未测试的清单，其中包括绑定等价性、卡片签名与所有者权限隔离，并由团队自行测试覆盖。

## Wrong turns

- "把那 63 个失败项都修掉。" 这 63 条记录全部源于测试客户端自身的同一个问题，且没有任何规范要求服务端必须响应末尾多加斜杠的 URL。在 TCK 里改两行代码就能全部消除。
- "把 JSON-RPC 参数名改成蛇形命名，好让推送检查通过。" 规范明确要求驼峰命名，而且 TCK 自己的 HTTP+JSON 客户端发的就是驼峰命名并通过了。服务端若为了迎合测试套件而改名，反而违反了规范。
- "把响应头改成 application/json 以通过 Content-Type 检查。" 规范首选 `application/a2a+json`，各实现在此处存在分歧。读取时两种都兼容，发送时仍坚持规范首选值。
- "等总百分比达到某个阈值就放行发布。" 百分比只把 PASS 和 FAIL 纳入分母。仅仅修改跳过统计规则，服务端一动不动就能把分数从 66.7 拉到 86.1，可见阈值衡量的只是 TCK 版本而不是服务端质量。
- "HTTP+JSON 的推送检查都过了，说明绑定等价性已经覆盖。" 该标签版本根本没有测试四项等价性需求。这次缺陷只是在测推送时顺带撞出来的，下一个缺口可不会这么好运。

## Generalize

一致性测试得分也是一种测量结果，而测量工具本身同样会有缺陷。依据数字采取行动前，必须按具体需求逐条审阅，把测试工具的故障与被测对象的故障剥离，修好工具后再重跑一次，并追问这套工具究竟遗漏了哪些维度的测量。本案中唯一真实的缺陷恰好藏在两种协议绑定的缝隙之间，而这正是套件尚未覆盖的盲区。

## Taught in

[A2A 101 的一致性测试章节](../../../manuals/a2a-101/sections/7-3-conformance-testing.md)记录了这两次运行及偏离清单，[错误章节](../../../manuals/a2a-101/sections/5-5-errors.md)和[推送通知章节](../../../manuals/a2a-101/sections/4-6-push-notification-configs.md)阐明了 Content-Type 与推送条目背后的规范，而[智能体失效模式课程](../../../phases/14-agent-engineering/26-failure-modes-agentic/)则警示仅看汇总指标的监控会漏掉真正重要的故障。
