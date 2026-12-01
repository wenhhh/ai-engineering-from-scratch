# تستخدم على متن CNN مع RNN ((CNN و RNN للنص)

> 卷积学习 n 元词组,循环保存记忆── كلتا من هذه الاهتمام تم استبدالها، ولكن لا يزال هناك قيمة على الأجهزة المحدودة──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 11（PyTorch 入门，PyTorch Intro），阶段 5 · 03（词嵌入，Word Embeddings），阶段 4 · 02（从零实现卷积，Convolutions from Scratch）
**Time:** ~75 分钟

## مشكلة (المشكلة)

TF-IDF و Word2Vec 生成忽略词序的平向量──`dog bites man`مع`man bites dog`لكن الكلمات الأولى كانت في الواقع إشارة

المتحولات المُنتشرة، تمّ تمديد هذه الفراغات.

**文本卷积网络（TextCNN）。**لتنفيذ تسلسل تعريف كلمة في حجم واحد. جهاز التجميع الثلاثي يُمكن تعلمه. يُمكن تعلمه في ثلاثة أشكال. يُمكن تعريف ثلاثة أشكال.

**循环网络（Recurrent nets，RNN、LSTM、GRU）。**في كل مرة معالجة كلمة واحدة، الحفاظ على المعلومات إلى الأمام تمرّك الحالة الخفية.

هذا الدراسة تطبيقهما، وتوضح ما هي النقصات التي أدت إلى التركيز على التركيز.

## مفهوم (المفهوم)

**TextCNN**(Kim,2014):先将词元嵌入,宽度为 `k`يُمكنك أن تُحاول أن تُحاول أن تُحاول أن تُحاول أن تُحاول أن تُحاول أن تُحاول أن تُحاول`k`元嵌入组上滑,生成特征图(صفحات الخريطة) ―― على الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة المتح الصفحة المحة المقالة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة الصفحة المحة الصفحة الصفحة الصفحة المحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحةحة

فان فعالية الجهاز هو يمكن تعلمه من n 元词组──最大池化具有位置不变性(位置不变性), لذلك 不好出现在评论开头或中间,都会激活相同特征──三种宽度、每种100个波器,便得到300个学习到的 n 元词组检测器──训练可并行,没有顺序依赖──

**循环神经网络（RNN）。**كلّ وقتٍ`t`, حالة مخفية`h_t = f(W * x_t + U * h_{t-1} + b)` عبر الوقت المشترك `W`.`U`.`b`‬ ‫ ‬ ‬`T`الوضع الخفي هو خلاصة كاملة من قبل`h_1 ... h_T`إعداد، تحديد القيمة القصوى أو المتوسط أو الحالة الأخيرة

عادة RNN 有梯度消失 (تختفي تراجيع) مشكلة**长短期记忆网络（LSTM）**加入门控,决定忘了什么,储存什么,输出什么,使长序列梯度更稳定.**门控循环单元（GRU）**تقسيم LSTM إلى بوابتين، والعاملات أقل وأكثر عرضاً.

**双向 RNN（Bidirectional RNN）**正向运行一个RNN,反向运行另一个,再拼接隐藏状态──每个词元表示都能看到左右两侧上下文,这对标注任务至关重要──

```figure
rnn-unroll
```

## 动手实现(بنيها)

### 步骤 1: استخدام PyTorch 实现 TextCNN(TextCNN في PyTorch)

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

`transpose(1, 2)`ستعمل`[batch, seq_len, embed_dim]`变为 `[batch, embed_dim, seq_len]`، لأن`nn.Conv1d`ستعد المحور الوسطى على النطاق.

### 步骤 2:LSTM 分类器(LSTM تصنيف)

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

في المهام المختلفة، غالبًا ما ينجح المجموعة الأكبر في الحصول على الحالة الخفية الأخيرة فقط، لأن المعلومات في نهاية المسلسل الطويل غالباً ما تحكم الحالة الأخيرة.

### 步骤 3:梯度消失演示与直觉 ((مظهر التراجع المتلاشى)

无门控的普通RNN 无法学习长距离依赖――考虑一个玩具任务:预测词元 `A`نعم إذا ظهرت في أي مكان في المرتبة`A`في الموقع 1، الصفحة 100 كلمة، يجب أن يمر التدرج إلى الوراء 99 مرة في الدورة الوزن وزيادة الفاعل.

```python
def vanishing_gradient_sim(seq_len, recurrent_weight=0.9):
    import math
    return math.pow(recurrent_weight, seq_len)


# At weight=0.9 over 100 steps:
#   0.9 ^ 100 ≈ 2.7e-5
# The gradient from step 100 to step 1 is effectively zero.
```

LSTM  من خلال**细胞状态（Cell state）**حل ذلك: حالة الخلية عبر الشبكة، التفاعل بشكل رئيسي لزيادةها. النسخة ستضخمها، ولكن الدرجة لا تزال قابلة للتنقل على هذا الطريق.

### الخطوة 4: لماذا لا يزال غير كافٍ؟

حتى استخدام LSTM، لا يزال هناك ثلاثة مشاكل.

1. **顺序瓶颈（Sequential bottleneck）。**في طول 1000 من سلسلة تدريب RNN، تحتاج 1000 سلسلة من الخطوات الأمامية والعكسية، لا يمكن أن تمر عبر الوقت والمركبة.
2. **编码器–解码器中的定长上下文向量（Fixed-size context vector）。**解码器只能看到编码器压缩整个输入后的最终隐藏状态长输入会丢失细节――第09 课直接讨论它――
3. **远距离依赖的准确率上限（Distant-dependency accuracy ceiling）。**LSTM 胜过普通 RNN, ولكن عبر 200+ 步传递特定信息 لا يزال صعبا.

الانتباه حلها هذه المشاكل الثلاثة، التحول  القضاء على الدورة تماما.

## 实际应用(استعمل ذلك)

بيتورش `nn.LSTM`.`nn.GRU`和 `nn.Conv1d`已可用于生产, training代码是常规写法──

تعاطف الوجه 提供可作为输入层接入的预训嵌入:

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
- **流式或在线分类（Streaming / online classification）。**RNN 一次处理一个词元,Transformer 则需要完整序列──对于实时到来的文本,LSTM 仍然胜出──
- **小型基线模型（Tiny models for baselines）。**في المهمة الجديدة بسرعة، باستخدام CPU 五分钟 تدريب على متنCNN
- **少数据序列标注（Sequence labeling with limited data）。**على 1k-10k 条标注句子,BiLSTM-CRF ((第 06 课) لا يزال في الإنتاج من الدرجة NER 架构──

كل الحالات الأخرى تم تسليمها إلى Transformer.

## 交付成果(شحن ذلك)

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

## 练习(تمارين)

1. **简单。**في مجموعة بيانات التدريب على التجميع الذاتي للعبوتات الثلاثة
2. **中等。**ل LSTM 分类器实现最大池化、平均值池化(Mean-pooling) وآخر حالة池化(آخرى حالة池化) ، في مجموعة بيانات صغيرة مقارنة، سجلت أي نوع من النصر والتقدير سببها.
3. **困难。**结合第 06 课与本课,构建 BiLSTM-CRF NER标记器,在 CoNLL-2003 上训练──与第 06 课的纯CRF基线及BERT 微调比较,报告训练时间、内存和F1──

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 文本卷积网络（TextCNN） | 文本用 CNN | 在词嵌入上组合一维卷积并做全局最大池化，Kim（2014）。 |
| 循环神经网络（RNN） | 循环网络 | 每个时间步更新隐藏状态：`h_t = f(W x_t + U h_{t-1})`。 |
| 长短期记忆网络（LSTM） | 门控 RNN | 加入输入门、遗忘门、输出门及细胞状态，能在长序列上稳定训练。 |
| 门控循环单元（GRU） | 简化 LSTM | 使用两个门而不是三个，准确率相近，参数更少。 |
| 双向（Bidirectional） | 两个方向 | 拼接正向与反向 RNN，每个词元都能看到两侧上下文。 |
| 梯度消失（Vanishing gradient） | 训练信号消失 | 普通 RNN 中反复乘以小于 1 的权重，使早期步骤的梯度接近零。 |

## 延伸阅读(تعالي القراءة)

- [Kim, Y.（2014）：用于句子分类的卷积神经网络（Convolutional Neural Networks for Sentence Classification）](https://arxiv.org/abs/1408.5882):TextCNN 论文,八页,易读──
- [Hochreiter, S. 与 Schmidhuber, J.（1997）：长短期记忆（Long Short-Term Memory）](https://www.bioinf.jku.at/publications/older/2604.pdf):LSTM 论文,讲解比预想清楚──
- [Olah, C.（2015）：理解 LSTM 网络（Understanding LSTM Networks）](https://colah.github.io/posts/2015-08-Understanding-LSTMs/): هذه الرسومات تجعل LSTM  أصبح الجميع يمكن أن يفهمها.
