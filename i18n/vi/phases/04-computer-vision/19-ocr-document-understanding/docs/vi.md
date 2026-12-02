# 光学字符识别与文档理解(OCR & Document Understanding)

> Phân tích chữ cái quang học là ba giai đoạn dòng chảy: kiểm tra văn bản khung, nhận dạng chữ cái, tái tổ chức phiên bản mặt. Hệ thống hiện đại sẽ điều chỉnh các giai đoạn này theo thứ tự, hoặc sẽ kết hợp chúng.

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（检测），阶段 7 第 02 课（自注意力）
**Time:** 约 45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 理经典 OCR 流水线,即检测 -> 识别 -> 版面,以及现代端到端替代方案 Donut、Qwen-VL-OCR
- 实现连接时序分类(Connectionist Temporary Classification,CTC) mất mát, được sử dụng để đào tạo OCR của chuỗi đến chuỗi
- 无需训练, sử dụng PaddleOCR hoặc EasyOCR  để thực hiện sản xuất tài liệu phân tích
- 区分 OCR、版面解析和文档理解, cho mỗi nhiệm vụ chọn đúng công cụ

## 问题(Vấn đề)

充满文字图像无处不在:收据,发票,证书,扫描书籍,表单,白板,标牌,截图. Từ đó lấy dữ liệu cấu trúc, không chỉ nhận dạng các ký tự, cũng cần hiểu rằng đây là tổng số tiền, là một trong những vấn đề ứng dụng trực quan có giá trị cao nhất.

Khu vực này được chia thành ba cấp kỹ năng:

1. **光学字符识别本身（Optical Character Recognition，OCR）**:将像素转为文本──
2. **版面解析（Layout parsing）**: sẽ OCR 输出归入区域, ví dụ: tiêu đề, văn bản, biểu mẫu, trang 眉
3. **文档理解（Document understanding）**Theo bản thảo đề xuất cấu trúc, ví dụ: hóa đơn_total = $42.50。

Mỗi cấp có phương pháp cổ điển và hiện đại, và sự khác biệt giữa các văn bản trong hình ảnh và tổng số tiền thu được mà tôi muốn nhận được, lớn hơn so với đa số nhóm nhận ra.

## 概念(The Concept)

### 经典流水线 (Lối ống dẫn cổ điển)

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
- **识别（Recognition）**将各区域剪为固定高度,通过卷积神经网络 (Convolutional Neural Network,CNN) 双向长短记忆网络 (BiLSTM) 与 CTC 产生字符序列 (Bi-directional Long Short-Term Memory, BiLSTM)
- **版面（Layout）**重建阅读序列── chữ Latin thường khác nhau từ trên xuống dưới, từ trái xuống phải, Ả Rập và Nhật Bản có những khác biệt──

### 一段话 hiểu CTC(CTC trong một đoạn)

OCR nhận dạng từ biểu tượng dài cố định tạo ra chuỗi dài có thể thay đổi. CTC(Graves, v.v. (2006) cho phép đào tạo trong điều kiện không có các ký tự cấp đối với nhau. mô hình được phân bố trên mỗi bước thời gian.

```
原始输出： "h h h _ _ e e l l _ l l o _ _"
合并重复项并移除空白符后： "hello"
```

CTC 让卷积循环神经网络 (CRNN) thành công trong năm 2015 và sẽ được sử dụng để đào tạo hầu hết các mô hình OCR.

### 现代端到端模型 (Modern end-to-end model)

- **Donut**(Kim 等,2022): Video Transformer(Vision Transformer,ViT)编码器加文本解码器,读取图像后直接输出 JSON,没有文本检测器,也没有版面模块──
- **TrOCR**:ViT 加 Transformer 解码器, được sử dụng cho OCR cấp
- **Qwen-VL-OCR / InternVL**: đối với OCR  nhiệm vụ điều chỉnh mô hình ngôn ngữ hình ảnh hoàn chỉnh, tỷ lệ xác thực tốt nhất trên tài liệu phức tạp năm 2026
- **PaddleOCR**:将经典 DB 加 CRNN 流水线封装为成熟生产工具, vẫn là nguồn gốc chính.

Mô hình cuối cùng cần nhiều dữ liệu và tính toán hơn, nhưng tránh sự tích tụ sai lầm của dòng chảy nhiều giai đoạn.

### 版面解析(Layout phân tích)

Đối với các tài liệu cấu trúc, vận hành bản mặt mô hình (LayoutLMv3, hoặc kiểm tra viên được đào tạo trên tập dữ liệu DocLayNet), cho các vùng đánh dấu tiêu đề, đoạn,插图,表格,脚注.

表单使用**键值提取（Key-Value Extraction）**模型,视觉丰富文档用 Donut,普通扫描件用 LayoutLMv3──它们接收图像、检测文本与位置,预测结构化键值对──

### 评估指标(Các chỉ số đánh giá)

- **字符错误率（Character Error Rate，CER）**:Levenshtein  khoảng cách phân chia để tham khảo văn bản dài, càng thấp càng tốt.
- **词错误率（Word Error Rate，WER）**: cùng tính toán, nhưng以词为单位――
- **结构化字段 F1**: dùng cho các nhiệm vụ trọng lượng, đo lường`{invoice_total: 42.50}`Có phải đúng là xuất hiện không?
- **JSON 编辑距离（Edit distance on JSON）**:用于端到端文档解析;Donut 论文引入归一化树编辑距离(Normalised Tree Edit Distance) ⋅

```figure
cv3-ctc-collapse
```

## 动手构建(Xây dựng nó)

### 第 1 步:CTC 损失与贪心解码器(Bước 1: CTC mất + tham lam decoder)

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

`F.ctc_loss`Trong thời gian sử dụng có hiệu quả cao CuDNN 实现──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解码器──贪心解说.

### 第 2 步: Micro型 CRNN 识别器(Step 2: Bộ nhận dạng CRNN nhỏ)

Sử dụng để chạy OCR tối thiểu CNN cộng với BiLSTM.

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

输入高度固定,CNN 通过最大池化将高度降至1──宽度就是CTC的时间维度──

### 第 3 步: Synthetic OCR(Stage 3: Synthetic OCR)

生成白底黑字符串, dùng cho kết thúc冒烟测试── mỗi字符 trở thành một列六条横, sử dụng mã hóa thứ hai trong bảng từ ngữ.`a`和 `x`, mất mát cũng sẽ bị trì hoãn.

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

Thực tế OCR dữ liệu tập hợp cũng sẽ tăng chữ cái, tiếng ồn, xoay xoay, mùi và màu sắc.

### 第 4 步: training概要(Bước 4: Bản phác thảo đào tạo)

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

Trong dữ liệu tổng hợp đơn giản này, tổn thất nên giảm từ hai con số trong 400 bước xuống khoảng 0,3...`code/main.py`Trong tập hợp chữ cái của riêng nó, chạy cùng một vòng lặp, sau đó giải mã ba test chữ cái.

## 实际使用(Tận dụng nó)

三条 sản xuất đường:

- **PaddleOCR**:成熟、快速、多语言──一行使用:`paddleocr.PaddleOCR(lang="en").ocr(image_path)`
- **EasyOCR**:原生 Python、多语言、PyTorch 主干──
- **Tesseract**: phương pháp cổ điển; vẫn còn hữu ích khi các mô hình khó xử lý tài liệu quét cũ.

端到端文档解析可使用 Donut 或视觉语言模型 (Vision-Language Model, VLM):

```python
from transformers import DonutProcessor, VisionEncoderDecoderModel

processor = DonutProcessor.from_pretrained("naver-clova-ix/donut-base-finetuned-cord-v2")
model = VisionEncoderDecoderModel.from_pretrained("naver-clova-ix/donut-base-finetuned-cord-v2")
```

Đối với bất kỳ tài liệu nào, hoặc cần phải đưa ra OCR, Quyen-VL-OCR như VLM là lựa chọn được chấp nhận hiện tại.

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-ocr-stack-picker.md`Theo văn档类型、语言和结构选择 Tesseract / PaddleOCR / Donut / VLM-OCR 的提示词──
- `outputs/skill-ctc-decoder.md`Từ zero viết tham lam và tìm kiếm CTC 解码器的技能, bao gồm cả tính dài

## 练习(Các bài tập)

1. **（简单）**Sử dụng随机 5 位数字字符串训练 TinyCRNN 500 步, báo cáo留出集 CER──
2. **（中等）**Uzz束搜索替代贪心解码,beam_width=5――报告 CER 差值――哪些输入上束搜索更好?
3. **（困难）**Đối với 20 张收据使用 PaddleOCR,提取商品明细,将 {item_name, price} đối với giá trị thực của nhãn nhân tạo so sánh并计算 F1。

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

## 延伸阅读(Vì tiếp tục đọc)

- [CRNN（Shi 等，2015）](https://arxiv.org/abs/1507.05717): Original CNN+RNN+CTC 架构
- [CTC（Graves 等，2006）](https://www.cs.toronto.edu/~graves/icml_2006.pdf): nguyên bản CTC 论文, chứa密集的算法思想
- [Donut（Kim 等，2022）](https://arxiv.org/abs/2111.15664):无需 OCR 的文档理解 Transformer
- [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR): Open Source sản xuất OCR 技术
