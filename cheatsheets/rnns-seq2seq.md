---
id: rnns-seq2seq
title: RNN、Seq2Seq 与 N-gram 模型
code: RS
subtitle: TextCNN、LSTM 与 GRU、带教师强制的编解码器、束搜索、BLEU、Kneser-Ney 与注意力兴起。
hue: 330
sources: phases/05-nlp-foundations-to-advanced/08-cnns-rnns-for-text, phases/05-nlp-foundations-to-advanced/09-sequence-to-sequence, phases/05-nlp-foundations-to-advanced/11-machine-translation, phases/05-nlp-foundations-to-advanced/16-text-generation-pre-transformer, phases/07-transformers-deep-dive/01-why-transformers
source_hash: 534e047c38ab5109
---

## Seq2seq 编码器-解码器
type: architecture
from: phases/05-nlp-foundations-to-advanced/09-sequence-to-sequence/docs/en.md

```arch
node | src | 1,1 | 源词元 | src ids | client
node | enc | 2,1 | 编码器 GRU | outputs, hidden | model
node | ctx | 3,1 | 上下文向量 | 最终隐藏状态 | store
node | bos | 1,2 | bos_id 词元 | 随后接上一输出 | client
node | dec | 2,2 | 解码器 GRU | 逐步展开生成 | model
node | out | 3,2 | 词表 logits | argmax 或束搜索 | process
edge | src | enc |
edge | enc | ctx | 信息瓶颈
edge | ctx | dec | 初始化隐藏态
edge | bos | dec | input_token
edge | dec | out |
edge | out | bos | 自回归回传
```

## 核心公式
type: concepts
from: phases/05-nlp-foundations-to-advanced/08-cnns-rnns-for-text/docs/en.md, phases/05-nlp-foundations-to-advanced/16-text-generation-pre-transformer/docs/en.md, phases/05-nlp-foundations-to-advanced/11-machine-translation/docs/en.md, phases/07-transformers-deep-dive/01-why-transformers/docs/en.md

- **RNN**: $h_t = f(W x_t + U h_{t-1} + b)$，参数矩阵 W、U 与 b 跨时间步共享。
- **LSTM**: 由输入门、遗忘门、输出门和细胞状态构成，梯度更稳定。
- **GRU**: 仅含两个门控单元，准确率相近而参数量更少。
- **TextCNN**: 宽度为 k 的卷积核即一个可学习的 k-gram 检测器，接全局最大池化。
- **N-gram**: $P(w \mid \mathrm{ctx}) = \mathrm{count}(\mathrm{ctx}, w) / \mathrm{count}(\mathrm{ctx})$
- **困惑度**: $\exp(-\frac{1}{N} \sum_i \log P(w_i \mid \mathrm{ctx}_i))$，越低越好。
- **Kneser-Ney**: 绝对折扣平滑结合低阶接续概率（continuation probability）。
- **BLEU**: 1 至 4 元组精确率的几何平均乘以简短惩罚，范围 0 至 100。

## 代码中的任务
type: task-table
span: 2
from: phases/05-nlp-foundations-to-advanced/08-cnns-rnns-for-text/code/main.py, phases/05-nlp-foundations-to-advanced/09-sequence-to-sequence/docs/en.md, phases/05-nlp-foundations-to-advanced/11-machine-translation/code/main.py, phases/05-nlp-foundations-to-advanced/16-text-generation-pre-transformer/docs/en.md, phases/07-transformers-deep-dive/01-why-transformers/code/main.py

| 任务 | 代码 |
|---|---|
| 模拟 N 步后残留梯度 | `vanishing_gradient_sim(seq_len, recurrent_weight=0.9)` |
| 无教师信号自回归解码 | `greedy_decode(encoder, decoder, src, bos_id, eos_id, max_len=50)` |
| 简化版 BLEU 计算 | `simple_bleu(hypothesis, reference, max_n=4)` |
| 字符级 F 分数指标 | `chrf(hypothesis, reference, n=6, beta=2)` |
| 统计三元组频次 | `train_ngram(corpus_tokens, n=3)` |
| 平滑二元语法模型 | `kneser_ney_bigram_model(corpus_tokens, discount=0.75)` |
| 评估留出文本困惑度 | `perplexity(prob_fn, sentences)` |
| 串行与并行计算深度对比 | `rnn_style(xs, decay=0.9)` 对比 `attention_style(xs)` |

## 使用教师强制训练
type: annotated-code
lang: python
from: phases/05-nlp-foundations-to-advanced/09-sequence-to-sequence/docs/en.md

```python
_, hidden = encoder(src)                        # 编码得到上下文向量
input_token = torch.full((batch_size, 1), bos_id, dtype=torch.long)
loss_fn = nn.CrossEntropyLoss(ignore_index=0)   # 跳过填充位置
for t in range(tgt_len):
    logits, hidden = decoder(input_token, hidden)
    loss += loss_fn(logits.squeeze(1), tgt[:, t])
    use_teacher = torch.rand(1).item() < teacher_forcing_ratio
    if use_teacher:
        input_token = tgt[:, t].unsqueeze(1)    # 使用 t-1 步真实词元
    else:
        input_token = logits.argmax(dim=-1)     # 使用模型自身预测
loss.backward()
```

## TextCNN 前向传播
type: annotated-code
lang: python
from: phases/05-nlp-foundations-to-advanced/08-cnns-rnns-for-text/docs/en.md

```python
x = self.embed(token_ids).transpose(1, 2)  # [batch, embed_dim, seq_len]
for conv in self.convs:                    # 分别对应卷积核宽度 (2, 3, 4)
    c = F.relu(conv(x))
    p = F.max_pool1d(c, c.size(2)).squeeze(2)  # 提取最强激活响应
    pooled.append(p)
h = torch.cat(pooled, dim=1)               # 对任意输入长度输出定长向量
out, _ = self.lstm(x)                      # 改用 LSTM 分类器对比
pooled = out.max(dim=1).values             # 最大池化通常优于末步状态
```

## 机器翻译与评测
type: annotated-code
lang: python
from: phases/05-nlp-foundations-to-advanced/11-machine-translation/docs/en.md

```python
model_id = "facebook/nllb-200-distilled-600M"
tok = AutoTokenizer.from_pretrained(model_id, src_lang="eng_Latn")
out = model.generate(**inputs,
    forced_bos_token_id=tok.convert_tokens_to_ids("fra_Latn"),  # 目标语种
    num_beams=5, length_penalty=1.0, max_new_tokens=64)
print(tok.batch_decode(out, skip_special_tokens=True)[0])
bleu = sacrebleu.corpus_bleu(hypotheses, references)
chrf = sacrebleu.corpus_chrf(hypotheses, references)
```

## 默认值与关键数字
type: defaults
from: phases/05-nlp-foundations-to-advanced/09-sequence-to-sequence/docs/en.md, phases/05-nlp-foundations-to-advanced/08-cnns-rnns-for-text/docs/en.md, phases/05-nlp-foundations-to-advanced/11-machine-translation/docs/en.md, phases/05-nlp-foundations-to-advanced/16-text-generation-pre-transformer/docs/en.md

| 参数 | 默认值 | 说明 |
|---|---|---|
| `teacher_forcing_ratio` | 0.9 | 可从 1.0 起步并退火至约 0.5 |
| 束搜索宽度 | 3-5 | 通用机器翻译常用 4-5 |
| Kneser-Ney `discount` | 0.75 | 从每个二元组计数中减去的折扣量 |
| TextCNN 滤波器数 | 64 | 宽度组合 (2, 3, 4)，dropout 0.3 |
| `0.9 ^ 100` | 2.7e-5 | 经过 100 步后残留的梯度比例 |
| 长度 40 的复制准确率 | 23% | 长度 5 时为 98%，体现信息瓶颈 |
| BLEU 分段参考 | 30 | 40 良好、50 极佳，低于 1 属噪声 |
| Brown 语料 4-gram KN 困惑度 | 140 | Transformer 语言模型可达 15-30 |

## 故障排查
type: troubleshooting
from: phases/05-nlp-foundations-to-advanced/09-sequence-to-sequence/docs/en.md, phases/05-nlp-foundations-to-advanced/08-cnns-rnns-for-text/docs/en.md, phases/05-nlp-foundations-to-advanced/11-machine-translation/docs/en.md, phases/05-nlp-foundations-to-advanced/16-text-generation-pre-transformer/docs/en.md

| 现象 | 原因 | 修复方式 |
|---|---|---|
| 长输出逐渐跑偏 | 暴露偏差 | 采用计划采样，逐步退火强制比例 |
| 长输入丢失前端细节 | 单一固定上下文向量瓶颈 | 引入覆盖全编码器隐藏态的注意力 |
| 普通 RNN 学不到长距离依赖 | 梯度消失 | 改用 LSTM 或 GRU |
| 贪心解码反复循环重复 | 每步过早锁死局部最优词元 | 启用束搜索，束宽设 4-5 |
| 输出语种错误 | 目标语种偏离 | 检查 `forced_bos_token_id` 并加语种识别 |
| 短输入生成过长译文 | 约 5 词以下长度惩罚失效 | 按源句长度比例截断上限 |
| 译文流畅但捏造事实 | 幻觉生成 | 采用受限解码与人工复核 |
| 未见 n-gram 概率归零 | 离散计数稀疏零概率 | 改用 Kneser-Ney 平滑 |

## 模型选型指南
type: qa
from: phases/05-nlp-foundations-to-advanced/08-cnns-rnns-for-text/docs/en.md, phases/05-nlp-foundations-to-advanced/09-sequence-to-sequence/docs/en.md, phases/05-nlp-foundations-to-advanced/16-text-generation-pre-transformer/docs/en.md, phases/07-transformers-deep-dive/01-why-transformers/docs/en.md, phases/05-nlp-foundations-to-advanced/11-machine-translation/docs/en.md

- **何时用 TextCNN?** 边缘侧与端侧部署，体积比 Transformer 小 10 至 100 倍。
- **何时用 LSTM?** 逐词元流式文本处理；1k 至 10k 标注句序列化标注用 BiLSTM-CRF。
- **何时用 RNN seq2seq?** 几乎不用，仅限极少数流式翻译或端侧生成场景。
- **何时用 N-gram LM?** 端侧输入法补全、重打分以及任何神经 LM 的基线参照。
- **何时用 Transformer?** 绝大多数其余场景；串行深度仅 1 而非 N，内存复杂度 $O(N^2)$。
- **报 BLEU 还是 chrF?** 两者同报；对屈折变化丰富的语言，chrF 统计更准确。

## 缩写词表
type: glossary
from: phases/05-nlp-foundations-to-advanced/08-cnns-rnns-for-text/docs/en.md, phases/05-nlp-foundations-to-advanced/09-sequence-to-sequence/docs/en.md, phases/05-nlp-foundations-to-advanced/11-machine-translation/docs/en.md, phases/07-transformers-deep-dive/01-why-transformers/docs/en.md

- **LSTM**: 长短期记忆网络。带输入门、遗忘门、输出门与细胞状态的门控 RNN。
- **GRU**: 门控循环单元。仅含两个门控的简化门控 RNN。
- **NMT**: 神经机器翻译。在平行语料上训练的 Transformer 编解码器。
- **NLLB**: No Language Left Behind。覆盖 200 种语言的多语翻译模型家族。
- **chrF**: 字符级 F 分数评估指标。
- **SSM**: 状态空间模型。推理循序渐进但训练可并行的序列架构。

## 实用技巧
type: tips
from: phases/05-nlp-foundations-to-advanced/11-machine-translation/docs/en.md, phases/05-nlp-foundations-to-advanced/16-text-generation-pre-transformer/docs/en.md

- 评测统一使用 `sacrebleu`，自写 BLEU 脚本算出的分数无法横向比较。
- 至少同时跟踪两类指标，高质量要求下默认加上 COMET。
- 用 50 至 100 条人工标注样例校准每一项自动指标。
- 仅在完全相同的分词方式下横向比较困惑度。
- 几千条干净的平行句对往往胜过几十万条含噪双语数据。
