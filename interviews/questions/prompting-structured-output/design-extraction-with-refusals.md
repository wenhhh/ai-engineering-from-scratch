---
id: design-extraction-with-refusals
title: 设计采购订单邮件的结构化提取服务
card: prompting-structured-output
kind: design
level: 3
roles: [applied-ai-engineer, forward-deployed-ai-engineer, agentic-ai-engineer]
rounds: [system-design, design-review]
tags: [structured-outputs, json-schema, strict-mode, refusal, extraction]
minutes: 20
lessons: [phases/13-tools-and-protocols/04-structured-output, phases/11-llm-engineering/03-structured-outputs, phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding]
manuals: []
practice: []
cheatsheet: [structured-outputs]
related: [prompting-structured-output/three-failure-modes-structured, prompting-structured-output/schema-valid-value-wrong]
updated: 2026-11-03
---

请为采购订单邮件设计一个信息提取服务。输入是自由文本，输出是包含客户、明细项和总金额的类型化记录。方案需要覆盖模式定义、约束执行方式、重试与拒答处理，以及在接入财务系统之前如何证明其可靠性。

## Short answer

编写一份包含关键约束的 JSON Schema 2020-12：列出必填字段、对封闭集合使用枚举、为总金额设置最小值零、禁止额外属性，并将推理字段放在任何决策字段之前。在供应商的严格模式（strict mode）下运行，确保正常结束的响应不可能出现解析错误或模式违规；同时检查停止原因，将因词元上限截断的响应送入错误处理路径，并将模型拒答作为类型化结果送入人工复核队列。上线前用带标注的真实邮件集做逐字段评分，对不应提取的输入做拒答检查，并与人工流程并行试运行后再写入财务系统。

## Full answer

### 模式设计

- 使用 `type`、`properties` 和 `required` 约束整体形状；将每个属性都列入必填，对于原文可能缺失的值允许使用 null。
- 对货币、状态等封闭集合使用 `enum`；对总金额设置 `minimum`；对编号使用 `pattern`、`minLength` 和 `maxLength`；对明细项使用 `items`。
- 在各处设置 `additionalProperties: false`，既能阻止模型编造字段，也是严格模式的强制要求。
- 把字段顺序当成逻辑约束：任何 `reasoning` 字段都要放在 `total` 或 `status` 之前，因为模型会受制于它最先写出的字段。

在 Python 中可以由 Pydantic 模型生成该模式；服务将模式作为契约，而模型只是它的代码绑定。

### 约束执行方式

| 场景 | 选型 |
|---|---|
| 托管前沿模型、扁平模式 | 供应商提供的严格模式 |
| 多供应商切换、可接受重试 | 基于 Pydantic 模型的重试库，可移植且不触碰 logits |
| 本地模型、必须保证合法性 | 语法引擎，扁平模式用有限状态机，递归模式用上下文无关语法 |

这里默认选用严格模式：正常完成的输出在构造上就能解析并符合模式。此时只剩两种失败情况：拒答，以及达到词元上限被截断导致解析失败的响应。读取输出前必须先检查停止原因，将未完成的响应送入错误处理路径。

### 重试与拒答处理

在非严格模式下：生成、解析、校验、把类型化错误信息注入提示词并重试，最多三次。超过三次仍失败，说明针对某些输入你的模式或提示词本身有缺陷。无论在哪种模式下，拒答都是带原因的一等结果：记录日志、以类型化结果返回、送入人工复核队列，绝不重试，因为对不匹配的输入强行索要记录只会逼出编造的数据。

### 接入财务前的验证证据

1. **带标注数据集**，包含真实邮件和黄金标准记录；结构化输出课程使用了 50 份文档。报告整条完全匹配率、逐字段准确率以及类型合规率。
2. **拒答检查。** 构造绝不应提取的输入（如歌词、数学证明或空白邮件），统计正确拒答数与编造输出数。
3. **逐字段置信度**，来自多次重复提取的一致性或词元概率，低置信度记录路由给人工处理。
4. **模式版本号**写入每条记录，并在每次部署前通过模式差异比对区分破坏性变更与非破坏性变更。
5. **并行试运行**，在标注集和真实流量上与人工流程对照，在各字段指标达到财务部门认可的标准之前不写入任何记录。

## Follow-ups

- **Level 3:** 为什么要禁止额外属性？ Expected: 可以阻止模型编造未定义字段，同时也是严格模式在模式各处的强制要求。
- **Level 3:** 预计明年会切换供应商，你如何选择执行模式？ Expected: 选用基于 Pydantic 模型的重试库以获得可移植性，或保证各供应商之间共享完全一致的模式契约以便各自启用严格模式。
- **Level 4:** 一旦已有历史记录落地，如何管理模式版本？ Expected: 为每条记录附加版本字段，并通过模式差异检查区分破坏性与非破坏性变更；在严格模式下所有字段都必填，因此新增字段也属于破坏性变更（旧记录缺少该字段），删除字段和修改类型同样具有破坏性，而放宽约束则不是。
- **Level 4:** 这套设计无法消除哪类错误，它最终如何处理？ Expected: 类型正确但取值错误的字段；这类错误交给逐字段评估与置信度标记捕获，低置信度记录进入人工复核队列。

## Wrong answers

- "在提示词里要求返回 JSON 再解析就行，现在模型很强。" 这种方法成功率只有 85% 到 95%，且有六种失败方式；财务入账需要契约级保证。
- "遇到拒答就重试，直到模型给出记录。" 拒答说明输入不符合提取前提；强行索要只会得到一条编造的记录。
- "生成后校验和严格模式一样好。" 事后校验虽可靠但每次失败都要支付重试开销，且遇到截断输出每轮都会浪费一次调用。

## Taught in

课程[结构化输出（工具与协议）](../../../phases/13-tools-and-protocols/04-structured-output/)讲解了模式要素、严格模式规则、重试模式与拒答分支，课程[结构化输出](../../../phases/11-llm-engineering/03-structured-outputs/)制定了标注评估集与模式差异检查，课程[约束解码](../../../phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding/)给出了执行模式选型表与字段顺序规则。
