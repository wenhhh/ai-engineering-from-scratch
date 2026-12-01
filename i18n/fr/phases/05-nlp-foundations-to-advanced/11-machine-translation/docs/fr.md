# 机器翻译(Traduction automatique)

> 翻译为NLP研究提供了三十年的资金支持, est encore en cours aujourd'hui.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 10（注意力机制，Attention Mechanism），阶段 5 · 04（GloVe、FastText 与子词，Subword）
**Time:** ~75 分钟

## 问题(Le problème)

模型读取一语句,生成另一语句──长度会变,词序会变,有些源词对应多个目标词,反之亦然──习语不服从一映射──I miss you 在法语中是tu me manques,字面意思是你对我有缺点──任何单词对齐都应付不了──

La traduction automatique, MT) oblige la PNL à inventer un codeur décodeur、 attention、transformer, éventuellement à développer l'ensemble du modèle de la LM .

Le programme de formation en langues et en langues est en cours de réalisation et est actuellement en cours de réalisation.

## 概念(Le concept)

![机器翻译流水线：分词 → 编码 → 带注意力解码 → 反分词](../assets/mt-pipeline.svg)

现代 MT est un transformateur en langage ordinaire (en français: transformer) 编码器解码器──编码器按源语言分词读取输入,解码器通过交叉注意力(Cross-attention,第10课) Utiliser un codeur pour sortir, individuellement.

3 opérations de sélection déterminant la qualité de MT en réalité

- **分词器（Tokenizer）。**Dans le cadre de la formation en langage mixte, le NLLB est en mesure de fournir un support de langue à l'échelle nationale.
- **模型大小（Model size）。**NLLB-200 distillé 600M 可在笔记本电脑上运行,NLLB-200 3.3B est une production par défaut publiée,54.5B est une étude sur la limite
- **解码（Decoding）。**Généralement, le contenu est utilisé en 4 à 5 couches, en évitant de sortir trop court.

```figure
seq2seq-alignment
```

## 动手实现(Cachez-le)

### 步骤 1:调用预训练机器翻译模型(Un appel MT prétrainé)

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

Il y a trois points importants:`src_lang` Tell分词器 adopter quel type de système d'écriture et de façon de faire des épisodes,`forced_bos_token_id`告诉解码器生成哪种语言──两者都是 NLLB 专有做法; mBART et M2M-100 ont leurs propres accords, ne peuvent pas être échangés──

### 步骤 2:BLEU et chrF

BLEU 衡量输出与参考译文的 n 元词组重叠──采用 1-4 四种长度,取精确率的几何平均,对过短输出施加短句惩罚(Brevité pénalité),分数范围为 [0, 100]──它普遍使用,但难解释30 BLEU 是可用,40 是好,50 是出色,小于1 BLEU 的差异属于噪音──

chrF  mesure des caractères grade F 分数(F-score au niveau des personnages) ⋅ Pour le langage de l'image riche, BLEU ⋅ facile à calculer, il est plus sensible, généralement avec BLEU un rapport ⋅

```python
import sacrebleu

hypotheses = ["Les chats courent."]
references = [["Les chats courent."]]

bleu = sacrebleu.corpus_bleu(hypotheses, references)
chrf = sacrebleu.corpus_chrf(hypotheses, references)
print(f"BLEU: {bleu.score:.1f}  chrF: {chrf.score:.1f}")
```

始终使用 `sacrebleu`Il est également possible de trouver des informations sur les différents types de textes.

### 三层评估体系,2026 年(La hiérarchie d'évaluation à trois niveaux)

现代 MT 评估使用三类互补指标, en livraison au moins deux catégories sont utilisées.

- **启发式（Heuristic）**Il est possible de décrire les différences entre les deux, comme le BLEU, le CRF, le SpeedRapid, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, le Régime, et le Régime, le Régime, etc.
- **学习式（Learned）**, comme COMET、BLEURT、BERTScore。 basé sur des modèles de neurones de formation de jugement artificiel, comparer la traduction avec la source, la similitude de la signification de la traduction。 À partir de 2023, COMET et MT sont les plus connectés à l'étude; jusqu'en 2026, il est devenu une option de production standard de qualité importante。
- **LLM 评审（LLM-as-judge）**, sans référence. Pour obtenir un grand modèle de la qualité, de l'intégrité, du langage, de la culture et de l'appropriation des notes.

2026:`sacrebleu`计算 BLEU et chrF,`unbabel-comet`計算 COMET,再用提示驱动的 LLM 提供最终面向人的信号──信任生产数据上的指标前,先用50-100个工标样本校准每个指标──

无参考指标(COMET-QE、BLEURT-QE、LLM 评审) 让你无需参考译文即可评估翻译,对缺少参考译文的长尾语言对特别重要──

### 步骤 3: production中会出什么问题(Qu'est ce qui se brise dans la production)

Les données ci-dessus sont disponibles pour environ 80% des utilisations, les 20% restants sont en défaillance.

- **幻觉（Hallucination）。**模型编制源文中没有的内容,常见于陌生领域词汇──症状是译文流,但声称源文未陈述的事实──缓解方法:
- **目标语言偏离（Off-target generation）。**模型译成错误语言,NLLB 在稀有语言对上特别容易出现──缓解方法:验证 `forced_bos_token_id`,并始终使用语言识别模型检查解码输出──
- **术语漂移（Terminology drift）。**Sign up在文档 1 中译为s'inscription,文档 2 中却译为creer un compte──UI 和用户可见字符串的一致性比单纯质量更重要──缓解办法:词汇表约束解码或译后编辑词典──
- **正式程度不匹配（Formality mismatch）。**Comme le français, le modèle est souvent utilisé pour la sélection de mots, mais il est souvent utilisé pour les modèles de modèles de modèles.
- **短输入导致长度激增（Length explosion）。**极短句常生成过长译文,因为源词元少于约5时,长度惩罚会急剧减弱――缓解方法:

### 步骤 4: domaine de réglage (fin réglage pour un domaine)

Le modèle de pré-entraînement est le généralisme.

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

 quelques milliers de pages de données de haute qualité ont été capturées par des centaines de milliers de pages de pages de haute qualité                                                                                                                                                                                                                                                

## 实际应用(Utilisez-le)

2026 年机器翻译生产技术:

| 用例 | 推荐起点 |
|---------|---------------------------|
| 200 种语言之间任意互译 | `facebook/nllb-200-distilled-600M`（笔记本电脑）或 `nllb-200-3.3B`（生产） |
| 以英语为中心，高质量，50 种语言 | `facebook/mbart-large-50-many-to-many-mmt` |
| 短任务、低成本推理、英法／英德／英西互译 | Helsinki-NLP / Marian 模型 |
| 延迟关键的浏览器端场景 | ONNX 量化 Marian（约 50 MB） |
| 追求最高质量，愿意付费 | GPT-4 / Claude / Gemini 加翻译提示词 |

Jusqu'en 2026, le LLM sur plusieurs langues dépasse le modèle MT spécialisé, en particulier lorsqu'il s'agit de savoir apprendre le contenu et le long de la phrase.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-mt-evaluator.md`- Le numéro de la liste:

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

## 练习(Les exercices)

1. **简单。**- Je veux le faire .`nllb-200-distilled-600M`Pour une traduction française, la traduction française est "réfléchir" et "réfléchir" en français.
2. **中等。**Utilisation `fasttext lid.176`Ou `langdetect`检查翻译输出的语言 ID,集成到MT 调用中,确保返回前发现错误目标语言──
3. **困难。**5000 pour les échanges de texte dans le domaine de l'autonomie`nllb-200-distilled-600M`, en laissant apparaître sur mesure les modifications de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de mise en œuvre de la mise en œuvre de mise en œuvre de la mise en œuvre de mise en en en en en en.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| BLEU | 翻译分数 | 带短句惩罚的 n 元词组精确率，范围 [0, 100]。 |
| chrF | 字符 F 分数 | 字符级 F 分数，对形态丰富的语言更敏感。 |
| 神经机器翻译（NMT） | 神经 MT | 在平行文本上训练的 Transformer 编码器–解码器，2017 年后的默认方式。 |
| NLLB | No Language Left Behind | Meta 的 200 语言机器翻译模型家族。 |
| 约束解码（Constrained decoding） | 可控输出 | 强制特定词元或 n 元词组出现在或不出现在输出中。 |
| 幻觉（Hallucination） | 编造内容 | 源文不支持的模型输出。 |

## 延伸阅读(Profondir la lecture)

- [Costa-jussà 等（2022）：No Language Left Behind，扩展以人为中心的机器翻译（Scaling Human-Centered Machine Translation）](https://arxiv.org/abs/2207.04672)Le projet de loi de l'UE
- [Post（2018）：呼吁清晰报告 BLEU 分数（A Call for Clarity in Reporting BLEU Scores）](https://aclanthology.org/W18-6319/)Pourquoi ?`sacrebleu`C'est la seule façon correcte de signaler BLEU.
- [Popović（2015）：chrF，用于自动 MT 评估的字符 n 元组 F 分数（Character n-gram F-score for automatic MT evaluation）](https://aclanthology.org/W15-3049/)Le thème de l'étude
- [Hugging Face 机器翻译指南](https://huggingface.co/docs/transformers/tasks/translation): pratique et de la réflexion
