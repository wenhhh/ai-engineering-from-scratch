# 光学字符识别与文档理解(OCR & Document Understanding)

> O reconhecimento de caracteres fotográficos é um processo de três fases: detecção de textos, identificação de caracteres, reorganização de edições.

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（检测），阶段 7 第 02 课（自注意力）
**Time:** 约 45 分钟

## Objectivos de aprendizagem)

- 理经典 OCR 流水线,即检测 -> 识别 -> 版面,以及现代端到端替代方案 Donut、Qwen-VL-OCR
- 实现连接时序分类(Connectionist Temporal Classification,CTC) perda, usada para treinamento de OCR de sequência para sequência
- 无需训练,使用PaddleOCR或EasyOCR 进行生产文档解析
- 区分 OCR、版面解析和文档理解, para cada tarefa escolher ferramentas correctas

## 问题(O problema)

充满文字的图像无处不在:收据,发票,证书,扫描书籍,表单,白板,标牌,截图―― extrair dados estruturados, não apenas identificar caracteres, mas também entender que é uma das mais importantes aplicações visuais.

Este domínio é dividido em três níveis de habilidades:

1. **光学字符识别本身（Optical Character Recognition，OCR）**O que é que se passa?
2. **版面解析（Layout parsing）**O OCR é um sistema de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados
3. **文档理解（Document understanding）**De acordo com a edição, por exemplo, factura_total = $42.50。

Cada nível tem métodos clássicos e modernos, e a diferença entre o texto na imagem e a quantidade total de receitas que quero receber é maior do que a maioria das equipes percebe.

## 概念(O conceito)

### O gasoduto clássico)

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
- **识别（Recognition）**A rede neural convencional (CNN) 双向长短期记忆网络 (BiLSTM) e CTC 产生字符序列 (BiLSTM)
- **版面（Layout）**O alfabeto latino geralmente é diferente de cima para baixo, de esquerda para direita, em árabe e japonês.

### 一段话理解 CTC(CTC em um parágrafo)

OCR identificação a partir de caracteres de comprimento fixo gráfico produzir sequências de comprimento variavel. CTC(Graves etc., 2006) permite treinamento sob condições sem caracteres de nível para o mesmo. Modelo em cada tempo passo de saída expressão em expressão em branco; CTC perda para todos os conjuntos de composição de repetimentos, removendo o branco para o mesmo tempo em que o texto-alvo é de volta para o mesmo.

```
原始输出： "h h h _ _ e e l l _ l l o _ _"
合并重复项并移除空白符后： "hello"
```

CTC 让卷积循环神经网络 (Convolutional Recurrent Neural Network, CRNN) foi bem sucedido em 2015, e até 2026 ainda será usado para treinar a maioria das produções de modelos OCR.

### Modelo moderno de ponta a ponta)

- **Donut**(Kim 等,2022): Vídeo Transformador(Vision Transformer,ViT)编码器加文本解码器,读取图像后直接输出 JSON,没有文本检测器,也没有版面模块──
- **TrOCR**O sistema de transmissão de dados é utilizado para a utilização de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de
- **Qwen-VL-OCR / InternVL**O modelo de linguagem visual completa de tarefas de OCR é o melhor em 2026 em documentos complexos.
- **PaddleOCR**O CDR é um instrumento de produção de energia de alta qualidade.

O modelo de extremo a extremo requer mais dados e cálculos, mas evita acumulação de erros de fluxo de água em várias fases.

### 版面解析(Layout parsing)

对于结构化文档,运行版面模型(LayoutLMv3, ou em DocLayNet 数据集上训练的检测器), para cada área de marcação de título,段落,插图,表格,脚注;;阅读顺序就变为按版面顺序遍历区域并拼接──

表单使用**键值提取（Key-Value Extraction）**模型,视觉丰富文档用唐nut,普通扫描件用 LayoutLMv3──它们接收图像、检测文本与位置,预测结构化键值对──

### 评估指标(Metricas de avaliação)

- **字符错误率（Character Error Rate，CER）**O objetivo da produção é a limpeza dos materiais de escavação < 2%
- **词错误率（Word Error Rate，WER）**O mesmo cálculo, mas em palavras como unidade.
- **结构化字段 F1**Para: para tarefas de valor-chave, medir`{invoice_total: 42.50}`É verdade que aparecem.
- **JSON 编辑距离（Edit distance on JSON）**:用于端到端文档解析;Donut 论文引入归一化树编辑距离(Normalised Tree Edit Distance) ⋅

```figure
cv3-ctc-collapse
```

## 动手构建(Construir)

### 第 1 步:CTC 损失与贪心解码器(Passo 1: Perda de CTC + decodificador ganancioso)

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

`F.ctc_loss`Em uso em tempo útil, CuDNN 实现──贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 贪心解码器 简单,CER 差差通常不超过 1%

### 第 2 步: micro tipo CRNN 识别器(Passo 2: Reconhecedor de CRNN pequeno)

Utilizando o mínimo de CNN de OCR, além de BiLSTM.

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

### 第 3 步: sintetizado OCR(Passo 3: OCR sintético)

生成白底黑字符串,用于端到端冒烟测试── cada caracteres se transformam em uma linha de seis条横, usando o código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código`a`和 `x`O perdão também vai parar.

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

O verdadeiro OCR dados também aumentará o tipo de letra, ruído, rotação, mistura e cor.

### 第 4 步: training概要(Passo 4: Esboço de treinamento)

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

Neste simples conjunto de dados, a perda deve ser reduzida de dois dígitos para cerca de 0,3 em 400 passos.`code/main.py`Em seu próprio conjunto de caracteres executar o mesmo ciclo, então resolver três testes de caracteres.

## 实际使用(Use It)

三条 produção:

- **PaddleOCR**:成熟、快速、多语言──一行使用:`paddleocr.PaddleOCR(lang="en").ocr(image_path)`- Não.
- **EasyOCR**O que é que é o Python?
- **Tesseract**O método clássico ainda é útil quando o modelo é difícil de lidar com os documentos de escavação antigos.

端到端文档解析可使用 Donut 或视觉语言模型 (Vision-Language Model, VLM):

```python
from transformers import DonutProcessor, VisionEncoderDecoderModel

processor = DonutProcessor.from_pretrained("naver-clova-ix/donut-base-finetuned-cord-v2")
model = VisionEncoderDecoderModel.from_pretrained("naver-clova-ix/donut-base-finetuned-cord-v2")
```

Para qualquer documento, ou necessidades de avaliação de OCR, Qwen-VL-OCR, este tipo de VLM é uma opção de preferência atual.

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-ocr-stack-picker.md`De acordo com o documento tipo, idioma e estrutura escolher Tesseract / PaddleOCR / Donut / VLM-OCR
- `outputs/skill-ctc-decoder.md`A partir de zero, a escrita de codificação e a pesquisa de blocos de dados, incluindo a longitude de codificação.

## 练习(Exercícios)

1. **（简单）**Utilize como 5 位数字字符串训练 TinyCRNN 500 步, relatório留出集 CER──
2. **（中等）**Usar um conjunto de pesquisas em vez de um conjunto de pesquisas em que o valor de um conjunto de pesquisas é melhor?
3. **（困难）**Para 20 张收据使用PaddleOCR,提取商品明细,将 {item_name, price} para comparar com o valor real do marcador artificial并计算 F1──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [CRNN（Shi 等，2015）](https://arxiv.org/abs/1507.05717): original CNN+RNN+CTC 架构
- [CTC（Graves 等，2006）](https://www.cs.toronto.edu/~graves/icml_2006.pdf): original CTC 论文, contendo densamente algoritmos de ideias
- [Donut（Kim 等，2022）](https://arxiv.org/abs/2111.15664)Não é necessário OCR 文档理解 Transformer
- [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR): Open Source Production OCR 技术
