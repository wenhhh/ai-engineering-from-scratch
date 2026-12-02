# T5、BART:编码器解码器模型(T5, BART  Mã hóa-Mô hình mã hóa)

> 编码器 chịu trách nhiệm hiểu, giải mã器 chịu trách nhiệm tạo, tập hợp lại, được chuyên chuyên cho nhập, ra ngoài mô hình thiết kế nhiệm vụ:翻译,摘要,改写,转录.

**Type:** Learn
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 06（BERT），阶段 7 · 07（GPT）
**Time:** ~45 分钟

## 问题(Vấn đề)

仅解码器 GPT 与仅编码器 BERT 为不同目标分别精简了2017年架构――但许多任务自然具有输入输出结构:

- 翻译:英语 → 法语。
- 摘要:5,000 词元文章 → 200 词元摘要──
- 语音识别:音频词元 → 文本词元。
- 结构化抽取:散文 → JSON。

Đối với những nhiệm vụ này, coder  giải mã  giải mã  thích hợp nhất. 密表示编码器生成源内容,解码器生成输出,每步都通过交叉注意关注该表示.

两篇论文定义了现代做法:

1. **T5**(Raffel 等,2019) ――文本到文本迁移变压器(Text-to-Text Transfer Transformer) ―― sẽ tất cả các nhiệm vụ NLP tái biểu diễn cho văn bản输入、文本输出──统一架构、词表和损失──通过遮蔽片段预测预训:破坏输入中的片段,再在输出中解码它们──
2. **BART**(Lewis 等,2019) ――双向与自归变压器(Bidirectional and Auto-Regressive Transformer) ・・・去噪自编码器:以多种方式破坏输入(打乱、遮蔽、删除、旋转),让解码器重建原文。

Năm 2026, các máy编码器解码器 vẫn được sử dụng trong các trường hợp quan trọng về cấu trúc:

- Xem xỉu (语音 → 文本)
- Google's Translation Technology
- Một số có rõ ràng trên văn bản và các cấu trúc biên tập có mã bổ sung/ sửa chữa mô hình.
- Sử dụng cho các nhiệm vụ cấu trúc hóa Flan-T5 và các biến thể của nó.

Chỉ có máy giải mã đã có được đèn聚光, nhưng máy lập trình 解码器 chưa bao giờ biến mất.

## 概念(The Concept)

![带交叉注意力的编码器—解码器](../assets/encoder-decoder.svg)

### 前向循环 (Lòng vòng tiến)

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

关键 là coder chỉ chạy một lần đối với mỗi đầu vào. 解码器 tự quay lại hoạt động, nhưng mỗi bước giao thông đều quan tâm đến * cùng một phần * coder xuất. 对于长输,缓存编码器输出是无需额外代价的加速.

### T5 预训练:片段破坏(T5 trước khi tập  phạm vi tham nhũng)

随机选择输入片段,平均长度 3 个词元、总量 15%──每段换为唯一哨兵:`<extra_id_0>``<extra_id_1>`等──解码器只输出被破坏的片段及其哨兵前:

```
源：The quick <extra_id_0> fox jumps <extra_id_1> dog
目标：<extra_id_0> brown <extra_id_1> over the lazy
```

Trong quá trình tiêu hủy của bài luận T5, nó có sức cạnh tranh với MLM (BERT) và mô hình ngôn ngữ trước (Prefix-LM,UniLM).

### BART 预训练:多噪声去噪音(BART trước khi tập luyện   multi-noise denoising)

BART 尝试五种加噪函数:

1. 词元遮蔽──
2. 词元删除──
3. 文本填充(遮蔽片段,让解码器插入正确长度的内容) ⋅
4. 句子 换句子 换句子 换句子
5. 文档旋转──

文本填充与句子置换组合得到最好的下游结果──解码器始终重建原文──BART 输出完整序列,而不是仅仅被破坏片段,因此预训计算量高于T5──

### 推理(Thiếu nại)

GPT tương tự tự tự quay lại tạo, thích hợp với tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào tham gia vào các tham gia vào tham gia vào các tham gia vào tham gia vào các tham gia vào tham gia vào các tham gia vào vào vào các tham gia vào vào vào các tham gia vào vào vào vào các trò chơi.

### 2026 年如何选择变体 ((Khi nào chọn mỗi biến thể vào năm 2026)

| 任务 | 是否选编码器—解码器 | 原因 |
|------|------------------|-----|
| 翻译 | 通常是 | 源序列明确，输出分布固定，束搜索有效 |
| 语音转文本 | 是（Whisper） | 输入与输出模态不同，编码器塑造音频特征 |
| 聊天/推理过程 | 否，选仅解码器 | 没有持续固定的“输入”，对话本身就是序列 |
| 代码补全 | 通常否 | 长上下文仅解码器胜出；Qwen 2.5 Coder 等代码模型均为仅解码器 |
| 摘要 | 两者皆可 | BART、PEGASUS 优于早期仅解码器基线，现代仅解码器大语言模型可与之匹敌 |
| 结构化抽取 | 两者皆可 | T5 的“文本 → 文本”能容纳任意输出格式，形式直接 |

Từ khoảng năm 2022, chỉ giải mã đã tiếp quản nhiệm vụ của chỉ số nguyên bản, vì: a) chỉ định chỉ số nhỏ của chỉ số lớn có thể thông qua lời khuyên từ phổ biến thành nhiều nhiệm vụ; b) một loại cấu trúc hơn hai loại dễ dàng mở rộng hơn; c) RLHF giả định sử dụng chỉ số khác nhau.

```figure
encoder-decoder
```

## 动手实现(Construit It)

参见 `code/main.py` Chúng tôi thực hiện T5 片段破坏为玩具语料. Đây là một bộ phận đơn giản thực tế nhất của bài học này, vì sau đó các bộ máy biên tập  giải mã dự kiến được xem trong các bộ máy đào tạo.

### 第 1 步:片段破坏(Bước 1: phạm vi tham nhũng)

```python
def corrupt_spans(tokens, mask_rate=0.15, mean_span=3.0, rng=None):
    """Pick spans summing to ~mask_rate of tokens. Return (corrupted_input, target)."""
    n = len(tokens)
    n_mask = max(1, int(n * mask_rate))
    n_spans = max(1, int(round(n_mask / mean_span)))
    ...
```

目标格式 theo T5 约定:`<sent0> span0 <sent1> span1 ...`被破坏的输入在未变词元之间,于片段位置插入哨兵词元──

### 第 2 步:验证往返重建(Bước 2: xác minh đi lại và đi lại)

根据被破坏输入和目标重建原句──若破坏可逆,前向过程就定义明确──这是只是合理性检查,真实训练不会这样操作,但测试便宜,能捕捉片段记录中的差一错──

### 第 3 步:BART 加噪音(Bước 3: BART tiếng ồn)

五个函数:`token_mask``token_delete``text_infill``sentence_permute``document_rotate`◊组合 trong số đó hai并 hiển thị kết quả

## 实际应用( Sử dụng nó)

HuggingFace 参考实现:

```python
from transformers import T5ForConditionalGeneration, T5Tokenizer
tok = T5Tokenizer.from_pretrained("google/flan-t5-base")
model = T5ForConditionalGeneration.from_pretrained("google/flan-t5-base")

inputs = tok("translate English to French: Attention is all you need.", return_tensors="pt")
out = model.generate(**inputs, max_new_tokens=32)
print(tok.decode(out[0], skip_special_tokens=True))
```

Kỹ thuật của T5 là viết tên nhiệm vụ vào văn bản nhập. Một mô hình có thể xử lý hàng chục nhiệm vụ, vì mỗi nhiệm vụ đều là văn bản nhập, văn bản xuất. Năm 2026, chỉ định mô hình mã hóa chỉ định đã phổ biến mô hình này, nhưng trước tiên quy định là T5 .

## 交付成果(Ship It)

参见 `outputs/skill-seq2seq-picker.md` Kỹ năng này dựa trên cấu trúc nhập 输出 延迟与质量目标, cho nhiệm vụ mới chọn bộ lập trình 解码器 hoặc chỉ giải mã器

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`, đối với 30 词元句子应用片段破坏,验证将非哨兵源词元和解码后的目标片段拼接能重现原文──
2. **中等。**实现 BART của `text_infill`噪音: sẽ随机片段替换为单个 `<mask>`词元,解码器 phải xác định đúng đoạn đoạn dài và nội dung.
3. **困难。**Trong kiểu nhỏ tiếng Anh → 猪拉丁语语料(200对)`flan-t5-small`△ ở lại 50 đối với trên测量双语评估替补(Bilingual Evaluation Understudy,BLEU) ⋅ với cùng dữ liệu、 cùng lượng toán`Llama-3.2-1B`So sánh:

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [Raffel 等（2019）：用统一文本到文本 Transformer 探索迁移学习极限（Exploring the Limits of Transfer Learning with a Unified Text-to-Text Transformer）](https://arxiv.org/abs/1910.10683)T5:
- [Lewis 等（2019）：BART：面向自然语言生成、翻译与理解的去噪序列到序列预训练（BART: Denoising Sequence-to-Sequence Pre-training for Natural Language Generation, Translation, and Comprehension）](https://arxiv.org/abs/1910.13461)BART.
- [Chung 等（2022）：扩展指令微调语言模型（Scaling Instruction-Finetuned Language Models）](https://arxiv.org/abs/2210.11416):Flan-T5──
- [Radford 等（2022）：通过大规模弱监督实现稳健语音识别（Robust Speech Recognition via Large-Scale Weak Supervision）](https://arxiv.org/abs/2212.04356):Whisper,2026 年典型编码器解码器──
- [HuggingFace 的 `modeling_t5.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/t5/modeling_t5.py): để thực hiện.
