# 机器翻译(机器翻译)

> 翻译为NLP研究提供了三十年的资金支持,今天仍在继续.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 10（注意力机制，Attention Mechanism），阶段 5 · 04（GloVe、FastText 与子词，Subword）
**Time:** ~75 分钟

## 问题问题问题

模型读取一种语言的句子,产生另一种语言的句子──长度会变,词序会变,有些源词对应多个目标词,反之亦然──习语不服从一映射── 我在法语中想念你是你让我,字面意思是你对我有所缺失──任何单词对齐都应付不了──

机器翻译,MT) 迫使NLP发明编码器解码器注意力变压器,最终发展出整个LLM范式――每次进步都源于翻译质量可测量,而人机差距总是难以消除――

本课不讲历史,直接教授 2026 年可用流水线:预训练多语言编码器解码器(NLLB-200或 mBART) 、子词分词、束搜索、BLEU与 chrF 评估,以及少数仍未发现进入生产失效方式──

## 概念:概念

![机器翻译流水线：分词 → 编码 → 带注意力解码 → 反分词](../assets/mt-pipeline.svg)

现代MT 是在平行文本 (平行文本) 上训练的变压器 编码器 解码器 编码器按源语言分词读取输入,解码器通过交叉注意力 (交叉注意力) 通过编码器输出,逐个子词生成目标.

三个操作选择决定现实中的MT质量――

- **分词器（Tokenizer）。**在混合语言语料上训练的SentencePiece BPE──跨语言共享词表使NLLB支持零样本语言对──
- **模型大小（Model size）。**果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果果
- **解码（Decoding）。**通用内容使用束宽 4-5,以长度惩罚避免输出过短.

```figure
seq2seq-alignment
```

## 动手实现(建立它)

### 步骤1:调用预训练机器翻译模型(一个预训练的MT电话)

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

这里有三个重要点:`src_lang`告诉分词器采用哪种书写系统和切分方式,`forced_bos_token_id`告诉解码器生成哪种语言──两者都是NLLB专有做法;mBART与M2M-100有各自的约定,不能互换──

### 步骤2:BLEU与 chrF(BLEU和 chrF)

蓝色测量输出与参考译文的 n 元词组重叠──采用1-4四种长度,取精确率的几何平均,对过短输出施加短句惩罚(短短处罚),分数范围为 [0, 100]──它普遍使用,但难以解释30蓝色是可用,40是好,50是出色,小于1蓝色的差异属于噪音──

对于形态丰富,BLEU 易少算匹配的语言,它更敏感,通常与BLEU一起报告.

```python
import sacrebleu

hypotheses = ["Les chats courent."]
references = [["Les chats courent."]]

bleu = sacrebleu.corpus_bleu(hypotheses, references)
chrf = sacrebleu.corpus_chrf(hypotheses, references)
print(f"BLEU: {bleu.score:.1f}  chrF: {chrf.score:.1f}")
```

始终使用`sacrebleu`,使不同论文的分数可比.自行实现蓝色正是误导性基准出现的原因.

### 三层评估体系,2026年 (三层评估等级)

现代MT 评估使用三类互补指标,交付时至少采用两类.

- **启发式（Heuristic）**根据"历史比较和归归检"的解释,但对释义改写不敏感.
- **学习式（Learned）**根据人工判断训练的神经模型,比较译文与源文,参考译文的语义相似性.
- **LLM 评审（LLM-as-judge）**通过提示让大模型对流性,充分性,语气,文化适宜性评分.

2026 年实用技术:`sacrebleu`计算蓝色与色,`unbabel-comet`计算 COMET,再用提示驱动的LLM 提供最终面向人的信号――信任生产数据上的指标前,先用50-100个工标样本校准每个指标――

无参考指标(COMET-QE、BLEURT-QE、LLM 评审)让你无需参考译文即可评估翻译,对缺少参考译文的长尾语言对特别重要――

### 步骤3:生产中会出什么问题(生产中什么断裂)

上述可用流水线的80%左右,剩余20%则会然失效.具体包括:

- **幻觉（Hallucination）。**模型编制源文中没有内容,常见于陌生领域词汇――症状是译文流,但声称源文未陈述的事实――缓解方法:对领域术语做约束解码,受监管内容人工审核,监管远远远于输入输出――
- **目标语言偏离（Off-target generation）。**模型译成错误语言,NLLB 在稀有语言上特别容易出现.`forced_bos_token_id`,并始终使用语言识别模型检查解码输出.
- **术语漂移（Terminology drift）。**登录在文档 1 中译为s'登录,文档 2 中却译为creer un compte──UI 和用户可见字符串的一致性比单纯质量更重要──缓解方法:词汇表约束解码或译后编辑词典──
- **正式程度不匹配（Formality mismatch）。**如法语tu与vous、日语敬语等级――模型选择训练中更常见的形式,对客户可见内容往往不合适――缓解方法:模型支持时在提示前加入正式程度词语,或仅使用正式语料微调小模型――
- **短输入导致长度激增（Length explosion）。**极短句子常产生过长译文,因为源词元少于约5个时,长度惩罚会急剧减弱――缓解方法:设置与源长度相比例的硬性最大长度――

### 步骤 4:领域微调(一个域的精确调节)

预训模型是通才.法律、医学或游戏对话翻译,在平行数据上微调后的收益可测量,做法不特别:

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

几千个高质量平行样本超过了几十万个带噪音的网页抓取样本――训练数据质量是影响生产效果最大的因素――

## 实际应用 (使用它)

2026 年机器翻译生产技术:

| 用例 | 推荐起点 |
|---------|---------------------------|
| 200 种语言之间任意互译 | `facebook/nllb-200-distilled-600M`（笔记本电脑）或 `nllb-200-3.3B`（生产） |
| 以英语为中心，高质量，50 种语言 | `facebook/mbart-large-50-many-to-many-mmt` |
| 短任务、低成本推理、英法／英德／英西互译 | Helsinki-NLP / Marian 模型 |
| 延迟关键的浏览器端场景 | ONNX 量化 Marian（约 50 MB） |
| 追求最高质量，愿意付费 | GPT-4 / Claude / Gemini 加翻译提示词 |

截至2026年,LLM在一些语言上已经超过专业MT模型,特别是擅长习语内容和长上下文.

## 交付成果(发送它)

保存为`outputs/skill-mt-evaluator.md`其他:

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

## 练习(练习)

1. **简单。**用`nllb-200-distilled-600M`将一个五句英语段落译为法语,再译回英语――衡量往返结果与原本有多接近,应看到语义保留但选词漂移――
2. **中等。**使用 `fasttext lid.176`或`langdetect`检查翻译输出的语言ID,集成到MT调用中,确保返回前发现错误目标语言──
3. **困难。**在自选领域,有5000个对语料进行微调.`nllb-200-distilled-600M`报告哪些句子类型改善,哪些退化

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| BLEU | 翻译分数 | 带短句惩罚的 n 元词组精确率，范围 [0, 100]。 |
| chrF | 字符 F 分数 | 字符级 F 分数，对形态丰富的语言更敏感。 |
| 神经机器翻译（NMT） | 神经 MT | 在平行文本上训练的 Transformer 编码器–解码器，2017 年后的默认方式。 |
| NLLB | No Language Left Behind | Meta 的 200 语言机器翻译模型家族。 |
| 约束解码（Constrained decoding） | 可控输出 | 强制特定词元或 n 元词组出现在或不出现在输出中。 |
| 幻觉（Hallucination） | 编造内容 | 源文不支持的模型输出。 |

## 延伸阅读(进一步阅读)

- [Costa-jussà 等（2022）：No Language Left Behind，扩展以人为中心的机器翻译（Scaling Human-Centered Machine Translation）](https://arxiv.org/abs/2207.04672)们的生活
- [Post（2018）：呼吁清晰报告 BLEU 分数（A Call for Clarity in Reporting BLEU Scores）](https://aclanthology.org/W18-6319/)为什么?`sacrebleu`是报告BLEU唯一正确的方式.
- [Popović（2015）：chrF，用于自动 MT 评估的字符 n 元组 F 分数（Character n-gram F-score for automatic MT evaluation）](https://aclanthology.org/W15-3049/)论文:
- [Hugging Face 机器翻译指南](https://huggingface.co/docs/transformers/tasks/translation)实用微调讲解
