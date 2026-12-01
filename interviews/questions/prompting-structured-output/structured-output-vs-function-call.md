---
id: structured-output-vs-function-call
title: 返回类型化数据还是执行动作，以及为何要区分
card: prompting-structured-output
kind: tradeoff
level: 2
roles: [applied-ai-engineer, agentic-ai-engineer, ai-developer-relations-engineer]
rounds: [screen, system-design]
tags: [structured-outputs, function-calling, tool-use, json-schema]
minutes: 7
lessons: [phases/11-llm-engineering/09-function-calling, phases/11-llm-engineering/03-structured-outputs]
manuals: []
practice: []
cheatsheet: [structured-outputs, tool-calling]
related: [prompting-structured-output/tool-description-is-a-prompt, prompting-structured-output/json-mode-is-not-a-schema]
updated: 2026-11-03
---

你需要从同一个模型中获得两项能力：生成工单的类型化摘要，以及在对话过程中查询客户账户。一位队友想把这两项都做成工具（Tool）。每种场景分别适合哪种机制，为什么必须把它们区分开？

## Short answer

工单摘要属于结构化输出：类型化数据本身就是最终产物，因此应开启模式（Schema）模式并对结果做校验。账户查询属于函数调用：模型声明执行某项操作的意图，你的代码负责执行并把结果回传给模型，因此输出只是中间步骤。两者共用同一套 JSON Schema 基础设施，但后续处理路径截然不同，混为一谈会模糊哪些输出只是静态数据、哪些是会触发系统执行的动作。

## Full answer

### 同一套机制的两种用法

| 维度 | 结构化输出 | 函数调用 |
|---|---|---|
| 模型输出内容 | 一条符合模式的记录 | 函数名称与类型化参数 |
| 后续动作 | 你的代码校验并落库 | 你的代码执行操作并把结果返回给模型 |
| 输出定位 | 最终产物 | 中间步骤 |
| 适用场景 | 信息提取、分类、类型化摘要 | 外部查询、写入操作以及任何触及外部系统的交互 |

函数调用课程给出了明确原则：需要数据时用结构化输出，需要模型与外部系统交互时用函数调用。模型从不真正执行任何操作；它只决定要调用什么以及传入什么参数。

### 什么时候用工具调用来拿数据反而合适

结构化输出课程指出了一个例外情况：当模型需要根据输入在多个模式之间二选一或多选一时（例如 10 种不同的提取模式），工具调用可以在同一步里完成模式选择和结构化提取。部分供应商也通过工具调用接口提供模式约束能力，将模式挂在工具输入参数上。此时应以返回的数据命名该工具，绝不执行它，而是直接把工具参数送进数据校验器。

### 为什么在代码层面必须区分

数据记录只需要模式校验与语义检查。而动作调用由于是模型主动挑选要执行的操作，在真正运行前必须经过参数校验、函数白名单、返回值脱敏清理以及调用次数上限控制。如果把摘要和账户查询塞进同一个工具注册表，针对动作的安全规则要么会误伤本不需要的纯数据输出，要么会漏掉真正需要防护的外部执行接口。

## Follow-ups

- **Level 2:** 什么时候通过工具调用来获取结构化数据反而是正确做法？ Expected: 当模型必须根据输入从多个模式中选择一个时；课程以 10 个提取模式为例，工具调用能一步完成选择与结构化输出。
- **Level 2:** 在账户查询场景下，真正执行函数的是谁？ Expected: 你的应用代码；模型只输出函数名和参数，代码执行后将结果作为消息回传。
- **Level 3:** 两者在校验与防护上有什么区别？ Expected: 纯数据走模式校验和语义检查；动作调用在执行前还必须经过参数校验、白名单限制和调用预算控制。
- **Level 3:** 如果某个供应商只通过工具调用提供模式化输出，该如何保持两者的边界？ Expected: 按返回的数据命名这个虚拟工具，永远不要执行它，直接把参数交给校验器作为最终记录，并将真正的外部动作放在独立的工具注册表中。

## Wrong answers

- "它们只是叫法不同，本质是一回事。" 两者共用模式定义机制，但前者直接产出最终数据，后者只是请求你的代码去执行一个动作。
- "全都做成函数调用更灵活。" 每个注册工具都是带有安全策略的可执行接口；纯数据提取根本不需要暴露可执行入口。
- "模型自己会去执行账户查询。" 模型永远不会执行任何代码或外部调用；它只发出调用声明，真正的执行者是你的代码。

## Taught in

课程[函数调用](../../../phases/11-llm-engineering/09-function-calling/)划清了数据与动作的边界并给出了五步调用循环，课程[结构化输出](../../../phases/11-llm-engineering/03-structured-outputs/)讲解了利用工具调用在多模式间选择的做法。
