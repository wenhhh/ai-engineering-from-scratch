# 贝尔特:掩码语言建模(贝尔特  面具语言建模)

> 预测下一个词,BERT 预测缺失的词――一句话的差异,支了后五年各种嵌入相关应用――

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 5 · 02（文本表示）
**Time:** ~45 分钟

## 问题问题问题

2018年,每个自然语言处理 (自然语言处理,NLP) 任务,包括情感分析,命名实体识别,NER) 问答和含,都使用自己的标记数据从零训练模型.没有可供调调的预训.

贝尔特 (Devlin等,2018) 提出:如果拿一个变压器编码器,在互联网所有句子上训练,强迫它利用两侧下文预测缺失的词,会怎么样?

结果是,在18个月内,BERT及其变体 (Robertta, Albert, Electra) 主导了所有NLP排行榜.到2020年,全球搜索引擎,内容审核流水线和语义搜索系统内部都有BERT.

2026年,仅编码器模型仍然适合分类,检索和结构化抽取:它们每词元运行速度比解码器快510倍,其嵌入支着现代检索技术──现代BERT(2024年12月) 通过Flash Attention、RoPE和GeGLU将扩展到8K上下文──

## 概念:概念

![掩码语言建模：选择词元、遮蔽并预测原词元](../assets/bert-mlm.svg)

### 训练信号 (训练信号)

取一个句子:`the quick brown fox jumps over the lazy dog`,我知道.

随机遮蔽 15% 的词元:

```
输入：  the [MASK] brown fox jumps [MASK] the lazy dog
目标：  the  quick brown fox jumps  over  the lazy dog
```

训练模型预测被遮蔽位置的原词元──编码器是双向的,因此预测位置是1的`[MASK]`时能使用位置 2 及后后的 `brown fox jumps`,这是一个GPT做不到的.

### 的掩码规则 (的掩码规则)

在被选中使用预测的15% 词元中:

- 80% 替换为`[MASK]`,我知道.
- 10% 换为随机词元.
- 保持不变的10%

为什么不用?`[MASK]`由于推理时从来没有出现`[MASK]`如果训练让模型预期所有被遮蔽位置都是`[MASK]`预训练与微调之间就会产生分布偏移――10%随机替换与10%保持原样式,使模型不依赖于这种捷径――

### 下一句预测及其被移除的原因(下一句预测 (NSP) 以及为什么它被放弃)

原始BERT 还训练下一句预测(下一句预测,NSP):给定句 A、B,预测 B 是否跟随在 A 后面──RoBERTa(2019) 通过消融表明NSP 不仅无益,反而有害──现代编码器不再使用它──

### 2026 年的变化:ModernBERT

2024 年ModernBERT论文用2026 年的基础组件重建模块:

| 组件 | 原始 BERT（2018） | ModernBERT（2024） |
|-----------|----------------------|-------------------|
| 位置编码 | 可学习绝对位置 | RoPE |
| 激活函数 | GELU | GeGLU |
| 归一化 | LayerNorm | 前置 RMSNorm |
| 注意力 | 全稠密 | 局部（128）与全局交替 |
| 上下文长度 | 512 | 8192 |
| 分词器 | WordPiece | BPE |

与2018年技术不同,它原生支持闪光注意力.序列长度8K,推理比DeBERTa-v3快23倍,GLUE 分数也更高.

### 2026年仍适合编码器的用途 (使用案例,仍在2026年选择编码器)

| 任务 | 编码器优于解码器的原因 |
|------|---------------------------|
| 检索/语义搜索嵌入 | 双向上下文带来更高的每词元嵌入质量 |
| 分类（情感、意图、有害内容） | 一次前向传播，没有生成开销 |
| NER / 词元标注 | 逐位置输出，原生双向 |
| 零样本蕴含（自然语言推断，Natural Language Inference，NLI） | 编码器顶部的分类头 |
| 检索增强生成（Retrieval-Augmented Generation，RAG）的重排序器 | 交叉编码器打分，比大语言模型重排序器快 10 倍 |

```figure
transformer-residual
```

## 动手实现(建立它)

### 第1步:掩码逻辑(第一步:掩盖逻辑)

参见`code/main.py`△函数`create_mlm_batch`接收词元 ID 列表、词表大小和掩码概率,返回应用掩码后的输入 ID 与标签(仅被遮盖位置有标签,余额为 -100,这是PyTorch的忽略索引约定) ⋅

```python
def create_mlm_batch(tokens, vocab_size, mask_prob=0.15, rng=None):
    input_ids = list(tokens)
    labels = [-100] * len(tokens)
    for i, t in enumerate(tokens):
        if rng.random() < mask_prob:
            labels[i] = t
            r = rng.random()
            if r < 0.8:
                input_ids[i] = MASK_ID
            elif r < 0.9:
                input_ids[i] = rng.randrange(vocab_size)
            # else: keep original
    return input_ids, labels
```

### 第2步:在微型语料上运行MLM 预测(步骤2:在一个小的体积上运行MLM预测)

在包含20个词、200个句子的语料上训练两层编码器和掩码语言建模(面具语言建模,MLM) 头――这里不计算梯度,只做前向传播合理性检查;完整的训练需要 PyTorch――

### 第3步:比较掩码类型(步骤3:比较面具类型)

展示三路规则如何使模型在没有`[MASK]`时尚可用――分别对未遮蔽句子和被遮蔽句子预测――两者都应产生合理的词元分布,因为模型训练时见过这两类模式――

### 第4步:微调输出头 (步骤4:细调头)

在玩具情感数据集中,将MLM头换为分类头,仅仅是训练头,结编码器.

## 实际应用 (使用它)

```python
from transformers import AutoModel, AutoTokenizer

tok = AutoTokenizer.from_pretrained("answerdotai/ModernBERT-base")
model = AutoModel.from_pretrained("answerdotai/ModernBERT-base")

text = "Attention is all you need."
inputs = tok(text, return_tensors="pt")
out = model(**inputs).last_hidden_state   # (1, N, 768)
```

**嵌入模型是微调后的 BERT。** `sentence-transformers`中中 `all-MiniLM-L6-v2`模型是与损失训练的BERT相同的编码器,只是损失变化了.

**交叉编码器重排序器也是微调后的 BERT。**它们对`[CLS] query [SEP] doc [SEP]`交叉编码器质量优于双编码器的原因是查询与文档之间的双向关注.

**2026 年何时不选 BERT。**任何生成任务──编码器没有合理的自归词元生成方式──另外,在不足1B参数时,小型解码器可以以更高灵活性达到同等质量的场景,也不应选择它──Phi-3-Mini、Qwen2-1.5B)──

## 交付成果(发送它)

参见`outputs/skill-bert-finetuner.md` 对于新分类或抽取任务定义 BERT 微调方案,包括骨干选择,头条规格,数据,评估和停止条件.

## 练习(练习)

1. **简单。**运行`code/main.py`印出10,000个词元的掩码分布. 确认约15%被选中,其中约80%变成了`[MASK]`,我知道.
2. **中等。**实现全词遮蔽(全词掩饰):一个词被分成子词时,全部子词一起遮蔽或全部不遮蔽――测量它是否改善了500句语料上的LM准确率――
3. **困难。**用公共数据集中的10,000个句子训练微型BERT(两层,d=64),为SST-2情感任务微调`[CLS]`词元──与参数相同的单解码器基线相比,谁更好?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 掩码语言建模（MLM） | “遮蔽后预测语言” | 训练信号：随机把 15% 的词元替换为 `[MASK]`，预测原词元。 |
| 双向（Bidirectional） | “两边都看” | 编码器注意力没有因果掩码，每个位置都能看到其他所有位置。 |
| `[CLS]` | “池化词元” | 加在每个序列前的特殊词元，其最终嵌入用作句子级表示。 |
| `[SEP]` | “片段分隔符” | 分隔成对序列，例如查询/文档、句子 A/B。 |
| 下一句预测（NSP） | “预测下一句” | BERT 的第二项预训练任务；RoBERTa 表明它无用，2019 年后被移除。 |
| 微调（Fine-tuning） | “适配任务” | 编码器大部分保持冻结，在顶部训练小型输出头完成下游任务。 |
| 交叉编码器（Cross-encoder） | “重排序器” | 同时接收查询与文档，输出相关性分数的 BERT。 |
| ModernBERT | “2024 年更新版” | 用 RoPE、RMSNorm、GeGLU、交替局部/全局注意力和 8K 上下文重建的编码器。 |

## 延伸阅读(进一步阅读)

- [Devlin 等（2018）：BERT：面向语言理解的深度双向 Transformer 预训练（BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding）](https://arxiv.org/abs/1810.04805)关于""的文章
- [Liu 等（2019）：RoBERTa：稳健优化的 BERT 预训练方法（RoBERTa: A Robustly Optimized BERT Pretraining Approach）](https://arxiv.org/abs/1907.11692)如何正确训练BERT,并去掉NSP──
- [Clark 等（2020）：ELECTRA：将文本编码器预训练为判别器而非生成器（ELECTRA: Pre-training Text Encoders as Discriminators Rather Than Generators）](https://arxiv.org/abs/2003.10555)换词元检测优于MLM.
- [Warner 等（2024）：更智能、更好、更快、更长：现代双向编码器（Smarter, Better, Faster, Longer: A Modern Bidirectional Encoder）](https://arxiv.org/abs/2412.13663)现代BERT论文
- [HuggingFace 的 `modeling_bert.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/bert/modeling_bert.py)编码器参考实现.
