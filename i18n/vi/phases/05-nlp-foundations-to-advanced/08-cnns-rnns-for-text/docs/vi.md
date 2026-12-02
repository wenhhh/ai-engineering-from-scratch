# 用文本的CNN与RNN(CNN và RNN cho văn bản)

> 卷积学习 n 元词组, vòng lưu trữ ký ức── cả hai đều được thay thế bởi sự chú ý, nhưng vẫn có giá trị trên các phần cứng bị hạn chế──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 11（PyTorch 入门，PyTorch Intro），阶段 5 · 03（词嵌入，Word Embeddings），阶段 4 · 02（从零实现卷积，Convolutions from Scratch）
**Time:** ~75 分钟

## 问题(Vấn đề)

TF-IDF và Word2Vec sinh thành 平向量 của các từ ngữ.`dog bites man`Với`man bites dog`Nhưng từ có lúc chính là tín hiệu của nó.

Transformer xuất hiện trước, hai loại cấu trúc đã điền vào khoảng trống này.

**文本卷积网络（TextCNN）。**Đối với các từ nhúng chuỗi thực hiện một chiều卷积. 波器 có chiều rộng 3 là một bộ kiểm tra từ có thể học được, bao gồm ba từ và xuất ra một số lượng phân số.

**循环网络（Recurrent nets，RNN、LSTM、GRU）。**Mỗi lần xử lý một từ,维护将信息向前传递的隐藏状态 (khất giấu trạng thái) ⋅按序执行、有记忆、支持灵活输入长度──它们在2014至2017年主导序列建模,随后注意力(注意力)出现──

Bài này thực hiện hai điều này, giải thích lại những thất bại đã thúc đẩy cơ chế chú ý.

## 概念(The Concept)

**TextCNN**(Kim,2014):先将词元嵌入,宽度为 `k`                                                                                                                                                                                                                                                              `k`元嵌入组上滑,生成特征图 (Feature map) ⋅ đối với các đặc điểm图 (Feature map) ⋅ đối với các đặc điểm图 (Feature map) ⋅ đối với các đặc điểm图 (Feature map) ⋅ đối với các đặc điểm图 (Feature map) ⋅ đối với các đặc điểm图 (Feature map) ⋅ đối với các đặc điểm图 (Feature map) ⋅ đối với các đặc điểm图 (Feature map) ⋅ đối với các đặc điểm图 (Feature map) ⋅ đối với các đặc điểm图 (Feature map) ⋅ đối với các đặc điểm图 (Feature map) ⋅ đối với các đặc điểm图 (Feature map) ⋅ đối với các đặc điểm图 (Feature map) ⋅ đối với các đặc điểm (Feature map) ⋅

Sự hiệu quả của nó nằm trong: 波器就是可学习的 n 元词组──最大池化具有位置不变性,所以不好出现现在评论开头或中间,都会激活相同的特征──三种宽度、每种100个波器,便得到300个学习到的 n 元词组检测器──训练可并行,没有顺序依赖──

**循环神经网络（RNN）。**Mỗi bước trong thời gian.`t`, tình trạng ẩn`h_t = f(W * x_t + U * h_{t-1} + b)` 跨时间共享 `W``U``b`ᅳ时刻 `T`Tình trạng ẩn là tổng kết của toàn bộ phần trước.`h_1 ... h_T`Làm cho nó trở nên tối đa, có thể lấy giá trị trung bình hoặc trạng thái cuối cùng.

RNN có gradient biến mất (vấn đề).**长短期记忆网络（LSTM）**加入门控, quyết định quên gì, lưu trữ gì,输出 gì, làm cho trình độ dài ổn định hơn.**门控循环单元（GRU）**Lần đầu tiên, các phân tích được phân tích là:

**双向 RNN（Bidirectional RNN）**正向运行一个RNN,反向运行另一个,再拼接隐藏状态──每个词元表示都能看到左右两侧上下文,这对标注任务至关重要──

```figure
rnn-unroll
```

## 动手实现(Construit It)

### 步骤 1: sử dụng PyTorch 实现 TextCNN(TextCNN trong PyTorch)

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

`transpose(1, 2)`sẽ`[batch, seq_len, embed_dim]`变为 `[batch, embed_dim, seq_len]`Vì`nn.Conv1d`Để phân tích giữa trục như đường dẫn.

### 步骤 2:LSTM 分类器(LSTM phân loại)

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

Trong các nhiệm vụ phân loại, sự tập trung lớn nhất thường chỉ thắng trong trạng thái ẩn cuối cùng, vì thông tin cuối cùng của chuỗi dài thường dẫn đến trạng thái cuối cùng.

### 步骤 3: 梯度消失演示与直觉(The biến mất gradient demo)

Không có kiểm soát trong RNN bình thường không thể học được từ xa phụ thuộc.`A`Có phải trong chuỗi bất kỳ vị trí xuất hiện `A`Ở vị trí 1, chuỗi có 100 từ, mất thang độ cần phải đi ngược lại 99 lần vòng trọng lượng gấp đôi.

```python
def vanishing_gradient_sim(seq_len, recurrent_weight=0.9):
    import math
    return math.pow(recurrent_weight, seq_len)


# At weight=0.9 over 100 steps:
#   0.9 ^ 100 ≈ 2.7e-5
# The gradient from step 100 to step 1 is effectively zero.
```

LSTM  thông qua**细胞状态（Cell state）**Giải quyết nó: trạng thái tế bào xuyên qua mạng, giao tiếp chủ yếu là tăng cường. Nhưng độ vẫn có thể dọc theo đường truyền nhanh.

### 步骤 4: Tại sao vẫn chưa đủ

Ngay cả khi sử dụng LSTM, vẫn còn ba vấn đề.

1. **顺序瓶颈（Sequential bottleneck）。**Trong chuỗi dài 1000, tập RNN, cần 1000 chuỗi bước tiến ngược, không thể vượt qua thời gian và bước đi.
2. **编码器–解码器中的定长上下文向量（Fixed-size context vector）。**解码器 chỉ có thể nhìn thấy 编码器 bị nén toàn bộ nhập sau khi nhập trong trạng thái ẩn cuối cùng,长输入会丢失细节.
3. **远距离依赖的准确率上限（Distant-dependency accuracy ceiling）。**LSTM 胜过普通RNN, nhưng vượt qua 200+ bước truyền tải thông tin cụ thể vẫn còn khó khăn.

chú ý giải quyết ba vấn đề này, Transformer hoàn toàn loại bỏ vòng lặp.

## 实际应用( Sử dụng nó)

PyTorch của `nn.LSTM``nn.GRU`和 `nn.Conv1d`已可用于生产, training代码 là quy tắc viết văn học.

Hugging Face 提供可作为输入层接入的预训嵌入:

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

- **边缘或设备端推理（Edge / on-device inference）。**配合 GloVe 嵌入式 TextCNN 比变压器 小 10-100倍──如果部署目标是手机,就用这个套技术──
- **流式或在线分类（Streaming / online classification）。**RNN một lần xử lý một từ, Transformer 则 cần toàn bộ chuỗi.
- **小型基线模型（Tiny models for baselines）。**Trong nhiệm vụ mới, nhanh chóng phát triển, sử dụng CPU 五分钟训练一个 TextCNN.
- **少数据序列标注（Sequence labeling with limited data）。**Đối với 1k-10k 条标注句子,BiLSTM-CRF ((第 06 课) vẫn là sản xuất cấp NER 架构。

其他情况都交给变压器──

## 交付成果(Ship It)

保存为 `outputs/prompt-text-encoder-picker.md`- Có thể là:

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

## 练习(Các bài tập)

1. **简单。**Trong tập dữ liệu tập thể tự xây dựng 3 loại đồ chơi trên tập thể đào tạo TextCNN。验证波器宽度组合(2、3、4) 平均 F1 优于单一宽度(3)。
2. **中等。**Để LSTM phân loại để đạt được quy mô lớn nhất ≈ trung bình quy mô (~ trung bình quy mô) và cuối cùng quy mô trạng thái (~ cuối cùng quy mô) ≈ cuối cùng quy mô trạng thái (~ cuối cùng quy mô) ≈
3. **困难。**Kết hợp với bài học thứ 06 课与本课, xây dựng BiLSTM-CRF NER 标标, trong CoNLL-2003 上训――与第 06 课的纯CRF基线及BERT 微调比较,报告训练时间、内存和F1――

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 文本卷积网络（TextCNN） | 文本用 CNN | 在词嵌入上组合一维卷积并做全局最大池化，Kim（2014）。 |
| 循环神经网络（RNN） | 循环网络 | 每个时间步更新隐藏状态：`h_t = f(W x_t + U h_{t-1})`。 |
| 长短期记忆网络（LSTM） | 门控 RNN | 加入输入门、遗忘门、输出门及细胞状态，能在长序列上稳定训练。 |
| 门控循环单元（GRU） | 简化 LSTM | 使用两个门而不是三个，准确率相近，参数更少。 |
| 双向（Bidirectional） | 两个方向 | 拼接正向与反向 RNN，每个词元都能看到两侧上下文。 |
| 梯度消失（Vanishing gradient） | 训练信号消失 | 普通 RNN 中反复乘以小于 1 的权重，使早期步骤的梯度接近零。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Kim, Y.（2014）：用于句子分类的卷积神经网络（Convolutional Neural Networks for Sentence Classification）](https://arxiv.org/abs/1408.5882):TextCNN 论文,八页,易读。
- [Hochreiter, S. 与 Schmidhuber, J.（1997）：长短期记忆（Long Short-Term Memory）](https://www.bioinf.jku.at/publications/older/2604.pdf):LSTM 论文,讲解比预想清楚──
- [Olah, C.（2015）：理解 LSTM 网络（Understanding LSTM Networks）](https://colah.github.io/posts/2015-08-Understanding-LSTMs/)Những hình ảnh này làm cho LSTM trở nên dễ hiểu cho mọi người.
