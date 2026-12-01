# 量化: faire faire des modèles

> Un modèle 70B  modèle adopter FP16  nécessite 140GB, seulement le poids en charge occupant deux张 A100──quantité(Quantification) pour FP8: un GPU de 80GB; quantification pour INT4: un MacBook──

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 01-10 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~120 分钟

## Objectifs d'apprentissage)

- ¢ réaliser de la FP16 à la quantification des quantités de INT8 et INT4 ¢ quantification symétrique) ¢ quantification non-compatible ¢ quantification asymétrique), y compris la quantification des quantités de Z et la réduction des débits
- 计算量化节省的内存,并判断给定 GPU 显存能容纳的精度
- 解释训练后量化(Quantization post-training,PTQ) et quantization sensation training(Quantization-aware Training,QAT)
- Utilisez GPTQ ou AWQ pour quantifier le modèle réel et mesurer le poids entre la précision et la mémoire dans le test de base

## 问题(Le problème)

Llama 3 70B a 700 milliards de paramètres, chacun de ces paramètres est de 16 bits flows, en tout 1400 milliards de bits, soit 140 Go. A100 a 80 Go.

Mais l'utilisation de 16 bits par chaque paramètre est un gaspillage. La majorité des poids du réseau neural se regroupe à peu près à zéro. La gamme de la FP16 est presque totalement inutilisée.

Quantifier avec une valeur de faible précision pour remplacer une valeur de haute précision. FP8 réduira la mémoire à moitié, FP16 INT4 la réduira à un quart.

Le problème réside dans la perte de précision, ainsi que dans les aspects de la perte. Une bonne quantité de modèles INT4 peut conserver la qualité du modèle d'origine de 95 à 99% sur la plupart des bases de référence.

社区 using GPTQ will Llama 3 quantifier into INT4 后, on WikiText 上约损失 1-2 困惑度点──Mistral 发布Mixtral 8x22B FP8 检查点, on MMLU 上没有可测量质量损失──GGUF 格式支着 llama.cpp,使70B 模型能在采用M 系列芯片的MacBook 上运行──量化不是权宜计,而是每个部署的标准署途径为7B 模型──

## 概念(Le concept)

### Numéro de valeur: chaque personne fait quoi

Chaque élément de l'indice a trois parties: le nombre de points est un nombre de points, le nombre de points est un nombre de points, le nombre de points est un nombre de points, le nombre de points est un nombre de points, le nombre de points est un nombre de points.

```
FP32:  [1 符号] [8 指数] [23 尾数]  = 32 位
FP16:  [1 符号] [5 指数] [10 尾数]  = 16 位
BF16:  [1 符号] [8 指数] [7  尾数]  = 16 位
FP8:   [1 符号] [4 指数] [3  尾数]  = 8  位 (E4M3)
FP8:   [1 符号] [5 指数] [2  尾数]  = 8  位 (E5M2)
INT8:  [1 符号] [7 数值]            = 8  位（等间距）
INT4:  [1 符号] [3 数值]            = 4  位（共 16 个等级）
```

**FP32**Il est complet. 23 places sont disponibles pour 7 places.$1.2 \times 10^{-38}$À la$3.4 \times 10^{38}$△ passé entraînement △ adoption FP32 △累加 △矩阵乘法中的持续求和)

**FP16**Le nombre de positions réduit de moitié à 10, le nombre de positions est de 3,3 points, le nombre est réduit à 5, la portée est considérablement réduite, la valeur maximale est d'environ 65,504 points.

**BF16**(Brain Float 16) conserve l'indice de 8 points de FP32, mais réduit le nombre de points à 7 points. Son champ d'action est similaire à celui de FP32, la précision est inférieure à celle de FP16. Google l'a conçu spécifiquement pour l'apprentissage en profondeur.$10^{-20}$Le poids de 0,07342 dans le BF16 est de 0,0734, déjà assez proche.

**FP8**Il existe deux formes: E4M3 (indice de 4 positions, indice de 3 positions) utilisé pour la prise de poids et la valeur activée de la formation. E5M2 (indice de 5 positions, indice de 2 positions) utilisé pour la formation.

**INT8**Il n'y a pas de nombre complet, pas d'indice et de nombre final, seulement de -128 à 127 de 256 个等间距数值. Il faut réduire les facteurs de l'échelle.

**INT4**En outre, seulement 16 valeurs numériques possibles, le facteur de réduction ont joué un rôle clé. La qualité dépend entièrement de la façon dont le facteur de réduction est choisi, ainsi que du poids quantifié.

```mermaid
graph LR
    subgraph Formats["数值格式全景（Number Format Landscape）"]
        direction TB
        FP32["FP32\n32 位\n4 字节/参数\n训练金标准"]
        BF16["BF16\n16 位\n2 字节/参数\n训练默认格式"]
        FP16["FP16\n16 位\n2 字节/参数\n推理基线"]
        FP8["FP8\n8 位\n1 字节/参数\n提速 30-50%"]
        INT8["INT8\n8 位\n1 字节/参数\n2 倍吞吐量"]
        INT4["INT4\n4 位\n0.5 字节/参数\n4 倍压缩"]
    end

    FP32 -->|"训练"| BF16
    BF16 -->|"推理"| FP16
    FP16 -->|"H100 原生支持"| FP8
    FP16 -->|"服务器部署"| INT8
    FP16 -->|"边缘设备/笔记本"| INT4

    style FP32 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style BF16 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style FP16 fill:#1a1a2e,stroke:#ffa500,color:#fff
    style FP8 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style INT8 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style INT4 fill:#1a1a2e,stroke:#e94560,color:#fff
```

### 量化如何工作(Comment fonctionne la quantification)

L'opération centrale est très simple: obtenir un flotage de volume de charge, trouver un facteur d'agrandissement, réduire le facteur d'agrandissement, puis le stocker avec le facteur d'agrandissement.

**量化（Quantize）：**
```
scale = max(abs(tensor)) / max_int_value
quantized = round(tensor / scale)
```

**反量化（Dequantize）：**
```
reconstructed = quantized * scale
```

Pour la couche de référence ((-127 à 127) de l'INT8:
```
scale = max(abs(tensor)) / 127
quantized = clamp(round(tensor / scale), -128, 127)
```

误差来自舍入──每值最偏离 `scale / 2` L'erreur totale de l'ensemble du modèle dépend du nombre de poids et de la sensibilité du modèle à ces perturbations de poids.

**逐张量与逐通道量化（Per-tensor vs Per-channel Quantization）。**张量化对整个权重矩阵使用一个缩小因子,简单但有损: si une colonne de valeur numérique est grande et une autre de valeur numérique est petite, la petite valeur perdra la majeure partie de sa précision.                                                                                                                                                                                                                                   

**非对称量化（Asymmetric Quantization）**增加零点 (zéro point)`quantized = round(tensor / scale) + zero_point`◊ elle peut traiter une distribution non centrée sur zéro. Par exemple, la valeur activée de la LUR est toujours non négative. La quantification de la LUR va gaspiller la moitié de la gamme entière de la LUR sur une gamme négative qui n'apparaîtra jamais.

### 敏感性层次(Hiérarchie de la sensibilité)

Les différents aspects du modèle ne sont pas les mêmes quantités de tolérance, mais ont des niveaux clairs.

**权重（Weights，最稳健）。**Le poids du modèle change lentement dans l'entraînement, en approximation à la distribution gaussienne de hauteur centrée à proximité de zéro, très adaptée à la quantification.

**激活值（Activations，中等敏感）。**La valeur active est la valeur moyenne de la circulation en réseau, plus large que la portée du pouvoir et contenant une valeur active de 100 fois plus grande que la valeur moyenne. Ces valeurs actives peuvent être importantes pour la qualité du modèle, la simplicité quantifiée peut nuire à la information.

**键值缓存（Key-value Cache，KV Cache，高敏感）。**La valeur de cache de clé est de 40 Go, la valeur de cache de clé est de 40 Go, la quantité de cache est de 8 Go ou de 8 Go, mais les erreurs peuvent être observées dans le calcul de l'attention à venir.

**注意力逻辑值（Attention Logits，最敏感）。**La douceur maximale de l'attention est très sensible aux petites variations de l'entrée. L'erreur quantifiée de 0,01 de la valeur logique préalable de la douceur maximale peut modifier considérablement la distribution de l'attention.

```mermaid
graph TD
    subgraph Sensitivity["量化敏感性（Quantization Sensitivity，从低到高）"]
        direction LR
        W["权重（Weights）\n高斯分布、接近零\nINT4 效果良好"]
        A["激活值（Activations）\n范围更宽、有离群值\n谨慎采用 INT8"]
        KV["键值缓存（KV Cache）\n误差累积\nFP8 或 INT8"]
        ATT["注意力逻辑值（Attention Logits）\nSoftmax 放大误差\n保持 FP16"]
    end

    W -->|"安全"| A
    A -->|"谨慎"| KV
    KV -->|"危险"| ATT

    style W fill:#1a1a2e,stroke:#51cf66,color:#fff
    style A fill:#1a1a2e,stroke:#ffa500,color:#fff
    style KV fill:#1a1a2e,stroke:#e94560,color:#fff
    style ATT fill:#1a1a2e,stroke:#ff0000,color:#fff
```

### entraînement post quantification et quantification de la perception entraînement ((PTQ vs QAT)

**训练后量化（Post-Training Quantization，PTQ）**量化已训练好的模型,无需重新训练――获得FP16 权重,计算缩放因子、舍进,然后部署――速度快(数分钟到数小时) 成本低,适用INT8 和FP8――但对INT4而言,朴素PTQ 往往因舍入差累积而严重失效――高级PTQ 方法(GPTQ、AWQ) 使用校准数据(校准数据) 量化差最小化――

**量化感知训练（Quantization-Aware Training，QAT）**En cours de formation, il est possible de mettre en place des méthodes de quantification de faux quantités, en mettant le poids dans des positions plus petites.

| 方面 | PTQ | QAT |
|--------|-----|-----|
| 成本 | 数分钟到数小时 | 一次完整训练 |
| INT8 质量 | 优秀（损失 < 0.1%） | 优秀 |
| INT4 质量 | GPTQ/AWQ 效果良好（损失 1-3%） | 更好（损失 < 1%） |
| INT2 质量 | 差 | 对部分任务可用 |
| 校准数据 | 128-1024 个样本 | 完整训练数据集 |
| 使用时机 | 部署、迭代 | 在低位宽下追求最高质量 |

### GPTQ, AWQ, GGUF

**GPT 量化（GPT Quantization，GPTQ）**Il est utilisé pour quantifier le poids à un niveau par étape, en utilisant un petit ensemble de données de calibration (en hébreu: ︎), généralement de 128 échantillons (estimation de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur).

**激活感知权重量化（Activation-Aware Weight Quantization，AWQ）**∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆: ∆:

**GPT 生成统一格式（GPT-Generated Unified Format，GGUF）**Il prend en charge la mise en cache, la mise en cache et la mise en cache de données. Il est utilisé pour la mise en cache de fichiers. Il est utilisé dans les fichiers de type "Lama.cpp" et son utilisation environnemental. Il prend en charge la mise en cache de fichiers de type "Mixed Quantity", qui est utilisé à différents niveaux.

```mermaid
graph TD
    subgraph Methods["量化方法（Quantization Methods）"]
        direction TB
        GPTQ_["GPTQ\n海森矩阵引导\n逐层优化\n流行于 HuggingFace"]
        AWQ_["AWQ\n激活感知\n显著权重缩放\n比 GPTQ 快 1.5-2 倍"]
        GGUF_["GGUF\n混合精度\n为 CPU + Metal 优化\nllama.cpp 生态"]
    end

    subgraph Use["最适用场景（Best For）"]
        GPU["GPU 推理\n(CUDA, ROCm)"]
        EDGE["边缘设备 / 笔记本\n(CPU, Metal)"]
    end

    GPTQ_ --> GPU
    AWQ_ --> GPU
    GGUF_ --> EDGE

    style GPTQ_ fill:#1a1a2e,stroke:#ffa500,color:#fff
    style AWQ_ fill:#1a1a2e,stroke:#51cf66,color:#fff
    style GGUF_ fill:#1a1a2e,stroke:#0f3460,color:#fff
```

### 质量测量 (mesure de la qualité)

Comment savoir si le modèle post-quantitatif est toujours performant ?

**困惑度（Perplexity）。**Le plus souvent, les indicateurs de référence sont: +/- 0,5% pour le bon, +/- 0,5% pour le bon, +/- 0,0% pour la plupart des tâches acceptables, +/- 2,0% pour la plupart des tâches.

**任务专用基准测试（Task-specific Benchmarks）。**Dans le MMLU, HumanEval, GSM8K ou votre propre ensemble d'évaluation, le modèle quantifié fonctionne avec le modèle original.

**输出比较（Output Comparison）。**让两个模型对相同提示词生成回答并比较. 第十课 大语言模型裁判 (LLM-as-judge) 很适用. 计算胜率:量化模型在多少比例的提示词上持平或优于原模型?

**延迟与吞吐量（Latency and Throughput）。**Le but de la quantification est de rendre le modèle plus rapide, plus facile, plus facile.

| 模型 | 格式 | 大小 | 困惑度（WikiText-2） | MMLU | 词元/秒（A100） |
|-------|--------|------|------------------------|------|-------------------|
| Llama 3 70B | FP16 | 140GB | 3.12 | 79.5% | 38 |
| Llama 3 70B | FP8 | 70GB | 3.14 | 79.3% | 55 |
| Llama 3 70B | GPTQ INT4 | 35GB | 4.32 | 77.8% | 72 |
| Llama 3 70B | AWQ INT4 | 35GB | 4.18 | 78.1% | 75 |
| Llama 3 70B | GGUF Q4_K_M | 40GB | 4.25 | 77.9% | 28 (CPU) |

La règle est:FP8  presque aucun coût de qualité ∞INT4  perd 1-2 MMLU, mais fait doubler la capacité de débit ∞Nombre de mémoire réduite à un quart ∞ Pour presque toutes les déploiements, ce poids est valable ∞

###  réel (nombre réel)

H100 上 FP16 转 FP8: Résultats de la mise en œuvre de la Résolution 30-50%, Perte de qualité < 0,1%── c'est une sélection quantitative sans aucun doute nécessaire, chaque H100 部署都应采用──

FP16 转 INT8(LLM.int8()):内存降至1/2,质量损失 < 0.5%──这种混合精度(Mixed Precision) méthode faire dégager les caractéristiques de maintenir FP16,其余全部量化为INT8──

FP16 转 INT4(GPTQ/AWQ): la capacité de stockage est réduite à 1/4, la perte de qualité est différente de la méthode et du modèle, à 1-3%[6].

FP16 转 INT4(GGUF Q4_K_M): la mémoire s'est réduite de 3,5 fois, la perte de qualité est de 1-2%, pour la CPU 推理优化。70B 模型采用 Q4_K_M 约占40GB, max max de 64GB M3 上达到每秒 10-15 词元。

FP16 转 INT2: la capacité de stockage est réduite à 1/8, la perte de qualité est de 5 à 15% ⋅ seulement applicable à des tâches spécifiques de détérioration tolérable ⋅ elle appartient à la recherche avant-gardiste, n'a pas encore atteint les exigences générales de la production déployée ⋅

```figure
quantization
```

## 动手实现(Cachez-le)

### 第 1 步:数值格式表示(Étape 1: Réprésentations de format numérique)

 Construire des représentations de rangs de différents types, précisément observer le rôle des symboles, des indices et des nombres clés

```python
import numpy as np


def float_to_fp32_bits(value):
    bits = np.float32(value).view(np.uint32)
    sign = (bits >> 31) & 1
    exponent = (bits >> 23) & 0xFF
    mantissa = bits & 0x7FFFFF
    return {"sign": int(sign), "exponent": int(exponent), "mantissa": int(mantissa),
            "exponent_bits": format(int(exponent), '08b'),
            "mantissa_bits": format(int(mantissa), '023b'),
            "value": float(value),
            "actual_exponent": int(exponent) - 127}


def float_to_fp16_bits(value):
    fp16 = np.float16(value)
    bits = fp16.view(np.uint16)
    sign = (bits >> 15) & 1
    exponent = (bits >> 10) & 0x1F
    mantissa = bits & 0x3FF
    return {"sign": int(sign), "exponent": int(exponent), "mantissa": int(mantissa),
            "exponent_bits": format(int(exponent), '05b'),
            "mantissa_bits": format(int(mantissa), '010b'),
            "value": float(fp16),
            "actual_exponent": int(exponent) - 15}


def float_to_bf16_bits(value):
    fp32_bits = np.float32(value).view(np.uint32)
    bf16_bits = (fp32_bits >> 16).astype(np.uint16)
    sign = (bf16_bits >> 15) & 1
    exponent = (bf16_bits >> 7) & 0xFF
    mantissa = bf16_bits & 0x7F
    reconstructed = np.uint32(bf16_bits.astype(np.uint32) << 16).view(np.float32)
    return {"sign": int(sign), "exponent": int(exponent), "mantissa": int(mantissa),
            "exponent_bits": format(int(exponent), '08b'),
            "mantissa_bits": format(int(mantissa), '07b'),
            "value": float(reconstructed),
            "actual_exponent": int(exponent) - 127}


def simulate_fp8_e4m3(value):
    sign = 1 if value < 0 else 0
    abs_val = abs(value)
    max_val = 448.0
    abs_val = min(abs_val, max_val)
    if abs_val == 0:
        return {"sign": sign, "exponent": 0, "mantissa": 0, "value": 0.0,
                "exponent_bits": "0000", "mantissa_bits": "000"}
    exp = int(np.floor(np.log2(abs_val)))
    exp = max(-6, min(8, exp))
    mantissa_val = abs_val / (2.0 ** exp) - 1.0
    mantissa_quant = round(mantissa_val * 8) / 8
    mantissa_quant = max(0, min(0.875, mantissa_quant))
    reconstructed = (1.0 + mantissa_quant) * (2.0 ** exp)
    if sign:
        reconstructed = -reconstructed
    mantissa_int = int(round(mantissa_quant * 8))
    return {"sign": sign, "exponent": exp + 7, "mantissa": mantissa_int,
            "exponent_bits": format(exp + 7, '04b'),
            "mantissa_bits": format(mantissa_int, '03b'),
            "value": float(reconstructed),
            "actual_exponent": exp}


def display_format_comparison(value):
    fp32 = float_to_fp32_bits(value)
    fp16 = float_to_fp16_bits(value)
    bf16 = float_to_bf16_bits(value)
    fp8 = simulate_fp8_e4m3(value)

    print(f"\n  Value: {value}")
    print(f"  {'Format':<8} {'Stored Value':>14} {'Error':>12} {'Sign':>5} {'Exp Bits':>10} {'Man Bits':>25}")
    print(f"  {'-'*76}")
    print(f"  {'FP32':<8} {fp32['value']:>14.6f} {abs(fp32['value'] - value):>12.8f} {fp32['sign']:>5} {fp32['exponent_bits']:>10} {fp32['mantissa_bits']:>25}")
    print(f"  {'FP16':<8} {fp16['value']:>14.6f} {abs(fp16['value'] - value):>12.8f} {fp16['sign']:>5} {fp16['exponent_bits']:>10} {fp16['mantissa_bits']:>25}")
    print(f"  {'BF16':<8} {bf16['value']:>14.6f} {abs(bf16['value'] - value):>12.8f} {bf16['sign']:>5} {bf16['exponent_bits']:>10} {bf16['mantissa_bits']:>25}")
    print(f"  {'FP8e4m3':<8} {fp8['value']:>14.6f} {abs(fp8['value'] - value):>12.8f} {fp8['sign']:>5} {fp8['exponent_bits']:>10} {fp8['mantissa_bits']:>25}")
```

### 第 2 步:对称量化,逐张量与逐通道(Étapes 2: Quantification symétrique (par tenseur et par canal))

实现 la quantification fondamentale.                                                                                                                                                                                                                                                           

```python
def quantize_symmetric(tensor, num_bits=8):
    qmin = -(2 ** (num_bits - 1))
    qmax = 2 ** (num_bits - 1) - 1
    abs_max = np.max(np.abs(tensor))
    if abs_max == 0:
        return np.zeros_like(tensor, dtype=np.int32), 1.0
    scale = abs_max / qmax
    quantized = np.clip(np.round(tensor / scale), qmin, qmax).astype(np.int32)
    return quantized, float(scale)


def dequantize_symmetric(quantized, scale):
    return quantized.astype(np.float64) * scale


def quantize_per_channel(tensor, num_bits=8, axis=0):
    qmin = -(2 ** (num_bits - 1))
    qmax = 2 ** (num_bits - 1) - 1

    if axis == 0:
        abs_max = np.max(np.abs(tensor), axis=1, keepdims=True)
    else:
        abs_max = np.max(np.abs(tensor), axis=0, keepdims=True)

    abs_max = np.where(abs_max == 0, 1.0, abs_max)
    scales = abs_max / qmax
    quantized = np.clip(np.round(tensor / scales), qmin, qmax).astype(np.int32)
    return quantized, scales.squeeze()


def dequantize_per_channel(quantized, scales, axis=0):
    if axis == 0:
        return quantized.astype(np.float64) * scales.reshape(-1, 1)
    else:
        return quantized.astype(np.float64) * scales.reshape(1, -1)


def quantize_asymmetric(tensor, num_bits=8):
    qmin = 0
    qmax = 2 ** num_bits - 1
    t_min = np.min(tensor)
    t_max = np.max(tensor)
    if t_max == t_min:
        return np.zeros_like(tensor, dtype=np.int32), 1.0, 0
    scale = (t_max - t_min) / (qmax - qmin)
    zero_point = int(np.round(qmin - t_min / scale))
    zero_point = max(qmin, min(qmax, zero_point))
    quantized = np.clip(np.round(tensor / scale + zero_point), qmin, qmax).astype(np.int32)
    return quantized, float(scale), int(zero_point)


def dequantize_asymmetric(quantized, scale, zero_point):
    return (quantized.astype(np.float64) - zero_point) * scale
```

### 第 3 步:质量测量(Étapes 3: Mesure de la qualité)

衡量量化丢失多少信息:计算原张量与重建张量之间的均方差(Médian Square Error,MSE)、信噪比(Signal-to-Noise Ratio,SNR)和余弦相似度(Cosine Similarity)。

```python
def quantization_error(original, reconstructed):
    diff = original - reconstructed
    mse = float(np.mean(diff ** 2))
    rmse = float(np.sqrt(mse))
    max_error = float(np.max(np.abs(diff)))
    signal_power = float(np.mean(original ** 2))
    snr_db = 10 * np.log10(signal_power / max(mse, 1e-20))

    orig_flat = original.flatten()
    recon_flat = reconstructed.flatten()
    norm_orig = np.linalg.norm(orig_flat)
    norm_recon = np.linalg.norm(recon_flat)
    if norm_orig == 0 or norm_recon == 0:
        cosine_sim = 0.0
    else:
        cosine_sim = float(np.dot(orig_flat, recon_flat) / (norm_orig * norm_recon))

    return {"mse": mse, "rmse": rmse, "max_error": max_error,
            "snr_db": float(snr_db), "cosine_similarity": cosine_sim}


def compare_quantization_methods(tensor, num_bits=8):
    q_pt, s_pt = quantize_symmetric(tensor, num_bits)
    recon_pt = dequantize_symmetric(q_pt, s_pt)
    err_pt = quantization_error(tensor, recon_pt)

    q_pc, s_pc = quantize_per_channel(tensor, num_bits, axis=0)
    recon_pc = dequantize_per_channel(q_pc, s_pc, axis=0)
    err_pc = quantization_error(tensor, recon_pc)

    q_asym, s_asym, zp = quantize_asymmetric(tensor, num_bits)
    recon_asym = dequantize_asymmetric(q_asym, s_asym, zp)
    err_asym = quantization_error(tensor, recon_asym)

    print(f"\n  Quantization Comparison ({num_bits}-bit, tensor shape {tensor.shape}):")
    print(f"  {'Method':<20} {'MSE':>12} {'SNR (dB)':>10} {'Cosine Sim':>12} {'Max Error':>12}")
    print(f"  {'-'*68}")
    print(f"  {'Per-tensor sym':<20} {err_pt['mse']:>12.8f} {err_pt['snr_db']:>10.2f} {err_pt['cosine_similarity']:>12.8f} {err_pt['max_error']:>12.8f}")
    print(f"  {'Per-channel sym':<20} {err_pc['mse']:>12.8f} {err_pc['snr_db']:>10.2f} {err_pc['cosine_similarity']:>12.8f} {err_pc['max_error']:>12.8f}")
    print(f"  {'Asymmetric':<20} {err_asym['mse']:>12.8f} {err_asym['snr_db']:>10.2f} {err_asym['cosine_similarity']:>12.8f} {err_asym['max_error']:>12.8f}")

    return {"per_tensor": err_pt, "per_channel": err_pc, "asymmetric": err_asym}
```

### 第 4 步:扫描位宽(Étapes 4: balayage à grande largeur)

À partir de 2° 3° 4° 8° 16°, mesurer la même quantité, mesurer la qualité de chaque niveau, afin de déterminer la position de la chute de la qualité.

```python
def bit_width_sweep(tensor):
    print(f"\n  Bit-Width Sweep (tensor shape {tensor.shape}):")
    print(f"  {'Bits':>6} {'Levels':>8} {'MSE':>14} {'SNR (dB)':>10} {'Cosine Sim':>12} {'Compression':>12}")
    print(f"  {'-'*64}")

    results = []
    for bits in [2, 3, 4, 8, 16]:
        q, s = quantize_per_channel(tensor, bits, axis=0)
        recon = dequantize_per_channel(q, s, axis=0)
        err = quantization_error(tensor, recon)
        levels = 2 ** bits
        compression = 32.0 / bits

        print(f"  {bits:>6} {levels:>8} {err['mse']:>14.8f} {err['snr_db']:>10.2f} {err['cosine_similarity']:>12.8f} {compression:>11.1f}x")
        results.append({"bits": bits, "levels": levels, "error": err, "compression": compression})

    return results
```

### 第5 étape: sensibilité expérience

模拟量化变压器的不同部分,衡量哪些组件最敏感──由此显示敏感性层次:权重 < 激活值 < 键值缓存 < 注意力──

```python
def simulate_transformer_layer(input_data, weights, kv_scale=1.0):
    hidden = input_data @ weights["qkv"]
    seq_len = hidden.shape[1]
    d_model = weights["qkv"].shape[1] // 3
    q, k, v = hidden[:, :, :d_model], hidden[:, :, d_model:2*d_model], hidden[:, :, 2*d_model:]

    attn_scores = (q @ k.transpose(0, 2, 1)) / np.sqrt(d_model) * kv_scale
    attn_max = np.max(attn_scores, axis=-1, keepdims=True)
    attn_exp = np.exp(attn_scores - attn_max)
    attn_weights = attn_exp / np.sum(attn_exp, axis=-1, keepdims=True)

    attn_output = attn_weights @ v
    output = attn_output @ weights["out"]
    return output, {"q": q, "k": k, "v": v, "attn_scores": attn_scores,
                    "attn_weights": attn_weights, "attn_output": attn_output}


def sensitivity_experiment(batch_size=2, seq_len=16, d_model=64, num_bits=8):
    np.random.seed(42)
    input_data = np.random.randn(batch_size, seq_len, d_model) * 0.1

    weights = {
        "qkv": np.random.randn(d_model, 3 * d_model) * (2.0 / d_model) ** 0.5,
        "out": np.random.randn(d_model, d_model) * (2.0 / d_model) ** 0.5,
    }

    baseline_output, baseline_internals = simulate_transformer_layer(input_data, weights)

    experiments = {}

    q_qkv, s_qkv = quantize_per_channel(weights["qkv"], num_bits, axis=0)
    q_out, s_out = quantize_per_channel(weights["out"], num_bits, axis=0)
    quantized_weights = {
        "qkv": dequantize_per_channel(q_qkv, s_qkv, axis=0),
        "out": dequantize_per_channel(q_out, s_out, axis=0),
    }
    weight_quant_output, _ = simulate_transformer_layer(input_data, quantized_weights)
    experiments["Weights only"] = quantization_error(baseline_output, weight_quant_output)

    _, fresh_internals = simulate_transformer_layer(input_data, weights)
    q_act, s_act = quantize_per_channel(
        fresh_internals["attn_output"].reshape(-1, d_model), num_bits, axis=0
    )
    quant_attn_out = dequantize_per_channel(q_act, s_act, axis=0).reshape(batch_size, seq_len, d_model)
    act_quant_output = quant_attn_out @ weights["out"]
    experiments["Activations only"] = quantization_error(baseline_output, act_quant_output)

    q_k, s_k = quantize_per_channel(fresh_internals["k"].reshape(-1, d_model), num_bits, axis=0)
    q_v, s_v = quantize_per_channel(fresh_internals["v"].reshape(-1, d_model), num_bits, axis=0)
    quant_k = dequantize_per_channel(q_k, s_k, axis=0).reshape(batch_size, seq_len, d_model)
    quant_v = dequantize_per_channel(q_v, s_v, axis=0).reshape(batch_size, seq_len, d_model)
    attn_scores_kv = (fresh_internals["q"] @ quant_k.transpose(0, 2, 1)) / np.sqrt(d_model)
    attn_max_kv = np.max(attn_scores_kv, axis=-1, keepdims=True)
    attn_exp_kv = np.exp(attn_scores_kv - attn_max_kv)
    attn_weights_kv = attn_exp_kv / np.sum(attn_exp_kv, axis=-1, keepdims=True)
    kv_quant_output = (attn_weights_kv @ quant_v) @ weights["out"]
    experiments["KV cache only"] = quantization_error(baseline_output, kv_quant_output)

    noise_scale = np.std(fresh_internals["attn_scores"]) * 0.05
    noisy_scores = fresh_internals["attn_scores"] + np.random.randn(*fresh_internals["attn_scores"].shape) * noise_scale
    noisy_max = np.max(noisy_scores, axis=-1, keepdims=True)
    noisy_exp = np.exp(noisy_scores - noisy_max)
    noisy_weights = noisy_exp / np.sum(noisy_exp, axis=-1, keepdims=True)
    attn_quant_output = (noisy_weights @ fresh_internals["v"]) @ weights["out"]
    experiments["Attention logits (5% noise)"] = quantization_error(baseline_output, attn_quant_output)

    print(f"\n  Sensitivity Experiment ({num_bits}-bit quantization):")
    print(f"  {'Component':<30} {'MSE':>14} {'SNR (dB)':>10} {'Cosine Sim':>12}")
    print(f"  {'-'*68}")
    for name, err in sorted(experiments.items(), key=lambda x: x[1]["mse"]):
        print(f"  {name:<30} {err['mse']:>14.8f} {err['snr_db']:>10.2f} {err['cosine_similarity']:>12.8f}")

    return experiments
```

### 第 6 步:模拟 GPTQ(Étapes 6: Simulation de la GPTQ)

GPTQ Chaque fois qu'une série est quantifiée, elle décide de la façon dont elle est distribuée dans les erreurs.

```python
def simulated_gptq(weight_matrix, calibration_inputs, num_bits=4):
    n_in, n_out = weight_matrix.shape
    qmin = -(2 ** (num_bits - 1))
    qmax = 2 ** (num_bits - 1) - 1

    H = np.zeros((n_in, n_in))
    for x in calibration_inputs:
        x = x.reshape(-1, 1) if x.ndim == 1 else x
        for row in range(x.shape[0]):
            xi = x[row].reshape(-1, 1)
            H += xi @ xi.T
    H /= len(calibration_inputs)
    H += np.eye(n_in) * 1e-4

    weight_importance = np.diag(H)

    quantized = np.zeros_like(weight_matrix, dtype=np.int32)
    scales = np.zeros(n_out)
    errors = np.zeros(n_out)

    W = weight_matrix.copy()

    for col in range(n_out):
        w_col = W[:, col]
        abs_max = np.max(np.abs(w_col))
        if abs_max == 0:
            scales[col] = 1.0
            continue
        scale = abs_max / qmax
        scales[col] = scale

        q_col = np.clip(np.round(w_col / scale), qmin, qmax).astype(np.int32)
        quantized[:, col] = q_col

        quant_error = w_col - q_col * scale
        errors[col] = np.sqrt(np.mean(quant_error ** 2))

        if col < n_out - 1:
            importance_weights = weight_importance / (np.max(weight_importance) + 1e-10)
            for next_col in range(col + 1, min(col + 4, n_out)):
                compensation = quant_error * importance_weights * 0.1
                W[:, next_col] += compensation

    return quantized, scales, {"column_errors": errors,
                               "mean_error": float(np.mean(errors)),
                               "max_error": float(np.max(errors))}


def dequantize_gptq(quantized, scales):
    result = np.zeros_like(quantized, dtype=np.float64)
    for col in range(quantized.shape[1]):
        result[:, col] = quantized[:, col] * scales[col]
    return result
```

### 第7 步:模拟 AWQ(Étape 7: Simulation de l'AWQ)

AWQ reconnaît un poids important, c'est-à-dire un poids multiplié par une valeur activée plus grande, et les protège par la quantification pré-réconciliation.

```python
def simulated_awq(weight_matrix, calibration_inputs, num_bits=4, salient_fraction=0.01):
    n_in, n_out = weight_matrix.shape
    qmin = -(2 ** (num_bits - 1))
    qmax = 2 ** (num_bits - 1) - 1

    activation_magnitudes = np.zeros(n_in)
    for x in calibration_inputs:
        if x.ndim == 1:
            activation_magnitudes += np.abs(x)
        else:
            activation_magnitudes += np.mean(np.abs(x), axis=0)
    activation_magnitudes /= len(calibration_inputs)

    n_salient = max(1, int(n_in * salient_fraction))
    salient_indices = np.argsort(activation_magnitudes)[-n_salient:]

    scale_factors = np.ones(n_in)
    for idx in salient_indices:
        col_max = np.max(np.abs(weight_matrix[idx, :]))
        if col_max > 0:
            scale_factors[idx] = min(4.0, 1.0 / (col_max + 1e-8) * np.mean(np.abs(weight_matrix)))

    scaled_weights = weight_matrix * scale_factors.reshape(-1, 1)

    quantized, scales = quantize_per_channel(scaled_weights, num_bits, axis=0)
    dequantized = dequantize_per_channel(quantized, scales, axis=0)

    result = dequantized / scale_factors.reshape(-1, 1)

    err = quantization_error(weight_matrix, result)

    return result, {"salient_indices": salient_indices,
                    "scale_factors": scale_factors[salient_indices],
                    "error": err,
                    "n_salient": n_salient}
```

### 第8 步:完整流水线(Étapes 8: L'oléoduc complet)

 connecter tous les composants, en même poids matrice comparé simple quantification  par voie quantification  GPTQ et AWQ

```python
def full_quantization_comparison(d_in=256, d_out=512, num_bits=4, n_calibration=32):
    np.random.seed(42)

    weight = np.random.randn(d_in, d_out) * 0.02
    outlier_rows = np.random.choice(d_in, size=5, replace=False)
    weight[outlier_rows] *= 10

    calibration = [np.random.randn(8, d_in) * 0.1 for _ in range(n_calibration)]

    q_naive, s_naive = quantize_symmetric(weight, num_bits)
    recon_naive = dequantize_symmetric(q_naive, s_naive)
    err_naive = quantization_error(weight, recon_naive)

    q_pc, s_pc = quantize_per_channel(weight, num_bits, axis=0)
    recon_pc = dequantize_per_channel(q_pc, s_pc, axis=0)
    err_pc = quantization_error(weight, recon_pc)

    q_gptq, s_gptq, gptq_info = simulated_gptq(weight, calibration, num_bits)
    recon_gptq = dequantize_gptq(q_gptq, s_gptq)
    err_gptq = quantization_error(weight, recon_gptq)

    recon_awq, awq_info = simulated_awq(weight, calibration, num_bits)
    err_awq = awq_info["error"]

    print(f"\n  Full Quantization Comparison ({num_bits}-bit, {d_in}x{d_out} matrix)")
    print(f"  Matrix has {len(outlier_rows)} outlier rows (10x scale)")
    print()
    print(f"  {'Method':<20} {'MSE':>14} {'SNR (dB)':>10} {'Cosine Sim':>12}")
    print(f"  {'-'*58}")
    print(f"  {'Naive per-tensor':<20} {err_naive['mse']:>14.8f} {err_naive['snr_db']:>10.2f} {err_naive['cosine_similarity']:>12.8f}")
    print(f"  {'Per-channel':<20} {err_pc['mse']:>14.8f} {err_pc['snr_db']:>10.2f} {err_pc['cosine_similarity']:>12.8f}")
    print(f"  {'Simulated GPTQ':<20} {err_gptq['mse']:>14.8f} {err_gptq['snr_db']:>10.2f} {err_gptq['cosine_similarity']:>12.8f}")
    print(f"  {'Simulated AWQ':<20} {err_awq['mse']:>14.8f} {err_awq['snr_db']:>10.2f} {err_awq['cosine_similarity']:>12.8f}")

    test_input = np.random.randn(4, d_in) * 0.1
    baseline = test_input @ weight
    output_naive = test_input @ recon_naive
    output_pc = test_input @ recon_pc
    output_gptq = test_input @ recon_gptq
    output_awq = test_input @ recon_awq

    print(f"\n  End-to-End Output Error (matmul with test input):")
    print(f"  {'Method':<20} {'Output MSE':>14} {'Output Cosine':>14}")
    print(f"  {'-'*50}")
    for name, output in [("Naive", output_naive), ("Per-channel", output_pc),
                          ("GPTQ", output_gptq), ("AWQ", output_awq)]:
        out_err = quantization_error(baseline, output)
        print(f"  {name:<20} {out_err['mse']:>14.8f} {out_err['cosine_similarity']:>14.8f}")

    return {"naive": err_naive, "per_channel": err_pc, "gptq": err_gptq, "awq": err_awq}


def memory_calculator(num_params_billions, bits_per_param):
    bytes_per_param = bits_per_param / 8
    total_bytes = num_params_billions * 1e9 * bytes_per_param
    total_gb = total_bytes / (1024 ** 3)
    return total_gb


def print_memory_table():
    print("\n  Memory Requirements by Model and Precision:")
    print(f"  {'Model':<15} {'FP32':>8} {'FP16':>8} {'FP8':>8} {'INT8':>8} {'INT4':>8} {'INT2':>8}")
    print(f"  {'-'*64}")
    for name, params in [("7B", 7), ("13B", 13), ("34B", 34), ("70B", 70), ("405B", 405)]:
        fp32 = memory_calculator(params, 32)
        fp16 = memory_calculator(params, 16)
        fp8 = memory_calculator(params, 8)
        int8 = memory_calculator(params, 8)
        int4 = memory_calculator(params, 4)
        int2 = memory_calculator(params, 2)
        print(f"  {name:<15} {fp32:>7.1f}G {fp16:>7.1f}G {fp8:>7.1f}G {int8:>7.1f}G {int4:>7.1f}G {int2:>7.1f}G")


if __name__ == "__main__":
    np.random.seed(42)

    print("=" * 70)
    print("QUANTIZATION: MAKING MODELS FIT")
    print("=" * 70)

    print("\nSTEP 1: Number Format Comparison")
    print("-" * 50)
    for val in [0.1, 3.14159, -0.00073, 42.5, 0.0000012]:
        display_format_comparison(val)

    print("\n\nSTEP 2: Memory Requirements")
    print("-" * 50)
    print_memory_table()

    print("\n\nSTEP 3: Quantization Methods Comparison")
    print("-" * 50)
    weight_matrix = np.random.randn(128, 256) * 0.02
    weight_matrix[0] *= 15
    weight_matrix[42] *= 8
    compare_quantization_methods(weight_matrix, num_bits=8)
    compare_quantization_methods(weight_matrix, num_bits=4)

    print("\n\nSTEP 4: Bit-Width Sweep")
    print("-" * 50)
    sweep_tensor = np.random.randn(64, 128) * 0.05
    bit_width_sweep(sweep_tensor)

    print("\n\nSTEP 5: Sensitivity Experiment")
    print("-" * 50)
    print("\n  INT8:")
    sensitivity_experiment(num_bits=8)
    print("\n  INT4:")
    sensitivity_experiment(num_bits=4)

    print("\n\nSTEP 6: GPTQ vs AWQ vs Naive (INT4)")
    print("-" * 50)
    full_quantization_comparison(d_in=256, d_out=512, num_bits=4)

    print("\n\nSTEP 7: Distribution Analysis")
    print("-" * 50)
    np.random.seed(0)
    simulated_weights = np.random.randn(1000) * 0.02
    abs_vals = np.abs(simulated_weights)
    pct_in_range = np.mean(abs_vals < 0.1) * 100
    print(f"\n  Simulated weight distribution (1000 params, std=0.02):")
    print(f"  Weights in [-0.1, 0.1]: {pct_in_range:.1f}%")
    print(f"  Weights in [-0.05, 0.05]: {np.mean(abs_vals < 0.05) * 100:.1f}%")
    print(f"  Weights in [-0.01, 0.01]: {np.mean(abs_vals < 0.01) * 100:.1f}%")
    print(f"  Max absolute value: {np.max(abs_vals):.6f}")
    print(f"  Mean absolute value: {np.mean(abs_vals):.6f}")

    histogram = np.histogram(simulated_weights, bins=20)
    print(f"\n  Weight histogram:")
    max_count = max(histogram[0])
    for i in range(len(histogram[0])):
        bar_len = int(histogram[0][i] / max_count * 40)
        lo = histogram[1][i]
        hi = histogram[1][i + 1]
        print(f"  [{lo:>7.4f}, {hi:>7.4f}] {'#' * bar_len} ({histogram[0][i]})")

    print("\n\n" + "=" * 70)
    print("DONE")
    print("=" * 70)
```

## 实际应用(Utilisez-le)

### Utilisation de GPTQModel 量化

```python
# pip install gptqmodel
# from gptqmodel import GPTQConfig, GPTQModel
#
# model_id = "meta-llama/Llama-3.1-8B"
# quant_config = GPTQConfig(bits=4, group_size=128)
#
# model = GPTQModel.load(model_id, quant_config)
# model.quantize(calibration_texts[:128], batch_size=1)
# model.save("llama-8b-gptq-int4")
```

### Utilisation de compresseur LLM 量化为 AWQ 格式

```python
# pip install llmcompressor
# from transformers import AutoModelForCausalLM, AutoTokenizer
# from llmcompressor import oneshot
# from llmcompressor.modifiers.quantization import QuantizationModifier
# from llmcompressor.modifiers.transform.awq import AWQModifier
#
# model_id = "meta-llama/Llama-3.1-8B"
# model = AutoModelForCausalLM.from_pretrained(model_id)
# tokenizer = AutoTokenizer.from_pretrained(model_id)
#
# recipe = [
#     AWQModifier(duo_scaling="both"),
#     QuantizationModifier(ignore=["lm_head"], scheme="W4A16_ASYM", targets=["Linear"]),
# ]
# oneshot(
#     model=model,
#     dataset="perfectblend",
#     splits="train[:512]",
#     recipe=recipe,
#     max_seq_length=512,
#     num_calibration_samples=256,
# )
# model.save_pretrained("llama-8b-awq-int4", save_compressed=True)
# tokenizer.save_pretrained("llama-8b-awq-int4")
```

Les deux méthodes utilisées initialement sont les outils AutoGPTQ et AutoAWQ  déjà archivés; le GPTQModel et le compresseur LLM sont toujours en service.

### 转换为 GGUF(Convertir en GGUF)

```bash
# git clone https://github.com/ggml-org/llama.cpp
# cmake -S llama.cpp -B llama.cpp/build && cmake --build llama.cpp/build --config Release
# pip install -r llama.cpp/requirements.txt
# hf download meta-llama/Llama-3.1-8B --local-dir Llama-3.1-8B
# python llama.cpp/convert_hf_to_gguf.py Llama-3.1-8B --outtype f16 --outfile llama-8b-f16.gguf
# llama.cpp/build/bin/llama-quantize llama-8b-f16.gguf llama-8b-q4km.gguf Q4_K_M
# llama.cpp/build/bin/llama-server -m llama-8b-q4km.gguf -c 4096 -ngl 99
```

转换器不提供 K-quantité 输出(`--outtype` accepté `f32`- Je suis là.`f16`- Je suis là.`bf16`- Je suis là.`q8_0`- Je suis là.`tq1_0`- Je suis là.`tq2_0`Ou `auto`), il est donc nécessaire de l'utiliser `llama-quantize`Il est en train de se faire remarquer.

### 部署量化模型服务 (servir des modèles quantifiés)

```python
# pip install vllm
# vllm serve llama-8b-awq-int4 --max-model-len 8192
```

VLLM Orig生支持 AWQ 和 GPTQ 模型,并从检查点配置中读取量化方法,因此无需传输 `--quantization`参数── il effectue l'antimétude dans le processus de multiplication de la matrice, et pour KV 缓存使用分页注意力──在 H100 上使用 FP8 时,添加 `--quantization fp8_per_tensor`, qui peut être mesurée au chargement par rapport au poids du point de contrôle à 16 points.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-quantization.md`Il est un cadre de décision pour la stratégie de sélection de la quantification appropriée. Il indique la taille du modèle, les exigences de matériel et de qualité des objectifs, il vous indique quel type de format, méthode et étapes d'évaluation vous devez utiliser.

## 练习(Les exercices)

1. 实现分组量化(Group Quantization) ∼ ne pas chaque canal utilise un facteur d'agrandissement, mais un groupe de 128 facteurs d'agrandissement, chacun avec un facteur d'agrandissement.

2. Construire un quantificateur de précision mixte. La première et la dernière couche du réseau multicouche seront quantifiées en INT8, la couche moyenne en INT4 et la même INT8 par rapport à la qualité de sortie de bout en bout, et la mesure par rapport à l'ensemble des économies de mémoire de l'INT8.

3. Pour la formation de la perception quantique réaliser une estimation directe de l'activité de l'ETE, il faut insérer la pseudo quantification et l'anti quantification dans une simple propagation de deux couches de réseau de tâches de retour.

4. 参考 LLM.int8() 构建离群值感知量化器──检测激活幅度超过平均值 6 倍通道,使这些通道保持FP16,其余量化为INT8──在第五步的变压器层上,使用不同离群值(3 倍、6 倍、10 倍) 测量端到端质量──

5. 实现 la mise en œuvre de la mise en œuvre quantique des instruments de qualité.  Donner une matrice de poids déterminée, calculer et montrer la distribution de poids en direct, diagramme de la mise en œuvre quantique de la mise en œuvre de la mise en œuvre quantique, détail de la mise en œuvre des méthodes de calcul, détail de la mise en œuvre des méthodes de calcul.  Définir les méthodes de calcul qui doivent être utilisées pour la mise en œuvre des méthodes de calcul.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| FP16 | “半精度（Half Precision）” | 16 位浮点数，5 位指数、10 位尾数，最大值 65,504，标准推理格式 |
| BF16 | “Brain 浮点数” | 16 位浮点数，8 位指数（范围与 FP32 相同）、7 位尾数，由 Google 为训练设计 |
| FP8 | “8 位浮点数” | 两个变体：E4M3（推理，精度更高）与 E5M2（训练，范围更大），H100 原生支持 |
| INT8 | “8 位整数” | 从 -128 到 127 的 256 个等间距值，需要缩放因子从浮点数映射 |
| INT4 | “4 位整数” | 共 16 个等级，需要复杂方法（GPTQ、AWQ）维持质量 |
| 逐通道量化（Per-channel Quantization） | “每行一个缩放因子” | 每个输出通道单独使用缩放因子，而非整个张量共用一个，大幅降低误差 |
| GPTQ | “海森矩阵方法” | 利用二阶信息最小化输出误差的训练后量化，一次处理一层 |
| AWQ | “激活感知” | 量化前缩放显著权重（与较大激活值相乘的权重），以保护它们 |
| GGUF | “llama.cpp 格式” | 含混合精度层的自包含模型文件，为 CPU 和 Apple Silicon 推理优化 |
| 训练后量化（PTQ） | “训练完再量化” | 无需重训，将已训练模型的权重转为低精度；速度快，但极限压缩时受限 |
| 量化感知训练（QAT） | “边训练边量化” | 在前向传播中插入伪量化，使模型学会容忍舍入，在 INT4/INT2 下更好 |
| 校准数据（Calibration Data） | “那 128 个样本” | 用于运行模型并计算激活统计的小型数据集，以设定缩放因子 |
| 缩放因子（Scale Factor） | “乘数” | 在浮点范围与整数范围间转换：`float_val = int_val * scale` |
| 困惑度差值（Perplexity Delta） | “差了多少” | 原模型与量化模型的困惑度差，< 0.5 为优秀，> 2.0 表示有问题 |

## 延伸阅读(Profondir la lecture)

- [Frantar 等，2022：《GPTQ：生成式预训练 Transformer 的精确训练后量化》](https://arxiv.org/abs/2210.17323): en aidant la région de la mer à orienter le pouvoir de peser, en rendant la mise en œuvre quantique du modèle de langue majeure
- [Lin 等，2023：《AWQ：用于大语言模型压缩与加速的激活感知权重量化》](https://arxiv.org/abs/2306.00978): la quantité de l'énergie utilisée pour la production de l'énergie
- [Dettmers 等，2022：《LLM.int8()：大规模 Transformer 的 8 位矩阵乘法》](https://arxiv.org/abs/2208.07339): permettre de maintenir la précision mixte de FP16 INT8, réaliser un INT8 sans perte de qualité 
- [Xiao 等，2023：《SmoothQuant：大语言模型精确且高效的训练后量化》](https://arxiv.org/abs/2211.10438): Transférer la difficulté de quantification de la valeur active au poids, afin de réaliser le déploiement de W8A8
- [Micikevicius 等，2022：《深度学习的 FP8 格式》](https://arxiv.org/abs/2209.05433):NVIDIA、ARM et Intel  définir E4M3 et E5M2 format de thèmes, ces formats sont maintenant pris en charge H100
