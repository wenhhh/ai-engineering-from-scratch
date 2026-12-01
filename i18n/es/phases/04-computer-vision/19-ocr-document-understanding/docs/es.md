# Fotografía y documentación (OCR y Document Understanding)

> El reconocimiento de caracteres de la luz es un proceso de tres fases: la detección de cuadros de texto, la identificación de caracteres, la reorganización de la versión de la imagen.

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（检测），阶段 7 第 02 课（自注意力）
**Time:** 约 45 分钟

## 学习目标 (Objetivos de aprendizaje)

- 理经典 OCR 流水线,即检测 -> 识别 -> 版面,以及现代端到端替代方案 Donut、Qwen-VL-OCR
- 实现连接时序分类(Connectionist Temporal Classification,CTC) pérdida, utilizada para el entrenamiento OCR de la secuencia a la secuencia
- 无需训练,使用PaddleOCR或EasyOCR 进行生产文档解析
- 区分 OCR、版面解析和文档理解, para cada tarea seleccionar correctamente herramientas

## 问题(El problema)

充满文字图像无处不在:收据,发票,证书,扫描书籍,表单,白板,标牌,截图――Trabajar datos estructurados de la misma, no sólo para identificar caracteres, sino también para comprender que es una de las aplicaciones visuales más valiosas.

Este campo se divide en tres niveles de habilidades:

1. **光学字符识别本身（Optical Character Recognition，OCR）**:将像素转为文本──
2. **版面解析（Layout parsing）**:将 OCR 输出归归区, por ejemplo, título, letra, gráfico, páginas, etc.
3. **文档理解（Document understanding）**Según la versión, por ejemplo, la factura total = $42.50。

Cada nivel tiene métodos clásicos y modernos, y la diferencia entre el texto de la imagen y el total de los ingresos que quiero obtener es mayor que lo que la mayoría de los equipos se dan cuenta.

## 概念(El concepto)

### 经典流水线 (la línea de conducto clásica)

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
- **识别（Recognition）**La red neuronal de la CNN (Convolutional Neural Network, CNN) 双向长短短记忆网络 (BiLSTM) y la CTC 产生字符序列)
- **版面（Layout）**La escritura latina suele variar de arriba a abajo, de izquierda a derecha, en árabe y japonés.

### 一段话理解 CTC(CTC en un párrafo)

OCR Identificación de la longitud fija gráfico para generar secuencias de longitud variable──CTC(Graves etc.,2006) permite entrenar en condiciones sin caracteres de grado en línea. El modelo en cada paso de tiempo de salida de palabras muestra la distribución en los caracteres de espacio en blanco; CTC Loss para todos los conjuntos de composición de repetidos, la eliminación de los caracteres de espacio en blanco y luego de la capacidad de recuperar el texto objetivo para ser marginado──

```
原始输出： "h h h _ _ e e l l _ l l o _ _"
合并重复项并移除空白符后： "hello"
```

CTC 让卷积循环神经网络 (CRNN) fue un éxito en 2015 y se sigue utilizando para entrenar la mayoría de los modelos OCR de producción hasta 2026.

### Modelo moderno de extremo a extremo)

- **Donut**(Kim 等,2022): Visión Transformer, ViT)编码器加文本解码器,读取图像后直接输出 JSON,没有文本检测器,也没有版面模块──
- **TrOCR**:ViT加 Transformer 解码器, para uso en el OCR de la clase de ejecutores
- **Qwen-VL-OCR / InternVL**: para el modelo de lenguaje visual completo de la misión OCR, mejor tasa de precisión en documentos complejos de 2026
- **PaddleOCR**El proyecto de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de producción de la línea de producción de la línea de producción de producción de la línea de producción de producción de la línea de producción de producción de la línea de producción de producción de la línea de producción de producción de la línea de producción de producción de la línea de producción de producción de la línea de producción de producción de la línea de producción de producción de la línea de producción de producción de la línea de producción de producción de producción de la línea de producción de producción de la línea de producción de producción de la línea de producción de producción de la línea de producción de producción de la línea de producción de la línea de producción de producción de la línea de producción de la línea de producción de la línea de producción de producción de la línea de producción de producción de la línea de producción de la línea de producción de la línea de producción de la línea de producción de la línea de la línea de producción de producción de la línea de producción de la línea de la línea de producción de la línea de producción de la línea de producción de la línea de producción de producción de la línea de la línea de producción de la línea de producción de producción de la línea de la línea de la línea de la línea de producción de la línea de producción de la línea de producción de la línea de producción de producción de la línea de la línea de la línea de producción de la línea de la línea de la línea de producción de la línea de la línea de la línea de la línea de la línea de la línea de producción de producción de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de los Estados Unidos de la línea de la línea de la línea de la línea de la línea de la línea

El modelo de extremo a extremo requiere más datos y cálculos, pero evita acumulación de errores de flujo de agua en varias etapas.

### 版面解析(parse de diseño)

对于结构化文档,运行版面模型(LayoutLMv3, o en DocLayNet 数据集训练的检测器), para cada área de marcado de título,段落,插图,表格,脚注;;阅读顺序就变为按版面顺序遍历区域并拼接──

表单使用**键值提取（Key-Value Extraction）**模型,视觉丰富文档用甜甜圈,普通扫描件用 LayoutLMv3── ellas reciben imágenes、检测文本和位置,预测结构化键值对──

### 评估指标(Métricas de evaluación)

- **字符错误率（Character Error Rate，CER）**La producción de la obra de Levenshtein se realizó a partir de la fecha de la publicación de la revista.
- **词错误率（Word Error Rate，WER）**: igual calculado, pero en palabras como unidad:
- **结构化字段 F1**Para el uso de las tareas de valor clave, medir`{invoice_total: 42.50}`¿Es cierto que se ha producido?
- **JSON 编辑距离（Edit distance on JSON）**:用于端到端文档解析;Donut 论文引入归一化树编辑距离(Normal Tree Edit Distance) ⋅

```figure
cv3-ctc-collapse
```

## 动手构建(Construirlo)

### Paso 1: CTC 损失与贪心解码器 (Pase 1: pérdida de CTC + codiciador codicioso)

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

`F.ctc_loss`En el momento de su uso, el CuDNN 实现──贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 简单,CER 差通常不超过 1%

### Paso 2: reconocedor de microcrn

Utilizando el mínimo CNN de OCR, además de BiLSTM.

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

### 第 3 步: sintetizado OCR(Etapado 3: OCR sintético)

Se utiliza una cadena de caracteres negros de color blanco, para usarlos de un lado a otro. Cada uno de ellos se convierte en una cadena de caracteres negros, con un código de caracteres de color blanco y negro en el cuadro de palabras.`a`Y `x`, la pérdida también se detendrá.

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

Los datos de OCR también aumentarán el tipo de letra, el ruido, la rotación, la opacidad y el color.

### 第 4 步: training概要(Pase 4: Esbozo de entrenamiento)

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

En este simple dato de composición, la pérdida debe descender de dos dígitos a aproximadamente 0,3 en 400 pasos.`code/main.py`En su propio conjunto de caracteres se ejecuta el mismo ciclo, y luego se descifran tres testes.

## 实际使用(Use It)

3⁄4 Producción de la línea:

- **PaddleOCR**El uso de la palabra "de la lengua" es un término que significa "de la lengua".`paddleocr.PaddleOCR(lang="en").ocr(image_path)`¿Qué es eso?
- **EasyOCR**:原生 Python、多语言、PyTorch 主干──
- **Tesseract**El método clásico sigue siendo útil cuando el modelo es difícil de manejar.

端到端文档解析可使用 Donut 或视觉语言模型(Vision-Language Model,VLM):

```python
from transformers import DonutProcessor, VisionEncoderDecoderModel

processor = DonutProcessor.from_pretrained("naver-clova-ix/donut-base-finetuned-cord-v2")
model = VisionEncoderDecoderModel.from_pretrained("naver-clova-ix/donut-base-finetuned-cord-v2")
```

Para cualquier documento, o que requiera una evaluación de OCR, Qwen-VL-OCR, este tipo de VLM es una opción aceptada en la actualidad.

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-ocr-stack-picker.md`Según el documento tipo, lenguaje y estructura seleccionar Tesseract / PaddleOCR / Donut / VLM-OCR
- `outputs/skill-ctc-decoder.md`: desde cero redacción de codificación y búsqueda de la CTC 解码器, incluyendo la longitud de la codificación.

## 练习(Ejercicios)

1. **（简单）**Utiliza como 5 bits de código de código de entrenamiento TinyCRNN 500 步, report留出集 CER──
2. **（中等）**Usar el conjunto de búsquedas en sustitución de la búsqueda de datos, beam_width=5 ⋅ report CER 差值── ¿Qué tipo de datos de búsqueda es mejor?
3. **（困难）**Para 20 张收据使用PaddleOCR,提取商品明细,将 {item_name, price} para comparar con el valor real de la etiqueta artificial并计算 F1──

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [CRNN（Shi 等，2015）](https://arxiv.org/abs/1507.05717): original CNN+RNN+CTC 架构
- [CTC（Graves 等，2006）](https://www.cs.toronto.edu/~graves/icml_2006.pdf): original CTC 论文, contiene densos pensamientos de algoritmos
- [Donut（Kim 等，2022）](https://arxiv.org/abs/2111.15664): no necesita OCR 的文档理解 Transformer
- [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR): Open Source Production OCR 技术
