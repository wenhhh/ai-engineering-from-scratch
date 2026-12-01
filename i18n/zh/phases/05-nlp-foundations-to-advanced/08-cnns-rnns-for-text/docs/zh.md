# 用于文本的CNN与RNN (CNN和RNN为文本)

> 卷积学习 n 元词组,循环保存记忆──都被注意取代,但在有限硬件上仍然有价值──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 11（PyTorch 入门，PyTorch Intro），阶段 5 · 03（词嵌入，Word Embeddings），阶段 4 · 02（从零实现卷积，Convolutions from Scratch）
**Time:** ~75 分钟

## 问题问题问题

TF-IDF 和 Word2Vec 生成忽略词序的平向量.`dog bites man`与`man bites dog`但词序有时正是信号所在.

转变器出现在前,两类架构填补了这个空白.

**文本卷积网络（TextCNN）。**对词嵌序列执行一维卷积――宽度为3的波器是可学习的三元词组检测器,覆盖三个词并输出一个分数――组合不同宽度的2、3、4、5)检测多维度模式,再通过最大池化(Max-pooling)得到定长表示――结构平、可并行、速度快──

**循环网络（Recurrent nets，RNN、LSTM、GRU）。**每次处理一个词元,维护将信息向前传递的隐藏状态 (隐藏状态) ⋅按序列执行、有记忆、支持灵活输入长度──它们在2014至2017年主导序列建模,随后注意力 (注意力) 出现──

课程中,我们将重述了哪些失败促成了注意力机制.

## 概念:概念

**TextCNN**首先,我们需要一个词,一个词.`k`让波器在连续`k`元嵌入组上滑动,生成特征图 (Feature map) ⋅对特征图做全局最大池化,选择最强的激活──拼接多种波器宽度的池化输出,送入分类头 (Classifier head) ⋅

其有效性在于:波器就是可学习的 n 元词组──最大池化具有位置不变性,所以不好现在出现评论开头或中间,都会激活相同的特征──三种宽度、每种100个波器,便得到300个学习到的 n 元词组检测器──训练可并行,没有顺序依赖──

**循环神经网络（RNN）。**每个时间步骤`t`隐藏状态为`h_t = f(W * x_t + U * h_{t-1} + b)`◎跨时间共享`W`,我知道.`U`,我知道.`b`时间`T`隐藏状态是整个前的摘要.`h_1 ... h_T`化,可取最大值,平均值或最后状态.

升降率的变化问题.**长短期记忆网络（LSTM）**加入门控,决定忘记什么,储存什么,输出什么,使长序列梯度更稳定.**门控循环单元（GRU）**简化为两个门,参数较少,表现相近.

**双向 RNN（Bidirectional RNN）**正向运行一个RNN,反向运行另一个,再拼写隐藏状态――每个词元表示都能看到左右两侧上下文,这对标记任务至关重要――

```figure
rnn-unroll
```

## 动手实现(建立它)

### 步骤1:用PyTorch实现TextCNN(PyTorch中的TextCNN)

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

`transpose(1, 2)`将`[batch, seq_len, embed_dim]`变为`[batch, embed_dim, seq_len]`因为`nn.Conv1d`将中轴视为通道――池化输出大小固定,不随输入长度变化――

### 步骤 2:LSTM 分类器(LSTM分类器)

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

在分类任务中,最大的集合通常只能获得最后隐藏状态,因为长序列末尾的信息往往主导最后状态.

### 步骤3:梯度消失演示与直觉(消失梯度演示)

没有门控的普通RNN 无法学习长距离依赖.考虑一个玩具任务:预测词元`A`是否在序列中出现任何位置.`A`在位置1序列有100个词元,损失梯度就必须向后穿过99次循环权重乘法――权重小于1,梯度消失;大于1,则爆炸――

```python
def vanishing_gradient_sim(seq_len, recurrent_weight=0.9):
    import math
    return math.pow(recurrent_weight, seq_len)


# At weight=0.9 over 100 steps:
#   0.9 ^ 100 ≈ 2.7e-5
# The gradient from step 100 to step 1 is effectively zero.
```

通过LSTM**细胞状态（Cell state）**解决它:细胞状态穿过网络,交互主要为加法――遗忘门会乘性缩小它,但梯度仍然可以沿着这个条快速通道传播――GRU使用更少参数做类似的事――两者都能在100+步序列上稳定训练――

### 步骤4:为什么仍然不够(为什么这仍然不够)

尽管使用了LSTM,但仍然存在三个问题.

1. **顺序瓶颈（Sequential bottleneck）。**在长度1000的序列上训练RNN,需要1000个前向、反向步骤,无法跨时间并行──
2. **编码器–解码器中的定长上下文向量（Fixed-size context vector）。**解码器只能看到编码器压缩整个输入后的最终隐藏状态,长输入会丢失细节.
3. **远距离依赖的准确率上限（Distant-dependency accuracy ceiling）。**虽然LSTM 胜过普通RNN,但跨越200+步骤传递特定信息仍然困难.

转型器完全消除循环. 第十课是转折点.

## 实际应用 (使用它)

皮托尔奇的`nn.LSTM`,我知道.`nn.GRU`和 `nn.Conv1d`已可用于生产,训练代码是常规写法.

拥抱面孔 提供可作为输入层接入的预训嵌入:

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

适应相应约束时使用的检查清单:

- **边缘或设备端推理（Edge / on-device inference）。**配合全球嵌入式文字CNN 比变压器小10-100倍.
- **流式或在线分类（Streaming / online classification）。**转变器则需要完整序列.
- **小型基线模型（Tiny models for baselines）。**在新任务上,用CPU训练一个文字CNN.
- **少数据序列标注（Sequence labeling with limited data）。**对于1k-10k条标注句子,BiLSTM-CRF第06课) 仍是生产级 NER 架构.

其他情况都交给了变压器.

## 交付成果(发送它)

保存为`outputs/prompt-text-encoder-picker.md`其他:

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

## 练习(练习)

1. **简单。**在自建三分类玩具数据集上训练 文字CNN──验证波器宽度组合(2、3、4) 的平均 F1 优于单一宽度(3)。
2. **中等。**为LSTM 分类器实现最大池化,平均值池化,平均积分,最后状态池化,在小数据集上比较,记录哪种胜出并推测原因.
3. **困难。**结合第06课与本课,构建BiLSTM-CRF NER标记器,在CoNLL-2003上训练――与第06课的纯CRF基线及BERT微调比较,报告训练时间、内存和F1――

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 文本卷积网络（TextCNN） | 文本用 CNN | 在词嵌入上组合一维卷积并做全局最大池化，Kim（2014）。 |
| 循环神经网络（RNN） | 循环网络 | 每个时间步更新隐藏状态：`h_t = f(W x_t + U h_{t-1})`。 |
| 长短期记忆网络（LSTM） | 门控 RNN | 加入输入门、遗忘门、输出门及细胞状态，能在长序列上稳定训练。 |
| 门控循环单元（GRU） | 简化 LSTM | 使用两个门而不是三个，准确率相近，参数更少。 |
| 双向（Bidirectional） | 两个方向 | 拼接正向与反向 RNN，每个词元都能看到两侧上下文。 |
| 梯度消失（Vanishing gradient） | 训练信号消失 | 普通 RNN 中反复乘以小于 1 的权重，使早期步骤的梯度接近零。 |

## 延伸阅读(进一步阅读)

- [Kim, Y.（2014）：用于句子分类的卷积神经网络（Convolutional Neural Networks for Sentence Classification）](https://arxiv.org/abs/1408.5882)文章CNN论文,八页,易读.
- [Hochreiter, S. 与 Schmidhuber, J.（1997）：长短期记忆（Long Short-Term Memory）](https://www.bioinf.jku.at/publications/older/2604.pdf)论文,讲解比预想清楚.
- [Olah, C.（2015）：理解 LSTM 网络（Understanding LSTM Networks）](https://colah.github.io/posts/2015-08-Understanding-LSTMs/)让所有人都能理解.
