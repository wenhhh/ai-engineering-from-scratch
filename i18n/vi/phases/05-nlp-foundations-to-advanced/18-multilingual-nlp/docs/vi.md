# 多语言自然语言处理 (NLP đa ngôn ngữ)

> Một mô hình, 100 đa ngôn ngữ, hầu hết không có nhiệm vụ đào tạo dữ liệu.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 04（GloVe、FastText、子词 Subword）、阶段 5 · 11（机器翻译 Machine Translation）
**Time:** 约 45 分钟

## 问题(Vấn đề)

Tiếng Anh có hàng tỷ mẫu nhãn, tiếng Urdu chỉ có hàng ngàn, tiếng Maitili hầu như không có. Bất kỳ hệ thống NLP thực tế nào đối với người dùng toàn cầu, đều phải hoạt động trên các ngôn ngữ dài cuối của dữ liệu đào tạo chuyên dụng thiếu nhiệm vụ.

Mô hình đa ngôn ngữ thông qua việc đào tạo một mô hình để giải quyết vấn đề này trên nhiều ngôn ngữ. chia sẻ cho thấy mô hình sẽ chuyển khả năng học từ ngôn ngữ có nguồn lực cao sang ngôn ngữ có nguồn lực thấp. Sau khi điều chỉnh nhỏ trên phân tích cảm xúc tiếng Anh, mô hình mở hộp sẽ có thể cung cấp dự đoán cảm xúc khá tốt trên tiếng Urdu. Đây là mô hình không chuyển đổi qua ngôn ngữ.

Bài này giải thích về những phương pháp cân bằng, mô hình cổ điển, và một quyết định dễ bị nhầm lẫn của nhóm người mới đa ngôn ngữ: chọn dịch chuyển ngôn ngữ gốc:

## 概念(The Concept)

![通过共享多语言嵌入空间实现跨语言迁移](../assets/multilingual.svg)

**共享词表（Shared Vocabulary）。**Nhiều ngôn ngữ mô hình sử dụng trên tất cả các văn bản ngôn ngữ mục tiêu được đào tạo SentencePiece hoặc WordPiece 分词器──词表是共享的:相同子词单元表示相同语素──英语和意大利语中的相同子词单元在相关语言中表示相同语素──英语和意大利语中的相同词单元在相关语言中表示相同语素──英语和意大利语中的相同词单元在相关语言中表示相同语素──英语和意大利语中的相同词表是共享的.`anti-`Tôi sẽ có được cùng một từ.

**共享表示（Shared Representation）。**Trong nhiệm vụ xây dựng ngôn ngữ ẩn mấp của đa ngôn ngữ, Transformer sẽ học được các câu gần nhau trong các ngôn ngữ khác nhau nên tạo ra trạng thái ẩn tương tự. MBERT, XLM-R và NLLB đều thể hiện ra tính chất này.

**零样本迁移（Zero-Shot Transfer）。**Trong một ngôn ngữ (đường là tiếng Anh) có các mô hình đánh dấu được điều chỉnh nhỏ, được đưa ra để chạy trên bất kỳ ngôn ngữ nào khác được hỗ trợ bởi mô hình, không cần phải có các nhãn ngôn ngữ mục tiêu.

**少样本微调（Few-Shot Fine-Tuning）。**加入100500 个目标语言标注样本,分类任务准确率就能跃升到英语基线的9598%──这是多语言NLP中性价格最高的单项手段──

## 模型(The Models)

| 模型 | 年份 | 覆盖范围 | 说明 |
|-------|------|----------|-------|
| mBERT | 2018 | 104 种语言 | 在 Wikipedia 上训练。第一个实用多语言语言模型，对低资源语言较弱。 |
| XLM-R | 2019 | 100 种语言 | 在比 Wikipedia 大得多的 CommonCrawl 上训练，确立了跨语言基线。Base 为 270M，Large 为 550M。 |
| XLM-V | 2023 | 100 种语言 | 词表从 250k 扩展为 1M 词元的 XLM-R，对低资源语言更好。 |
| mT5 | 2020 | 101 种语言 | 用于多语言生成的 T5 架构。 |
| NLLB-200 | 2022 | 200 种语言 | Meta 的翻译模型，包含 55 种低资源语言。 |
| BLOOM | 2022 | 46 种自然语言 + 13 种编程语言 | 多语言训练的开放 176B LLM。 |
| Aya-23 | 2024 | 23 种语言 | Cohere 的多语言 LLM，擅长阿拉伯语、印地语和斯瓦希里语。 |

按用例选择──分类任务采用XLM-R-base 作为合理默认值即可──生成任务根据翻译或开放生成的需求选择 mT5或NLLB──LLM 风格任务可搭配 Aya-23或Claude,并明确使用多语言提示──

## 源语言选择(The Source-Language Decision,2026年研究)

多数团队默认使用英语作为微调源语言――近期研究(2026) cho thấy, đây thường không phải là lựa chọn chính xác――

语言相似性比原始语料库规模更能预测迁移质量── đối với Sla夫语族目标语言,德语或俄语通常优于英语; đối với Ấn Độ语支目标语言,印地语通常优于英语──**qWALS**                                                                                                                                                                                                                                                              **LANGRANK**(Lin 等,ACL 2019) là một phương pháp độc lập và sớm hơn, kết hợp ngôn ngữ tương tự tính, quy mô và hệ thống truyền thống của các ngôn ngữ, để sắp xếp cho các ngôn ngữ nguồn ứng cử.

Quy tắc thực tế: Nếu ngôn ngữ mục tiêu có một loại ngôn ngữ có nguồn lực cao gần, trước tiên hãy thử điều chỉnh lại ngôn ngữ đó, so sánh lại với tiếng Anh.

```figure
n5-crosslingual-bridge
```

## 动手实现(Construit It)

### 步骤 1:零样本跨语言分类(Zero-Shot Cross-Lingual Classification)

```python
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import torch

tok = AutoTokenizer.from_pretrained("joeddav/xlm-roberta-large-xnli")
model = AutoModelForSequenceClassification.from_pretrained("joeddav/xlm-roberta-large-xnli")


def classify(text, candidate_labels, hypothesis_template="This text is about {}."):
    scores = {}
    for label in candidate_labels:
        hypothesis = hypothesis_template.format(label)
        inputs = tok(text, hypothesis, return_tensors="pt", truncation=True)
        with torch.no_grad():
            logits = model(**inputs).logits[0]
        entail_score = torch.softmax(logits, dim=-1)[2].item()
        scores[label] = entail_score
    return dict(sorted(scores.items(), key=lambda x: -x[1]))


print(classify("I love this product!", ["positive", "negative", "neutral"]))
print(classify("मुझे यह उत्पाद पसंद है!", ["positive", "negative", "neutral"]))
print(classify("J'adore ce produit !", ["positive", "negative", "neutral"]))
```

Một mô hình, ba ngôn ngữ, cùng một API── qua NLI dữ liệu đào tạo XLM-R, thông qua含技巧能很好地迁移到分类任务──

### 步骤 2:多语言嵌入空间(Multiangual Embedding Space)

```python
from sentence_transformers import SentenceTransformer
import numpy as np

model = SentenceTransformer("sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")

pairs = [
    ("The cat is sleeping.", "Le chat dort."),
    ("The cat is sleeping.", "El gato está durmiendo."),
    ("The cat is sleeping.", "Die Katze schläft."),
    ("The cat is sleeping.", "The dog is barking."),
]

for eng, other in pairs:
    emb_eng = model.encode([eng], normalize_embeddings=True)[0]
    emb_other = model.encode([other], normalize_embeddings=True)[0]
    sim = float(np.dot(emb_eng, emb_other))
    print(f"  {eng!r} <-> {other!r}: cos={sim:.3f}")
```

互译文本在嵌入空间中的距离接近,不同意义的英语句子距离远远 hơn. Đó chính là lý do tại sao việc tìm kiếm, tập hợp và tính tương tự trên ngôn ngữ có thể hoạt động.

### 步骤 3:少样本微调策略(Quá Shot Fine-Tuning Chiến lược)

```python
from transformers import TrainingArguments, Trainer
from datasets import Dataset


def few_shot_finetune(base_model, base_tokenizer, examples):
    ds = Dataset.from_list(examples)

    def tokenize_fn(ex):
        out = base_tokenizer(ex["text"], truncation=True, max_length=128)
        out["labels"] = ex["label"]
        return out

    ds = ds.map(tokenize_fn)
    args = TrainingArguments(
        output_dir="out",
        per_device_train_batch_size=8,
        num_train_epochs=5,
        learning_rate=2e-5,
        save_strategy="no",
    )
    trainer = Trainer(model=base_model, args=args, train_dataset=ds)
    trainer.train()
    return base_model
```

Đối với 100500 个 目标语言样本,`num_train_epochs=5`和 `learning_rate=2e-5`Là giá trị mặc định ổn định. Tỷ lệ học tập cao hơn sẽ dẫn đến sự sụp đổ của nhiều ngôn ngữ, cuối cùng chỉ có thể xử lý mô hình tiếng Anh.

## 真正有效的评估(Học xét thực sự hoạt động)

- **在留出集上逐语言评估准确率。**Đừng chỉ nhìn vào tổng giá trị, tổng giá trị sẽ che giấu dài cuối.
- **与单语言基线比较。**Đối với ngôn ngữ đầy dữ liệu, mô hình ngôn ngữ đơn có thể tốt hơn nhiều ngôn ngữ từ 0 đến cần kiểm tra.
- **实体级测试（Entity-Level Tests）。**测试目标语言中的命名实体──多语言模型对与拉丁文字差较大的书写系统,往往分词较弱──
- **跨语言一致性（Cross-Lingual Consistency）。**两种语言中相同含义应产生相同预测,测量其中差异──

## 实际应用( Sử dụng nó)

2026 năm của công nghệ:

| 任务 | 推荐方案 |
|-----|-------------|
| 100 种语言的分类 | 微调 XLM-R-base（约 270M） |
| 零样本文本分类 | `joeddav/xlm-roberta-large-xnli` |
| 多语言句子嵌入 | `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` |
| 200 种语言翻译 | `facebook/nllb-200-distilled-600M`（见第 11 课） |
| 多语言生成 | Claude、GPT-4、Aya-23、mT5-XXL |
| 低资源语言 NLP | XLM-V，或在相关高资源语言上进行领域专用微调 |

Nếu quan trọng hiệu quả, hãy luôn luôn dành cho mục tiêu ngôn ngữ.

### 分词税:低资源语言问题(Gi thuế Tokenization)

Nhiều ngôn ngữ mô hình cho phép tất cả các ngôn ngữ chia sẻ một phân từ. Thuật ngữ đào tạo của biểu ngữ này dựa trên tiếng Anh, tiếng Pháp, tiếng Tây Ban Nha, tiếng Trung và tiếng Đức. Đối với các ngôn ngữ ngoài tập hợp chính, ba chi phí phụ sẽ được đặt trên:

- **词元膨胀税（Fertility Tax）。**Mỗi từ trong một ngôn ngữ có nguồn lực thấp sẽ được cắt giảm nhiều hơn so với các từ trong tiếng Anh. Một câu tiếng Ấn có thể cần các từ trong một ngôn ngữ khác.
- **变体恢复税（Variant Recovery Tax）。**Mỗi lỗi chữ, biến đổi âm thanh biến thể, Unicode 归结不一致或大小写变, đều trở thành một chuỗi khởi động lạnh không liên quan trong không gian nhúng.
- **容量挤占税（Capacity Spillover Tax）。**Hai loại tiêu thụ chi phí trên vị trí dưới, độ sâu và độ nhúng của các mô hình.

Ưu điểm thực tế là: mô hình trong tiếng Ấn Độ được đào tạo bình thường, đường cong mất dường như đúng, đánh giá sự bối rối cũng hợp lý, nhưng sản xuất xuất có những sai lầm nhỏ.**分词器出了根本问题，扩大数据规模也救不了。**

缓解方法: chọn充分覆盖目标语言的分词器,XLM-V của 1M 词元词表就是直接修复;训练前在留出的目标文本上验证词元膨胀率; đối với thực长尾的书写系统, sử dụng字节级回退(Byte-Level Fallback), ví dụ như SentencePiece của `byte_fallback=True`Hoặc GPT-2 风格字节级 BPE, đảm bảo bất cứ nội dung nào sẽ không trở thành OOV。

## 交付成果(Ship It)

保存为 `outputs/skill-multilingual-picker.md`- Có thể là:

```markdown
---
name: multilingual-picker
description: 为多语言 NLP 任务选择源语言、目标模型和评估计划。
version: 1.0.0
phase: 5
lesson: 18
tags: [nlp, multilingual, cross-lingual]
---

给定需求（目标语言、任务类型、每种语言可用的标注数据），输出：

1. 微调源语言（Source Language）。默认英语；如果目标语言存在类型接近的高资源语言，检查 LANGRANK 或 qWALS。
2. 基础模型（Base Model）。XLM-R 用于分类，mT5 用于生成，NLLB 用于翻译，Aya-23 用于生成式 LLM。
3. 少样本预算（Few-Shot Budget）。有条件时从 100–500 个目标语言样本开始，只有标注不可行时才采用零样本。
4. 评估计划（Evaluation Plan）。逐语言准确率而非汇总值、跨语言一致性、非拉丁文字的实体级 F1。

没有逐语言评估就拒绝上线多语言模型，汇总指标会掩盖长尾失败。对于分词覆盖率较低的书写系统，例如阿姆哈拉语、提格雷尼亚语和许多非洲语言，指出需要支持字节回退的模型，例如设置 byte_fallback=True 的 SentencePiece，或类似 GPT-2 的字节级分词器。
```

## 练习(Các bài tập)

1. **简单。**Đối với mỗi 10 câu trong mỗi ngôn ngữ Anh, Pháp, Ấn Độ và Ả Rập, hãy báo cáo tỷ lệ xác thực của mỗi ngôn ngữ. Bạn nên xem tiếng Pháp mạnh hơn, Ấn Độ có thể, Ả Rập không ổn định.
2. **中等。**Sử dụng `paraphrase-multilingual-MiniLM-L12-v2`, trên bộ nhớ ngôn ngữ hỗn hợp nhỏ xây dựng trên các bộ truy vấn ngôn ngữ.
3. **困难。**Đối với các nhiệm vụ phân loại tiếng Ấn Độ, so sánh với các ngôn ngữ nguồn bằng tiếng Anh và tiếng Ấn Độ. Cả hai chương trình đều sử dụng 500 mẫu ngôn ngữ mục tiêu để thực hiện các cuộc điều chỉnh nhỏ.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 多语言模型（Multilingual Model） | 一个模型，多种语言 | 跨语言共享词表和参数。 |
| 跨语言迁移（Cross-Lingual Transfer） | 在一种语言上训练，在另一种语言上运行 | 在源语言上微调，在没有目标语言标签的情况下评估目标语言。 |
| 零样本（Zero-Shot） | 没有目标语言标签 | 不在目标语言上微调就进行迁移。 |
| 少样本（Few-Shot） | 少量目标语言标签 | 使用 100–500 个目标语言样本微调。 |
| mBERT | 第一个多语言语言模型 | 在 Wikipedia 上预训练、覆盖 104 种语言的 BERT。 |
| XLM-R | 标准跨语言基线 | 在 CommonCrawl 上预训练、覆盖 100 种语言的 RoBERTa。 |
| NLLB | Meta 的 200 语言机器翻译 | No Language Left Behind，包含 55 种低资源语言。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Conneau 等（2019）：大规模无监督跨语言表示学习（Unsupervised Cross-lingual Representation Learning at Scale）](https://arxiv.org/abs/1911.02116):XLM-R 论文。
- [Pires、Schlinger、Garrette（2019）：多语言 BERT 有多多语言？（How Multilingual is Multilingual BERT?）](https://arxiv.org/abs/1906.01502): mở các bài luận phân tích trên các tuyến đường chuyển đổi ngôn ngữ
- [Costa-jussà 等（2022）：不让任何语言掉队（No Language Left Behind）](https://arxiv.org/abs/2207.04672):NLLB-200 论文。
- [Üstün 等（2024）：Aya 模型：指令微调的开放多语言语言模型（Aya Model: An Instruction Finetuned Open-Access Multilingual Language Model）](https://arxiv.org/abs/2402.07827):Cohere 的多语言 LLM Aya。
- [语言相似性预测跨语言迁移学习表现（Language Similarity Predicts Cross-Lingual Transfer Learning Performance，2026）](https://www.mdpi.com/2504-4990/8/3/65):QWALS / LANGRANK 源语言选择论文。
