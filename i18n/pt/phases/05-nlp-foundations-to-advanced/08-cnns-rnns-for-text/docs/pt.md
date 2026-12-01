# Utilizado em texto de CNN e RNN (CNN e RNN para texto)

> 卷积学习 n 元词组, ciclo de conservação da memória── ambos foram substituídos pela atenção, mas ainda têm valor em hardware limitado──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 11（PyTorch 入门，PyTorch Intro），阶段 5 · 03（词嵌入，Word Embeddings），阶段 4 · 02（从零实现卷积，Convolutions from Scratch）
**Time:** ~75 分钟

## 问题(O problema)

TF-IDF e Word2Vec geralmente ignoram os valores de tensão de um conjunto de palavras.`dog bites man`Com`man bites dog`Mas o que acontece é que o sinal está lá.

O transformador apareceu antes, duas classes de arquiteturas preencheram esse espaço em branco.

**文本卷积网络（TextCNN）。**Para a sequência de inserção de palavras executar um volume de volume. O amplitude de 3 é um teste de três vozes que pode ser aprendido.

**循环网络（Recurrent nets，RNN、LSTM、GRU）。**Cada vez que processamos um termo, mantenham o estado oculto do texto que é transmitido.

Esta aula realiza as duas, reexplique quais falhas promoveram o mecanismo de atenção.

## 概念(O conceito)

**TextCNN**(Kim, 2014) 首将词元嵌入,宽度为 `k`O que é que se passa?`k`O mapa de características (Feature map) ⋅ para o desenho de características fazer a maior acumulação de todo o local, selecionar o mais forte ativar ⋅ para a maior parte do tempo possível.

Sua eficacia reside em: 波器就是可学习的 n 元词组──最大池化具有位置不变性,所以不好出现在评论开头或中间,都会激活相同特征──三种宽度、每种100个波器,便得到300个学习到的 n 元词组检测器──训练可并行,没有顺序依赖──

**循环神经网络（RNN）。**Cada passo de tempo.`t`, estado oculto`h_t = f(W * x_t + U * h_{t-1} + b)` através do tempo`W`- Não.`U`- Não.`b`ᅳ时刻 `T`O estado oculto é o resumo de todo o anterior.`h_1 ... h_T`Ação de um sistema de dados de dados de dados

Normal RNN 有梯度消失 (Gradente desaparecendo)**长短期记忆网络（LSTM）**加入门控, decidir esquecer o que 储存什么 输出什么, fazer o longo ciclo de gradientes mais estável.**门控循环单元（GRU）**Simplificar o LSTM em duas portas, com menos parâmetros e mais perto de apresentação.

**双向 RNN（Bidirectional RNN）**Está em direção a um RNN, em direção ao outro, re-implantar estado oculto.

```figure
rnn-unroll
```

## 动手实现(Construir)

### 步骤 1: Use PyTorch 实现 TextCNN(TextCNN em PyTorch)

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

`transpose(1, 2)`- Não .`[batch, seq_len, embed_dim]`变为 `[batch, embed_dim, seq_len]`Porque ...`nn.Conv1d`O eixo intermediário é o caminho.

### 步骤 2:LSTM 分类器(LSTM classificador)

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

Em tarefas de classe, a maior acumulação geralmente ganha apenas o estado oculto final, pois a informação do final da série longa geralmente domina o estado final.

### 步骤 3: gradiente desaparecimento demonstração

无门控的普通RNN 无法学习长距离依赖――考虑一个玩具任务:预测词元 `A`Se não, em qualquer posição da sequência,`A`Na posição 1, a sequência tem 100 palavras, a perda de escala deve atravessar para trás 99 vezes ciclo de peso multiplicado.

```python
def vanishing_gradient_sim(seq_len, recurrent_weight=0.9):
    import math
    return math.pow(recurrent_weight, seq_len)


# At weight=0.9 over 100 steps:
#   0.9 ^ 100 ≈ 2.7e-5
# The gradient from step 100 to step 1 is effectively zero.
```

LSTM  através**细胞状态（Cell state）**解決它: 細胞狀態穿越網,交互主要為加法──忘門會乘性縮縮它,但梯度仍可沿這条快速通道传播──GRU usando menos parâmetros fazer coisas semelhantes── ambas podem ser treinadas em 100+ 步序列──

### 步骤 4: Por que ainda não foi suficiente?

Mesmo usando o LSTM, ainda existem três problemas.

1. **顺序瓶颈（Sequential bottleneck）。**Em longitude 1000 de sequência, treinamento RNN, requer 1000 串行前向、反向步骤, não pode atravessar tempo并行──
2. **编码器–解码器中的定长上下文向量（Fixed-size context vector）。**O descifrador só pode ver o encoder comprimido todo o estado oculto final após a entrada, o longo entrada será perdido detalhes.
3. **远距离依赖的准确率上限（Distant-dependency accuracy ceiling）。**LSTM 胜过普通RNN, mas atravessar 200+ 步传递特定信息 ainda é difícil.

Atenção resolveu estes três problemas, transformador eliminou completamente o ciclo.

## 实际应用(Use It)

PyTorch `nn.LSTM`- Não.`nn.GRU`和 `nn.Conv1d`已可用于生产, training代码是常规写法── já está disponível para produção, training代码 é uma norma de escrita.

Abraçando o rosto 提供可作为输入层接入的预训嵌入:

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

- **边缘或设备端推理（Edge / on-device inference）。**配合 GloVe 嵌入的 TextCNN 比变压器 小 10-100 倍──如果部署目标是手机,就用这个套技术──
- **流式或在线分类（Streaming / online classification）。**RNN 一次处理一个词元,Transformer 则需要完整序列──对于实时到来文本,LSTM 仍然胜出──
- **小型基线模型（Tiny models for baselines）。**Em novas missões, em tempos rápidos, com CPU, treinar um texto em 5 minutos.
- **少数据序列标注（Sequence labeling with limited data）。**Para 1k-10k 条标注句子,BiLSTM-CRF ((第 06 课) ainda é produção de classe NER 架构──

Outras situações são entregues ao Transformer.

## 交付成果(Enviá-lo)

保存为 `outputs/prompt-text-encoder-picker.md`- Não .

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

## 练习(Exercícios)

1. **简单。**Em autoconstrução de três tipos de brinquedos em conjunto de dados em treino TextCNN──验证波器宽度组合(2、3、4) de média F1 优于单一宽度(3)。
2. **中等。**Para LSTM, o grupo de dados é o único grupo de dados que pode ser comparado com o grupo de dados de menor dimensão.
3. **困难。**结合第06课与本课,构建 BiLSTM-CRF NER标标记器,在CoNLL-2003 上训――与第06课的纯CRF基线及BERT微调比较,报告训练时间、内存和F1――

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 文本卷积网络（TextCNN） | 文本用 CNN | 在词嵌入上组合一维卷积并做全局最大池化，Kim（2014）。 |
| 循环神经网络（RNN） | 循环网络 | 每个时间步更新隐藏状态：`h_t = f(W x_t + U h_{t-1})`。 |
| 长短期记忆网络（LSTM） | 门控 RNN | 加入输入门、遗忘门、输出门及细胞状态，能在长序列上稳定训练。 |
| 门控循环单元（GRU） | 简化 LSTM | 使用两个门而不是三个，准确率相近，参数更少。 |
| 双向（Bidirectional） | 两个方向 | 拼接正向与反向 RNN，每个词元都能看到两侧上下文。 |
| 梯度消失（Vanishing gradient） | 训练信号消失 | 普通 RNN 中反复乘以小于 1 的权重，使早期步骤的梯度接近零。 |

## 延伸阅读(Ler mais)

- [Kim, Y.（2014）：用于句子分类的卷积神经网络（Convolutional Neural Networks for Sentence Classification）](https://arxiv.org/abs/1408.5882):TextCNN 论文,八页,易读──
- [Hochreiter, S. 与 Schmidhuber, J.（1997）：长短期记忆（Long Short-Term Memory）](https://www.bioinf.jku.at/publications/older/2604.pdf)O que é que é o "pre-imaginar"?
- [Olah, C.（2015）：理解 LSTM 网络（Understanding LSTM Networks）](https://colah.github.io/posts/2015-08-Understanding-LSTMs/)Estes desenhos fazem LSTM tornar-se compreensível para todos.
