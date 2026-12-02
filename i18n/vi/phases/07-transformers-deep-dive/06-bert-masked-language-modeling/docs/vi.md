# BERT:掩码语言建模(BERT  Mô hình hóa ngôn ngữ mặt nạ)

> GPT 预测 下一个词,BERT 预测缺失的词──一句话的差异,支了后五年各种嵌入相关应用──

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 5 · 02（文本表示）
**Time:** ~45 分钟

## 问题(Vấn đề)

Năm 2018, mỗi tự nhiên ngôn ngữ xử lý (NLP) nhiệm vụ, bao gồm cảm xúc phân tích, đặt tên thực thể nhận dạng (Name Entity Recognition, NER) 问答和含,都用自己的标签数据从零训练模型――没有可供微调的预训英语理解检查点――ELMo(2018) cho thấy có thể sử dụng hai hướng LSTM 预训上下文嵌入,有帮助但缺乏泛化――

BERT(Devlin 等,2018) đề xuất: Nếu dùng Transformer 编码器, trên tất cả các câu trên Internet, bắt buộc nó sử dụng hai bên trên 下文预测缺失词, sẽ làm thế nào?

Kết quả là, trong 18 tháng BERT và các biến thể của nó (Robert Ta, Albert, Electra) đã thống trị tất cả các bảng xếp hạng NLP cho đến năm 2020, các công cụ tìm kiếm toàn cầu, nội dung kiểm tra và hệ thống tìm kiếm có BERT.

Năm 2026, mô hình máy lập trình chỉ còn phù hợp với phân loại, tìm kiếm và thu hoạch cấu trúc: chúng mỗi từ chạy tốc độ so với máy tính giải mã nhanh 510 lần, sự nhúng của nó dựa trên công nghệ tìm kiếm hiện đại.

## 概念(The Concept)

![掩码语言建模：选择词元、遮蔽并预测原词元](../assets/bert-mlm.svg)

### 训练信号(Signal huấn luyện)

取一个句子:`the quick brown fox jumps over the lazy dog`

随机遮蔽 15% 的词元:

```
输入：  the [MASK] brown fox jumps [MASK] the lazy dog
目标：  the  quick brown fox jumps  over  the lazy dog
```

训练模型预测 được che dấu vị trí 编码器 là hai chiều, do đó dự đoán vị trí 1 `[MASK]`时能使用位置 2 及后后的 `brown fox jumps` Đó là GPT làm gì không đến.

### Quy tắc che giấu của BERT (The BERT mask rules)

Trong 15% từ được chọn được sử dụng trong dự đoán:

- 80% thay đổi`[MASK]`
- 10% thay đổi cho tùy biến từ:
- 10% 保持不变──

Tại sao không luôn luôn dùng `[MASK]`? vì lý do không bao giờ xuất hiện`[MASK]`Nếu tập luyện làm mô hình dự đoán tất cả được che dấu vị trí là`[MASK]`, dự kiến tập luyện và điều chỉnh nhỏ sẽ tạo ra phân phối chuyển động. 10% thay thế tự động với 10% giữ nguyên mẫu để mô hình không phụ thuộc vào phương pháp này.

### 下一句预测及其被移除的原因(Next Sentence Prediction (NSP)  và lý do tại sao nó đã bị bỏ rơi)

原始 BERT 还训练下一句预测(Next Sentence Prediction,NSP):给定句 A、B,预测 B 是否跟随在A 后面──RoBERTa(2019) thông qua消融表明 NSP không chỉ vô lợi, ngược lại có hại──现代编码器不再使用它──

### 2026 年的变化:ModernBERT(Điều gì đã thay đổi vào năm 2026: ModernBERT)

2024 năm ModernBERT 论文用 2026 năm cơ sở cấu trúc tái xây dựng:

| 组件 | 原始 BERT（2018） | ModernBERT（2024） |
|-----------|----------------------|-------------------|
| 位置编码 | 可学习绝对位置 | RoPE |
| 激活函数 | GELU | GeGLU |
| 归一化 | LayerNorm | 前置 RMSNorm |
| 注意力 | 全稠密 | 局部（128）与全局交替 |
| 上下文长度 | 512 | 8192 |
| 分词器 | WordPiece | BPE |

Không giống như năm 2018 技术, nó đã hỗ trợ Flash Attention.

### 2026 年仍适合编码器的用途(Tài dụng vẫn chọn một bộ mã hóa vào năm 2026)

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

## 动手实现(Construit It)

### 第 1 步:掩码逻辑(Bước 1: che giấu logic)

参见 `code/main.py`◊ hàm`create_mlm_batch`接收词元 ID 列表、词表大小和掩码概率,返回应用掩码后的输入 ID与标签( chỉ bị 遮盖位置有标签,剩余为 -100,这是PyTorch's忽略索引约定) ]]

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

### 第 2 步: trong mô hình ngôn ngữ trên运行 MLM 预测(Bước 2: chạy dự đoán MLM trên một cơ thể nhỏ)

Trong đó có 20 từ、200 câu, có thể được đào tạo trên các ngôn ngữ có hai tầng:

### 第 3 步:Bước 3: So sánh các loại mặt nạ)

展示三路规则 làm thế nào để mô hình trong không có `[MASK]`时仍可用──分别对未遮蔽句和被遮蔽句预测──两者都应产生合理的词元分布,因为模型训练时见过这两类模式──

### 第 4 步:微调输出头(Bước 4: đầu tinh chỉnh)

Trong tập dữ liệu về cảm xúc đồ chơi, sẽ thay đổi MLM 头 thành phân loại 头.

## 实际应用( Sử dụng nó)

```python
from transformers import AutoModel, AutoTokenizer

tok = AutoTokenizer.from_pretrained("answerdotai/ModernBERT-base")
model = AutoModel.from_pretrained("answerdotai/ModernBERT-base")

text = "Attention is all you need."
inputs = tok(text, return_tensors="pt")
out = model(**inputs).last_hidden_state   # (1, N, 768)
```

**嵌入模型是微调后的 BERT。** `sentence-transformers`Trung `all-MiniLM-L6-v2`Nó giống như một mô hình, nó giống như một bộ lập trình khác, nhưng nó chỉ thay đổi.

**交叉编码器重排序器也是微调后的 BERT。**Chúng đối với chúng.`[CLS] query [SEP] doc [SEP]` thực hiện phân loại phối. Sự chú ý hai chiều giữa truy vấn và tài liệu, chính là lý do tại sao chất lượng máy biên tập giao dịch tốt hơn máy biên tập đôi.

**2026 年何时不选 BERT。**任何生成任务──编码器没有合理的自归词元生成方式──另外,在不足 1B 参数──而小型解码器能以更高灵活性达到同等质量的场景,也不应选择它(Phi-3-Mini、Qwen2-1.5B)──

## 交付成果(Ship It)

参见 `outputs/skill-bert-finetuner.md` Kỹ năng này được sử dụng để xác định các loại hoặc nhiệm vụ rút ra của BERT 微调方案, bao gồm lựa chọn cơ sở, quy định đầu, dữ liệu, đánh giá và dừng điều kiện.

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`, in 10.000 个词元的掩码分布―― xác nhận khoảng 15% được chọn, trong đó khoảng 80% 变成`[MASK]`
2. **中等。**实现全词遮蔽(Word-Whole Masking): một từ được phân成子词时,全部子词一起遮蔽或全部不遮蔽──测量它是否改善 500 句语料上的LM 准确率──
3. **困难。**Sử dụng 10.000 câu trong tập hợp dữ liệu công cộng đào tạo kiểu BERT ((两层,d=64), cho nhiệm vụ cảm xúc SST-2`[CLS]`词元── so với các số lượng giống nhau chỉ giải mã cơ sở, ai tốt hơn?

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [Devlin 等（2018）：BERT：面向语言理解的深度双向 Transformer 预训练（BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding）](https://arxiv.org/abs/1810.04805):原始论文──
- [Liu 等（2019）：RoBERTa：稳健优化的 BERT 预训练方法（RoBERTa: A Robustly Optimized BERT Pretraining Approach）](https://arxiv.org/abs/1907.11692)Làm thế nào để thực sự tập luyện BERT,并 bỏ đi NSP.
- [Clark 等（2020）：ELECTRA：将文本编码器预训练为判别器而非生成器（ELECTRA: Pre-training Text Encoders as Discriminators Rather Than Generators）](https://arxiv.org/abs/2003.10555):相同计算量下,替换词元检测优于MLM。
- [Warner 等（2024）：更智能、更好、更快、更长：现代双向编码器（Smarter, Better, Faster, Longer: A Modern Bidirectional Encoder）](https://arxiv.org/abs/2412.13663):ModernBERT 论文──
- [HuggingFace 的 `modeling_bert.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/bert/modeling_bert.py): điển hình编码器参考实现──
