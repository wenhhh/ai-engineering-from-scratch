# 光学字符识别与文档理解(OCR & 文件理解)

> 光学字符识别是三阶段流水线:检测文本框、识别字符,再组织版面──现代系统会调整这些阶段的顺序,或将它们合并──

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（检测），阶段 7 第 02 课（自注意力）
**Time:** 约 45 分钟

## 学习目标 (学习目标)

- 理经典 OCR 流水线,即检测 -> 识别 -> 版面,以及现代端到端替代方案
- 实现连接时序分类(连接者时间分类,CTC) 损失,用于序列到序列的OCR训练
- 无需训练,使用PaddleOCR或EasyOCR 进行生产文档解析
- 区分 OCR、版面解析和文档理解,为各任务选择正确工具

## 问题问题问题

图像充满文字无处不在:收据,发票,证书,扫描书籍,表单,白板,标牌,截图. 从中提取结构化数据,不仅仅是识别字符,还需要理解这是总金额,是最有价值的视觉应用问题之一.

这个领域分为三个技能层次:

1. **光学字符识别本身（Optical Character Recognition，OCR）**文本将像素转为文本.
2. **版面解析（Layout parsing）**标题,正文,表格,页面
3. **文档理解（Document understanding）**根据版面提取结构化字段,例如发票_总额 = 42.50美元。

每个层面都有经典和现代方法,而我想要的图像中的文字和我想要的收益总额之间的差距比大多数团队意识到更大.

## 概念:概念

### 经典流水线 (经典管道)

```mermaid
flowchart LR
    IMG["图像"] --> DET["文本检测<br/>(DB, EAST, CRAFT)"]
    DET --> BOX["词 / 行<br/>边界框"]
    BOX --> CROP["裁剪各区域"]
    CROP --> REC["识别<br/>(CRNN + CTC)"]
    REC --> TXT["文本字符串"]
    TXT --> LAY["版面<br/>排序"]
    LAY --> OUT["按阅读顺序排列的文本"]

    style DET fill:#dbeafe,stroke:#2563eb
    style REC fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

- **文本检测（Text detection）**产生逐行或逐词四边形.
- **识别（Recognition）**将各区域剪为固定高度,通过卷积神经网络 (Convolutional Neural Network,CNN) 双向长期短期记忆网络 (BiLSTM) 与CTC产生字符序列.
- **版面（Layout）**重建阅读序列──拉丁文字通常从上到下,从左到右,阿拉伯文和日文则有不同──

### 一段话理解CTC(CTC在一个段落中)

通过固定长度特征图产生可变长度序列――CTC(Graves等,2006) 允许在没有字符级对齐的条件下训练――模型在每个时间步骤输出表表表表加空白符上的分布;CTC 损失对所有在合并重复项的对齐进行边缘化――移除空白符后能恢复原目标文本的对齐――

```
原始输出： "h h h _ _ e e l l _ l l o _ _"
合并重复项并移除空白符后： "hello"
```

转变循环神经网络 (CRNN) 在2015年取得成功,到2026年仍将用于训练大多数生产OCR模型.

### 现代端到端模型 (现代端到端模型)

- **Donut**视觉变压器,ViT编码器加文本解码器,读取图像后直接输出JSON,没有文本检测器,也没有版面模块──
- **TrOCR**转码器,用于行级OCR
- **Qwen-VL-OCR / InternVL**针对OCR 任务微调的完整视觉语言模型,在2026年复杂文档上准确率最佳.
- **PaddleOCR**作为成熟的生产工具,仍是开源主力.

端到端模型需要更多的数据和计算,但避免多阶段流水线的错误积累.

### 版面解析(布局解析)

对于结构化文档,运行版面模型 (或在DocLayNet 数据集上训练的检测器),为各区域标签标题,段落,插图,表格,脚注.阅读顺序就变为按版面顺序遍历区域并拼接──

表单使用**键值提取（Key-Value Extraction）**模型,视觉丰富文档用甜甜点,普通扫描件用布局LMv3──它们接收图像、检测文本与位置,预测结构化键值对──

### 评估指标 (评估指标)

- **字符错误率（Character Error Rate，CER）**文斯坦 距离分为参考文本长度,越低越好――生产目标是干净扫描件的2%――
- **词错误率（Word Error Rate，WER）**虽然它是单词的,但它是单词的.
- **结构化字段 F1**用于关键值任务,衡量`{invoice_total: 42.50}`是否正确出现.
- **JSON 编辑距离（Edit distance on JSON）**为了端到端文档解析;Donut 论文引入归一化树编辑距离(规范化树编辑距离) ⋅

```figure
cv3-ctc-collapse
```

## 动手构建(建造它)

### 第1步:CTC 损失与贪心解码器(第一步:CTC 损失 +贪解码器)

```python
import torch
import torch.nn as nn
import torch.nn.functional as F


def ctc_loss(log_probs, targets, input_lengths, target_lengths, blank=0):
    """
    log_probs:      (T, N, C) log-softmax over vocab including blank at index 0
    targets:        (N, S) int targets (no blanks)
    input_lengths:  (N,) per-sample time steps used
    target_lengths: (N,) per-sample target length
    """
    return F.ctc_loss(log_probs, targets, input_lengths, target_lengths,
                      blank=blank, reduction="mean", zero_infinity=True)


def greedy_ctc_decode(log_probs, blank=0):
    """
    log_probs: (T, N, C) log-softmax
    returns: list of index sequences (blanks removed, repeats merged)
    """
    preds = log_probs.argmax(dim=-1).transpose(0, 1).cpu().tolist()
    out = []
    for seq in preds:
        decoded = []
        prev = None
        for idx in seq:
            if idx != prev and idx != blank:
                decoded.append(idx)
            prev = idx
        out.append(decoded)
    return out
```

`F.ctc_loss`在可用时使用高效CuDNN 实现──贪心解码器──贪心解码器──贪心解码器──比束搜索──梁搜索──简单,CER 差距通常不超过1%──

### 第2步:微型CRNN识别器(步骤2:小CRNN识别器)

为了行 OCR 的最小 CNN 加 BiLSTM.

```python
class TinyCRNN(nn.Module):
    def __init__(self, vocab_size=40, hidden=128, feat=32):
        super().__init__()
        self.cnn = nn.Sequential(
            nn.Conv2d(1, feat, 3, 1, 1), nn.BatchNorm2d(feat), nn.ReLU(inplace=True),
            nn.MaxPool2d(2),
            nn.Conv2d(feat, feat * 2, 3, 1, 1), nn.BatchNorm2d(feat * 2), nn.ReLU(inplace=True),
            nn.MaxPool2d(2),
            nn.Conv2d(feat * 2, feat * 4, 3, 1, 1), nn.BatchNorm2d(feat * 4), nn.ReLU(inplace=True),
            nn.MaxPool2d((2, 1)),
            nn.Conv2d(feat * 4, feat * 4, 3, 1, 1), nn.BatchNorm2d(feat * 4), nn.ReLU(inplace=True),
            nn.MaxPool2d((2, 1)),
        )
        self.rnn = nn.LSTM(feat * 4, hidden, bidirectional=True, batch_first=True)
        self.head = nn.Linear(hidden * 2, vocab_size)

    def forward(self, x):
        # x: (N, 1, H, W)
        f = self.cnn(x)                # (N, C, H', W')
        f = f.mean(dim=2).transpose(1, 2)  # (N, W', C)
        h, _ = self.rnn(f)
        return F.log_softmax(self.head(h).transpose(0, 1), dim=-1)  # (W', N, vocab)
```

输入高度固定,CNN 通过最大池化将降至1.宽度就是CTC的时间维度.

### 第3步:合成OCR(第三步:合成OCR)

生成白底黑字符串,用于端到端冒烟测试. 每个字符变成一列六条横,使用二进制编码其在词汇表中的索引.图像必须携带字符身份信息:如果每个字符都是相同的空白方块,模型就无法区分.`a`和 `x`损失也会停滞.

```python
import numpy as np

GLYPHS = "0123456789abcdefghijklmnopqrstuvwxyz"

def synthetic_line(text, height=32, char_width=16):
    W = char_width * len(text)
    img = np.ones((height, W), dtype=np.float32)
    for i, c in enumerate(text):
        x = i * char_width
        code = GLYPHS.find(c) + 1
        for bit in range(6):
            if code >> bit & 1:
                y = 4 + 4 * bit
                img[y:y + 3, x + 2:x + char_width - 2] = 0.0
    return img


def build_batch(strings, vocab):
    H = 32
    W = 16 * max(len(s) for s in strings)
    imgs = np.ones((len(strings), 1, H, W), dtype=np.float32)
    target_lengths = []
    targets = []
    for i, s in enumerate(strings):
        imgs[i, 0, :, :16 * len(s)] = synthetic_line(s)
        ids = [vocab.index(c) for c in s]
        targets.extend(ids)
        target_lengths.append(len(ids))
    return torch.from_numpy(imgs), torch.tensor(targets), torch.tensor(target_lengths)


vocab = ["_"] + list("0123456789abcdefghijklmnopqrstuvwxyz")
imgs, targets, lengths = build_batch(["hello", "world"], vocab)
print(f"images: {imgs.shape}   targets: {targets.shape}   lengths: {lengths.tolist()}")
```

实际的OCR数据集也会增加字体,噪音,旋转,模糊和颜色.

### 第4步:训练概要 (步骤4:训练草图)

```python
model = TinyCRNN(vocab_size=len(vocab))
opt = torch.optim.Adam(model.parameters(), lr=1e-3)

for step in range(400):
    strings = ["abc" + str(step % 10)] * 4 + ["xyz" + str((step + 1) % 10)] * 4
    imgs, targets, target_lens = build_batch(strings, vocab)
    log_probs = model(imgs)  # (W', 8, vocab)
    input_lens = torch.full((8,), log_probs.size(0), dtype=torch.long)
    loss = ctc_loss(log_probs, targets, input_lens, target_lens, blank=0)
    opt.zero_grad(); loss.backward(); opt.step()
```

在这个简单的合成数据上,损失应从两个位数降低到0.3个.`code/main.py`在自己的字符串集上运行相同的循环,然后解码三个测试字符串.

## 实际使用(使用它)

三条生产路径:

- **PaddleOCR**语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言: 语言:`paddleocr.PaddleOCR(lang="en").ocr(image_path)`,我知道.
- **EasyOCR**语:原生 Python、多语言、PyTorch 主干──
- **Tesseract**经典方法; 在模型难以处理旧扫描文档时仍然有用.

端到端文档解析可使用甜甜点或视觉语言模型:

```python
from transformers import DonutProcessor, VisionEncoderDecoderModel

processor = DonutProcessor.from_pretrained("naver-clova-ix/donut-base-finetuned-cord-v2")
model = VisionEncoderDecoderModel.from_pretrained("naver-clova-ix/donut-base-finetuned-cord-v2")
```

对于任何文件,或需要推理的OCR,Qwen-VL-OCR,这种VLM是当前默认选择.

## 交付成果(发送它)

本课产出:

- `outputs/prompt-ocr-stack-picker.md`根据文档类型,语言和结构选择Tesseract / PaddleOCR / Donut / VLM-OCR 的提示词.
- `outputs/skill-ctc-decoder.md`编辑:从零编写贪心与束搜索CTC解码器的技能,包括长度归结.

## 练习(练习)

1. **（简单）**使用随机5位数字字符串训练 微CRNN500步,报告留出集 CER──
2. **（中等）**用束搜索替代贪心解码,beam_width=5――报告 CER差值――哪些输入上束搜索更好?
3. **（困难）**对于20张收据使用PaddleOCR,提取商品明细,将将 {item_name, price}对人工标注真值进行比较并计算 F1──

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 光学字符识别（OCR） | “从像素到文字” | 将图像区域转为字符序列 |
| 连接时序分类（CTC） | “无需对齐的损失” | 没有逐时间步标签也能训练序列模型的损失，对对齐进行边缘化 |
| 卷积循环神经网络（CRNN） | “经典 OCR 模型” | 卷积特征提取器加 BiLSTM 加 CTC，2015 年的基线至今仍用于生产 |
| Donut | “端到端 OCR” | ViT 编码器加文本解码器，直接从图像输出 JSON |
| 版面解析（Layout parsing） | “寻找区域” | 检测并标注文档中的标题、表格、插图、段落区域 |
| 阅读顺序（Reading order） | “文本序列” | 将识别区域排列成句子的顺序，拉丁文字简单，混合版面复杂 |
| 字符 / 词错误率（CER / WER） | “错误率” | 在字符或词粒度上计算 Levenshtein 距离除以参考长度 |
| 视觉语言模型 OCR（VLM-OCR） | “会阅读的大语言模型” | 为 OCR 任务训练或提示的视觉语言模型，在复杂文档上达到当前最优水平 |

## 延伸阅读(进一步阅读)

- [CRNN（Shi 等，2015）](https://arxiv.org/abs/1507.05717)编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑:
- [CTC（Graves 等，2006）](https://www.cs.toronto.edu/~graves/icml_2006.pdf)文章包含密集的算法思想
- [Donut（Kim 等，2022）](https://arxiv.org/abs/2111.15664)无需OCR 的文档理解变压器
- [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR)开源生产OCR技术
