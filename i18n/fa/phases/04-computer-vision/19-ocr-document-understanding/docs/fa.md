# 光学字符识别与文档理解(OCR & Document Understanding)

> شناسایی حروف فکری در سه مرحله است: بررسی متن框、 شناسایی حروف، تنظیم مجدد نسخهٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔٔ

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（检测），阶段 7 第 02 课（自注意力）
**Time:** 约 45 分钟

## 学习目标 (هدف های یادگیری)

- 理经典 OCR 流水线,即检测 -> 识别 -> 版面,以及现代端到端替代方案 دونات、 کوین-VL-OCR
- 实现连接时序分类(Connectionist Temporal Classification,CTC) از دست دادن، برای آموزش OCR در یک سری از یک سری
- 无需训练,使用PaddleOCR یا EasyOCR 进行生产文档解析
- 区分 OCR、版面解析与文档理解, برای هر وظیفه انتخاب صحیح ابزار

## 问题(مشکل)

充满文字图像无处不在:收据,发票,证件,扫描书籍,表单,白板,标牌,截图. از بین بردن داده های ساختاری، نه تنها شناسایی حروف، همچنین باید درک شود

این حوزه به سه سطح مهارت تقسیم شده است:

1. **光学字符识别本身（Optical Character Recognition，OCR）**:将像素转为文本
2. **版面解析（Layout parsing）**:将 OCR 输出归归区域,例如标题、正文、表格、页眉。
3. **文档理解（Document understanding）**: بر اساس نسخه面提取结构化字段,例如发票_کل = $42.50。

در هر سطح روش های کلاسیک و مدرن وجود دارد، اما تفاوت بین متن و کل مقدار دریافتی که می خواهم در تصویر داشته باشم، از آنچه اکثر تیم ها می دانند بزرگتر است.

## مفهوم

### 经典流水线 ((خط لوله کلاسیک)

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
- **识别（Recognition）**به طور کلی، این شبکه به عنوان یک شبکه عصبی (CNN) و یک شبکه حافظه کوتاه مدت (BiLSTM) با CTC (CTC) به عنوان یک شبکه ی رمز و اکران تبدیل می شود.
- **版面（Layout）**重建阅读序列──文字 لاتین معمولا از بالا تا پایین٬ از چپ تا راست، عربی و ژاپنی متفاوت هستند。

### 一段话理解 CTC(CTC در یک پاراگراف)

OCR تشخیص از ویژگی های طول ثابت تولید می شود طول قابل تغییر سریال. CTC(Graves و غیره,2006) اجازه می دهد که در شرایط بدون حروف درجه بندی برای ترکیب تمرین. مدل در هر زمان مرحله انتشار کلمات را نشان می دهد اضافه کردن خالی بر روی تقسیم بندی. CTC از دست دادن برای تمام ترکیب بندی تکرار.

```
原始输出： "h h h _ _ e e l l _ l l o _ _"
合并重复项并移除空白符后： "hello"
```

CTC 让卷积循环神经网络 (CRNN) در سال 2015 موفق شد و تا سال 2026 هنوز برای آموزش اکثر تولید مدل های OCR استفاده می شود.

### مدل های مدرن از آخر تا آخر)

- **Donut**(Kim 等,2022): ویدئو ترانسفارمر ((Vision Transformer,ViT)编码器加文本解码器,读取图像后直接输出 JSON,没有文本检测器,也没有版面模块──
- **TrOCR**:ViT加 ترانسفورماتور 解码器, برای استفاده در کلاس OCR
- **Qwen-VL-OCR / InternVL**: در سال 2026 بهترین نرخ دقت در اسناد پیچیده ۰
- **PaddleOCR**:将经典 DB加 CRNN 流水线封装为成熟生产工具, هنوز هم منبع اصلی است.

مدل آخر به آخر نیاز به اطلاعات و محاسبه بیشتر دارد، اما از جمع آوری اشتباهات خط جریان چند مرحله ای جلوگیری می کند.

### 版面解析(تحليل طرح)

برای ساختار اسناد، برای اجرای مدل های طراحی شده (LayoutLMv3 یا در مجموعه داده های DocLayNet آموزش دیده) ، برای هر منطقه برچسب عنوان،段落،插图،表格،脚注――阅读序就变为按版面顺序遍历区域并拼接──

表单使用**键值提取（Key-Value Extraction）**模型,视觉丰富文档用 دونات,普通扫描件用 LayoutLMv3──它们接收图像、检测文本与位置,预测结构化键值对──

### 评估指标(متریکهای ارزیابی)

- **字符错误率（Character Error Rate，CER）**: لِوِنشتاین فاصله ی جدا کردن به عنوان مقدار متن، هر چه کمتر باشد بهتر است.
- **词错误率（Word Error Rate，WER）**: همان محاسبه، اما به عنوان کلمه واحد
- **结构化字段 F1**: برای وظایف کلیدی، اندازه گیری`{invoice_total: 42.50}`آیا واقعاً وجود دارد؟
- **JSON 编辑距离（Edit distance on JSON）**: برای استفاده از端到端文档解析;Donut 论文引入归一化树编辑距离(Normalised Tree Edit Distance) ⋅

```figure
cv3-ctc-collapse
```

## 动手构建(بنیاد آن)

### 第 1 步:CTC 损失与贪心解码器( مرحله 1: از دست دادن CTC + کدگر طمع)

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

`F.ctc_loss`در دسترس زمان استفاده از کارآمد CuDNN 实现──贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 热码器 热码器 热器 CER 差差通常不超过 1%

### 第 2 步:微型 CRNN 识别器( مرحله 2: شناسه کوچک CRNN)

با استفاده از حداقل CNN و BiLSTM OCR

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

输入高度固定,CNN 通过最大池化高度将降至1──宽度就是 CTC 的时间维度──

### 第3 步: مصنوعی OCR( مرحله 3: OCR مصنوعی)

生成白底黑字符串,用于端到端冒烟测试──هر字符变成一列六条横, با استفاده از دو进编码其在词汇表中的索引──图像必须携带字符身份信息: اگر هر字符 یکسان باشد,模型就无法区分`a`و`x`، خسارت هم متوقف ميشه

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

واقعی OCR اعداد و شمار همچنین افزایش می یابد字体、噪声、旋转、模糊与颜色──上述流水线保持相同──

### 第4 步: آموزش概要( مرحله 4: طرح آموزش)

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

در این داده های ساده، خسارت باید در 400 مرحله از دو رقمی به حدود 0.3 کاهش یابد.`code/main.py`در مجموعه ی خود به طور یکسان اجرا می شود و سپس سه تا از آنها را حل می کند.

## 实际使用(استفاده کنید)

三条 تولید راه:

- **PaddleOCR**:成熟、快速、多语言。一行使用:`paddleocr.PaddleOCR(lang="en").ocr(image_path)`
- **EasyOCR**:原生 پایتون、多语言、پایت تورچ 主干。
- **Tesseract**روش کلاسیک: در مدل دشوار در پردازش اسناد ساین قدیمی هنوز هم مفید است.

端到端文档解析可使用 دونات یا视觉语言模型 (VLM)

```python
from transformers import DonutProcessor, VisionEncoderDecoderModel

processor = DonutProcessor.from_pretrained("naver-clova-ix/donut-base-finetuned-cord-v2")
model = VisionEncoderDecoderModel.from_pretrained("naver-clova-ix/donut-base-finetuned-cord-v2")
```

برای هر سندی که نیاز به OCR، Qwen-VL-OCR دارد، VLM این گونه است.

## 交付成果(باده اش)

本课产 出:

- `outputs/prompt-ocr-stack-picker.md`بر اساس اسناد: کایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپایپای
- `outputs/skill-ctc-decoder.md`: از صفر نوشتن غرور و束 جستجو CTC 解码器 مهارت، شامل طولیت归结

## تمرینات

1. **（简单）**استفاده کنید از 5 位数字字符串 آموزش TinyCRNN 500 步, گزارش留出集 CER──
2. **（中等）**استفاده از دسته جستجو جایگزین دسته جستجو بهتر است؟
3. **（困难）**برای 20 张收据使用 PaddleOCR,提取商品明细,将 {item_name, price} برای مقایسه با ارزش واقعی برچسب های مصنوعی并计算 F1。

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [CRNN（Shi 等，2015）](https://arxiv.org/abs/1507.05717): اصلی CNN+RNN+CTC 架构
- [CTC（Graves 等，2006）](https://www.cs.toronto.edu/~graves/icml_2006.pdf): اصلی مقاله CTC, حاوی مفاهیم گنده
- [Donut（Kim 等，2022）](https://arxiv.org/abs/2111.15664): بدون نیاز OCR 的文档理解
- [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR): منبع تولید OCR 技术
