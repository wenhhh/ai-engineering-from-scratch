# 序列到序列模型(Modèles de séquence en séquence)

> Les deux RNN essayent de se charger de traducteurs.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 08（用于文本的 CNN 与 RNN，CNNs + RNNs for Text），阶段 3 · 11（PyTorch 入门，PyTorch Intro）
**Time:** ~75 分钟

## 问题(Le problème)

Les séries de changements sont classées en un seul étiquette, les séries de changements sont classées en un autre séries de changements.

序列到序列(Sequence-to-sequence,seq2seq) architecture(Sutskever、Vinyals、Le,2014) utilise un schéma de résolution simple: deux RNN, une lecture source phrase并生成定长上下文向量, l'autre读取该向量,逐词元生成目标句──就是第 08 课写的代码,只是组合方式不同──

Il y a deux raisons à étudier. Premièrement, le premier est l'échec de la PNL, qui peut expliquer l'attention et le transformateur pourquoi il est bon à ces choses. Deuxièmement, la contrainte des enseignants dans le programme d'entraînement (enforcement des enseignants) 、 la planification des échantillons (en prévision de l'échantillonnage), ainsi que la recherche de la masse de données (en recherche de faisceaux), sont toujours applicables à l'inclusion de systèmes de génération modernes dans le programme de formation.

## 概念(Le concept)

**编码器（Encoder）。**L'état caché final de la RNN est**上下文向量（Context vector）**En théorie, à l'exception de la forme originale du texte source, l'information doit être sans perte.

**解码器（Decoder）。**Utilisez une autre RNN de démarrage du courant de texte précédent pour la distribution des mots générés précédemment, la distribution de la liste des mots-clés, le choix du texte suivant, la réaction de la réaction de la réaction de l'expression.`<EOS>`Ou atteindre la plus grande longueur.

**训练（Training）：**Chaque étape de calcul de la rupture (perte de l'entropie croisée) se fait en suivant la séquence de recherche et de diffusion (repropagation dans le temps) de deux réseaux.

**教师强制（Teacher forcing）。**訓練時,解码器在步骤 `t`La position de l'entrée est la position`t-1`Les prédictions de la formation sont les mêmes que celles de la formation, mais elles sont plus simples.**暴露偏差（Exposure bias）**Il y a une autre.

**瓶颈（The bottleneck）。**Tout ce que l'on apprend dans le texte doit être pressé dans un texte.

Attention(第 10 课) Laissez le codeur voir l'état caché de chaque codeur, et non seulement le dernier, de sorte que le problème soit résolu.

```figure
lstm-gates
```

## 动手实现(Cachez-le)

### 步骤 1:编码器(Un codeur)

```python
import torch
import torch.nn as nn


class Encoder(nn.Module):
    def __init__(self, src_vocab_size, embed_dim, hidden_dim):
        super().__init__()
        self.embed = nn.Embedding(src_vocab_size, embed_dim, padding_idx=0)
        self.gru = nn.GRU(embed_dim, hidden_dim, batch_first=True)

    def forward(self, src):
        e = self.embed(src)
        outputs, hidden = self.gru(e)
        return outputs, hidden
```

`outputs`形状为 `[batch, seq_len, hidden_dim]`, chaque entrée dans un état caché.`hidden`形状为 `[1, batch, hidden_dim]`, à la dernière étape.

### 步骤 2: Un décodeur

```python
class Decoder(nn.Module):
    def __init__(self, tgt_vocab_size, embed_dim, hidden_dim):
        super().__init__()
        self.embed = nn.Embedding(tgt_vocab_size, embed_dim, padding_idx=0)
        self.gru = nn.GRU(embed_dim, hidden_dim, batch_first=True)
        self.fc = nn.Linear(hidden_dim, tgt_vocab_size)

    def forward(self, token, hidden):
        e = self.embed(token)
        out, hidden = self.gru(e, hidden)
        logits = self.fc(out)
        return logits, hidden
```

解码器每次调用推进一步──输入是一批单词元及当前隐藏状态,输出是下一个词元的词表 logits 和更新后的隐藏状态──

### 步骤 3:带教师强制的训练循环(loup de formation avec le forcement du professeur)

```python
def train_batch(encoder, decoder, src, tgt, bos_id, optimizer, teacher_forcing_ratio=0.9):
    optimizer.zero_grad()
    _, hidden = encoder(src)
    batch_size, tgt_len = tgt.shape
    input_token = torch.full((batch_size, 1), bos_id, dtype=torch.long)
    loss = 0.0
    loss_fn = nn.CrossEntropyLoss(ignore_index=0)

    for t in range(tgt_len):
        logits, hidden = decoder(input_token, hidden)
        step_loss = loss_fn(logits.squeeze(1), tgt[:, t])
        loss += step_loss
        use_teacher = torch.rand(1).item() < teacher_forcing_ratio
        if use_teacher:
            input_token = tgt[:, t].unsqueeze(1)
        else:
            input_token = logits.argmax(dim=-1)

    loss.backward()
    optimizer.step()
    return loss.item() / tgt_len
```

∆ Deux paramètres doivent être expliqués:`ignore_index=0`跳过填充词元的损失;`teacher_forcing_ratio`La probabilité de chaque étape de prédiction de la réalité au lieu de la prédiction du modèle est de 1.0, c'est-à-dire que le strict enseignant complet commence à s'entraîner progressivement jusqu'à environ 0.5, afin de réduire le décalage d'exposition.

### 步骤 4: l'envie de faire des erreurs

```python
@torch.no_grad()
def greedy_decode(encoder, decoder, src, bos_id, eos_id, max_len=50):
    _, hidden = encoder(src)
    batch_size = src.shape[0]
    input_token = torch.full((batch_size, 1), bos_id, dtype=torch.long)
    output_ids = []
    for _ in range(max_len):
        logits, hidden = decoder(input_token, hidden)
        next_token = logits.argmax(dim=-1)
        output_ids.append(next_token)
        input_token = next_token
        if (next_token == eos_id).all():
            break
    return torch.cat(output_ids, dim=1)
```

贪心解码(Greedy decoding) chaque étape choisit la probabilité la plus élevée de mots, mais peut se détourner: une fois sélectionné, il est impossible de le récupérer.**束搜索（Beam search）**Il est en train de mourir.`k`个部分序列, jusqu'à la dernière re sélection de la plus haute séquence complète.

### 步骤 5:演示瓶(Le cou de bouteille, démontré)

Dans les tâches de reproduction de jouets`[a, b, c, d, e]`, c' est aussi le but .`[a, b, c, d, e]` progressivement augmenter la longueur des séquences, observer la précision.

```
seq_len=5   复制准确率: 98%
seq_len=10  复制准确率: 91%
seq_len=20  复制准确率: 62%
seq_len=40  复制准确率: 23%
```

Un seul GRU est dans un état caché, il est impossible de se souvenir de 40 mots.

## 实际应用(Utilisez-le)

PyTorch  fournis sur base `nn.Transformer`et `nn.LSTM`模板──Hugging Face of `transformers`库 fournir des modèles de codeurs complets, tels que BART、T5、mBART、NLLB,, sur des milliards de mots.

```python
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

tok = AutoTokenizer.from_pretrained("facebook/bart-base")
model = AutoModelForSeq2SeqLM.from_pretrained("facebook/bart-base")

src = tok("Translate this to French: Hello, how are you?", return_tensors="pt")
out = model.generate(**src, max_new_tokens=50, num_beams=4)
print(tok.decode(out[0], skip_special_tokens=True))
```

Le modèle de transformateur est le même que celui de la série 2014; il est différent de chaque module interne.

### 何时仍使用基于RNN的 seq2seq(Quand encore atteindre pour une seq2seq basée sur RNN)

Le nouveau projet ne sera pratiquement pas sélectionné, à l'exception notamment:

- Dans une langue étrangère, le mot "consommation" est traduit par "consommation".
- Transformer, coûts de stockage insupportables
- Je sais que tu sais comment faire.

### 暴露偏差及其缓解方法 (voir paragraphe 1.2)

- **计划采样（Scheduled sampling）。** dans l'entraînement, réduire progressivement le taux d'obligation de l'enseignant, faire en sorte que le modèle de l'école se remette de ses erreurs
- **最小风险训练（Minimum risk training）。**基于句级 BLEU 分数而非词元级交叉训练, plus proche de l'objectif réel。
- **强化学习微调（Reinforcement learning fine-tuning）。**Il est également utilisé dans les programmes de recherche et de recherche en sciences de l'université de l'Université de Londres.

Trois méthodes sont également utilisées pour la production basée sur Transformer.

## 交付成果(Envoyez-le)

保存为 `outputs/prompt-seq2seq-design.md`- Le numéro de la liste:

```markdown
---
name: seq2seq-design
description: 为给定任务设计序列到序列（Sequence-to-sequence）流水线。
phase: 5
lesson: 09
---

根据任务（翻译、摘要、释义改写、问题改写），输出：

1. 架构：默认使用预训练 Transformer 编码器–解码器（BART、T5、mBART、NLLB），仅在特定约束下选 RNN seq2seq。
2. 起始检查点：给出名称（`facebook/bart-base`、`google/flan-t5-base`、`facebook/nllb-200-distilled-600M`），与任务和语言覆盖匹配。
3. 解码策略：确定性输出用贪心，质量优先用束搜索（束宽 4-5），多样性优先用带温度的采样，用一句话解释。
4. 交付前应验证的一种失效情况：暴露偏差表现为较长输出的生成漂移，抽取 20 个长度位于第 90 百分位的输出，人工检查。

平行样本不足一百万时，拒绝推荐从零训练 seq2seq。对使用贪心解码生成用户可见内容的流水线，指出其脆弱性，因为贪心会重复、陷入循环。
```

## 练习(Les exercices)

1. **简单。**实现 jouet réplication tâche, en objectif égal à source d'entrée de sortie sur le GRU de formation supérieure seq2seq, mesure de la longueur 5、10、20 时的准确率,复现瓶──
2. **中等。**添加束宽为 3 的束搜索解码──在小型平行语料上测量BLEU,与贪心比较──记录束搜索在哪些位置胜出,通常是最后几个词,以及哪里没有差异──
3. **困难。**En 10K pour les modifications de données`facebook/bart-base`◊ Pour la sortie de l'entrée, comparer les modèles de modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles modèles mod

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 编码器（Encoder） | 输入 RNN | 读取源，生成逐步隐藏状态及最终上下文向量。 |
| 解码器（Decoder） | 输出 RNN | 从上下文向量初始化，逐个生成目标词元。 |
| 上下文向量（Context vector） | 摘要 | 编码器最终隐藏状态，大小固定，正是注意力解决的瓶颈。 |
| 教师强制（Teacher forcing） | 使用真实词元 | 训练时输入真实的前一词元，使学习稳定。 |
| 暴露偏差（Exposure bias） | 训练与测试差距 | 用真实词元训练的模型从未练习如何从自身错误中恢复。 |
| 束搜索（Beam search） | 更好的解码 | 每步保留前 k 个部分序列，而非贪心地直接选定。 |

## 延伸阅读(Profondir la lecture)

- [Sutskever、Vinyals、Le（2014）：使用神经网络进行序列到序列学习（Sequence to Sequence Learning with Neural Networks）](https://arxiv.org/abs/1409.3215)Le texte original est le suivant:
- [Cho 等（2014）：使用 RNN 编码器–解码器学习短语表示以进行统计机器翻译（Learning Phrase Representations using RNN Encoder-Decoder for Statistical Machine Translation）](https://arxiv.org/abs/1406.1078): introduction GRU avec le cadre du codeur
- [Bahdanau、Cho、Bengio（2014）：联合学习对齐与翻译的神经机器翻译（Neural Machine Translation by Jointly Learning to Align and Translate）](https://arxiv.org/abs/1409.0473)Attention à ce que vous lisez.
- [PyTorch 从零实现 NLP 教程（NLP from Scratch）](https://pytorch.org/tutorials/intermediate/seq2seq_translation_tutorial.html):: se construire en deux séquences
