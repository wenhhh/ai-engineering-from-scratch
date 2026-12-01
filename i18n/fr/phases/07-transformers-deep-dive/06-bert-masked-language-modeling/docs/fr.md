# BERT:掩码语言建模(BERT  Modélisation du langage masqué)

> GPT 预测 下一个词,BERT 预测缺失的词──一句话的差异,支了后五年各种嵌入相关应用──

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 5 · 02（文本表示）
**Time:** ~45 分钟

## 问题(Le problème)

2018 année, chaque traitement de langue naturelle (NLP) tâche, comprenant l'analyse émotionnelle, nommer l'objet identifié, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer l'entité, nommer, nommer l'entité, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer, nommer et nommer, nommer, nommer, nommer, nommer, nommer, nommer et nommer, nommer, nommer, nommer, nommer et nommer, nommer, nommer, nommer, nommer, nommer et nommer, nommer, nommer, nommer, nommer, nommer, nommer et nommer, nommer et nommer, nommer,

BERT(Devlin et ainsi de suite, 2018) a proposé: si un transformateur, entraîné sur toutes les phrases d'Internet, l'oblige à utiliser les deux côtés des mots de prédiction de la défaillance, comment ?

Le résultat est que, en 18 mois, BERT et ses variantes (Robertta, Albert, Electra) ont dominé le classement des PNL.

En 2026, le modèle de codeur est toujours adapté à la classification, à la recherche et à la structure de l'extraction: elles fonctionnent à 510 fois plus vite que le codeur rapide, leur intégration étant basée sur la technologie moderne de recherche.

## 概念(Le concept)

![掩码语言建模：选择词元、遮蔽并预测原词元](../assets/bert-mlm.svg)

### 训练信号 (le signal de formation)

Je suis un homme.`the quick brown fox jumps over the lazy dog`Il y a une autre.

随机遮蔽 15% 的词元:

```
输入：  the [MASK] brown fox jumps [MASK] the lazy dog
目标：  the  quick brown fox jumps  over  the lazy dog
```

训练模型预测被遮蔽位置的原词元──编码器是双向的,因此预测位置 1 的 `[MASK]`时能使用位置 2 及后后的 `brown fox jumps`C'est le GPT fait pas à l'heure.

### Les règles du masque du BERT)

Dans les termes de 15% de la prédiction utilisée:

- 80% de remplacement`[MASK]`Il y a une autre.
- 10% en échange de l'article suivant:
- 10% 保持不变──

Pourquoi pas toujours ?`[MASK]`? Parce que le temps de la réflexion n'arrive jamais ?`[MASK]`Si l'entraînement fait que tout est caché,`[MASK]`Les résultats de la formation précoce et de la formation sont généralement plus variés.

### 下一句预测 et ses raisons d'être déporté

Le système de programmation moderne ne l'utilise plus.

### 2026: ModernBERT (qu'est-ce qui a changé en 2026: ModernBERT)

2024 ModernBERT 论文Utilisation de la base de la construction de nouveaux modules en 2026:

| 组件 | 原始 BERT（2018） | ModernBERT（2024） |
|-----------|----------------------|-------------------|
| 位置编码 | 可学习绝对位置 | RoPE |
| 激活函数 | GELU | GeGLU |
| 归一化 | LayerNorm | 前置 RMSNorm |
| 注意力 | 全稠密 | 局部（128）与全局交替 |
| 上下文长度 | 512 | 8192 |
| 分词器 | WordPiece | BPE |

Il est également utilisé pour la diffusion de la technologie de l'écran de la télévision en ligne.

### 2026 年仍适合编码器的用途(Utilisation des cas qui choisissent encore un codeur en 2026)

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

## 动手实现(Cachez-le)

### 第 1 步:掩码逻辑(Étapes 1: masquer la logique)

参见 `code/main.py`◊ fonction `create_mlm_batch`接收词元 ID 列表、词表大小和掩码概率,返回应用掩码后的输入 ID与标签(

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

### 第 2 步: dans un petit langage, fonctionne sur MLM 预测

En train de préparer un langage à deux niveaux avec 20 mots, 200 phrases, il faut effectuer un examen de la rationalité de la propagation.

### 第 3 步:Comparer les types de masques

展示三路规则 comment faire un modèle dans le vide `[MASK]`时仍可用──分别对未遮蔽句和被遮蔽句预测──两者都应产生合理词元分布,因为模型训练时见过这两类模式──

### 第 4 步:微调输出头(Étapes 4: tête de réglage fin)

Dans le jeu de données, le titre de la MLM est remplacé par le titre de catégorie.

## 实际应用(Utilisez-le)

```python
from transformers import AutoModel, AutoTokenizer

tok = AutoTokenizer.from_pretrained("answerdotai/ModernBERT-base")
model = AutoModel.from_pretrained("answerdotai/ModernBERT-base")

text = "Attention is all you need."
inputs = tok(text, return_tensors="pt")
out = model(**inputs).last_hidden_state   # (1, N, 768)
```

**嵌入模型是微调后的 BERT。** `sentence-transformers`Le centre`all-MiniLM-L6-v2`L'équipe de rédaction de la carte de l'équipe de rédaction de la carte de l'équipe de rédaction de la carte de l'équipe de rédaction de la carte de l'équipe de rédaction de la carte de l'équipe de rédaction de la carte de l'équipe de rédaction de rédaction de la carte de l'équipe de rédaction de rédaction de la carte de l'équipe de rédaction de rédaction de la carte de rédaction de l'équipe de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de rédaction de ré

**交叉编码器重排序器也是微调后的 BERT。**Ils sont à l' écoute.`[CLS] query [SEP] doc [SEP]` faire des codes de partage                                                                                                                                                                                                                                                           

**2026 年何时不选 BERT。**En outre, en l'absence de 1B 参数, un petit décodeur peut atteindre une scène de la même qualité avec une plus grande flexibilité, et ne devrait pas le choisir.

## 交付成果(Envoyez-le)

参见 `outputs/skill-bert-finetuner.md` Cette compétence est utilisée pour définir les tâches de nouvelle catégorie ou de extraction de BERT 微调方案, y compris la sélection de base, la mise en page, les données, l'évaluation et les conditions de cessation 

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`En effet, les résultats de l'enquête ont été obtenus en raison de la répartition des données.`[MASK]`Il y a une autre.
2. **中等。**实现全词遮蔽(Word Masking): un mot est divisé en plusieurs mots,全部子词一起遮蔽或全部不遮蔽── mesure s'il améliore le taux de précision du MLM sur 500 phrases.
3. **困难。**Utiliser des données publiques de 10 000 phrases pour former un petit BERT ((2 niveaux, d=64), pour les tâches émotionnelles de SST-2`[CLS]`Comparé à la même quantité de codeurs, qui est mieux ?

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [Devlin 等（2018）：BERT：面向语言理解的深度双向 Transformer 预训练（BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding）](https://arxiv.org/abs/1810.04805): original论文──
- [Liu 等（2019）：RoBERTa：稳健优化的 BERT 预训练方法（RoBERTa: A Robustly Optimized BERT Pretraining Approach）](https://arxiv.org/abs/1907.11692)Comment faire pour apprendre à lire ?
- [Clark 等（2020）：ELECTRA：将文本编码器预训练为判别器而非生成器（ELECTRA: Pre-training Text Encoders as Discriminators Rather Than Generators）](https://arxiv.org/abs/2003.10555): la même quantité de calcul, substitute les mots de l'analyse à MLM.
- [Warner 等（2024）：更智能、更好、更快、更长：现代双向编码器（Smarter, Better, Faster, Longer: A Modern Bidirectional Encoder）](https://arxiv.org/abs/2412.13663)Le thème de la réforme de la politique de l'Union européenne
- [HuggingFace 的 `modeling_bert.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/bert/modeling_bert.py): typical编码器 en référence à la réalisation
