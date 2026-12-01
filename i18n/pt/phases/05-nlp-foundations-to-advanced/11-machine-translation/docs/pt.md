# 机器翻译(Tradução automática)

> O estudo da PNL forneceu apoio financeiro durante três décadas, e continua hoje em dia.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 10（注意力机制，Attention Mechanism），阶段 5 · 04（GloVe、FastText 与子词，Subword）
**Time:** ~75 分钟

## 问题(O problema)

模型读取一语言的句子,生成另一语言的句子──长度会变,词序会变,有些源词对应多个目标词,反之亦然──习语不服从一映射──I miss you

机器翻译(Machine translation,MT) obriga a PNL a desenvolver um codificador解码器、注意力、Transformer, finalmente desenvolvendo todo o LLM 范式── cada passo é baseado em tradução质量可测量, enquanto a diferença entre os seres humanos é sempre difícil de eliminar──

O estudo foi realizado em uma área de investigação e pesquisa de dados, que foi avaliada em um estudo de pesquisa de dados sobre a produção de dados e de dados.

## 概念(O conceito)

![机器翻译流水线：分词 → 编码 → 带注意力解码 → 反分词](../assets/mt-pipeline.svg)

现代 MT é um treino em texto em comum ([[text paralelo]]) sobre Transformer 编码器解码器。编码器按源语言分词读取输入,解码器通过交叉注意力(Cross-attention,第10 课) Usar编码器输出,个个子词生成目标──解码束搜索避免贪心陷,输出经反分词(Detokenization)、再原原始大小写(Detruecasing),再与参考译文比较评分──

Três operações de seleção determinam a qualidade do MT em realidade:

- **分词器（Tokenizer）。**Em um contexto de linguagem misturada, a NLLB 支持零样本语言对──
- **模型大小（Model size）。**NLLB-200 destilado 600M 可在笔记本电脑上运行,NLLB-200 3.3B é uma produção em conformidade, 54.5B é uma investigação sobre limitações.
- **解码（Decoding）。**O conteúdo é usado em termos de código aberto (conjunto de código aberto)

```figure
seq2seq-alignment
```

## 动手实现(Construir)

### 步骤 1:调用预训练机器翻译模型(Uma chamada MT pré-treinada)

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

Há três coisas importantes:`src_lang`Diga-me qual é o sistema de escrita e qual é o método de escrita.`forced_bos_token_id`告诉解码器生成哪种语言── ambas são NLLB 专有做法; mBART e M2M-100 têm respectivos acordos, não podem ser trocados──

### 步骤 2:BLEU 与 chrF(BLEU e chrF)

BLEU 衡量输出与参考译文的 n 元词组重叠──采用 1-4 四种长度,取精确率的几何平均,对过短输出施加短句惩罚(Brevity penalty),分数范围为 [0, 100]── é usado em geral, mas é difícil de explicar:30 BLEU é可用,40 é好,50 é出色, menor do que 1 BLEU 差异属于噪音──

A sua capacidade de fazer o que é necessário para melhorar a qualidade da sua qualidade é de grande importância para a sua qualidade.

```python
import sacrebleu

hypotheses = ["Les chats courent."]
references = [["Les chats courent."]]

bleu = sacrebleu.corpus_bleu(hypotheses, references)
chrf = sacrebleu.corpus_chrf(hypotheses, references)
print(f"BLEU: {bleu.score:.1f}  chrF: {chrf.score:.1f}")
```

始终使用 `sacrebleu` It unified分词, making different papers' fractional compara­ble Auto-realização do BLEU é a razão pela qual a base de orientação errada apareceu

### 三层评估体系,2026 年 (a hierarquia de avaliação de três níveis)

现代 MT 评估使用三类互补指标,交付时至少采用两类──

- **启发式（Heuristic）**, como BLEU、chrF── velocidade rápida、 dependência de referência、 pode ser explicada, mas não é sensível à interpretação, para comparação histórica e reapreciação.
- **学习式（Learned）**, como COMET、BLEURT、BERTScore。 baseado em treinamento de juízo artificial, modelo de neurologia, comparação de tradução com fontes, semelhança de sintaxe de tradução。 Desde 2023, COMET e MT estão mais ligados ao estudo; até 2026, tornou-se uma escolha de produção padrão de qualidade.
- **LLM 评审（LLM-as-judge）**, sem referência. Por meio de sugestões, fazer um grande modelo de avaliação de fluidez, plenitude, linguagem, cultura adequada.

2026 `sacrebleu`计算 BLEU 与 chrF,`unbabel-comet`計算 COMET,再用提示驱动的 LLM 提供最终面向人的信号──信任生产数据上的指标前,先用50-100个人工标样本校准每个指标──

无参考指标(COMET-QE、BLEURT-QE、LLM 评审) 让你无需参考译文即可评估翻译,对缺少参考译文的长尾语言对特别重要──

### 步骤 3: produção中会出什么问题(O que rompe na produção)

Os seguintes são os seguintes:

- **幻觉（Hallucination）。**模型编编源文中没有内容,常见于陌生领域词汇──症状是译文流,但声称源文未陈述的事实──缓解方法:
- **目标语言偏离（Off-target generation）。**模型译成错误语言,NLLB 在稀有语言对上尤其容易出现──缓解方法:验证 `forced_bos_token_id`,并始终使用语言识别模型检查解码输出──
- **术语漂移（Terminology drift）。**Sign up在文档 1 中译为s'inscri,文档 2 中却译为creer un compte──UI 和用户可见字符串的一致性比单纯质量更重要──缓解办法:词汇表约束解码或译后编辑词典──
- **正式程度不匹配（Formality mismatch）。**Como o modelo escolhe um modelo de treinamento mais comum, o conteúdo que o cliente pode ver não é adequado.
- **短输入导致长度激增（Length explosion）。**极短句常生成过长译文,因为源词元少于约5时,长度惩罚会急剧减弱――缓解方法:

### 步骤 4: domínio (minus调)

预训模型是通才;;法律、医学或游戏对话翻译, em áreas de medição de resultados em dados comuns, não é especial:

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

 Quatro mil exemplares de alta qualidade em linha de frente superaram centenas de milhares de páginas de ruído em linha de frente                                                                                                                                                                                                                                               

## 实际应用(Use It)

2026 年机器翻译生产技术:

| 用例 | 推荐起点 |
|---------|---------------------------|
| 200 种语言之间任意互译 | `facebook/nllb-200-distilled-600M`（笔记本电脑）或 `nllb-200-3.3B`（生产） |
| 以英语为中心，高质量，50 种语言 | `facebook/mbart-large-50-many-to-many-mmt` |
| 短任务、低成本推理、英法／英德／英西互译 | Helsinki-NLP / Marian 模型 |
| 延迟关键的浏览器端场景 | ONNX 量化 Marian（约 50 MB） |
| 追求最高质量，愿意付费 | GPT-4 / Claude / Gemini 加翻译提示词 |

截至2026年, LLM em vários idiomas já ultrapassou os modelos MT especializados, especialmente em termos de aprendizagem de texto e de linguagem.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-mt-evaluator.md`- Não .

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

## 练习(Exercícios)

1. **简单。**- Não .`nllb-200-distilled-600M`Para obter um resultado de uma análise de dados, o texto deve ser escrito em uma página de texto.
2. **中等。**Utilização `fasttext lid.176`Ou `langdetect`检查翻译输出的语言 ID,集成到MT 调用中,确保返回前发现错误目标语言──
3. **困难。**5.000 de pequenas modificações no domínio da auto-selecção`nllb-200-distilled-600M`, em lamentação em emissão de medidas de micro-modução em seguida BLEU;; relatório quais são as melhorias, quais são as reduções;;

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| BLEU | 翻译分数 | 带短句惩罚的 n 元词组精确率，范围 [0, 100]。 |
| chrF | 字符 F 分数 | 字符级 F 分数，对形态丰富的语言更敏感。 |
| 神经机器翻译（NMT） | 神经 MT | 在平行文本上训练的 Transformer 编码器–解码器，2017 年后的默认方式。 |
| NLLB | No Language Left Behind | Meta 的 200 语言机器翻译模型家族。 |
| 约束解码（Constrained decoding） | 可控输出 | 强制特定词元或 n 元词组出现在或不出现在输出中。 |
| 幻觉（Hallucination） | 编造内容 | 源文不支持的模型输出。 |

## 延伸阅读(Ler mais)

- [Costa-jussà 等（2022）：No Language Left Behind，扩展以人为中心的机器翻译（Scaling Human-Centered Machine Translation）](https://arxiv.org/abs/2207.04672)O artigo 1.° do Tratado de Maastricht é publicado em
- [Post（2018）：呼吁清晰报告 BLEU 分数（A Call for Clarity in Reporting BLEU Scores）](https://aclanthology.org/W18-6319/)Porquê ?`sacrebleu`É a única forma correta de relatar o BLEU.
- [Popović（2015）：chrF，用于自动 MT 评估的字符 n 元组 F 分数（Character n-gram F-score for automatic MT evaluation）](https://aclanthology.org/W15-3049/)O artigo 1.o do Tratado de Maastricht é publicado em
- [Hugging Face 机器翻译指南](https://huggingface.co/docs/transformers/tasks/translation)O que é o "protocol"?
