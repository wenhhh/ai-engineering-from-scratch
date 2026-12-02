# Metin için CNN ve RNN (CNS ve RNN)

> 卷积学习 n 元词组,循环保存记忆── ikisi de dikkatle değiştirilmiştir, ancak sınırlı bir donanım üzerinde hâlâ değer vardır──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 11（PyTorch 入门，PyTorch Intro），阶段 5 · 03（词嵌入，Word Embeddings），阶段 4 · 02（从零实现卷积，Convolutions from Scratch）
**Time:** ~75 分钟

## 问题(Problem)

TF-IDF ve Word2Vec 平向量的平向量的发音忽略词序.`dog bites man`ile`man bites dog`Ama sözcükler zaman zaman sinyallerin yerini bulur.

Transformer ortaya çıkmadan önce iki tür yapı bu boşluğu doldurdu.

**文本卷积网络（TextCNN）。**Bir boyutlu bir 波器, üç kelimenin içinde bir 波器 oluşturur. Bu 波器, üç kelimenin içinde bir 组 tester oluşturur.

**循环网络（Recurrent nets，RNN、LSTM、GRU）。**Her kez bir kelimeyi işleme, bilgiyi önüne aktarmanın gizli durumunu korumak, gizli durumunu gerçekleştirmek, hatırı var, canlı bir giriş uzunluğu desteklemek, 2014 ile 2017 yılları arasında bir dizi oluşturmak, ardından dikkat çekmek, dikkat çekmek ortaya çıkmak.

Bu ders, dikkat mekanizmasını sağlayan hangi başarısızlıkların gerçekleşmesini tekrar açıklar.

## 概念(Konsep)

**TextCNN**(Kim,2014) 首将词元嵌入,宽度为 `k`Bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de`k`Bu, bir dizi karakter kartı oluşturur. Bu, bir dizi karakter kartı oluşturur.

Onun etkinliği şu içindir: 波器就是可学习的 n 元词组──最大池化具有位置不变性,所以不好出现在评论开头或中间,都会激活相同的特征──三种宽度、每种100个波器,便得到300个学习的 n 元词组检测器──训练可并行,没有顺序依赖──

**循环神经网络（RNN）。**Her zaman adım.`t`Gizli durum için .`h_t = f(W * x_t + U * h_{t-1} + b)`❖ 跨时间共享 `W`- Evet.`U`- Evet.`b`Zamanı.`T`Gizli durum tüm önceki özetleri oluşturur.`h_1 ... h_T`Yapılacak en büyük değer, ortalama değer veya son durum.

Normal RNN has gradience disappearing (Gelişen gradient) sorun**长短期记忆网络（LSTM）**加入门控,决定遗忘什么,储存什么,输出什么,长序列梯度更稳定.**门控循环单元（GRU）**LSTM'yi iki kapıya basitleştirmek, daha az parametreler ve daha yakın performans göstermek.

**双向 RNN（Bidirectional RNN）**Bir RNN'yi, bir diğerini, bir daha tekrar tekrar kullanmak için kullanılır.

```figure
rnn-unroll
```

## 动手实现(Build It)

### 步骤 1: PyTorch ile TextCNN 实现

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

`transpose(1, 2)`- Ben de .`[batch, seq_len, embed_dim]`变为 `[batch, embed_dim, seq_len]`Çünkü ...`nn.Conv1d`Orta aksel olarak görülecek.

### 步骤 2:LSTM 分类器(LSTM sınıflandırıcısı)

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

Son durum yerine tüm diziler için en büyük bir birikim yapılır.

### 步骤 3:梯度消失演示与直觉 (Greyent demosu)

没有门控的普通 RNN 无法学习长距离依赖――考虑一个玩具任务:预测词元 `A`Eğer bir dizi içinde herhangi bir konum ortaya çıkmış olsaydı.`A`1. pozisyonda, bir dizi 100 个词元, 损失梯度就必须向后穿越99回循环权重乘法──权重小于1,梯度消失;大于1,则爆炸──

```python
def vanishing_gradient_sim(seq_len, recurrent_weight=0.9):
    import math
    return math.pow(recurrent_weight, seq_len)


# At weight=0.9 over 100 steps:
#   0.9 ^ 100 ≈ 2.7e-5
# The gradient from step 100 to step 1 is effectively zero.
```

LSTM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            **细胞状态（Cell state）**解決之:細胞狀態穿越網,交互主要為加法──忘門會乘性縮縮它,但梯度仍可沿這条快速通道传播──GRU daha az parametreler kullanarak benzer şeyler yapar──都能在100+ 步序列上稳定訓練──

### 步骤 4: Neden hâlâ yeterli değil?

LSTM'yi kullanırken hala üç sorun var.

1. **顺序瓶颈（Sequential bottleneck）。**Uzunluk 1000'in sırası üzerinde RNN eğitimi, 1000'den fazla ön ve geri adım gerektirir, zaman ve ilerlemeyi aşamaz.
2. **编码器–解码器中的定长上下文向量（Fixed-size context vector）。**解码器 yalnızca 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码器 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编 编     编 编               编 编    编 
3. **远距离依赖的准确率上限（Distant-dependency accuracy ceiling）。**LSTM 胜过普通RNN,但跨越200+步步传递特定信息仍然困难──

Dikkat bu üç sorunu çözdü, Transformer tamamen döngüyü ortadan kaldırdı.

## 实际应用(Use It)

PyTorch'in `nn.LSTM`- Evet.`nn.GRU`和 `nn.Conv1d`已可用于生产,训练代码是常规写法──

Öğünmüş Yüz 提供可作为输入层接入的预训嵌入:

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

- **边缘或设备端推理（Edge / on-device inference）。**配合 GloVe 嵌入式 TextCNN 比变压器 小 10-100 倍──如果部署目标是手机,就用这个套技术──
- **流式或在线分类（Streaming / online classification）。**RNN 一次处理一个词元,Transformer 则需要完整序列──对于实时到来的文本,LSTM 仍然胜出──
- **小型基线模型（Tiny models for baselines）。**Yeni görevlerde hızlı bir şekilde, CPU ile bir TextCNN eğitimi 5 dakikalık.
- **少数据序列标注（Sequence labeling with limited data）。**1k-10k 条标注句子,BiLSTM-CRF (第 06 课) hala üretim sınıfı NER yapılarıdır.

Diğer durumlar Transformer'a teslim edildi.

## 交付成果(Gemiş Yap)

保存为 `outputs/prompt-text-encoder-picker.md`- ...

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

## 练习(Eğitimler)

1. **简单。**Tekerken bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha iyi bir boyuttan daha daha iyi bir boyuttan daha daha daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan daha fazla boyuttan art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art art
2. **中等。**LSTM sınıflandırma için en büyük toplamlama, ortalama değer toplamlama ve son durum toplamlama, küçük veri kümesi üzerinde karşılaştırmak, hangi kazançların ve tahminlerin nedenlerini kaydetmek için.
3. **困难。**Bu ders ile birlikte, BiLSTM-CRF NER etiketleme cihazı oluşturmak, CoNLL-2003'te üstü eğitim.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 文本卷积网络（TextCNN） | 文本用 CNN | 在词嵌入上组合一维卷积并做全局最大池化，Kim（2014）。 |
| 循环神经网络（RNN） | 循环网络 | 每个时间步更新隐藏状态：`h_t = f(W x_t + U h_{t-1})`。 |
| 长短期记忆网络（LSTM） | 门控 RNN | 加入输入门、遗忘门、输出门及细胞状态，能在长序列上稳定训练。 |
| 门控循环单元（GRU） | 简化 LSTM | 使用两个门而不是三个，准确率相近，参数更少。 |
| 双向（Bidirectional） | 两个方向 | 拼接正向与反向 RNN，每个词元都能看到两侧上下文。 |
| 梯度消失（Vanishing gradient） | 训练信号消失 | 普通 RNN 中反复乘以小于 1 的权重，使早期步骤的梯度接近零。 |

## 延伸阅读(Daha Fazla Okumak)

- [Kim, Y.（2014）：用于句子分类的卷积神经网络（Convolutional Neural Networks for Sentence Classification）](https://arxiv.org/abs/1408.5882):TextCNN 论文,八页,易读──
- [Hochreiter, S. 与 Schmidhuber, J.（1997）：长短期记忆（Long Short-Term Memory）](https://www.bioinf.jku.at/publications/older/2604.pdf)Bu yüzden, bu konuda çok daha fazla bilgi almak istiyorum.
- [Olah, C.（2015）：理解 LSTM 网络（Understanding LSTM Networks）](https://colah.github.io/posts/2015-08-Understanding-LSTMs/)Bu resimler LSTM'nin herkesin anlayabilmesi için kullanılmıştır.
