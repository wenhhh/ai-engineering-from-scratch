---
id: bert-gpt-t5
title: BERT、GPT 与 T5 横向对比
code: BG
subtitle: 并列对比仅编码器、仅解码器与编码器-解码器三大家族：训练目标、掩码、模块、解码策略及选型依据。
hue: 32
sources: phases/07-transformers-deep-dive/05-full-transformer, phases/07-transformers-deep-dive/06-bert-masked-language-modeling, phases/07-transformers-deep-dive/07-gpt-causal-language-modeling, phases/07-transformers-deep-dive/08-t5-bart-encoder-decoder
source_hash: 074f078a03208c41
---

## 三大家族横向对比
type: comparison
from: phases/07-transformers-deep-dive/05-full-transformer/docs/en.md, phases/07-transformers-deep-dive/06-bert-masked-language-modeling/docs/en.md, phases/07-transformers-deep-dive/07-gpt-causal-language-modeling/docs/en.md, phases/07-transformers-deep-dive/08-t5-bart-encoder-decoder/docs/en.md

| 对比维度 | BERT | GPT | T5 / BART |
|---|---|---|---|
| 网络结构 | 仅编码器（Encoder-only） | 仅解码器（Decoder-only） | 编码器 + 解码器 |
| 注意力掩码 | 双向可见，无因果掩码 | 下三角因果掩码 | 双向编码器 + 因果解码器 |
| 交叉注意力 | 无 | 无 | Q 来自解码器，K/V 来自编码器 |
| 预训练目标 | 对 15% 词元做 MLM 掩码预测 | 错一位预测下一词元 | 片段损坏还原或去噪重建 |
| 预测目标 | $P(x_{\text{masked}} \mid x_{\text{unmasked}})$ | $P(x_t \mid x_{<t})$ | 仅目标损坏片段或完整干净序列 |
| 文本生成能力 | 否 | 是，逐词元自回归生成 | 是，基于编码器输出生成 |
| 最适用任务 | 分类、检索、NER | 对话、代码、复杂推理 | 机器翻译、语音转文字 |
| 代表模型 | BERT、DeBERTa、ModernBERT | GPT、Llama、Qwen | T5、BART、Whisper |

## 模块连接关系
type: architecture
from: phases/07-transformers-deep-dive/05-full-transformer/docs/en.md, phases/07-transformers-deep-dive/08-t5-bart-encoder-decoder/docs/en.md

```arch
node | src | 1,1 | 源序列词元 | 嵌入 + 位置编码 | client
node | enc | 2,1 | 编码器块 | LN、自注意、LN、FFN | process
node | encout | 3,1 | 编码器输出 | (N_src, d_model)，运行一次 | store
node | tgt | 1,2 | 目标词元 | 右移一位 | client
node | self | 2,2 | 掩码自注意力 | 子层 1 | process
node | cross | 3,2 | 交叉注意力 | 子层 2 | process
node | ffn | 4,2 | FFN | 子层 3 | process
node | logits | 4,1 | 下一词元 Logits | 终层 LN + 线性投影 | model
edge | src | enc |
edge | enc | encout |
edge | tgt | self |
edge | self | cross |
edge | encout | cross | K, V
edge | cross | ffn |
edge | ffn | logits |
```

## 单次编码器-解码器前向传播
type: flow
from: phases/07-transformers-deep-dive/05-full-transformer/docs/en.md, phases/07-transformers-deep-dive/05-full-transformer/code/main.py, phases/07-transformers-deep-dive/08-t5-bart-encoder-decoder/docs/en.md

1. **词嵌入**: 词元映射为向量，并叠加 RoPE 或正弦位置信号。
2. **编码器**: 每块依次执行 Pre-Norm 自注意力与 Pre-Norm FFN，均带残差连接。
3. **编码器输出**: 每个输入仅运行一次编码器；长输入可将其缓存复用。
4. **解码器自注意力**: 施加因果掩码，位置 `i` 仅能看见 `i` 及之前的位置。
5. **解码器交叉注意力**: 编码器信息传入解码器的唯一通道。
6. **解码器 FFN**: 经最终 LN 归一化后接输出词表投影层。
7. **形状核验**: 6 个词元的源序列与 5 个词元的目标序列输出形状为 `(5, vocab)`。

## 课程代码常用操作
type: task-table
from: phases/07-transformers-deep-dive/05-full-transformer/code/main.py, phases/07-transformers-deep-dive/06-bert-masked-language-modeling/code/main.py, phases/07-transformers-deep-dive/07-gpt-causal-language-modeling/code/main.py, phases/07-transformers-deep-dive/08-t5-bart-encoder-decoder/code/main.py

| 任务 | 代码 |
|---|---|
| BERT 80/10/10 掩码构造 | `create_mlm_batch(tokens, vocab_size)` |
| 全词掩码（Whole-word） | `whole_word_mlm(tokens, spans, vocab_size)` |
| GPT 因果掩码矩阵 | `causal_mask(n)` |
| 错位交叉熵损失 | `cross_entropy_shifted(logits, target_ids)` |
| T5 连续片段损坏 | `corrupt_spans(tokens, mask_rate=0.15)` |
| 从损坏片段往返还原 | `round_trip(source, target)` |
| 单层编码器块 | `encoder_block(x, p)` |
| 单层解码器块 | `decoder_block(x, enc_out, p)` |

## 加载各家族模型
type: annotated-code
lang: python
from: phases/07-transformers-deep-dive/06-bert-masked-language-modeling/docs/en.md, phases/07-transformers-deep-dive/07-gpt-causal-language-modeling/docs/en.md, phases/07-transformers-deep-dive/08-t5-bart-encoder-decoder/docs/en.md

```python
tok = AutoTokenizer.from_pretrained("answerdotai/ModernBERT-base")
model = AutoModel.from_pretrained("answerdotai/ModernBERT-base")
out = model(**inputs).last_hidden_state   # (1, N, 768)，仅输出表征向量
model = AutoModelForCausalLM.from_pretrained("<model>")
out = model.generate(**inputs, max_new_tokens=64,
    temperature=0.7, top_p=0.9, do_sample=True)   # 采样生成一条回复
model = T5ForConditionalGeneration.from_pretrained("google/flan-t5-base")
inputs = tok("translate English to French: <text>", return_tensors="pt")   # 任务名称写入输入文本
out = model.generate(**inputs, max_new_tokens=32)
print(tok.decode(out[0], skip_special_tokens=True))
```

## 预训练目标细节
type: concepts
from: phases/07-transformers-deep-dive/06-bert-masked-language-modeling/docs/en.md, phases/07-transformers-deep-dive/07-gpt-causal-language-modeling/docs/en.md, phases/07-transformers-deep-dive/08-t5-bart-encoder-decoder/docs/en.md

- **MLM**: 选中 15% 的词元，其中 80% 换为 `[MASK]`、10% 换为随机词、10% 保持不变。
- **训练标签**: 被选中位置保留原始词元 ID，其余所有位置一律置为 -100。
- **NSP**: 预测句 B 是否紧接句 A；RoBERTa 证实该任务有害，现代编码器已弃用。
- **因果语言建模**: 输入 `[t1, t2, t3]` 对应目标 `[t2, t3, t4]`，对各位置累加 $-\log P$。
- **因果掩码**: 当 $j \le i$ 时 $M_{ij} = 0$，否则为 $-\infty$，并在 softmax 前相加。
- **片段损坏（Span corruption）**: 均长 3、总计 15% 词元，每段替换为 `<extra_id_0>`、`<extra_id_1>`。
- **T5 目标序列**: 仅输出各哨兵词元后紧跟的被损坏原片段，省去未损坏部分。
- **BART**: 采用五种噪声损坏函数，解码器须从头重建完整原始序列。

## 解码采样策略
type: command-table
from: phases/07-transformers-deep-dive/07-gpt-causal-language-modeling/docs/en.md, phases/07-transformers-deep-dive/07-gpt-causal-language-modeling/code/main.py, phases/07-transformers-deep-dive/08-t5-bart-encoder-decoder/docs/en.md

| 命令 / 策略 | 作用 |
|---|---|
| `sample_greedy(probs)` | 每步取 argmax；适用于代码补全与确定性任务 |
| `sample_temperature(logits, t, rng)` | Logits 除以温度 T；T 越高输出越多样 |
| `sample_top_k(logits, k, rng)` | 仅从概率最高的 k 个词元中采样 |
| `sample_top_p(logits, p, rng)` | 核采样：取累积概率达到 p 的最小词元集合 |
| `sample_min_p(logits, min_p, rng)` | 仅保留满足 `p >= min_p * max_p` 的候选词元 |
| 束搜索（Beam search） | 束宽 4 至 5，常用于机器翻译与文本摘要 |
| 投机解码 | 轻量草稿模型提议 N 个词元，大模型一次并行验证 |

## 模块演进：2017 vs 2026
type: comparison
from: phases/07-transformers-deep-dive/05-full-transformer/docs/en.md

| 组件 | 2017 经典块 | 2026 现代块 |
|---|---|---|
| 归一化 | LayerNorm，Post-Norm | RMSNorm，Pre-Norm |
| FFN 激活函数 | ReLU | SwiGLU |
| FFN 扩展倍率 | 4× | 2.6×（三个权重矩阵） |
| 位置编码 | 绝对正弦位置编码 | 旋转位置编码 RoPE |
| 注意力机制 | 标准多头注意力 MHA | 分组查询 GQA（或 MLA） |
| 线性层偏置项 | 使用 | 移除 |

## 代码默认参数
type: defaults
from: phases/07-transformers-deep-dive/05-full-transformer/code/main.py, phases/07-transformers-deep-dive/06-bert-masked-language-modeling/code/main.py, phases/07-transformers-deep-dive/07-gpt-causal-language-modeling/code/main.py, phases/07-transformers-deep-dive/08-t5-bart-encoder-decoder/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `mask_prob` | 0.15 | BERT 词元选中掩码比例 |
| `IGNORE_INDEX` | -100 | 未选中位置的忽略标签值 |
| `mask_rate` | 0.15 | T5 被损坏片段占总词元比例 |
| `mean_span` | 3.0 | T5 损坏片段平均长度 |
| `mask_token` | `<mask>` | BART 掩码与填充占位词元 |
| `layer_norm` eps | 1e-5 | 需减去均值后再归一化 |
| `rms_norm` eps | 1e-6 | 不减均值直接按均方根归一化 |
| `temperature` | 1.0 | `softmax`、top-k、top-p 与 min-p 默认温度 |

## 各家族选型建议
type: tips
from: phases/07-transformers-deep-dive/05-full-transformer/docs/en.md, phases/07-transformers-deep-dive/06-bert-masked-language-modeling/docs/en.md, phases/07-transformers-deep-dive/07-gpt-causal-language-modeling/docs/en.md, phases/07-transformers-deep-dive/08-t5-bart-encoder-decoder/docs/en.md

- 分类、向量嵌入、NER、NLI 与 RAG 重排首选 BERT；单词元吞吐比解码器快 5 至 10 倍。
- 切勿用 BERT 做文本生成，编码器不具备自回归逐词生成能力。
- 生成、对话、代码与推理首选 GPT；仅解码器架构缩放规律最干净稳定。
- 开源权重模型默认推荐组合：min-p 搭配温度 0.7。
- 输入为明确源序列时（如翻译、语音、结构化转换）优先考虑 T5 或 BART。
- 编码器-解码器配合束搜索效果极佳，其输出分布比开放对话窄得多。
- 文本摘要与信息抽取两类任务对编码器-解码器与仅解码器均适用。

## 故障排查
type: troubleshooting
from: phases/07-transformers-deep-dive/05-full-transformer/docs/en.md, phases/07-transformers-deep-dive/06-bert-masked-language-modeling/docs/en.md, phases/07-transformers-deep-dive/07-gpt-causal-language-modeling/docs/en.md, phases/07-transformers-deep-dive/08-t5-bart-encoder-decoder/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| 微调时没有 `[MASK]` 模型就失效 | 预训练时 100% 替换为 `[MASK]` | 严格遵循 80/10/10 掩码比例规则 |
| 模型通过偷看后续答案“作弊” | 未正确添加因果掩码 | 在 softmax 之前叠加 `-inf` 上三角掩码 |
| 未来位置注意力权重并非严格为零 | softmax 永远不会输出精确零值 | 必须将未来位置得分设为 `-inf` |
| 深层堆叠后梯度彻底消失 | 缺少残差连接 | 使用 `x + sublayer(x)` 恒等捷径 |
| 超过 12 层后激活值爆炸发散 | 采用了 Post-Norm 结构 | 切换为 Pre-Norm 结构 |
| 损坏片段无法正确还原回原文 | 片段起止计数差一（off-by-one） | 运行往返一致性校验（round-trip） |
| 长输入场景下解码速度极慢 | 每步解码都在重算编码器 | 预先计算并缓存编码器输出 |

## 常见问题
type: qa
from: phases/07-transformers-deep-dive/05-full-transformer/docs/en.md, phases/07-transformers-deep-dive/06-bert-masked-language-modeling/docs/en.md, phases/07-transformers-deep-dive/07-gpt-causal-language-modeling/docs/en.md, phases/07-transformers-deep-dive/08-t5-bart-encoder-decoder/docs/en.md

- **为什么 BERT 能利用右侧上下文？** 因为编码器不加因果掩码，每个位置都能关注全句。
- **为什么 GPT 训练可并行而推理只能串行？** 训练时已知完整序列可一次算出 N 个预测损失；推理时第 t+1 步依赖第 t 步采样结果。
- **单层 Transformer 块有多少参数？** MHA 约 `4 · d²`，SwiGLU FFN 约 `3rd²`（受三矩阵影响）。
- **为什么 T5 预训练比 BART 更省算力？** T5 解码器只需生成被损坏的片段，而 BART 必须重建整条完整序列。
- **文本嵌入模型本质上就是 BERT 吗？** 是的，通常是在同一编码器底座上改用对比学习损失微调而来。
