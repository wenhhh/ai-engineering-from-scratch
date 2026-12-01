# L'écriture de documents est une méthode de communication technique.

> Le système moderne modifie ou réunit ces étapes.

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（检测），阶段 7 第 02 课（自注意力）
**Time:** 约 45 分钟

## Objectifs d'apprentissage)

- 理经典 OCR 流水线,即检测 -> 识别 -> 版面, ainsi que le modèle moderne de bout en bout Donut、Qwen-VL-OCR
- 实现连接时序分类(Connectionist Temporal Classification,CTC) Perte, utilisée pour l'entraînement OCR de séquence en séquence
- 无需训练, utiliser PaddleOCR ou EasyOCR  pour effectuer la production de documents
- 区分 OCR、版面解析和文档理解, choisir correctement des outils pour chaque tâche

## 问题(Le problème)

Les images de caractères sont présentes: reçus, émissions, certificats, brochures, étiquettes, panneaux, panneaux, clichés, clichés, etc. Il faut en tirer des données structurées, non seulement pour identifier les caractères, mais aussi pour comprendre que c'est le montant total, l'une des applications visuelles les plus importantes.

Ce domaine est divisé en trois niveaux de compétences:

1. **光学字符识别本身（Optical Character Recognition，OCR）**:将像素转为文本──
2. **版面解析（Layout parsing）**: va OCR 输出归归区, par exemple les titres, les textes, les étiquettes, les pages, etc.
3. **文档理解（Document understanding）**: selon la version face提取结构化字段, par exemple facture_total = $42.50。

Chaque niveau a des méthodes classiques et modernes, et la différence entre le texte de l'image et le montant total de cette recette est plus grande que la plupart des équipes ne le savent.

## 概念(Le concept)

### Le pipeline classique)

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
- **识别（Recognition）**Le réseau neural convolutif (CNN) est un réseau de mémoire à court terme bidirectionnel (BiLSTM) et CTC (Bi-directional Long Short-Term Memory) génère une séquence de caractères.
- **版面（Layout）**Les lettres latines sont généralement différentes de la haute à la basse, de la gauche à la droite, en arabe et en japonais.

### 一段话 comprendre CTC(CTC dans un paragraphe)

L'identification OCR à partir d'un diagramme de longueur fixe permet de produire des séquences de longueur variables. CTC(Graves etc., 2006) permet de s'entraîner dans des conditions sans caractères et en même temps. Le modèle permet à chaque étape de la sortie de mots de se répartir sur des caractères vides.

```
原始输出： "h h h _ _ e e l l _ l l o _ _"
合并重复项并移除空白符后： "hello"
```

Le CTC 让卷积循环神经网络 (CRNN) a été un succès en 2015 et est toujours utilisé pour former la plupart des modèles OCR.

### Modèles modernes de bout en bout)

- **Donut**(Kim 等,2022): Vidéo Transformer(Vision Transformer,ViT)编码器加文本解码器,读取图像后直接输出 JSON,没有文本检测器,也没有版面模块──
- **TrOCR**:ViT加 Transformer 解码器, utilisé pour le traitement des données OCR de classe
- **Qwen-VL-OCR / InternVL**: pour le modèle de langage visuel complet de la tâche OCR, le meilleur taux de précision sur les documents complexes de 2026
- **PaddleOCR**Le CDN est un outil de production mature, toujours à la source principale.

Le modèle de bout en bout nécessite plus de données et de calcul, mais évitant l'accumulation d'erreurs de plusieurs phases de la ligne de flux.

### 版面解析(parsing de mise en page)

Pour les documents structurés, les versions de la version de modèle (LayoutLMv3, ou les testeurs formés sur les données de DocLayNet), les étiquettes de chaque région sont modifiées en fonction de la version de la page et sont répertoriées en fonction de la région.

表单使用**键值提取（Key-Value Extraction）**模型, 视觉丰富富文档用唐nut,普通扫描件用 LayoutLMv3──它们接收图像、检测文本与位置,预测结构化键值对──

### 评估指标(Métriques d'évaluation)

- **字符错误率（Character Error Rate，CER）**Levenshtein: distance de séparation en fonction de la longueur du texte, plus basse que meilleure.
- **词错误率（Word Error Rate，WER）**: le même calcul, mais en mots pour unité:
- **结构化字段 F1**: pour les tâches de valeur clé, mesure`{invoice_total: 42.50}`Il est vrai qu'il y a des problèmes.
- **JSON 编辑距离（Edit distance on JSON）**: pour être utilisé à partir de la page de l'article; Donut 论文引入归一化树编辑距离(Normalised Tree Edit Distance) ⋅

```figure
cv3-ctc-collapse
```

## 动手构建(Cachez-le)

### 第 1 步:CTC 损失与贪心解码器(Étapes 1: Perte de CTC + décodeur avide)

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

`F.ctc_loss`Dans le cas présent, la différence entre les taux de CER et les taux de CER ne dépasse pas 1% .

### 第 2 步: micro type de reconnaisseur de CRNN 识别器( Étape 2:

Utilisé pour faire le minimum de CNN de OCR plus BiLSTM.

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

### 第 3 步: synthétique OCR

Il est utilisé pour les tests de fumée. Chaque caractère devient un rang de six lignes, avec un code de code de deuxièmement dans le tableau de mots.`a`et `x`La perte s'arrête aussi.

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

Les données de l'OCR augmentent également les caractères, le bruit, le tournement, la pâleur et la couleur.

### 第 4 步: formation概要(Étapes 4: croquis de formation)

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

Dans cette simple synthèse de données, la perte devrait être réduite de 0,3 à 0,3 en 400 étapes.`code/main.py`Dans son propre ensemble de caractères, il fonctionne le même cycle, puis il décode trois test caractères.

## 实际使用(Use It)

3° Le processus de production:

- **PaddleOCR**: mature、快速、多语言──一行使用:`paddleocr.PaddleOCR(lang="en").ocr(image_path)`Il y a une autre.
- **EasyOCR**Il est aussi connu pour être le plus grand de tous les films.
- **Tesseract**: méthode classique; elle est toujours utile dans les archives de scan difficiles à traiter.

端到端文档解析可使用 Donut 或视觉语言模型(Vision-Language Model,VLM):

```python
from transformers import DonutProcessor, VisionEncoderDecoderModel

processor = DonutProcessor.from_pretrained("naver-clova-ix/donut-base-finetuned-cord-v2")
model = VisionEncoderDecoderModel.from_pretrained("naver-clova-ix/donut-base-finetuned-cord-v2")
```

Pour les documents ou les documents qui nécessitent une évaluation de la RCA, le VLM est actuellement accepté.

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-ocr-stack-picker.md`Selon le document type, langue et structure sélection Tesseract / PaddleOCR / Donut / VLM-OCR
- `outputs/skill-ctc-decoder.md`: des compétences de CTC 解码器, y compris la longueur de la réintégration.

## 练习(Les exercices)

1. **（简单）**Utilisez le 5e train de caractères numériques TinyCRNN 500 步, rapportez le CER
2. **（中等）**Utiliser le flux de recherche pour remplacer le flux de recherche, la largeur de faisceau = 5 .
3. **（困难）**Pour 20 张收据使用PaddleOCR,提取商品明细,将 {item_name, price} pour comparer avec le marquage artificiel

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [CRNN（Shi 等，2015）](https://arxiv.org/abs/1507.05717): original CNN+RNN+CTC 架构
- [CTC（Graves 等，2006）](https://www.cs.toronto.edu/~graves/icml_2006.pdf): original CTC 论文, contenant des idées d'algorithmes denses
- [Donut（Kim 等，2022）](https://arxiv.org/abs/2111.15664): sans besoin de OCR 文档理解 Transformer
- [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR): ouverture de production de la technologie de la RCR
