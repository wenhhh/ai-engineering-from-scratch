# Utilisé dans le texte de CNN avec RNN (CNN et RNN pour le texte)

> 卷积学习 n 元词组, cycle de conservation de la mémoire── les deux sont tous remplacés par l'attention, mais ils ont toujours une valeur sur des appareils limités──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 11（PyTorch 入门，PyTorch Intro），阶段 5 · 03（词嵌入，Word Embeddings），阶段 4 · 02（从零实现卷积，Convolutions from Scratch）
**Time:** ~75 分钟

## 问题(Le problème)

TF-IDF et Word2Vec sont des systèmes de classification qui ne sont pas distingués.`dog bites man`Avec `man bites dog`Mais le mot commence à être le signal.

Le transformateur est apparu avant, deux types d'architectures ont rempli ce vide.

**文本卷积网络（TextCNN）。**Pour les séquences d'intégration de mots, l'équipe de référencement de la structure de l'ensemble de mots est un émetteur de trois mots, qui peut être utilisé pour la référencement de trois mots.

**循环网络（Recurrent nets，RNN、LSTM、GRU）。**Chaque fois que nous traitons un mot, nous maintenons l'état caché de l'information à l'avance.

Ce cours met en œuvre ces deux éléments, en expliquant quelles défaillances ont contribué à la mise en place du mécanisme d'attention.

## 概念(Le concept)

**TextCNN**(Kim, 2014)`k`Le premier volume fait que le référentiel est en continu.`k`Pour les caractéristiques du tableau, sélectionnez le plus fort activation, sortie de la catégorie de tête de classement, sortie de la catégorie de tête de classement.

Son efficacité réside dans le fait que le n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un n'équivaut à un équivaut à un équivaut à un équivaut à un équivaut à un équivaut à un équivaut à un équivaut à un équivaut à un équivaut à un équivaut à un équivaut.

**循环神经网络（RNN）。**Chaque étape de la journée .`t`, dans un état caché`h_t = f(W * x_t + U * h_{t-1} + b)`◊ travers le temps de partage `W`- Je suis là.`U`- Je suis là.`b`Je suis là.`T`Le statut caché est le résumé de l'ensemble de la préface.`h_1 ... h_T`La valeur maximale, moyenne ou dernière est disponible.

RNN ordinaire avec une gradience de disparition**长短期记忆网络（LSTM）**加入门控, décidé oublier quoi, stocker quoi, sortir quoi, faire la longueur des séquences plus stable.**门控循环单元（GRU）**Simplifier LSTM en deux portes, les paramètres sont moins nombreux et les performances plus proches.

**双向 RNN（Bidirectional RNN）**Il est important de noter que chaque mot indique que tout est visible sur les deux côtés.

```figure
rnn-unroll
```

## 动手实现(Cachez-le)

### 步骤 1: utiliser PyTorch 实现 TextCNN(TextCNN en PyTorch)

```python
import torch
import torch.nn as nn
import torch.nn.functional as F


class TextCNN(nn.Module):
    def __init__(self, vocab_size, embed_dim, n_classes, filter_widths=(2, 3, 4), n_filters=64, dropout=0.3):
        super().__init__()
        self.embed = nn.Embedding(vocab_size, embed_dim, padding_idx=0)
        self.convs = nn.ModuleList([
            nn.Conv1d(embed_dim, n_filters, kernel_size=k)
            for k in filter_widths
        ])
        self.dropout = nn.Dropout(dropout)
        self.fc = nn.Linear(n_filters * len(filter_widths), n_classes)

    def forward(self, token_ids):
        x = self.embed(token_ids).transpose(1, 2)
        pooled = []
        for conv in self.convs:
            c = F.relu(conv(x))
            p = F.max_pool1d(c, c.size(2)).squeeze(2)
            pooled.append(p)
        h = torch.cat(pooled, dim=1)
        return self.fc(self.dropout(h))
```

`transpose(1, 2)`Il va`[batch, seq_len, embed_dim]`变为 `[batch, embed_dim, seq_len]`Je suis désolé .`nn.Conv1d`Pour les axes intermédiaires, la longueur de l'entrée est variable.

### 步骤 2: Les classes de classes de l'équipement

```python
class LSTMClassifier(nn.Module):
    def __init__(self, vocab_size, embed_dim, hidden_dim, n_classes, bidirectional=True, dropout=0.3):
        super().__init__()
        self.embed = nn.Embedding(vocab_size, embed_dim, padding_idx=0)
        self.lstm = nn.LSTM(embed_dim, hidden_dim, batch_first=True, bidirectional=bidirectional)
        factor = 2 if bidirectional else 1
        self.dropout = nn.Dropout(dropout)
        self.fc = nn.Linear(hidden_dim * factor, n_classes)

    def forward(self, token_ids):
        x = self.embed(token_ids)
        out, _ = self.lstm(x)
        pooled = out.max(dim=1).values
        return self.fc(self.dropout(pooled))
```

Dans les tâches de catégorie, le maximum de tâches est généralement supérieur à celui de l'état caché, car les informations de la fin de la longue séquence dominent souvent l'état final.

### 步骤 3: gradience disparaître

无门控的普通RNN 无法学习长距离依赖――考虑一个玩具任务:预测词元 `A`Si dans la séquence, une position quelconque est apparue.`A`En position 1, le séquence a 100 mots, la dégradation doit passer par le passé 99 fois le cycle de poids multiples.

```python
def vanishing_gradient_sim(seq_len, recurrent_weight=0.9):
    import math
    return math.pow(recurrent_weight, seq_len)


# At weight=0.9 over 100 steps:
#   0.9 ^ 100 ≈ 2.7e-5
# The gradient from step 100 to step 1 is effectively zero.
```

LSTM  par le biais**细胞状态（Cell state）**解決它: la cellule est en train de se développer, mais la stabilité est encore possible à travers cette voie. Grâce à un nombre inférieur de paramètres, les deux peuvent être stables dans des séquences de 100 étapes.

### 步骤 4: Pourquoi est-ce que ça ne suffisait pas ?

Il y a encore trois problèmes.

1. **顺序瓶颈（Sequential bottleneck）。**En train de former RNN sur la séquence de 1000 de longueur, il faut 1000 étapes de ligne avant vers vers vers vers vers vers vers vers, incapable de traverser le temps et vers vers vers vers vers.
2. **编码器–解码器中的定长上下文向量（Fixed-size context vector）。**Le codeur ne peut voir que le codeur s'est comprimé dans l'état caché final de l'entrée, la longue entrée perd les détails.
3. **远距离依赖的准确率上限（Distant-dependency accuracy ceiling）。**LSTM a gagné la RNN ordinaire, mais il est encore difficile de traverser 200+ étapes pour transmettre des informations spécifiques.

Attention résolue ces trois problèmes, Transformer  complètement éliminé le cycle 

## 实际应用(Utilisez-le)

PyTorch de `nn.LSTM`- Je suis là.`nn.GRU`et `nn.Conv1d`已可用于生产,训练代码是常规写法──

Embracer le visage 提供可作为输入层接入的预训嵌入:

```python
from transformers import AutoModel

encoder = AutoModel.from_pretrained("bert-base-uncased")
for param in encoder.parameters():
    param.requires_grad = False


class BertCNN(nn.Module):
    def __init__(self, n_classes, filter_widths=(2, 3, 4), n_filters=64):
        super().__init__()
        self.encoder = encoder
        self.convs = nn.ModuleList([nn.Conv1d(768, n_filters, kernel_size=k) for k in filter_widths])
        self.fc = nn.Linear(n_filters * len(filter_widths), n_classes)

    def forward(self, input_ids, attention_mask):
        with torch.no_grad():
            out = self.encoder(input_ids=input_ids, attention_mask=attention_mask).last_hidden_state
        x = out.transpose(1, 2)
        pooled = [F.max_pool1d(F.relu(conv(x)), kernel_size=conv(x).size(2)).squeeze(2) for conv in self.convs]
        return self.fc(torch.cat(pooled, dim=1))
```

适合相应约束时使用的检查清单:

- **边缘或设备端推理（Edge / on-device inference）。**配合 GloVe 嵌入式 TextCNN比变压器 小 10-100 倍──如果部署目标是手机,就用这个套技术──
- **流式或在线分类（Streaming / online classification）。**RNN 一次处理一个词元,Transformer 则需要完整序列──对于实时到来的文本,LSTM 仍然胜出──
- **小型基线模型（Tiny models for baselines）。**Dans une nouvelle tâche, en utilisant le CPU, vous pouvez entraîner un texte CNN.
- **少数据序列标注（Sequence labeling with limited data）。**Pour les 1k-10k 条标注句子,BiLSTM-CRF ((第 06 课) est encore en production de classe NER 架构──

Les autres situations sont données à Transformer.

## 交付成果(Envoyez-le)

保存为 `outputs/prompt-text-encoder-picker.md`- Le numéro de la liste:

```markdown
---
name: text-encoder-picker
description: 根据给定约束选择文本编码器（Text encoder）架构。
phase: 5
lesson: 08
---

根据约束（任务、数据量、延迟预算、部署目标、计算预算），输出：

1. 编码器架构：TextCNN、BiLSTM、BiLSTM-CRF、Transformer 微调，或“预训练 Transformer 作为冻结编码器，加小型输出头”。
2. 嵌入输入：随机初始化、冻结的 GloVe / fastText，或上下文化 Transformer 嵌入。
3. 用 5 行给出训练方案：优化器、学习率、批次大小、训练轮数、正则化。
4. 一个监控信号。对 RNN/CNN 模型，缺少注意力机制意味着会遗漏长距离依赖，应检查各序列长度的准确率。对 Transformer，学习率过高会导致微调崩溃，应检查训练损失。

标注样本少于约 500 个时，在未证明 TextCNN / BiLSTM 基线已进入平台期前，拒绝推荐微调 Transformer。指出边缘部署必须优先决定架构。
```

## 练习(Les exercices)

1. **简单。**En effet, la taille de l'appareil est plus élevée que celle de la taille d'un appareil.
2. **中等。**Pour LSTM, le plus grand nombre de données est calculé.
3. **困难。**结合第06 课与本课, construire BiLSTM-CRF NER 标标标, en CoNLL-2003 上训练――与第06 课的纯CRF基线及BERT 微调比较,报告训练时间、内存和F1――

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 文本卷积网络（TextCNN） | 文本用 CNN | 在词嵌入上组合一维卷积并做全局最大池化，Kim（2014）。 |
| 循环神经网络（RNN） | 循环网络 | 每个时间步更新隐藏状态：`h_t = f(W x_t + U h_{t-1})`。 |
| 长短期记忆网络（LSTM） | 门控 RNN | 加入输入门、遗忘门、输出门及细胞状态，能在长序列上稳定训练。 |
| 门控循环单元（GRU） | 简化 LSTM | 使用两个门而不是三个，准确率相近，参数更少。 |
| 双向（Bidirectional） | 两个方向 | 拼接正向与反向 RNN，每个词元都能看到两侧上下文。 |
| 梯度消失（Vanishing gradient） | 训练信号消失 | 普通 RNN 中反复乘以小于 1 的权重，使早期步骤的梯度接近零。 |

## 延伸阅读(Profondir la lecture)

- [Kim, Y.（2014）：用于句子分类的卷积神经网络（Convolutional Neural Networks for Sentence Classification）](https://arxiv.org/abs/1408.5882)Le texte de la revue CNN 论文,八页,易读。
- [Hochreiter, S. 与 Schmidhuber, J.（1997）：长短期记忆（Long Short-Term Memory）](https://www.bioinf.jku.at/publications/older/2604.pdf)Le thème de la rédaction de l'article est:
- [Olah, C.（2015）：理解 LSTM 网络（Understanding LSTM Networks）](https://colah.github.io/posts/2015-08-Understanding-LSTMs/)Ces images permettent à tout le monde de comprendre LSTM.
