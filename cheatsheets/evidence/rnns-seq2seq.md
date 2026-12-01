# Evidence: cheatsheets/rnns-seq2seq.md

缩写: R08 = phases/05-nlp-foundations-to-advanced/08-cnns-rnns-for-text, S09 = phases/05-nlp-foundations-to-advanced/09-sequence-to-sequence, M11 = phases/05-nlp-foundations-to-advanced/11-machine-translation, G16 = phases/05-nlp-foundations-to-advanced/16-text-generation-pre-transformer, W07 = phases/07-transformers-deep-dive/01-why-transformers. d = docs/en.md, c = code/main.py.

## Seq2seq 编码器-解码器（architecture，6 个节点，6 条边）
- 源词元对 src ids 进行嵌入: S09/d:51-52
- 编码器 GRU 返回 outputs 与 hidden: S09/d:45-54, 57
- 上下文向量即最终隐藏状态与信息瓶颈: S09/d:20, 28, 207
- 解码器由上下文向量初始化并单步展开: S09/d:22, 76
- input_token 从 bos_id 起步并回传选中词元: S09/d:85, 113, 117-119
- 词表 logits 经 argmax 或束搜索解码: S09/d:22, 72, 125

## 核心公式（concepts，8 项）
- RNN 公式 h_t = f(W * x_t + U * h_{t-1} + b) 与权重共享: R08/d:28
- LSTM 三门与细胞状态: R08/d:30, 192
- GRU 两门且参数更少: R08/d:30, 193
- TextCNN 卷积核等价可学习 n-gram 加全局最大池化: R08/d:24, 26
- N-gram 频次比: G16/d:42-46
- 困惑度公式且越低越好: G16/d:61-65
- Kneser-Ney 绝对折扣加接续概率: G16/d:57, 246
- BLEU 1-4 元组、几何平均、简短惩罚、区间 [0, 100]: M11/d:66

## 代码中的任务（task-table，8 项）
- vanishing_gradient_sim(seq_len, recurrent_weight=0.9): R08/c:4
- greedy_decode(encoder, decoder, src, bos_id, eos_id, max_len=50): S09/d:110
- simple_bleu(hypothesis, reference, max_n=4): M11/c:34
- chrf(hypothesis, reference, n=6, beta=2): M11/c:53
- train_ngram(corpus_tokens, n=3): G16/d:79
- kneser_ney_bigram_model(corpus_tokens, discount=0.75): G16/d:116
- perplexity(prob_fn, sentences): G16/d:189
- rnn_style(xs, decay=0.9) 与 attention_style(xs): W07/c:11, 19

## 使用教师强制训练（annotated-code，12 行）
- _, hidden = encoder(src): S09/d:83
- input_token = torch.full((batch_size, 1), bos_id, dtype=torch.long): S09/d:85
- nn.CrossEntropyLoss(ignore_index=0) 跳过填充: S09/d:87, 104
- 解码器循环与单步损失: S09/d:89-92
- use_teacher 源自 torch.rand(1).item() < teacher_forcing_ratio: S09/d:93
- 真实标签 tgt[:, t].unsqueeze(1) 或 logits.argmax(dim=-1): S09/d:94-97, 26
- loss.backward(): S09/d:99

## TextCNN 前向传播（annotated-code，9 行）
- self.embed(token_ids).transpose(1, 2) 形状 [batch, embed_dim, seq_len]: R08/d:60, 70
- 遍历 self.convs 宽度 (2, 3, 4): R08/d:49, 62
- F.relu(conv(x)) 与 F.max_pool1d(c, c.size(2)).squeeze(2): R08/d:63-65
- torch.cat(pooled, dim=1) 输出固定维度: R08/d:66, 70
- out, _ = self.lstm(x) 与 out.max(dim=1).values: R08/d:86-87
- 最大池化优于末步状态: R08/d:91

## 机器翻译与评测（annotated-code，8 行）
- model_id facebook/nllb-200-distilled-600M 与 src_lang="eng_Latn": M11/d:41-42
- model.generate 设 forced_bos_token_id fra_Latn、num_beams=5、length_penalty=1.0、max_new_tokens=64: M11/d:48-54
- forced_bos_token_id 指定目标语言: M11/d:62
- tok.batch_decode: M11/d:55
- sacrebleu.corpus_bleu 与 corpus_chrf: M11/d:76-77

## 默认值与关键数字（defaults，8 项）
- teacher_forcing_ratio=0.9 函数签名（S09/d:81），从 1.0 起步退火至约 0.5: S09/d:104
- 束宽 3-5（S09/d:125），机器翻译 4-5: M11/d:28
- KN discount=0.75: G16/d:116, 148
- n_filters=64、filter_widths=(2, 3, 4)、dropout=0.3: R08/d:49
- 0.9 ^ 100 ≈ 2.7e-5: R08/d:103-104
- 长度 5 复制准确率 98%，长度 40 仅 23%: S09/d:132-135
- BLEU 30 可用、40 良好、50 极佳、低于 1 为噪声: M11/d:66
- Brown 语料 4-gram KN 困惑度约 140，Transformer 15-30: G16/d:201

## 故障排查（troubleshooting，8 项）
- 暴露偏差（S09/d:26）、长输出跑偏（S09/d:190）、计划采样: S09/d:167
- 固定上下文向量导致长输入失真（S09/d:28），注意力修复: S09/d:30
- 普通 RNN 梯度消失由 LSTM 与 GRU 解决: R08/d:95, 108
- 贪心解码重复循环（S09/d:192），改用束宽 4-5: S09/d:189
- 目标语种偏离，检查 forced_bos_token_id 与语种识别: M11/d:100
- 约 5 词元以下长度失控爆炸，按源句限长: M11/d:103
- 幻觉现象用受限解码与人工复核: M11/d:99
- 未见 n-gram 零概率（G16/d:16, 48），改用 Kneser-Ney: G16/d:16, 57

## 模型选型指南（qa，6 项）
- TextCNN 适合端侧且小 10-100 倍: R08/d:151
- LSTM 流式处理（R08/d:152），1k-10k 句用 BiLSTM-CRF: R08/d:154
- RNN seq2seq 几乎不用，仅限流式或端侧: S09/d:159-162
- N-gram 用于补全、重打分与基线: G16/d:206-208
- 其余均用 Transformer（R08/d:156, W07/d:80），深度 1 对 N（W07/d:65），O(N^2) 内存: W07/d:34
- chrF 对屈折语言敏感，与 BLEU 同报: M11/d:68

## 缩写词表（glossary，6 项）
- LSTM: R08/d:192
- GRU: R08/d:193
- NMT: M11/d:188
- NLLB: M11/d:189
- chrF: M11/d:187
- SSM: W07/d:82, 103

## 实用技巧（tips，5 项）
- 统一使用 sacrebleu: M11/d:81
- 至少两类指标且质量关键时默认 COMET: M11/d:85, 88
- 用 50-100 条人工标注样例校准: M11/d:91
- 困惑度仅在相同分词下可比: G16/d:229
- 几千条干净句对胜过大量含噪句对: M11/d:136
