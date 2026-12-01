# 编码器解码器模型(T5,BART 编码器-解码器模型)

> 编码器负责理解,解码器负责生成,把它们重新组合,就得到专为输入,输出任务设计的模型:翻译,摘要,改写,转录.

**Type:** Learn
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 06（BERT），阶段 7 · 07（GPT）
**Time:** ~45 分钟

## 问题问题问题

仅解码器 GPT 与仅编码器 BERT 为不同目标分别精简了2017年的架构――但许多任务自然具有输入输出结构:

- 翻译:英语 → 法语。
- 摘要:5,000 词元文章 →200 词元摘要──
- 语音识别:音频词元 → 文本词元。
- 结构化抽取:散文 → JSON。

编码器生成源内容的密表示,编码器生成输出,每一步都通过交叉注意关注该表示.

两篇论文定义了现代做法:

1. **T5**通过遮蔽片段预测预训:破坏输入中的片段,再在输出中解码它们――
2. **BART**转换器:以多种方式破坏输入 (Lewis 等,2019) ◎双向与自归变压器 ◎双向和自归变压器) ◎去噪音自编码器:以多种方式破坏输入 (打乱、遮蔽、删除、旋转),让解码器重建原文。

2026年,编码器解码器仍将用于输入结构重要场景:

- 语音 → 文本) 』
- 谷歌的翻译技术
- 某些具有明确的下文和编辑结构的代码补充/修复模型.
- 用于结构化推理任务的Flan-T5及其变体.

只有解码器获得聚光灯,但编码器解码器从来没有消失.

## 概念:概念

![带交叉注意力的编码器—解码器](../assets/encoder-decoder.svg)

### 前向循环 (前进循环)

```
源词元 ─▶ 编码器 ─▶ (N_src, d_model)  ──┐
                                                 │
目标词元 ─▶ 解码器模块                            │
                 ├─▶ 带掩码自注意力              │
                 ├─▶ 交叉注意力 ◀───────────────┘
                 └─▶ FFN
                ↓
              下一词元逻辑值
```

关键是编码器对每个输入只运行一次. 解码器自归运行,但每个交叉关心的都是*相同的*编码器输出.

### 预训练:片段破坏(T5预训练 跨度腐败)

随机选择输入片段,平均长度3个词元,总量15%.`<extra_id_0>`,我知道.`<extra_id_1>`等──解码器只输出被破坏的片段及其哨兵前:

```
源：The quick <extra_id_0> fox jumps <extra_id_1> dog
目标：<extra_id_0> brown <extra_id_1> over the lazy
```

在T5论文的消融中,它与LM (BERT) 和前语言模型 (Prefix-LM,UniLM) 有竞争力.

### 预训练:多噪声去噪音

试试五种加噪函数:

1. 词元遮蔽──
2. 词元删除──
3. 文本填充(遮蔽片段,让解码器插入正确长度的内容) 』
4. 句子换句子
5. 文档旋转.

文本填充和句子置换组合得到了最佳下游结果.

### 推理(推理)

与GPT相似的自归生成,适用贪心、束搜索、顶部采样──翻译和摘要通常使用宽度45的束搜索,因为输出分布比聊天更窄──

### 2026年如何选择变体(2026年当选每种变体)

| 任务 | 是否选编码器—解码器 | 原因 |
|------|------------------|-----|
| 翻译 | 通常是 | 源序列明确，输出分布固定，束搜索有效 |
| 语音转文本 | 是（Whisper） | 输入与输出模态不同，编码器塑造音频特征 |
| 聊天/推理过程 | 否，选仅解码器 | 没有持续固定的“输入”，对话本身就是序列 |
| 代码补全 | 通常否 | 长上下文仅解码器胜出；Qwen 2.5 Coder 等代码模型均为仅解码器 |
| 摘要 | 两者皆可 | BART、PEGASUS 优于早期仅解码器基线，现代仅解码器大语言模型可与之匹敌 |
| 结构化抽取 | 两者皆可 | T5 的“文本 → 文本”能容纳任意输出格式，形式直接 |

约自2022年以来,仅解码器接管了原来的编码器的任务,因为: (a) 指令微调的仅解码器大语言模型可通过提示词泛化到各种任务; (b) 一种架构比两种更容易扩展; (c) RLHF 假设使用解码器.

```figure
encoder-decoder
```

## 动手实现(建立它)

参见`code/main.py`△我们为玩具语料实现了T5 式片段破坏──这是本课程最实用的单一组件,因为后来的编码器解码器预训配套中都能看到它──

### 第1步:片段破坏(第一步:跨度腐败)

```python
def corrupt_spans(tokens, mask_rate=0.15, mean_span=3.0, rng=None):
    """Pick spans summing to ~mask_rate of tokens. Return (corrupted_input, target)."""
    n = len(tokens)
    n_mask = max(1, int(n * mask_rate))
    n_spans = max(1, int(round(n_mask / mean_span)))
    ...
```

目标格式遵循T5 约定:`<sent0> span0 <sent1> span1 ...`△被破坏的输入在未变词元之间,于片段位置插入哨兵词元──

### 第2步:验证往返重建 (步骤2:验证回路)

根据被破坏输入和目标重建原句――若破坏可逆,前向过程就定义明确――这是只是合理性检查,真实训练不会这样操作,但测试便宜,能捕捉记录中的差一错――

### 第3步:BART 加噪音(步骤3:BART噪音)

五个函数:`token_mask`,我知道.`token_delete`,我知道.`text_infill`,我知道.`sentence_permute`,我知道.`document_rotate`组合其中两个并显示结果.

## 实际应用 (使用它)

拥抱面孔 参考实现:

```python
from transformers import T5ForConditionalGeneration, T5Tokenizer
tok = T5Tokenizer.from_pretrained("google/flan-t5-base")
model = T5ForConditionalGeneration.from_pretrained("google/flan-t5-base")

inputs = tok("translate English to French: Attention is all you need.", return_tensors="pt")
out = model.generate(**inputs, max_new_tokens=32)
print(tok.decode(out[0], skip_special_tokens=True))
```

T5的技巧是把任务名称写入输入文本.同一个模型可以处理数十种任务,因为每个任务都是文本输入,文本输出.

## 交付成果(发送它)

参见`outputs/skill-seq2seq-picker.md`△根据输入输出结构、延迟与质量目标,选择编码器解码器或仅解码器为新任务.

## 练习(练习)

1. **简单。**运行`code/main.py`对于30个词句的应用片段破坏,验证将非哨兵源词元和解码后的目标片段拼接能重现原文.
2. **中等。**实现BART 的`text_infill`噪音:将随机片段替换为单个`<mask>`词元,解码器必须推断正确的片段长度及内容――展示一个例子――
3. **困难。**在微型英语 → 猪拉丁语语料(200对) 上微调`flan-t5-small`△在留出的50对上测量双语评估替补(双语评估研究,BLEU) ・与同样的数据、同样的计算量下微调`Llama-3.2-1B`比较

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 编码器—解码器（Encoder-decoder） | “序列到序列 Transformer” | 两套堆叠：输入用双向编码器，输出用带交叉注意力的因果解码器。 |
| 交叉注意力（Cross-attention） | “源与目标交流的位置” | 解码器 Q × 编码器 K/V，是编码器信息进入解码器的唯一位置。 |
| 片段破坏（Span corruption） | “T5 的预训练技巧” | 用哨兵词元替换随机片段，由解码器输出这些片段。 |
| 去噪目标（Denoising objective） | “BART 的游戏” | 对输入应用噪声函数，训练解码器重建干净序列。 |
| 哨兵词元（Sentinel token） | “`<extra_id_N>` 占位符” | 在源中标记被破坏片段，并在目标中再次标记它们的特殊词元。 |
| Flan | “指令微调的 T5” | 在 >1,800 个任务上微调 T5，使编码器—解码器在指令遵循方面具有竞争力。 |
| 束搜索（Beam search） | “解码策略” | 每步保留最优 k 个部分序列，是翻译/摘要的标准方法。 |
| 教师强制（Teacher forcing） | “训练时输入” | 训练时向解码器输入真实的前一输出词元，而非采样词元。 |

## 延伸阅读(进一步阅读)

- [Raffel 等（2019）：用统一文本到文本 Transformer 探索迁移学习极限（Exploring the Limits of Transfer Learning with a Unified Text-to-Text Transformer）](https://arxiv.org/abs/1910.10683),我很高兴.
- [Lewis 等（2019）：BART：面向自然语言生成、翻译与理解的去噪序列到序列预训练（BART: Denoising Sequence-to-Sequence Pre-training for Natural Language Generation, Translation, and Comprehension）](https://arxiv.org/abs/1910.13461)现在,我在做什么?
- [Chung 等（2022）：扩展指令微调语言模型（Scaling Instruction-Finetuned Language Models）](https://arxiv.org/abs/2210.11416)子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子.
- [Radford 等（2022）：通过大规模弱监督实现稳健语音识别（Robust Speech Recognition via Large-Scale Weak Supervision）](https://arxiv.org/abs/2212.04356)语,2026年典型编码器解码器──
- [HuggingFace 的 `modeling_t5.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/t5/modeling_t5.py)为了实现.
