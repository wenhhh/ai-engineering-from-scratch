# 光学字符识别与文档理解(OCR & Document Understanding)

> التعرف على العلامات الضوئية هو ثلاث مراحل:检测文本框、识别字符,再组织版面──系统现代系统会调整这些阶段的顺序,或将它们合并──

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（检测），阶段 7 第 02 课（自注意力）
**Time:** 约 45 分钟

## 學习目標 (تعليم أهداف)

- 理经典 OCR 流水线,即检测 -> 识别 -> 版面,以及现代端到端替代方案 دونات、كوين-VL-OCR
- 实现连接时序分类(Connectionist Temporal Classification,CTC) الخسارة، تستخدم لتدريب OCR من سلسلة إلى سلسلة
- 无需训练,使用PaddleOCR或EasyOCR 进行生产文档解析
- 区分 OCR、版面解析和文档理解, لجميع المهام اختيار أدوات صحيحة

## مشكلة (المشكلة)

الصور المملوءة بالأحرف موجودة: الإصدارات، الإصدارات، الشهادات، المراقبة، الكتب، الأوراق، اللوحات، والرسومات، والقطع.

هذا المجال ينقسم إلى ثلاثة مستويات مهارة:

1. **光学字符识别本身（Optical Character Recognition，OCR）**:将像素转为文本──
2. **版面解析（Layout parsing）**: سوف OCR 输出归入区域,例如 عنوان 正文 表格 页眉
3. **文档理解（Document understanding）**: حسب الإصدارات المُعدّلة، على سبيل المثال، الفاتورة_جميع = 42.50 دولار

كل مستوى له أساليب كلاسيكية ومحديثة، بينما الفرق بين الكلمات في الصورة والكمية الإجمالية من الإيرادات التي أريد الحصول عليها أكبر مما أدركها معظم الفرق.

## مفهوم (المفهوم)

### 经典流水线 ((الخطوط الكلاسيكية)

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

- **文本检测（Text detection）**تُنتجُ بشكلٍ أو بشكلٍٍ أساسيٍ.
- **识别（Recognition）**تم تغيير جميع المناطق إلى ارتفاع ثابت ، من خلال شبكة العصبية المتطورة (CNN) ✓ شبكة ذاكرة قصيرة الأجل (BiLSTM) ذات اتجاهين مع CTC 产生字符序列‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬
- **版面（Layout）**重建阅读序列── لاطيني الكتب عادة ما تختلف عن فوق إلى أسفل、 من اليسار إلى اليمين، العربية واليابانية لها بعضها البعض‬

### 一段话 فهم CTC(CTC في فقرة واحدة)

تمكن التعرف على OCR من تكوين تسلسل طول متغير من الرسميات ذات الطول الثابت. CTC(Graves وغيرها، 2006) من التدريب تحت ظروف بدون مستوى حرف على صفوفه.

```
原始输出： "h h h _ _ e e l l _ l l o _ _"
合并重复项并移除空白符后： "hello"
```

تم تحقيق نجاح في 2015، حتى عام 2026، لا يزال يستخدم لتدريب معظم إنتاج OCR 模型。

### 现代端到端模型 (موديلات حديثة من نهاية إلى نهاية)

- **Donut**(Kim 等,2022): تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تصميم تص
- **TrOCR**:VIT 加 تحويلات 解码器, للمستخدمين في الصف الوقائي
- **Qwen-VL-OCR / InternVL**: على وجه الخصوص، أفضل معدل للتأكد من أن أجهزة OCR                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
- **PaddleOCR**:将经典 DB加 CRNN 流水线封装为成熟生产工具,仍是开源主力──

يتطلب النموذج من النهاية إلى النهاية المزيد من البيانات والحسابات ، ولكن تجنب التراكم في الأخطاء المتعددة المراحل في التدفقات المائية.

### 版面解析(تحليل التخطيط)

对于结构化文档,运行版面模型(LayoutLMv3,或在 DocLayNet 数据集上训练的检测器),为各区域标签标题、段落、插图、表格、脚注──阅读顺序就变为按版面顺序遍历区域并拼接──

表单使用**键值提取（Key-Value Extraction）**模型,视觉丰富文档用唐nut,普通扫描件用 LayoutLMv3──它们收录图像、检测文本与位置,预测结构化键值对──

### 评估指标(مقاييس التقييم)

- **字符错误率（Character Error Rate，CER）**: ليفينشتاين  المسافة المفصلة على طول المقال، كلما انخفضت كانت جيدة.
- **词错误率（Word Error Rate，WER）**: نفس الحساب، ولكن以词为单位。
- **结构化字段 F1**: للمهمات الرئيسية، قياس`{invoice_total: 42.50}`نعم نعم حقاً
- **JSON 编辑距离（Edit distance on JSON）**: للاستخدام من جانب إلى آخر 文档解析;Donut 论文引入归一化树编辑距离(Normalised Tree Edit Distance) ⋅

```figure
cv3-ctc-collapse
```

## 动手构建(بنيها)

### 第 1 步:CTC 损失与贪心解码器(خطوة 1: خسارة CTC + مفكّر طمع)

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

`F.ctc_loss`في المتاحة استخدام عالية الفعالية CuDNN 实现──贪心解码器(贪心解码器) 比束搜索(Beam Search)简单,CER 差距通常不超过 1%──

### 第 2 步: صغرى CRNN 识别器(خطوة 2: متعرف CRNN صغير)

يستخدم لتحقيق أقل عدد من أجهزة OCR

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

输入高度固定,CNN 通过最大池化将高度降至1──宽度就是CTC 的时间维度──

### 第 3 步: OCR المكونة

生成白底黑字符串,用于端到端冒烟测试── كل حرف يصبح صف ستة条横, باستخدام ثاني تصميم编码其在词汇表中的索引── الصورة يجب أن تحمل معلومات الهوية للخط: إذا كان كل حرف هو نفس مربع فارغ, النموذج لا يمكن التمييز`a`和 `x`، الخسارة ستبقى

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

أوسع الكلمات، الضوضاء، التدوير، والظل واللون.

### 第4 步: تدريب概要(خطوة 4: رسم تدريب)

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

في هذه البيانات المكوّنة البسيطة، فإنّ الخسارة يجب أن تنخفض من رقمين إلى 0.3 في 400 خطوة.`code/main.py`في مجموعته الخاصة تعمل نفس الدورة، ثم تحل ثلاثة اختبارات

## 实际使用(استعمل ذلك)

三条 طريق الإنتاج:

- **PaddleOCR**:成熟、快速、多语言──一行使用:`paddleocr.PaddleOCR(lang="en").ocr(image_path)`.
- **EasyOCR**:原生 Python、多语言、PyTorch 主干──
- **Tesseract**: طريقة كلاسيكية؛ لا تزال مفيدة في نموذج صعوبة التعامل مع الملفات القديمة للتسجيل.

端到端文档解析可使用 دونات أو 视觉语言模型(Vision-Language Model,VLM):

```python
from transformers import DonutProcessor, VisionEncoderDecoderModel

processor = DonutProcessor.from_pretrained("naver-clova-ix/donut-base-finetuned-cord-v2")
model = VisionEncoderDecoderModel.from_pretrained("naver-clova-ix/donut-base-finetuned-cord-v2")
```

بالنسبة إلى أي مستند، أو تحتاج إلى تقرير OCR، Qwen-VL-OCR مثل VLM هو الاختيار الراهن الاعتبار.

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-ocr-stack-picker.md`: حسب الملفات نوعها لغة والهيكل اختيار تيسراكت / PaddleOCR / دونات / VLM-OCR
- `outputs/skill-ctc-decoder.md`: من الصفر تحرير الغرور و البحث عن المعدات CTC 解码器, بما في ذلك التوطيد الطويل

## 练习(تمارين)

1. **（简单）**استخدام随机 5 位数字字符串训练 TinyCRNN 500 步,报告留出集 CER──
2. **（中等）**استخدام عصبة البحث بديل عن البحث عن النقاط، البصمة_الواسعة=5.. تقرير CER 差值..
3. **（困难）**لـ 20 张收据使用 PaddleOCR,提取商品明细,将 {اسم المادة، السعر} لـ مقارنة مع العلامات الاصطناعية

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [CRNN（Shi 等，2015）](https://arxiv.org/abs/1507.05717):أصلى CNN+RNN+CTC 架构
- [CTC（Graves 等，2006）](https://www.cs.toronto.edu/~graves/icml_2006.pdf): أصل CTC 论文,包含密集的算法思想
- [Donut（Kim 等，2022）](https://arxiv.org/abs/2111.15664): بدون حاجة OCR 的文档理解 محول
- [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR): مفتوحة الإنتاج OCR 技术
