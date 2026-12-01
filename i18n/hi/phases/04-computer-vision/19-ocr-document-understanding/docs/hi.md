# 光学字符识别与文档理解(OCR & Document Understanding)

> प्रकाश शास्त्र में वर्ण पहचान तीन चरणों में होती हैः परीक्षण पाठ बॉक्स, पहचान अक्षर, पुनः संगठित संस्करण, आधुनिक प्रणाली इन चरणों के क्रम को समायोजित करेगी, या उन्हें एक साथ संरेखित करेगी।

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（检测），阶段 7 第 02 课（自注意力）
**Time:** 约 45 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 理经典 OCR 流水线,即检测 -> 识别 -> 版面,以及现代端到端替代方案 डोनट、क्वेन-वीएल-ओसीआर
- 实现连接时序分类(Connectionist Temporal Classification,CTC) हानि, क्रम से क्रम तक के लिए उपयोग की जाती है OCR प्रशिक्षण
- 无需训练,PaddleOCR या EasyOCR का उपयोग करके 进行生产文档解析
- 区分 OCR、版面解析和文档理解, प्रत्येक कार्य के लिए सही उपकरण चुनें

## 问题(प्रश्न)

ʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔʔ

यह क्षेत्र तीन कौशल स्तरों में विभाजित हैः

1. **光学字符识别本身（Optical Character Recognition，OCR）**:将像素转为文本──
2. **版面解析（Layout parsing）**:将 OCR 输出归归区,例如标题、正文、表格、页眉。
3. **文档理解（Document understanding）**: संस्करण के अनुसार इंवाइस_कुल = $42.50。

प्रत्येक स्तर पर क्लासिक और आधुनिक तरीके हैं, और चित्र में शब्द और इस राशि के कुल राशि के बीच अंतर, अधिकांश टीमों की तुलना में अधिक है।

## 概念(कन्सेप्ट)

### 经典流水线(शास्त्रीय पाइपलाइन)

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

- **文本检测（Text detection）**产生逐行或逐词四边形──
- **识别（Recognition）**विभिन्न क्षेत्रों को एक निश्चित ऊंचाई पर काटने के लिए, क्रॉल सेक्शन न्यूरल नेटवर्क (CNN)  द्वि-दिशात्मक दीर्घकालिक लघुकालिक स्मृति नेटवर्क (BiLSTM) और सीटीसी  उत्पन्न करें 字符序列
- **版面（Layout）**पुनःनिर्माणपढ़ना क्रम── लैटिन अक्षर आमतौर पर ऊपर से नीचे तक, बाएं से दाएं तक भिन्न होते हैं।

### 一段话理解 CTC(CTC एक पैराग्राफ में)

OCR  पहचान स्थिर लंबाई विशेषता चित्र से परिवर्तनीय लंबाई अनुक्रम उत्पन्न करना──CTC(Graves आदि,2006) बिना अक्षर वर्ग के बराबर की स्थिति में प्रशिक्षण की अनुमति देता है── मॉडल प्रत्येक समय चरण में शब्द आउटपुट पर अभिव्यक्ति जोड़ें रिक्त符 पर वितरण;CTC  हानि सभी में संयुक्त और पुनः पुनः पुनः प्राप्ति के लिए ∞

```
原始输出： "h h h _ _ e e l l _ l l o _ _"
合并重复项并移除空白符后： "hello"
```

सीटीसी (CTC) ने 2015 में सफलता हासिल की और 2026 तक अधिकांश ओसीआर मॉडल का प्रशिक्षण करने के लिए उपयोग किया जाएगा।

### 现代端到端模型 (आधुनिक अंत-से-अंत मॉडल)

- **Donut**(Kim 等,2022): विज़न ट्रांसफार्मर(विज़न ट्रांसफार्मर,ViT)编码器加文本解码器,读取图像后直接输出 JSON,没有文本检测器,也没有版面模块──
- **TrOCR**:ViT加 ट्रांसफार्मर 解码器, उपयोग में आता है
- **Qwen-VL-OCR / InternVL**: ओसीआर कार्य सूक्ष्म调 के लिए पूर्ण विडियो भाषा मॉडल, 2026 में जटिल दस्तावेजों पर सटीकता दर सबसे अच्छा है।
- **PaddleOCR**:将经典 DB加 CRNN 流水线封装为成熟生产工具, अभी भी खुला स्रोत मुख्य शक्ति है

端到端模型 को अधिक डेटा और गणना की आवश्यकता होती है, लेकिन कई चरणों के प्रवाह लाइन की त्रुटि संचय से बचें।

### 版面解析(लेआउट पार्सिंग)

对于结构化文档,运行版面模型(LayoutLMv3, या DocLayNet 数据集上训练的检测器), प्रत्येक क्षेत्र के लिए टाइटल,段落,插图,表格,脚注――阅读顺序就变为按版面顺序遍历区域并拼接──

表单使用**键值提取（Key-Value Extraction）**模型,视觉丰富文档用唐nut,普通扫描件用 LayoutLMv3──它们接收图像、检测文本与位置,预测结构化键值对──

### 评估指标(मूल्यांकन माप)

- **字符错误率（Character Error Rate，CER）**: लेवेंशटाइन  दूरी से अलग करने के लिए संदर्भ पाठ लंबाई, कम से कम से बेहतर 
- **词错误率（Word Error Rate，WER）**: समान गणना, लेकिन以词为单位──
- **结构化字段 F1**: कुंजी मूल्य कार्य के लिए, माप `{invoice_total: 42.50}`                                                                                                                                                                                                                                                              
- **JSON 编辑距离（Edit distance on JSON）**: उपयोग में लिए端到端文档解析;Donut 论文引入归一化树编辑距离(Normalised Tree Edit Distance) 👇

```figure
cv3-ctc-collapse
```

## 动手构建(इसे बनाएं)

### 第 1 步:CTC 损失与贪心解码器(चरण 1:CTC हानि + लोभी डिकोडर)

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

`F.ctc_loss`में उपलब्ध समय उपयोग उच्च कुशल CuDNN 实现──贪心解码器(贪心解码器)比束搜索(Beam Search) सरल,CER 差距通常不超过1%──

### 第 2 步:微型 CRNN 识别器(चरण 2: लघु CRNN पहचानकर्ता)

ओसीआर के न्यूनतम सीएनएन के साथ BiLSTM के साथ चलाने के लिए उपयोग किया जाता है।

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

输入高度固定,CNN 通过最大池化将高度降至1――宽度就是 CTC 的时间维度――

### 第 3 步: सिंथेटिक ओसीआर(चरण 3: सिंथेटिक ओसीआर)

生成白底黑字符串,用于端到端冒烟测试── प्रत्येक अक्षर एक列六条横,二进制编码其在词汇表中的索引──图像必须携带字符身份信息: यदि प्रत्येक अक्षर एक ही रिक्त वर्ग है, तो मॉडल में भेद नहीं किया जा सकता`a`和 `x`, हानि भी रुक जाएगी.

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

वास्तविक ओसीआर डेटासेट भी बढ़ेगा टाइप, शोर, घूर्णन, अदृश्यता और रंगों में।

### 第 4 步: प्रशिक्षण概要(चरण 4: प्रशिक्षण स्केच)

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

इस सरल संश्लेषण डेटा में, हानि 400 चरणों में दो अंकों से घटकर लगभग 0.3 हो सकती है।`code/main.py`अपने स्वयं के वर्णमाला पर चलना एक ही चक्र, फिर तीन परीक्षण वर्णमाला को हल करना

## 实际使用(इसे उपयोग करें)

三条 उत्पादन मार्ग:

- **PaddleOCR**: परिपक्व、快速、多语言──一行使用:`paddleocr.PaddleOCR(lang="en").ocr(image_path)`
- **EasyOCR**:原生 पायथन、多语言、पायटॉर्च 主干──
- **Tesseract**: क्लासिक विधि; पुराने स्कैनिंग दस्तावेजों को संभालने में मुश्किल मॉडल में अभी भी उपयोगी है।

端到端文档解析可使用 डोनेट या视觉语言模型(Vision-Language Model,VLM):

```python
from transformers import DonutProcessor, VisionEncoderDecoderModel

processor = DonutProcessor.from_pretrained("naver-clova-ix/donut-base-finetuned-cord-v2")
model = VisionEncoderDecoderModel.from_pretrained("naver-clova-ix/donut-base-finetuned-cord-v2")
```

 संरचना पुनः प्राप्ति हेतु 发票与表单,微调 Donut── किसी भी दस्तावेज के लिए, या किसी भी OCR, Qwen-VL-OCR के लिए, इस प्रकार का VLM वर्तमान में एक आदर्श विकल्प है──

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-ocr-stack-picker.md`: According to文档类型、语言和结构选择 टेसरैक्ट / पैडलओसीआर / डोनट / वीएलएम-ओसीआर के सुझाव शब्द。
- `outputs/skill-ctc-decoder.md`: शून्य से लेखन लालच और झुकाव खोज सीटीसी 解码器 के कौशल, जिसमें लंबाई को एकीकरण शामिल है

## 练习(अनुশীলन)

1. **（简单）**प्रयोग随机 5 位数字字符串训练 TinyCRNN 500 步, रिपोर्ट留出集 CER──
2. **（中等）**प्रयोग束 खोज विकल्प व्यास,beam_width=5। रिपोर्ट CER 差值── कौन सा इनपुट束 खोज बेहतर है?
3. **（困难）**20 张收据使用PaddleOCR,提取商品明细,将 {item_name, price}对人工标注真值比较并计算 F1──

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [CRNN（Shi 等，2015）](https://arxiv.org/abs/1507.05717)मूलः CNN+RNN+CTC 架构
- [CTC（Graves 等，2006）](https://www.cs.toronto.edu/~graves/icml_2006.pdf): मूल सीटीसी 论文,包含密集的算法思想
- [Donut（Kim 等，2022）](https://arxiv.org/abs/2111.15664): बिना जरूरत ओसीआर का दस्तावेज समझें ट्रांसफार्मर
- [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR): ओपन सोर्स प्रोडक्शन ओसीआर  तकनीक
