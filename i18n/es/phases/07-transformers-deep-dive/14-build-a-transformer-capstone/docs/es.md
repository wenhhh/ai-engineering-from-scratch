# 从零构建 Transformer:综合实践(Construir un Transformer desde cero  La piedra angular)

> 十三课,一个模型,不走捷径──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 01 至 13，不要跳过。
**Time:** ~120 分钟

## 问题(El problema)

Ya has leído todos los artículos, logrado la atención, muchos temas de despliegue, codificación de ubicaciones, codificadores y módulos de descifrador, BERT y GPT  pérdida, MOE, KV 缓存, ahora haz que trabajen juntos en tareas reales.

综合实践(Capstone): en un proyecto de construcción de lenguaje en el nivel de letras, entrenar de extremo a extremo un pequeño solo descifrador Transformer──lo lee Shakespeare, genera nuevos textos de Shakespeare── el modelo es bastante pequeño, el libro de cuentas es poco pequeño 10 minutos; realizar suficiente correctamente, cambiar con un mayor conjunto de datos y prolongar el entrenamiento para obtener un modelo de lenguaje real──

Este es el curso de nanoGPT. No es original: Karpathy 2023 NanoGPT es un programa de referencia que cada estudiante escriba al menos una vez.

## 概念(El concepto)

![从零构建 Transformer 的模块图](../assets/capstone.svg)

La estructura de la página web es la siguiente:

```
输入词元 (B, N)
   │
   ▼
词元嵌入 + 位置嵌入                     ◀── 第 04 课（RoPE 可选）
   │
   ▼
┌──── 模块 × L ────────────────────┐
│  RMSNorm                          │  ◀── 第 05 课
│  MultiHeadAttention（因果）        │  ◀── 第 03 + 07 课（因果掩码）
│  残差连接                         │
│  RMSNorm                          │
│  SwiGLU FFN                       │  ◀── 第 05 课
│  残差连接                         │
└────────────────────────────────── ┘
   │
   ▼
最终 RMSNorm
   │
   ▼
lm_head（与词元嵌入绑定）
   │
   ▼
逻辑值 (B, N, V)
   │
   ▼
错位一个词元的交叉熵                  ◀── 第 07 课
```

### 交付内容(Lo que enviamos)

- `GPTConfig`: concentración de la configuración de todas las super-sensiciones
- `MultiHeadAttention`Por ejemplo, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, el procesamiento en masa, y el procesamiento en masa de procesamiento en masa, y el procesamiento en masa de procesamiento en masa, y el procesamiento en masa de procesamiento en masa.`scaled_dot_product_attention`¿Qué es eso?
- `SwiGLUFFN`El tiempo es el tiempo.
- `Block`La situación de los trabajadores en el sector de la salud se ha vuelto más difícil.
- `GPT`:嵌入、堆叠模块、语言模型头、generate()。
- 带 AdamW、余弦学习率和梯度剪剪的训练循环──
- Usado en el texto de Shakespeare.

### ¿Qué no enviamos?

- RoPE: 第 04 课已概念性实现──这里为简单起见可学习位置嵌入,练习要求转换 into RoPE──
- Casi todos los pasos de la generación se centran en la recalculación completa, más lento pero más simple.
- Atención Flash: PyTorch 2.0+ en el modo de entrada`F.scaled_dot_product_attention`¿Qué es eso?
- MoE: cada módulo de una FFN──第 11 课已介绍 MoE──

### 目标指标(Métricas de objetivos)

Mac M2 笔记本上,4 层、4 头、d_model=128 de GPT en `tinyshakespeare.txt`上训练 2.000 pasos:

-                                                                                                                                                                                                                                                               
- 采样输出具有莎士比亚风格:出现古语、换行及 "ROMEO:" 这样专名──
- 验证损失 (en inglés) (en inglés)

```figure
n5-block-stack
```

## 动手实现(Construirlo)

本课使用 PyTorch,安装 `torch`Es decir, la versión de CPU también se ejecuta.`code/main.py`❖ El guión responsable:

- 缺少 `tinyshakespeare.txt`时下载,或读取本地副本──
- 字节级字符分词器──
- 按 90/10 划分训练/验证集──
- En el hardware de soporte, el uso de bf16 ciclo de entrenamiento de tipo automático de transformación.
-  Entrenamiento terminado después de la adopción

### 第 1 步: datos

```python
text = open("tinyshakespeare.txt").read()
chars = sorted(set(text))
stoi = {c: i for i, c in enumerate(chars)}
itos = {i: c for c, i in stoi.items()}
encode = lambda s: [stoi[c] for c in s]
decode = lambda xs: "".join(itos[x] for x in xs)
```

65 个不同字符,词表很小,vocacab_size 可用 4 字节表示──不用 BPE,也没有分词器复杂问题──

### 第 2 步:模型(Pase 2: modelo)

参见 `code/main.py`◊ módulos directamente adoptados ◊ 5 课标准结构:前置归归一化、RMSNorm、SwiGLU、因果 MHA──4/4/128 配置参数约800K──

### Paso 3: ciclo de entrenamiento

随机取一批长度 256 的词元窗口,前向传播、错位一个词元的交叉、反向传播、AdamW 更新、记录日志,再重复──

```python
for step in range(max_steps):
    x, y = get_batch("train")
    logits = model(x)
    loss = F.cross_entropy(logits.view(-1, vocab_size), y.view(-1))
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    opt.step()
    opt.zero_grad()
```

### Se trata de un proyecto de investigación que se desarrolla en el sector de la energía.

给定提示词,反复前向传播, de arriba a abajo 逻辑值分布采样,追加并继续──500 个词元后停止──

### 第 5 步:阅读输出(Pase 5: lee la salida)

2.000 pasos después:

```
ROMEO:
Away and mild will not thy friend, that thou shalt wit:
The chief that well shame and hath been his friends,
...
```

No es la persona de Shakespeare, pero tiene su forma.

## 实际应用(Use It)

Esta práctica integral es una estructura de referencia.

1. **替换分词器。**Utiliza BPE, por ejemplo `tiktoken.get_encoding("cl100k_base")`◊ 词表 de 65 跃升至约50,000, el modelo también necesita相应扩大──
2. **用更大语料训练。**Uso `OpenWebText`O abrazar la cara`fineweb-edu`◊125M 参数 GPT 在单张 A100 上训练 10B 词元约需24小时──
3. **添加 RoPE、KV 缓存与 Flash Attention。**Siguiente: Exercio por proyecto

Finalmente se puede generar el flujo de 125M en inglés parámetro GPT―no es un modelo de vanguardia, pero el mismo código de ruta, simplemente de mayor tamaño, es la manera en que el Instituto Carpathy、EleutherAI y Allen en 2026 entrenan y estudian los puntos de inspección―.

## 交付成果(Envío)

参见 `outputs/skill-transformer-review.md` Esta habilidad se basa en la precisión del Transformer desde el 0 realizado.

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, el modelo de verificación del último paso de la pérdida de verificación es inferior a 2.0 .`max_steps`¿De 2.000 a 5.000, la pérdida de la prueba continúa mejorando?
2. **中等。**Usando RoPE  sustituible de aprendizaje ubicación emplazada ⋅ ⋅ ⋅`MultiHeadAttention`En el caso de los sistemas de control de datos, el nivel de pérdida de datos de control de datos es igual o inferior.
3. **中等。**En el ciclo de la realización de KV 缓存──分别有缓存和无缓存产生 500 词元,笔记本实际耗时应改善520 倍──
4. **困难。**Por ejemplo, el modelo adiciona un segundo título, prevése un segundo de los siguientes términos, es decir, el prevése de varios términos de DeepSeek-V3 (Multi-Token Prediction, MTP) ⋅ un entrenamiento conjunto, ¿hay ayuda?
5. **困难。**Para reemplazar cada módulo de FFN por 4  expertos en MoE, utilizar un router con un top-2 路由── en el mismo parámetro de activación para observar los cambios de pérdida de prueba──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| nanoGPT | “Karpathy 的教程仓库” | 约 300 行的极简仅解码器 Transformer 训练代码，是典型参考实现。 |
| tinyshakespeare | “标准玩具语料” | 约 1.1 MB 文本，2015 年以来字符语言模型教程都使用它。 |
| 绑定嵌入（Tied embeddings） | “共享输入/输出矩阵” | 语言模型头权重等于词元嵌入矩阵的转置，节省参数、改善质量。 |
| bf16 自动类型转换（bf16 autocast） | “训练精度技巧” | 前向/反向用 bf16，优化器状态保留 fp32；2021 年以来的标准。 |
| 梯度裁剪（Gradient clipping） | “阻止尖峰” | 将全局梯度范数上限设为 1.0，防止训练爆炸。 |
| 余弦学习率调度（Cosine LR schedule） | “2020 年后的默认方案” | 学习率先线性预热，再按余弦衰减到峰值的 10%。 |
| 模型 FLOPs 利用率（Model FLOP Utilization，MFU） | “模型计算利用率” | 实际 FLOPs / 理论峰值；2026 年稠密 40%、MoE 30% 已很出色。 |
| 验证损失（Val loss） | “留出集损失” | 模型未见数据上的交叉熵，用来检测过拟合。 |

## 延伸阅读(Lea más)

- [带注释的 Transformer（The Annotated Transformer，Harvard NLP）](https://nlp.seas.harvard.edu/annotated-transformer/)El libro de la historia de la historia de la historia de la historia de la historia.
