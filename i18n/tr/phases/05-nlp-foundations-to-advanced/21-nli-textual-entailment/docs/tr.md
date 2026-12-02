# Doğal dil düşüncesi (Textual Entailment)

> t 含 h anlamı insanlık tarafından tamamlanmıştır  会认为 h 为真──NLI'nin görevi 含矛盾或中立──表面平淡,却是生产系统的重要支──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 05（情感分析 Sentiment Analysis）、阶段 5 · 13（问答 Question Answering）
**Time:** 约 60 分钟

## 问题(Problem)

Bir özetci oluşturduğun zaman özet oluşturdu.

Çat makinesi oluşturduysan, cevap verir. Nasıl bilirsin?

Konuya göre 10.000 haber yazman gerekiyor ama eğitim yok.

Üç soru hepsi doğal dilde bir sonucu olarak ortaya çıkarılabilir.`t`和假设 `h`- Evet .`h`Evet.`t`含、与其矛盾,还是中立(无关)?

- **幻觉检查（Hallucination Check）：**`t`= 源文档,`h`= 摘要主张──不含 = 幻觉──
- **有依据的问答（Grounded QA）：**`t`= 检索段落,`h`= 生成答案──不含 = 编造──
- **零样本分类（Zero-Shot Classification）：**`t`= 文档,`h`= 用自然语言表述的标签,例如这是关于体育的──含 = 预测标签──

Bir görev, üç üretim amacı vardır. Bu nedenle her RAG  değerlendirme çerçevesinin içinde NLI  modeli vardır.

## 概念(Konsep)

![NLI：对前提与假设关系进行三分类](../assets/nli.svg)

**三个标签（Labels）。**

- **蕴含（Entailment）。**`t`→ `h`猫在子上含 只猫
- **矛盾（Contradiction）。**`t`→`h`猫在子上与没有猫矛盾──
- **中立（Neutral）。**İki yönü de kesin değil.

**并非逻辑蕴含（Logical Entailment）。**NLI, normal okuyucuların neyi tahmin edeceğini belirlerken, sert bir mantık değil. NLI'de John'un bir köpek olduğu söyleniyor. Ancak, sert bir mantık sadece mülkiyet ilişkisinin resmileşmesinden sonra bu sonucu kabul ediyor.

**数据集（Datasets）。**

- **SNLI**(2015)──570k 个人工标注句对,以图像描述为前提,领域狭窄──
- **MultiNLI**2017: 433k 个句对,是2026 yılının standart eğitim语料
- **ANLI**(2019)── karşıtı NLI(Düşman NLI)── İnsanlar, mevcut modellerin örneklerini yenmek için özel olarak yazılmıştır, zorluk daha yüksek──
- **DocNLI、ConTRoL**(20202021) ・文档长度的前提,测试多跳和长距离推断──

**架构（Architecture）。**Transformer 编码器(BERT、RoBERTa、DeBERTa) 读取`[CLS] premise [SEP] hypothesis [SEP]`,将 `[CLS]`Üretimlerde, temel değerlendirmelerde, dağılım içi cümleler üzerinde %90'dan fazla doğruluk oranı elde edilebilir.

**通过 NLI 实现零样本。**                                                                                                                                                                                                                                                              `zero-shot-classification`流水线背后的机制──

```figure
nli-router
```

## 动手实现(Build It)

### 步骤 1:运行预训练 NLI 模型

```python
from transformers import pipeline

nli = pipeline("text-classification",
               model="facebook/bart-large-mnli",
               top_k=None)  # return all labels; replaces deprecated return_all_scores=True

premise = "The cat is sleeping on the couch."
hypothesis = "There is a cat in the room."

result = nli({"text": premise, "text_pair": hypothesis})[0]
print(result)
# [{'label': 'entailment', 'score': 0.97},
#  {'label': 'neutral', 'score': 0.02},
#  {'label': 'contradiction', 'score': 0.01}]
```

生产 NLI'nin açık seçimi`facebook/bart-large-mnli`和 `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli`❖ DeBERTa-v3 位居排行榜前列──

### 步骤 2:零样本分类(Zero-Shot sınıflandırması)

```python
zs = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")

text = "The stock market rallied after the central bank cut interest rates."
labels = ["finance", "sports", "politics", "technology"]

result = zs(text, candidate_labels=labels)
print(result)
# {'labels': ['finance', 'politics', 'technology', 'sports'],
#  'scores': [0.92, 0.05, 0.02, 0.01]}
```

默认模板是Bu örnek hakkında.`hypothesis_template`Kendini tanımlamak için eğitime gerek yok.

### 步骤 3:RAG 忠实性检查(İmanlılık Kontrolü)

```python
def is_faithful(answer, context, threshold=0.5):
    result = nli({"text": context, "text_pair": answer})[0]
    entail = next(s for s in result if s["label"] == "entailment")
    return entail["score"] > threshold
```

Bu, RAGAS'ın 忠实性的核心:将生成答案分解为原子主张 (Atomic Claims), kontrol üzerinde yapılan aşağıdaki kontrollerin her bir konuyla ilgili oranı, rapor tarafından 含的比例.

### 步骤 4:手工实现 NLI 分类器(概念演示)

 Sadece standart kutuyu gerçekleştiren oyuncak örnekleri gör `code/main.py`Transformer 模型竞争, fakat görev biçimini gösterdi:输入两段文本,输出三分类标签,损失为`{entail, contradict, neutral}`Yukarıdaki geçit.

## Tuzaklar

- **仅假设捷径（Hypothesis-Only Shortcuts）。**SNLI'de, model sadece bir takvim olarak %60 doğruluk oranıyla tahmin edilebilir, çünkü nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn
- **词汇重叠启发式（Lexical Overlap Heuristic）。** her bir kısım  içerir                                                                                                                                                                                                                                                          
- **文档长度退化（Document-Length Degradation）。**Sınıf NLI 模型在文档长度前提上 F1 下降超过20点──长上下文应使用经过 DocNLI 训练的模型──
- **零样本模板敏感性（Template Sensitivity）。**Bu örnek {label} {label} Tabi {label} 等不同措辞可能使准确率变化超过10点──需要调优模板──
- **领域不匹配（Domain Mismatch）。**MNLI genel İngilizce üzerinde eğitim. Hukuk, tıp ve bilim metinleri SciNLI MedNLI ve diğer alanlarda özel NLI modellerini gerektirir.

## 实际应用(Use It)

2026 yılının teknolojisi:

| 用例 | 模型 |
|---------|-------|
| 通用 NLI | `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli` |
| 快速 / 边缘场景 | `cross-encoder/nli-deberta-v3-base` |
| 轻量零样本分类 | `facebook/bart-large-mnli` |
| 文档级 NLI | `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli` |
| 多语言 | `MoritzLaurer/multilingual-MiniLMv2-L6-mnli-xnli` |
| RAG 幻觉检测 | RAGAS / DeepEval 内的 NLI 层 |

2026 yılında genel model: NLI, metni anlama için genel bağlantı aracıdır.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-nli-picker.md`- ...

```markdown
---
name: nli-picker
description: 为分类、忠实性或零样本任务选择 NLI 模型、标签模板和评估配置。
version: 1.0.0
phase: 5
lesson: 21
tags: [nlp, nli, zero-shot]
---

给定用例（忠实性检查、零样本分类、文档级推断），输出：

1. 模型（Model）。指出具体 NLI 检查点，并结合领域、长度、语言说明理由。
2. 模板（Template，零样本时）。标签自然语言表述模式及示例。
3. 阈值（Threshold）。决策规则中的蕴含概率截断值，依据校准说明理由。
4. 评估（Evaluation）。留出标注集准确率、仅假设基线、对抗子集。

没有 100 个标注样本的合理性检查，就拒绝上线零样本分类。拒绝将句级 NLI 模型用于文档长度前提。对任何“NLI 解决了幻觉”的主张提出警示：它能减少幻觉，不能消除幻觉。
```

## 练习(Eğitimler)

1. **简单。**Tüm üç sınıfı kapsadık 20 个人工构建的前提,假设,标签三元组上运行`facebook/bart-large-mnli`Bu tür bir antisexual seks programı başlatıldı.
2. **中等。**100 AG Haber başlıkları üzerinde, 0 örnek modelleri `"This text is about {label}"`- Evet.`"The topic is {label}"`和 `"{label}"`, Raporlama doğruluğu oranı değişimi
3. **困难。**RaG  fidyelik denetleyicisi: atomlar parçalanması, tekrar tekrar NLI'yi gerçekleştirmek için bir proje oluşturmak.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| NLI | 自然语言推断（Natural Language Inference） | 对前提—假设关系进行三分类。 |
| RTE | 文本蕴含识别（Recognizing Textual Entailment） | NLI 的旧称，任务相同。 |
| 蕴含（Entailment） | “t 推出 h” | 给定 t，普通读者会认为 h 为真。 |
| 矛盾（Contradiction） | “t 排除 h” | 给定 t，普通读者会认为 h 为假。 |
| 中立（Neutral） | “未定” | 从 t 到 h 在任一方向上都无法推断。 |
| 零样本分类（Zero-Shot Classification） | 用 NLI 分类 | 将标签表述为假设，选择最大蕴含概率。 |
| 忠实性（Faithfulness） | 答案有支持吗？ | 对检索上下文与生成答案执行 NLI。 |

## 延伸阅读(Daha Fazla Okumak)

- [Bowman 等（2015）：用于学习自然语言推断的大型标注语料（A large annotated corpus for learning natural language inference）](https://arxiv.org/abs/1508.05326)- Ne?
- [Williams、Nangia、Bowman（2017）：通过推断理解句子的广覆盖挑战语料（A Broad-Coverage Challenge Corpus for Sentence Understanding through Inference）](https://arxiv.org/abs/1704.05426)Çoklu.
- [Nie 等（2019）：对抗式 NLI（Adversarial NLI）](https://arxiv.org/abs/1910.14599)ANLI 基准。
- [Yin、Hay、Roth（2019）：零样本文本分类基准评估（Benchmarking Zero-shot Text Classification）](https://arxiv.org/abs/1909.00161)NLI'yi kullanmak için:
- [He 等（2021）：DeBERTa：采用解耦注意力的解码增强 BERT（DeBERTa: Decoding-enhanced BERT with Disentangled Attention）](https://arxiv.org/abs/2006.03654):2026 yıl NLI 主力模型──
