---
id: refuse-when-confidence-is-low
title: 设计文档助手的低置信度拒答机制
card: rag
kind: design
level: 3
roles: [applied-ai-engineer, ai-evaluation-reliability-engineer, forward-deployed-ai-engineer]
rounds: [system-design, design-review]
tags: [refusal, hallucination, citations, threshold]
minutes: 10
lessons: [phases/19-capstone-projects/69-end-to-end-rag-system, phases/05-nlp-foundations-to-advanced/13-question-answering, phases/19-capstone-projects/08-production-rag-chatbot, phases/19-capstone-projects/66-reranker-cross-encoder]
manuals: []
practice: []
cheatsheet: [rag-production]
related: [rag/design-rag-over-company-docs, rag/faithfulness-vs-relevance]
updated: 2026-11-03
---

你的文档助手几乎对所有问题都来者不拒，哪怕语料库里根本没有答案也会硬答，而用户记住的恰恰是那些胡编乱造的回答。请设计一套让系统学会“不知道就拒答”的链路，并说明如何度量该机制是否可靠。

## Short answer

记录每次查询中重排序器的榜首（rank-1）得分，当它低于针对当前语料库设定的阈值时直接触发拒答，而不是把低质量片段硬塞给生成器。同时要求生成器仅根据检索片段作答、为每条断言附上引用，并在片段不足以回答时明确说明不知道。最后通过拒答校准率（在库外问题上成功拒答的比例）和虚假自信率（误作答的比例）来持续检验效果。

## Full answer

### 第一道关口：生成前拦截

交叉编码器（Cross-Encoder）重排序课程会记录每次查询的 rank-1 得分。榜首得分低于语料库专属阈值的查询属于域外命中，端到端课程在此直接触发拒答：返回固定拒答文案且不附带任何引用。生产综合项目将其命名为“不确定模式（unsure mode）”，并实测验证了它对虚假自信率的压降效果。问答系统课程则提供了更轻量的起步方案：直接对最高检索相似度设阈值，并在留出集上调优。

### 第二道关口：生成中约束

提示词明确指令模型只能使用传入片段、必须用锚点标记每条断言的出处，且片段未覆盖问题时直接回答不知道。问答系统课程实测表明，这种显式的依据约束与拒答指令相比朴素提示词能减少 40% 到 60% 的幻觉。

### 第三道关口：生成后核验

解析生成的回答，把每条断言与它所引用的锚点原文逐一比对。缺少引用锚点、或引用段落并未陈述该断言的内容会被剔除或打回重新生成。这样即便有低质量上下文侥幸越过了分数阈值，也无法在最终回答里偷渡未受支持的断言。

### 度量指标体系

- **拒答校准率（Refusal calibration）：** 在库内确实无答案的问题集上，系统选择拒答的比例。
- **虚假自信率（False confidence rate）：** 在上述无答案问题中，系统仍然强行给出回答的比例。
- **误拒率（Wrong refusal rate）：** 在库内明明有答案的问题上，系统错误拒答的比例。阈值设得过高就会在此指标上爆雷。

阈值调节必须依据留出集分布，切忌根据线上零星个案拍脑袋修改，且每当嵌入模型、重排序器或语料库更新时都应重新校准。

## Follow-ups

- **Level 3:** 这个拒答阈值是如何确定的？ Expected: 基于由已知库内与库外问题构成的留出集，观察榜首得分分布来确定，且不同语料库阈值各不相同。
- **Level 3:** 除了“仅使用上下文”，生成器提示词还需要加什么？ Expected: 要求每条断言附带引用锚点，且片段无法解答时明确回复不知道；问答系统课程中该显式指令将幻觉降低了 40% 到 60%。
- **Level 4:** 拒答太频繁同样是线上故障，如何平衡？ Expected: 将库外问题上的虚假自信率与库内问题上的误拒率并列监控，并在留出集上调节阈值以取得平衡。
- **Level 4:** 引用后置过滤器如何与拒答门禁协同工作？ Expected: 逐条核验断言与其引用锚点对应的原文，无锚点或原文不支持的断言直接丢弃或触发重问，确保越过分数关口的弱上下文也不能输出无据断言。

## Wrong answers

- "在提示词里嘱咐模型谨慎一点就行。" 指令看不到检索打分，第一道防御门禁必须建在生成之前。
- "当检索返回的分块少于 k 条时再拒答。" 数量不代表置信度，哪怕全是无关弱匹配也同样能填满 k 个槽位。
- "在测试夹具上定好一个阈值就一劳永逸。" 阈值高度依赖具体语料分布，一旦更换嵌入模型、重排序器或更新语料就必须重新标定。

## Taught in

课程 [端到端 RAG 系统](../../../phases/19-capstone-projects/69-end-to-end-rag-system/) 构建了拒答链路与带引用的生成器，课程 [问答系统](../../../phases/05-nlp-foundations-to-advanced/13-question-answering/) 定义了拒答校准，综合项目 [生产级 RAG 聊天机器人](../../../phases/19-capstone-projects/08-production-rag-chatbot/) 加入了不确定模式，课程 [交叉编码器](../../../phases/19-capstone-projects/66-reranker-cross-encoder/) 记录了 rank-1 得分。
