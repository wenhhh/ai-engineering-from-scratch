# 机器翻译(Tác dịch máy)

> 翻译为NLP研究提供了三十年的资金支持,如今仍在继续──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 10（注意力机制，Attention Mechanism），阶段 5 · 04（GloVe、FastText 与子词，Subword）
**Time:** ~75 分钟

## 问题(Vấn đề)

模型读取一种语言的句子,生成另一种语言的句子──长度会变,词序会变,有些源词对应多个目标词,反之亦然──习语不服从一映射──I miss you 在法语中是tu me manques,字面意思是你对我有缺点──任何逐词对齐都应付不了──

机器翻译(机器翻译,MT) bắt buộc NLP phát triển 编码器解码器、注意力、Transformer, cuối cùng phát triển ra toàn bộ LLM 范式── mỗi bước tiến đều dựa trên việc dịch chất lượng có thể đo lường, trong khi sự khác biệt của người luôn khó loại bỏ──

本课不讲历史,直接教授 2026 年的可用流水线:预训练多语言编码器解码器(NLLB-200或 mBART) 、子词分词、束搜索、BLEU与 chrF 评估,以及少数仍未发现就进入生产失效方式──

## 概念(The Concept)

![机器翻译流水线：分词 → 编码 → 带注意力解码 → 反分词](../assets/mt-pipeline.svg)

现代 MT là trên bình行文本 (?? 拼文)  编码器解码器 编码器 编码器按源语言分词读取输入,解码器通过交叉注意力)  编码器通过交叉注意力(Cross-attention,第10课)  编码器输出,个个子词生成目标──解码束搜索避免贪心陷,输出经反分词(Detokenization)  再原原始大小写(Detruecasing),再与参考文文文比较评分──

三个操作选择决定现实中的MT质量――

- **分词器（Tokenizer）。**Trong các ngôn ngữ hỗn hợp, tập luyện trên các ngôn ngữ hỗn hợp.
- **模型大小（Model size）。**NLLB-200 than 600M có thể vận hành trên máy tính,NLLB-200 3.3B là sản xuất được phát hành tùy chọn,54.5B là nghiên cứu trên giới hạn.
- **解码（Decoding）。**Thông thường sử dụng khối rộng 4-5,以长度惩罚避免输出过短.

```figure
seq2seq-alignment
```

## 动手实现(Construit It)

### 步骤 1:调用预训练机器翻译模型(Một cuộc gọi MT được đào tạo trước)

```python
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

model_id = "facebook/nllb-200-distilled-600M"
tok = AutoTokenizer.from_pretrained(model_id, src_lang="eng_Latn")
model = AutoModelForSeq2SeqLM.from_pretrained(model_id)

src = "The cats are running."
inputs = tok(src, return_tensors="pt")

out = model.generate(
    **inputs,
    forced_bos_token_id=tok.convert_tokens_to_ids("fra_Latn"),
    num_beams=5,
    length_penalty=1.0,
    max_new_tokens=64,
)
print(tok.batch_decode(out, skip_special_tokens=True)[0])
```

```text
Les chats courent.
```

Có ba điểm quan trọng:`src_lang`告诉分词器采用哪种书写系统和切分方式,`forced_bos_token_id`告诉解码器生成哪种语言──两者都是NLLB 专有做法;mBART và M2M-100 có quy định riêng biệt, không thể trao đổi──

### 步骤 2:BLEU 与 chrF(BLEU và chrF)

BLEU  đo đầu ra và các từ ngữ trong các bản dịch dựa trên các từ ngữ khác nhau. Ưu điểm: 1-4 4 chiều dài, lấy tỷ lệ chính xác của các hình học trung bình, đối với quá ngắn输施短句惩罚, tỷ lệ phân số là [0, 100] Ưu điểm:

chrF  đo chữ cái hạng F 分数(Công điểm F cấp nhân vật) ⋅ Đối với hình dạng phong phú, BLEU dễ dàng ít tính phù hợp với ngôn ngữ, nó nhạy cảm hơn, thường là với BLEU một báo cáo ⋅

```python
import sacrebleu

hypotheses = ["Les chats courent."]
references = [["Les chats courent."]]

bleu = sacrebleu.corpus_bleu(hypotheses, references)
chrf = sacrebleu.corpus_chrf(hypotheses, references)
print(f"BLEU: {bleu.score:.1f}  chrF: {chrf.score:.1f}")
```

始终使用 `sacrebleu` It uni uni uni uni uni分词, làm cho số lượng các bài luận khác nhau có thể so sánh.

### 三层评估体系,2026 年 (Tri cấp đánh giá bậc bậc)

现代 MT 评估 sử dụng 3 loại chỉ số bổ sung, ít nhất 2 loại được sử dụng khi giao hàng.

- **启发式（Heuristic）**, như BLEU、chrF──速度快、依赖参考、可解释, nhưng không nhạy cảm với sự thay đổi trong văn bản, được sử dụng để so sánh lịch sử và kiểm tra trở lại──
- **学习式（Learned）**, như COMET、BLEURT、BERTScore。 dựa trên mô hình thần kinh đào tạo đánh giá nhân tạo, so sánh ngữ nghĩa của ngữ nghĩa với nguồn ngữ、 tham khảo ngữ nghĩa.
- **LLM 评审（LLM-as-judge）**, không cần tham khảo. Thông qua gợi ý để cho mô hình lớn về quy trình, đầy đủ, ngữ cảnh, văn hóa thích hợp đánh giá. Khi các tiêu chuẩn đánh giá được thiết kế tốt, GPT-4 đánh giá có khoảng 80% tình huống phù hợp với phán đoán nhân tạo.

2026 年实用技术:`sacrebleu`计算 BLEU và chrF,`unbabel-comet`计算 COMET,再用提示驱动的 LLM 提供最终面向人的信号──信任生产数据上的指标前,先用50-100个工标样本校准每个指标──

无参考指标(COMET-QE、BLEURT-QE、LLM 评审)让你无需参考译文即可评估翻译,对缺少参考译文的长尾语言对特别重要──

### 步骤 3:生产中会出什么问题(Điều gì phá vỡ trong sản xuất)

Trên đây có khoảng 80% trong thời gian có thể chảy, còn lại 20% sẽ không hiệu quả.

- **幻觉（Hallucination）。**模型编编译源文中没有内容,常见于陌生领域词汇──症状是译文流,却声称源文未陈述的事实──缓解方法:
- **目标语言偏离（Off-target generation）。**模型译成错误语言,NLLB 在稀有语言对上尤其容易出现──缓解方法:验证`forced_bos_token_id`,并始终使用语言识别模型检查解码输出──
- **术语漂移（Terminology drift）。** Đăng ký  在文档 1 中译为s'inscribre,文档 2 中却译为creer un compte──UI 和用户可见字符串的一致性比单纯质量更重要──缓解办法:词汇表约束解码或译后编辑词典──
- **正式程度不匹配（Formality mismatch）。**Như Pháp tu với vous、日语敬语等级── mô hình chọn tập luyện trong các hình thức phổ biến hơn, đối với khách hàng có thể thấy nội dung thường không phù hợp──缓解方法: mô hình hỗ trợ khi gợi ý trước加入正式程度词词, hoặc chỉ sử dụng các ngôn ngữ chính thức nhỏ调模型──
- **短输入导致长度激增（Length explosion）。**极短句常生成过长译文, vì nguồn từ ít hơn khoảng 5 时, độ dài trừng phạt sẽ giảm mạnh.

### 步骤 4: lĩnh vực微调(Tích chỉnh tốt cho một miền)

预训模型是通才;;法律、医学或游戏对话翻译, trong lĩnh vực bình thường dữ liệu được điều chỉnh nhỏ sau khi có thể đo lường lợi nhuận, thực hành không đặc biệt:

```python
from transformers import Trainer, TrainingArguments
from datasets import Dataset

pairs = [
    {"src": "The defendant pleaded guilty.", "tgt": "L'accusé a plaidé coupable."},
]

ds = Dataset.from_list(pairs)


def preprocess(ex):
    return tok(
        ex["src"],
        text_target=ex["tgt"],
        truncation=True,
        max_length=128,
        padding="max_length",
    )


ds = ds.map(preprocess, remove_columns=["src", "tgt"])

args = TrainingArguments(output_dir="out", per_device_train_batch_size=4, num_train_epochs=3, learning_rate=3e-5)
Trainer(model=model, args=args, train_dataset=ds).train()
```

几千对高质量平行样本胜过几十万对带噪音的网页抓取样本――训练数据质量是影响生产效果最大的因素――

## 实际应用( Sử dụng nó)

2026 年机器翻译生产技术:

| 用例 | 推荐起点 |
|---------|---------------------------|
| 200 种语言之间任意互译 | `facebook/nllb-200-distilled-600M`（笔记本电脑）或 `nllb-200-3.3B`（生产） |
| 以英语为中心，高质量，50 种语言 | `facebook/mbart-large-50-many-to-many-mmt` |
| 短任务、低成本推理、英法／英德／英西互译 | Helsinki-NLP / Marian 模型 |
| 延迟关键的浏览器端场景 | ONNX 量化 Marian（约 50 MB） |
| 追求最高质量，愿意付费 | GPT-4 / Claude / Gemini 加翻译提示词 |

Đến năm 2026, LLM trên một số ngôn ngữ đã vượt qua mô hình MT chuyên môn, đặc biệt là giỏi học nội dung và dài trên văn bản dưới đây.

## 交付成果(Ship It)

保存为 `outputs/skill-mt-evaluator.md`- Có thể là:

```markdown
---
name: mt-evaluator
description: 评估机器翻译（Machine translation）输出是否可以交付。
version: 1.0.0
phase: 5
lesson: 11
tags: [nlp, translation, evaluation]
---

给定源文本和候选译文，输出：

1. 自动评分估计：预期的 BLEU 与 chrF 范围，说明是否有参考译文。
2. 五项可人工核验的清单：（a）保留内容、没有幻觉；（b）语言正确；（c）语域及正式程度匹配；（d）提供词汇表时术语与其一致；（e）没有截断或长度激增。
3. 一个领域专用检查点。例如法律：命名实体和法条引用；医学：药名和剂量；UI：占位变量 `{name}`。
4. 置信标记：“Ship”（交付）/“Ship with review”（审核后交付）/“Do not ship”（不交付），与步骤 2 发现的问题严重性对应。

未检查输出语言 ID 时拒绝交付译文。没有参考译文时拒绝评估，除非用户明确选择无参考评分（COMET-QE、BLEURT-QE）。指出超过 1000 词元的内容可能需要分块翻译。
```

## 练习(Các bài tập)

1. **简单。**用 `nllb-200-distilled-600M`将一个五句英语段落译为法语,再译回英语──衡往返结果与原文有多接近,应看到语义保留但选词漂移──
2. **中等。**Sử dụng `fasttext lid.176`Hoặc`langdetect`检查翻译输出的语言 ID,集成到MT 调用中,确保返回前发现错误目标语言──
3. **困难。**Trong lĩnh vực tự chọn, 5.000 người được điều chỉnh về các thành phần`nllb-200-distilled-600M`, trong số các bài tập được kết hợp để đo lường, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, phân tích, và phân tích, và phân tích.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| BLEU | 翻译分数 | 带短句惩罚的 n 元词组精确率，范围 [0, 100]。 |
| chrF | 字符 F 分数 | 字符级 F 分数，对形态丰富的语言更敏感。 |
| 神经机器翻译（NMT） | 神经 MT | 在平行文本上训练的 Transformer 编码器–解码器，2017 年后的默认方式。 |
| NLLB | No Language Left Behind | Meta 的 200 语言机器翻译模型家族。 |
| 约束解码（Constrained decoding） | 可控输出 | 强制特定词元或 n 元词组出现在或不出现在输出中。 |
| 幻觉（Hallucination） | 编造内容 | 源文不支持的模型输出。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Costa-jussà 等（2022）：No Language Left Behind，扩展以人为中心的机器翻译（Scaling Human-Centered Machine Translation）](https://arxiv.org/abs/2207.04672):NLLB 论文。
- [Post（2018）：呼吁清晰报告 BLEU 分数（A Call for Clarity in Reporting BLEU Scores）](https://aclanthology.org/W18-6319/)Tại sao ?`sacrebleu`Đó là cách duy nhất chính xác để báo cáo BLEU.
- [Popović（2015）：chrF，用于自动 MT 评估的字符 n 元组 F 分数（Character n-gram F-score for automatic MT evaluation）](https://aclanthology.org/W15-3049/):chrF 论文。
- [Hugging Face 机器翻译指南](https://huggingface.co/docs/transformers/tasks/translation): thực dụng nhỏ调讲解
