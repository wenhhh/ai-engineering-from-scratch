# T5、BART:编码器解码器模型(T5, BART  Modèles de décodeur-encodeur)

> Le codeur est responsable de la compréhension, le codeur est responsable de la génération, de la réassemblage, de la mise en œuvre et de la mise en œuvre.

**Type:** Learn
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 06（BERT），阶段 7 · 07（GPT）
**Time:** ~45 分钟

## 问题(Le problème)

仅解码器 GPT et仅编码器 BERT ont pour différents objectifs élaboré une structure de 2017[6].

- 翻译:英语 → 法语。
- 摘要: 5000 词元文章 → 200 词元摘要──
- 语音识别:音频词元 → 文本词元。
- 结构化抽取:散文 → JSON。

Pour ces tâches, le codeur est le plus adapté. Le codeur génère des sources de contenu, le codeur génère des sorties, chaque étape passe par un lien d'attention.

两篇论文 définit la pratique moderne:

1. **T5**(Raffel 等,2019) ――文本到文本迁移变压器(Text-to-Text Transfer Transformer) ―― va toutes les tâches de PNL être réécrites pour le texte de saisie, de saisie et de perte de texte.
2. **BART**(Lewis 等,2019)──双向与自归变压器(Bidirectionnel et auto-régressif Transformer)──去噪自编码器:以多种方式破坏输入(打乱、遮蔽、删除、旋转),让解码器重建原文──

En 2026, les systèmes de code sont encore utilisés dans des situations structurellement importantes:

- Je suis en train de faire une petite histoire.
- Google a écrit:
- 某些 ont clairement sur la structure de code et de modification 
- Utilisé pour la structuration des tâches de calcul Flan-T5 et ses variantes.

Le décodeur a obtenu un phénomène de lumière, mais le décodeur n'a jamais disparu.

## 概念(Le concept)

![带交叉注意力的编码器—解码器](../assets/encoder-decoder.svg)

### 前向循环 (la boucle avant)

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

La clé est que le codeur ne fonctionne qu'une seule fois pour chaque entrée. Le codeur se retourne à la course, mais chaque étape de la traversée est la même partie de la sortie du codeur.

### T5 预训练:片段破坏(T5 pré-entraînement  corruption de durée)

随机选择输入片段, moyenne longueur 3 个词元、总量 15%──每段替换为唯一哨兵:`<extra_id_0>`- Je suis là.`<extra_id_1>`Écoutez, les détecteurs ne font que sortir des fragments détruits et leurs dépêches.

```
源：The quick <extra_id_0> fox jumps <extra_id_1> dog
目标：<extra_id_0> brown <extra_id_1> over the lazy
```

Ce type de signal de formation est plus facile à prévoir que de prévoir toute la séquence.

### BART 预训练:多噪声去噪音(BART pré-entraînement  dénonciation multi-bruit)

BART 尝试五种加噪函数:

1. - Je suis en train de vous parler.
2. 词元删除──
3. 文本填充(遮蔽片段,让解码器插入正确长度的内容) ⋅
4. - Je suis en train de vous dire.
5. 文档旋转──

Le résultat est le plus élevé. Le résultat est le plus élevé.

### 推理(Inférence)

Comme le GPT, la génération de l'auto-régulier est utilisée pour la recherche de la graphie, du top-p, du sampling, de la traduction et du résumé, car la distribution de sortie est plus étroite que la recherche de la conversation.

### 2026 年如何选择变体(Quand choisir chaque variante en 2026)

| 任务 | 是否选编码器—解码器 | 原因 |
|------|------------------|-----|
| 翻译 | 通常是 | 源序列明确，输出分布固定，束搜索有效 |
| 语音转文本 | 是（Whisper） | 输入与输出模态不同，编码器塑造音频特征 |
| 聊天/推理过程 | 否，选仅解码器 | 没有持续固定的“输入”，对话本身就是序列 |
| 代码补全 | 通常否 | 长上下文仅解码器胜出；Qwen 2.5 Coder 等代码模型均为仅解码器 |
| 摘要 | 两者皆可 | BART、PEGASUS 优于早期仅解码器基线，现代仅解码器大语言模型可与之匹敌 |
| 结构化抽取 | 两者皆可 | T5 的“文本 → 文本”能容纳任意输出格式，形式直接 |

Depuis environ 2022, le seul décodeur prend les fonctions de l'éditeur d'origine, car: a) l'instruction de la petite modification du seul décodeur est généralement utilisée pour diverses tâches; b) une structure plus facile à étendre que les deux; c) RLHF suppose l'utilisation du seul décodeur.

```figure
encoder-decoder
```

## 动手实现(Cachez-le)

参见 `code/main.py` Nous réalisons T5 片段破坏── pour le matériel de jeu. C'est le plus pratique de ce cours, car il est visible dans les préparatifs de formation des éditeurs.

### 第 1 步:片段破坏(Étapes 1: étendue de la corruption)

```python
def corrupt_spans(tokens, mask_rate=0.15, mean_span=3.0, rng=None):
    """Pick spans summing to ~mask_rate of tokens. Return (corrupted_input, target)."""
    n = len(tokens)
    n_mask = max(1, int(n * mask_rate))
    n_spans = max(1, int(round(n_mask / mean_span)))
    ...
```

目标格式 Suivre le T5 约定:`<sent0> span0 <sent1> span1 ...`◊ été détruit entre les mots inchangés, à une position de l'entrée dans les mots de l'expédition.

### 第 2 步:验证往返重建(Étapes 2: vérifier le retour)

Selon le texte de la première phrase, si la destruction est possible, le processus de première direction est définie clairement.

### 第 3 步:BART 加噪音(Étapes 3: Bruit de BART)

五个函数:`token_mask`- Je suis là.`token_delete`- Je suis là.`text_infill`- Je suis là.`sentence_permute`- Je suis là.`document_rotate`◊ 组合 de ces deux éléments et démontrer les résultats

## 实际应用(Utilisez-le)

HuggingFace 参考实现:

```python
from transformers import T5ForConditionalGeneration, T5Tokenizer
tok = T5Tokenizer.from_pretrained("google/flan-t5-base")
model = T5ForConditionalGeneration.from_pretrained("google/flan-t5-base")

inputs = tok("translate English to French: Attention is all you need.", return_tensors="pt")
out = model.generate(**inputs, max_new_tokens=32)
print(tok.decode(out[0], skip_special_tokens=True))
```

La technique de T5 est de mettre le nom de la tâche dans le texte d'entrée. Le même modèle peut traiter des dizaines de tâches, car chaque tâche est un texte d'entrée, un texte de sortie.

## 交付成果(Envoyez-le)

参见 `outputs/skill-seq2seq-picker.md` Cette compétence est basée sur la structure de l'entrée  sortie  retard et objectif de qualité, choisir un codeur  décodeur ou simplement un décodeur pour de nouvelles tâches 

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`, pour 30 词元句子应用片段破坏,验证将非哨兵源词元和解码后的目标片段拼接能重现原文──
2. **中等。** Réalisation de BART `text_infill`Le bruit: sera remplacé par un seul.`<mask>`词元,解码器 doit déduire correctement la longueur et le contenu de la pièce.
3. **困难。**Dans le langage anglais, les mots sont en latin:`flan-t5-small`◊ dans le reste de 50 pour la mise en valeur des données`Llama-3.2-1B`Comparé à...

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [Raffel 等（2019）：用统一文本到文本 Transformer 探索迁移学习极限（Exploring the Limits of Transfer Learning with a Unified Text-to-Text Transformer）](https://arxiv.org/abs/1910.10683)Le député a été arrêté.
- [Lewis 等（2019）：BART：面向自然语言生成、翻译与理解的去噪序列到序列预训练（BART: Denoising Sequence-to-Sequence Pre-training for Natural Language Generation, Translation, and Comprehension）](https://arxiv.org/abs/1910.13461)Je suis désolé.
- [Chung 等（2022）：扩展指令微调语言模型（Scaling Instruction-Finetuned Language Models）](https://arxiv.org/abs/2210.11416)Le plan T5
- [Radford 等（2022）：通过大规模弱监督实现稳健语音识别（Robust Speech Recognition via Large-Scale Weak Supervision）](https://arxiv.org/abs/2212.04356):Susper,2026 année typique de codeur解码器──
- [HuggingFace 的 `modeling_t5.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/t5/modeling_t5.py): pour la réalisation.
