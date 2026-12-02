# استفاده از متن CNN و RNN

> 卷积学习 n 元词组,循环保存记忆── هر دو مورد مورد توجه قرار گرفته است، اما هنوز هم در سخت افزار محدود ارزش دارد──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 11（PyTorch 入门，PyTorch Intro），阶段 5 · 03（词嵌入，Word Embeddings），阶段 4 · 02（从零实现卷积，Convolutions from Scratch）
**Time:** ~75 分钟

## 问题(مشکل)

TF-IDF و Word2Vec 生成忽略词序的平向量──在它们上构建的分类器无法区分`dog bites man`با`man bites dog`اما کلمه اولی که همیشه در آن جا می ماند

ترانسفورمتر پیش از ظهور دو نوع ساخت و ساز این خالی را پر کردند.

**文本卷积网络（TextCNN）。**برای کلمه ی ورودی یک درجه در یک دسته بندی اجرا می شود. 波器 با عرض 3 است.

**循环网络（Recurrent nets，RNN、LSTM、GRU）。**هر بار پردازش یک کلمه،维护将信息向前传递的隐藏状态 (隐藏状态) ;;按序执行、有记忆、支持灵活输入长度──它们在2014至2017年主导序列建模,随后注意力(注意力)出现──

در این درس به این دو نکته اشاره می شود که چه ناکامی هایی باعث ایجاد مکانیسم توجه شده است.

## مفهوم

**TextCNN**(Kim,2014):先将词元嵌入,宽度为 `k`                                                                                                                                                                                                                                                              `k`元嵌入组上滑,生成特征图, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √图表, √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ 

فعالیت آن در این است: 波器就是可学习的 n 元词组──最大池化具有位置不变性 (位置不变性) ), بنابراین 不好现在出现评论开头或中间,都会激活相同的特征──三种宽度、每种100个波器,便得到300个学习到的 n 元词组检测器──训练可并行,没有顺序依赖──

**循环神经网络（RNN）。**هر لحظه قدم`t`، حالت پنهان`h_t = f(W * x_t + U * h_{t-1} + b)`✿跨时间共享`W``U``b`✿ ✿`T`حالت پنهان است خلاصه از کل پیش بینی.`h_1 ... h_T`در حال جمع بندی، می توان حداکثر ارزش ≈ متوسط یا آخرین حالت را بدست آورد.

عادي RNN 有梯度消失 (در حال ناپدید شدن)**长短期记忆网络（LSTM）**加入门控,决定忘了什么,储备什么,输出什么, make the long sequence gradient more stable.**门控循环单元（GRU）**به طور ساده LSTM را به دو در تقسیم کنید، که به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور خلاصه به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به طور کامل به.

**双向 RNN（Bidirectional RNN）**در حال اجرا یک RNN، در حال اجرا یک دیگر، دوباره تکرار حالت پنهان. هر کلمه نشان می دهد که هر دو می توانند در سمت چپ و دو طرف آن را ببینند.

```figure
rnn-unroll
```

## 动手实现(بنیادش کنید)

### 步骤 1: با استفاده از PyTorch 实现 TextCNN(TextCNN در PyTorch)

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

`transpose(1, 2)`.`[batch, seq_len, embed_dim]`变为 `[batch, embed_dim, seq_len]`، چون`nn.Conv1d`به عنوان یک محور متوسط به عنوان یک مسیر به نمایش گذاشته می شود.

### 步骤 2:LSTM 分类器(LSTM طبقه بندی کننده)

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

در تمام مجموعه ها، حداکثر جمع بندی به جای گرفتن حالت نهایی انجام می شود. در وظایف طبقه بندی، بیشترین جمع بندی معمولاً تنها از گرفتن حالت پنهان نهایی پیروز می شود، زیرا اطلاعات در پایان مجموعه های طولانی معمولاً حالت نهایی را هدایت می کنند.

### 步骤 3:梯度消失演示与直觉 (در نمایش نمودار انحلال انحلال)

没有门控的普通RNN 无法学习长距离依赖――考虑一个玩具任务:预测词元 `A`آیا در هر نقطه ای در ترتیب وجود داشته باشد؟`A`در موقعیت 1،序列 دارای 100 کلمه است، درجه خسارت باید به عقب از 99 بار چرخه وزن ضرب فافی عبور کند.

```python
def vanishing_gradient_sim(seq_len, recurrent_weight=0.9):
    import math
    return math.pow(recurrent_weight, seq_len)


# At weight=0.9 over 100 steps:
#   0.9 ^ 100 ≈ 2.7e-5
# The gradient from step 100 to step 1 is effectively zero.
```

LSTM 通过**细胞状态（Cell state）**解决它: حالت سلول در سراسر شبکه، تعامل عمدتا برای افزایش است. 遗忘门会乘性缩小它,但梯度 هنوز هم در این条快速通道传播.

### مرحله 4: چرا هنوز کافي نبود؟

در حال استفاده از LSTM، هنوز سه مشکل وجود دارد.

1. **顺序瓶颈（Sequential bottleneck）。**در طول 1000 از ترتیب آموزش RNN، نیاز به 1000 از مراحل پیش رو و برعکس، نمی تواند در طول زمان و حرکت باشد.
2. **编码器–解码器中的定长上下文向量（Fixed-size context vector）。**解码器 فقط می تواند مشاهده کند که کدگر تمام حالت پنهان بعد از ورود را فشرده می کند،长输入会丢失细节――第09 课直接讨论它――
3. **远距离依赖的准确率上限（Distant-dependency accuracy ceiling）。**LSTM 胜过普通RNN, اما عبور از 200+ قدم انتقال اطلاعات مشخص هنوز دشوار است.

توجه به حل این سه مشکل، ترانسفارمر کاملاً از چرخه خارج شده است.

## 实际应用(استفاده کنید)

پایتورچ`nn.LSTM``nn.GRU`و`nn.Conv1d`已可用于生产, training代码是常规写法──

آغوش دادن چهره  ارائه می شود به عنوان ورودی ورودی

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

- **边缘或设备端推理（Edge / on-device inference）。**配合 GloVe 嵌入的 TextCNN 比变压器 小 10-100 倍――如果部署目标是手机,就用这个套技术──
- **流式或在线分类（Streaming / online classification）。**RNN یک بار پردازش یک کلمه، ترانسفارمر 则需要完整序列──对于实时到来的文本,LSTM 仍然胜出──
- **小型基线模型（Tiny models for baselines）。**در ماموریت جدید، با استفاده از CPU، پنج دقیقه تمرین یک متن CNN
- **少数据序列标注（Sequence labeling with limited data）。**برای 1k-10k 条标注句子,BiLSTM-CRF ((第 06 课) هنوز در تولید درجه NER 架构。

همه چيز ديگه به ترانسفورمور رسيده

## 交付成果(باده اش)

保存为 `outputs/prompt-text-encoder-picker.md`:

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

## تمرینات

1. **简单。**در خود ساخت سه دسته بازی ها در مجموعه داده ها آموزش TextCNN。验证波器宽度组合(2、3、4) 平均 F1 优于单一宽度(3)。
2. **中等。**برای LSTM 分类器实现最大池化、平均值池化 (平均积分) و آخرین حالت池化 (最后状态池化) ، در مجموعه داده های کوچک مقایسه کنید، ثبت کنید که چه نوع پیروزی و پیشنهادات وجود دارد.
3. **困难。**结合第06课与本课,构建 BiLSTM-CRF NER标记器,在 CoNLL-2003 上训――与第06课的纯CRF基线及BERT 微调比较,报告训练时间、内存和F1――

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 文本卷积网络（TextCNN） | 文本用 CNN | 在词嵌入上组合一维卷积并做全局最大池化，Kim（2014）。 |
| 循环神经网络（RNN） | 循环网络 | 每个时间步更新隐藏状态：`h_t = f(W x_t + U h_{t-1})`。 |
| 长短期记忆网络（LSTM） | 门控 RNN | 加入输入门、遗忘门、输出门及细胞状态，能在长序列上稳定训练。 |
| 门控循环单元（GRU） | 简化 LSTM | 使用两个门而不是三个，准确率相近，参数更少。 |
| 双向（Bidirectional） | 两个方向 | 拼接正向与反向 RNN，每个词元都能看到两侧上下文。 |
| 梯度消失（Vanishing gradient） | 训练信号消失 | 普通 RNN 中反复乘以小于 1 的权重，使早期步骤的梯度接近零。 |

## 延伸阅读( ادامه مطلب)

- [Kim, Y.（2014）：用于句子分类的卷积神经网络（Convolutional Neural Networks for Sentence Classification）](https://arxiv.org/abs/1408.5882): متنCNN 论文,八页,易读。
- [Hochreiter, S. 与 Schmidhuber, J.（1997）：长短期记忆（Long Short-Term Memory）](https://www.bioinf.jku.at/publications/older/2604.pdf):LSTM 论文,讲解比预想清楚──
- [Olah, C.（2015）：理解 LSTM 网络（Understanding LSTM Networks）](https://colah.github.io/posts/2015-08-Understanding-LSTMs/)این ها باعث می شوند که LSTM همه درک کنند.
