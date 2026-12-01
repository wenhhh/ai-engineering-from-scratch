---
id: chat-template-garbage
title: Notebook 里回答正常，部署成服务后却絮叨不止
card: tokenization-decoding
kind: debug
level: 2
roles: [applied-ai-engineer, inference-engineer, forward-deployed-ai-engineer]
rounds: [debugging, screen]
tags: [chat-template, special-tokens, end-of-sequence, tokenizer, deployment]
minutes: 8
lessons: [phases/10-llms-from-scratch/02-building-a-tokenizer, phases/19-capstone-projects/30-bpe-tokenizer-from-scratch, phases/05-nlp-foundations-to-advanced/19-subword-tokenization]
manuals: []
practice: []
cheatsheet: [tokenization]
related: [tokenization-decoding/pre-tokenization-regex]
updated: 2026-11-03
---

一个微调后的对话模型在训练 Notebook 里回答得很好。但部署成线上服务后，加载着完全相同的权重，却不断输出胡言乱语直到触及词元长度上限才停下。你会先排查哪里，又预期会发现什么？

## Short answer

先看模型实际收到的那条扁平词元 ID 序列，而不是服务层保存的消息列表。对话模型是在一套极其严格的角色标记、特殊词元与换行符排版上微调出来的；哪怕漏掉一个换行、换错一个标记或多出一个空格，输入就会跌出训练分布之外，模型再也不会预测出回合结束词元。把两边路径对同一条请求生成的 ID 列表打印出来做 Diff，并核查特殊词元究竟是映射成了保留 ID，还是被拆成了普通字符字节。

## Full answer

### 模型从来看不到 JSON 消息列表

服务层手里拿着角色与内容配对列表，而模型只看得见经由对话模板（Chat template）拼成的单一扁平序列，模板会在特定位置精确插入文本起止符、角色头以及每轮结束标记和固定换行。每个模型家族的排版都截然不同，模板与词表一样，都是模型本身不可分割的一部分。

### 最常见的三种出错方式

1. **用错了模板。** 服务层套用了通用模板或旧版本模板，消息被放进了模型从未见过的框架里，训练学到的回合结束标记缺失或错位，模型便再也吐不出停止词元。
2. **特殊词元被按字面拼写编码。** 特殊词元必须在合并循环前精确匹配并映射到固定保留 ID。如果服务层先按纯文本拼好提示词，又在关闭允许特殊词元标志的情况下编码，控制标记字符串就会被切碎成普通字节片段：模型看到的是“长得像标记的普通文本”，而非真正的控制标记。
3. **停止词元（Stop token）配置不匹配。** 服务层守着通用的序列结束 ID 等待停机，而模型实际吐出的是自己的回合结束 ID，结果生成越过真正结尾继续狂奔。

### 一锤定音的排查方法

```text
ids_notebook = tokenizer(chat_template(messages))
ids_service  = ids the service sent to the engine
diff the two lists; the first difference is the bug
```

随后把每个 ID 逐一解码回字符串，检查本该是单个保留 ID 的控制标记是否变成了好几个普通碎片。如果两条输入序列完全一致，下一步立刻查停止词元配置：对比推理服务配置里的 stop ID 与模板在每轮末尾插入的回合结束 ID。

### 彻底修复措施

统一调用模型自带的模板函数，确保特殊词元走保留 ID 通道，并将停止词元精确配置为模板收尾用的 ID；最后把分词器文件、模板配置与模型权重三者一并冻结绑定发布。

## Follow-ups

- **Level 2:** 回合结束词元（end-of-turn）在推理期到底起什么作用？ Expected: 它是模型主动发出的“本轮回答已完成”信号；服务端必须监听并停在这个 ID 上，否则生成会一直跑到长度上限。
- **Level 3:** 如果用户在聊天框里故意输入了一个特殊控制词元的字面字符串，系统应该怎么处理？ Expected: 关闭允许解析特殊词元开关将其当成普通字节编码，这是面对用户输入时的安全默认行为；如果打开开关，用户就能向对话注入控制标记。
- **Level 3:** 如何给自研的模板渲染实现写单元测试？ Expected: 用一组固定消息列表生成序列，逐个 ID 与模型官方自带模板代码产出的序列精确比对。
- **Level 4:** 模板完全正确，但 Notebook 与线上服务算出的 ID 还是不一样，还有什么可能？ Expected: 分词器文件版本不同、归一化步骤配置不同，或者句首是否自动添加起始特殊词元的标志不同；对分词器文件做哈希并核对全部参数开关。

## Wrong answers

- "一定是服务端的采样温度设得太高了。" 温度只影响挑哪个词元，不会在进入采样前就改变输入 ID；问题出在送入模型前的序列拼接与编码上。
- "微调阶段过拟合了。" 完全相同的权重在 Notebook 里跑得很好，差异只可能来自输入格式或停止配置。
- "在客户端收到结果后再把多余部分截掉。" 这只是掩耳盗铃，模型依然在白白浪费算力生成本不该输出的垃圾文本。

## Taught in

课程 [构建分词器](../../../phases/10-llms-from-scratch/02-building-a-tokenizer/) 展示了对话模板与特殊词元通路，综合项目 [从零实现 BPE 分词器](../../../phases/19-capstone-projects/30-bpe-tokenizer-from-scratch/) 解释了允许特殊词元开关，课程 [子词分词](../../../phases/05-nlp-foundations-to-advanced/19-subword-tokenization/) 列出了模板漂移与空白符陷阱。
