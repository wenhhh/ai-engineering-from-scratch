# 光学字符识别与文档理解(OCR & Document Understanding)

> Fotonik karakter tanımlaması üç aşama akışıdır: metin çerçevesini incelemek, karakter tanımlamak, yeniden düzenleme yapısı yapmak.

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（检测），阶段 7 第 02 课（自注意力）
**Time:** 约 45 分钟

## 学习目标(Eğitim hedefleri)

- 理经典 OCR 流水线,即检测 -> 识别 -> 版面,以及现代端到端替代方案 Donut、Qwen-VL-OCR
- 实现连接时序分类(Connectionist Temporal Classification,CTC) Kayıp, sıradan sıraya OCR eğitimi için kullanılır
- 无需训练,PaddleOCR veya EasyOCR kullanmak 制作文档解析
- 区分 OCR、版面解析与文档理解,各任务选择正确工具

## 问题(Problem)

充满文字的图像无处不在:收据,发票,证书,扫描书籍,表单,白板,标牌,截图――, sadece karakterleri tanımlamak için değil, yapılandırılmış verilerden elde etmek için, 

Bu alan üç beceri seviyesine ayrılmıştır:

1. **光学字符识别本身（Optical Character Recognition，OCR）**Bu da bir kitap.
2. **版面解析（Layout parsing）**:将 OCR 输出归归区,例如标题、正文、表格、页眉。
3. **文档理解（Document understanding）**Bu nedenle, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak,

Her seviyede klasik ve modern yöntemler vardır. Ama resimdeki yazılar ve bu tabloda elde edilen toplam para arasındaki fark, çoğu ekip fark ettiğinden daha büyüktür.

## 概念(Konsep)

### Klasik boru hattı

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
- **识别（Recognition）**Bölgeyi sabit bir yüksekliğe kesmek, devrimsel sinir ağı (Convolutional Neural Network, CNN) 双向长短期记忆网络 (BiLSTM) ile CTC 字符序列产生)
- **版面（Layout）**重建阅读序列──Latin yazısı genellikle yukarıdan aşağıya, soldan sağa, Arapça ve Japonca arasında farklılıklar vardır──

### Bir paragraf içinde anlamak için CTC

OCR  tanımlama sabit uzunluk özelliklerinden değişen uzunluk serisi oluşturur. CTC(Graves vb., 2006) karakter sınıfı olmayan bir şekilde eğitim yapmalarına izin verir. Model her zaman bir adım üzerinde kelime çıkışı göstermek ek boşluk üzerinde dağılımı; CTC  kaybı tüm birleştirilen tekrarlamalara karşı sınırlandırma yapılır.

```
原始输出： "h h h _ _ e e l l _ l l o _ _"
合并重复项并移除空白符后： "hello"
```

CTC 让卷积循环神经网络 (CTC) 2015 yılında başarılı oldu ve 2026 yılına kadar çoğu OCR modelini üretmek için eğitim için kullanılıyor.

### 现代端到端模型 (Modern uçtan sonuna kadar modelleri)

- **Donut**(Kim 等,2022): Visio Transformer(Vision Transformer,ViT)编码器加文本解码器,读取图像后直接输出 JSON,没有文本检测器,也没有版面模块──
- **TrOCR**:ViT加 Transformer 解码器, kullanılır
- **Qwen-VL-OCR / InternVL**: OCR  görevleri için en iyi doğruluk oranı, 2026                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- **PaddleOCR**:将经典 DB加 CRNN 流水线封装为成熟生产工具,仍是开源主力──

Son model daha fazla veri ve hesaplama gerektiriyor, ancak çok aşamalı akış hatası birikmesini önler.

### 版面解析(Sözleme analizleri)

对于结构化文档,运行版面模型(LayoutLMv3,或在 DocLayNet 数据集上训练的检测器),各区域标签标题、段落、插图、表格、脚注──阅读顺序就变为按版面顺序遍历区域并拼接──

表单使用**键值提取（Key-Value Extraction）**模型,视觉丰富文档用 Donut,普通扫描件用 LayoutLMv3──它们接收图像、检测文本与位置,预测结构化键值对──

### 评估指标(Başlamadan kaynaklanan metrikler)

- **字符错误率（Character Error Rate，CER）**Levenshtein: Referans metin uzunluğu için ayrım mesafesi, daha düşük daha iyi.
- **词错误率（Word Error Rate，WER）**: aynı hesap, ama 词为单位。
- **结构化字段 F1**: Key value görevleri için, ölçmek`{invoice_total: 42.50}`Evet, evet.
- **JSON 编辑距离（Edit distance on JSON）**:用于端到端文档解析;Donut 论文引入归一化树编辑距离(Normalised Tree Edit Distance) 』

```figure
cv3-ctc-collapse
```

## 动手构建(Build It)

### 第 1 步:CTC 损失与贪心解码器(Adım 1: CTC kaybı + açgözlülük dekoderi)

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

`F.ctc_loss`Bu nedenle, bu işlemlerin tümü ile birlikte, bir diğer yönlü işlemlerin de gerçekleşmesi için kullanılabilir.

### 第 2 步:微型 CRNN 识别器(Adım 2: Küçük CRNN tanıtıcısı)

OCR'nin en küçük CNN'i kullanmak için kullanılır.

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

输入高度固定,CNN 通过最大池化将高度降至1──宽度就是 CTC 的时间维度──

### 第 3 步: Sintez OCR(Adım 3: Sintez OCR)

生成白底黑字符串,端端冒煙测试──每个字符变成一列六条横,二进制编码其在词汇表中的索引──图像必须携带字符身份信息:`a`和 `x`Kayıplar da durur.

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

Gerçek OCR verileri aynı şekilde yazı tipi, ses, dönüm, kalıp ve renk artışını artıracaktır.

### 第 4 步: training概要(Adım 4: Eğitim eskizi)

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

Bu basit bir yapım verisi ile, kayıp 400 adım içinde iki rakamdan yaklaşık 0.3'e düşmelidir.`code/main.py`Kendi bir string kümesi üzerinde aynı döngü yürütür, sonra çözür üç test string.

## 实际使用(Yapın)

Üç条 üretim yolu:

- **PaddleOCR**:成熟、快速、多语言──一行使用:`paddleocr.PaddleOCR(lang="en").ocr(image_path)`- Evet.
- **EasyOCR**Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, Python, etc.
- **Tesseract**Klasik yöntem; eski tarama dosyalarını işlemek zor olduğu modelde hala kullanılır.

端到端文档解析 可使用 Donut 或视觉语言模型(Vision-Language Model,VLM):

```python
from transformers import DonutProcessor, VisionEncoderDecoderModel

processor = DonutProcessor.from_pretrained("naver-clova-ix/donut-base-finetuned-cord-v2")
model = VisionEncoderDecoderModel.from_pretrained("naver-clova-ix/donut-base-finetuned-cord-v2")
```

Bu tür bir VLM, herhangi bir dosya için veya bir OCR, Qwen-VL-OCR gibi bir VLM olarak kabul edilir.

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-ocr-stack-picker.md`Dosyalara göre:
- `outputs/skill-ctc-decoder.md`CTC 解码器: CTC 解码器的技能, including长度归结――

## 练习(Eğitimler)

1. **（简单）**5 位数字字符串訓練 MiniCRNN 500 步, rapor bırakıp CER 〜
2. **（中等）**Uzz束搜索替代贪心解码,beam_width=5――报告 CER 差值―― hangi girişler 束搜索 daha iyi?
3. **（困难）**20 张收据使用PaddleOCR,提取商品明细,将 {item_name, price}对人工标注真值比较并计算 F1──

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [CRNN（Shi 等，2015）](https://arxiv.org/abs/1507.05717): original CNN+RNN+CTC 架构
- [CTC（Graves 等，2006）](https://www.cs.toronto.edu/~graves/icml_2006.pdf):原始 CTC 论文,包含密集的算法思想
- [Donut（Kim 等，2022）](https://arxiv.org/abs/2111.15664):无需 OCR 的文档理解 Transformer
- [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR): Open Source Production OCR 技术
