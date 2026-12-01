# 序列到序列模型(Modelos de secuencia a secuencia)

> 两个 RNN 尝试充当翻译器──它们 se encuentran en botellas, es la razón por la que aparecen los mecanismos de atención

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 08（用于文本的 CNN 与 RNN，CNNs + RNNs for Text），阶段 3 · 11（PyTorch 入门，PyTorch Intro）
**Time:** ~75 分钟

## 问题(El problema)

Se puede utilizar una palabra diferente para la entrada y salida, puede pertenecer a diferentes idiomas, la longitud tampoco garantiza la misma".""

序列到序列(Sequencia a secuencia,seq2seq) arquitectura(Sutskever、Vinyals、Le,2014) con un esquema de diseño sencillo resolvió: dos RNN, una lectura de origen y generación de tiempo en el siguiente ciclo, otra lectura de tiempo en el siguiente ciclo, cada uno de los términos generando un objetivo.

Hay dos razones que valgan la pena estudiarlo. Primero, es el caso de fallo de los valores educativos más importantes de la PNL, que puede explicar la atención y el transformador por qué es bueno en esas cosas. Segundo, la obligación de los maestros en el programa de entrenamiento (enforzar a los maestros)  la planificación de la toma de muestras (enmuestreo programado), así como la búsqueda de grupos de ideas (en busca de rayos), todavía se aplica en sistemas modernos de generación dentro del LLM.

## 概念(El concepto)

**编码器（Encoder）。**读取源句的RNN, su estado oculto final es**上下文向量（Context vector）**En teoría, aparte de la forma original del texto fuente, la información debe ser sin pérdida.

**解码器（Decoder）。**Utiliza la siguiente palabra para la iniciación de la masa de velocidad. Cada paso a la entrada de la palabra generada antes, la distribución en la tabla de la palabra objetivo, la toma de ejemplos o la argmax.`<EOS>`O alcanzar la máxima longitud.

**训练（Training）：**Cada paso de cálculo de la pérdida de entropía cruzada, a lo largo de la serie de búsqueda y luego de la transmisión de tiempo en dos redes.

**教师强制（Teacher forcing）。**                                                                                                                                                                                                                                                              `t`La entrada es la posición.`t-1`El método de cálculo puede utilizarse sólo para predecir el modelo, por lo que siempre existe una diferencia de distribución entre el método de cálculo y el método de cálculo, denominado**暴露偏差（Exposure bias）**¿Qué es eso?

**瓶颈（The bottleneck）。**编码器 de origen de texto aprendido todo, todo debe ser presionado en un up下文向量──长句丢失细节,稀有词变模糊,词序调整(chat noir与黑猫) sólo puede basarse en la memoria, y no en la cálculo──

Atención(第 10 课) Deja que el descifrador vea el estado oculto de cada uno de los editores, no sólo el último, por lo que resolver el problema.

```figure
lstm-gates
```

## 动手实现(Construirlo)

### 步骤 1:编码器(Un codificador)

```python
import torch
import torch.nn as nn


class Encoder(nn.Module):
    def __init__(self, src_vocab_size, embed_dim, hidden_dim):
        super().__init__()
        self.embed = nn.Embedding(src_vocab_size, embed_dim, padding_idx=0)
        self.gru = nn.GRU(embed_dim, hidden_dim, batch_first=True)

    def forward(self, src):
        e = self.embed(src)
        outputs, hidden = self.gru(e)
        return outputs, hidden
```

`outputs`形状为            `[batch, seq_len, hidden_dim]`, cada entrada en posición es un estado oculto.`hidden`形状为            `[1, batch, hidden_dim]`, para el último paso.  课说分类时对输出做池化, aquí se conserva el último estado oculto como la siguiente tendencia, ignorando el paso a paso de la salida.

### 步骤 2: Un decodificador)

```python
class Decoder(nn.Module):
    def __init__(self, tgt_vocab_size, embed_dim, hidden_dim):
        super().__init__()
        self.embed = nn.Embedding(tgt_vocab_size, embed_dim, padding_idx=0)
        self.gru = nn.GRU(embed_dim, hidden_dim, batch_first=True)
        self.fc = nn.Linear(hidden_dim, tgt_vocab_size)

    def forward(self, token, hidden):
        e = self.embed(token)
        out, hidden = self.gru(e, hidden)
        logits = self.fc(out)
        return logits, hidden
```

解码器每次调用推进一步──输入 es un conjunto de palabras y estado oculto actual,输出 es el siguiente de los términos de la palabra.

### Paso 3: Lugar de entrenamiento con el maestro obligado

```python
def train_batch(encoder, decoder, src, tgt, bos_id, optimizer, teacher_forcing_ratio=0.9):
    optimizer.zero_grad()
    _, hidden = encoder(src)
    batch_size, tgt_len = tgt.shape
    input_token = torch.full((batch_size, 1), bos_id, dtype=torch.long)
    loss = 0.0
    loss_fn = nn.CrossEntropyLoss(ignore_index=0)

    for t in range(tgt_len):
        logits, hidden = decoder(input_token, hidden)
        step_loss = loss_fn(logits.squeeze(1), tgt[:, t])
        loss += step_loss
        use_teacher = torch.rand(1).item() < teacher_forcing_ratio
        if use_teacher:
            input_token = tgt[:, t].unsqueeze(1)
        else:
            input_token = logits.argmax(dim=-1)

    loss.backward()
    optimizer.step()
    return loss.item() / tgt_len
```

∆ Dos valores de los parámetros deben ser explicados¬`ignore_index=0`跳过填充词元的损失;`teacher_forcing_ratio`Es la probabilidad de que cada paso use palabras reales y no modelos de pronóstico. Desde 1.0, es decir, la obligación del maestro completo, el entrenamiento se desacelera gradualmente hasta aproximadamente 0.5, para reducir el desvio de exposición.

### Paso 4: Gravy Heart推理循环 (círculo de la inferencia, codicia)

```python
@torch.no_grad()
def greedy_decode(encoder, decoder, src, bos_id, eos_id, max_len=50):
    _, hidden = encoder(src)
    batch_size = src.shape[0]
    input_token = torch.full((batch_size, 1), bos_id, dtype=torch.long)
    output_ids = []
    for _ in range(max_len):
        logits, hidden = decoder(input_token, hidden)
        next_token = logits.argmax(dim=-1)
        output_ids.append(next_token)
        input_token = next_token
        if (next_token == eos_id).all():
            break
    return torch.cat(output_ids, dim=1)
```

贪心解码(Greedy decoding) Cada paso selecciona probabilidad máxima de palabras, pero puede desviarse: una vez seleccionado, no puede recibirla.**束搜索（Beam search）** 保留前                  `k`个部分序列, hasta final re-selección de la máxima puntuación de la secuencia completa.

### 步骤 5:演示瓶(El cuello de botella, demostrado)

En el juego de la copia de tareas de entrenamiento`[a, b, c, d, e]`, el objetivo es también `[a, b, c, d, e]` gradualmente aumentar la longitud del proceso, observar la precisión de la tasa

```
seq_len=5   复制准确率: 98%
seq_len=10  复制准确率: 91%
seq_len=20  复制准确率: 62%
seq_len=40  复制准确率: 23%
```

 Un solo GRU  estado oculto  no puede recordar sin perder las entradas de 40 palabras  información existe en cada paso del codificador, pero el descifrador sólo ve el estado final  atención a resolverlo directamente 

## 实际应用(Use It)

PyTorch 提供 basado `nn.Transformer`Y `nn.LSTM`模板──Cabos de la cara `transformers`库提供 BART、T5、mBART、NLLB─, un modelo completo de codificador 解码器 que se ha entrenado en miles de millones de palabras.

```python
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

tok = AutoTokenizer.from_pretrained("facebook/bart-base")
model = AutoModelForSeq2SeqLM.from_pretrained("facebook/bart-base")

src = tok("Translate this to French: Hello, how are you?", return_tensors="pt")
out = model.generate(**src, max_new_tokens=50, num_beams=4)
print(tok.decode(out[0], skip_special_tokens=True))
```

现代编码器解码器用变压器 取代RNN──高层结构,即编码器、解码器、逐词元生成, es igual al artículo de 2014 seq2seq 论文; es diferente de los diferentes módulos de mecanismos internos──

### 何时仍使用基于RNN的 seq2seq(Cuándo todavía alcanzarse para seq2seq basada en RNN)

El nuevo proyecto casi no lo seleccionará, con excepciones específicas:

- En el contexto de la historia, el consumo de los productos de la industria se ha reducido a un nivel de producción.
- Transformer interno costo de almacenamiento no es asequible.
- Teaching. Comprender el codificador. Comprender el transformador.

### 暴露偏差及其缓解方法 (Medios de exhibición y sus mitigations)

- **计划采样（Scheduled sampling）。**En el entrenamiento, disminuye gradualmente la proporción de obligatoriedad del profesor, que el modelo se recupere de sus propios errores
- **最小风险训练（Minimum risk training）。**基于句级 BLEU 分数而非词元级交叉训练, más cerca del objetivo real。
- **强化学习微调（Reinforcement learning fine-tuning）。**Usando el código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de de de de de de código de código de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de

Tres métodos también se aplican a la generación basada en el Transformer.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/prompt-seq2seq-design.md`¿Qué es esto ?

```markdown
---
name: seq2seq-design
description: 为给定任务设计序列到序列（Sequence-to-sequence）流水线。
phase: 5
lesson: 09
---

根据任务（翻译、摘要、释义改写、问题改写），输出：

1. 架构：默认使用预训练 Transformer 编码器–解码器（BART、T5、mBART、NLLB），仅在特定约束下选 RNN seq2seq。
2. 起始检查点：给出名称（`facebook/bart-base`、`google/flan-t5-base`、`facebook/nllb-200-distilled-600M`），与任务和语言覆盖匹配。
3. 解码策略：确定性输出用贪心，质量优先用束搜索（束宽 4-5），多样性优先用带温度的采样，用一句话解释。
4. 交付前应验证的一种失效情况：暴露偏差表现为较长输出的生成漂移，抽取 20 个长度位于第 90 百分位的输出，人工检查。

平行样本不足一百万时，拒绝推荐从零训练 seq2seq。对使用贪心解码生成用户可见内容的流水线，指出其脆弱性，因为贪心会重复、陷入循环。
```

## 练习(Ejercicios)

1. **简单。**实现 tareas de reproducción de juguetes, en el objetivo igual a la fuente de entrada y salida de la formación GRU seq2seq, medida de longitud 5、10、20 时的准确率,复现瓶──
2. **中等。**Añadir un conjunto de 3 de los conjuntos de búsqueda de palabras en un pequeño lenguaje, en comparación con el de la lenguaje en el que se encuentran las palabras en el registro.
3. **困难。**En 10k para la traducción de los datos de la modificación`facebook/bart-base`◊ para dejar de entrar, comparar modelos de configuración pequeña con modelos de base, reportar BLEU, y seleccionar 10 ejemplos de configuración.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 编码器（Encoder） | 输入 RNN | 读取源，生成逐步隐藏状态及最终上下文向量。 |
| 解码器（Decoder） | 输出 RNN | 从上下文向量初始化，逐个生成目标词元。 |
| 上下文向量（Context vector） | 摘要 | 编码器最终隐藏状态，大小固定，正是注意力解决的瓶颈。 |
| 教师强制（Teacher forcing） | 使用真实词元 | 训练时输入真实的前一词元，使学习稳定。 |
| 暴露偏差（Exposure bias） | 训练与测试差距 | 用真实词元训练的模型从未练习如何从自身错误中恢复。 |
| 束搜索（Beam search） | 更好的解码 | 每步保留前 k 个部分序列，而非贪心地直接选定。 |

## 延伸阅读(Lea más)

- [Sutskever、Vinyals、Le（2014）：使用神经网络进行序列到序列学习（Sequence to Sequence Learning with Neural Networks）](https://arxiv.org/abs/1409.3215)Secuencias de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de de la historia de la historia de de la historia de de de de de la historia de de de de de la historia de de de de la historia de la historia de de de la historia de de de la historia de los tiempos de de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos de los tiempos
- [Cho 等（2014）：使用 RNN 编码器–解码器学习短语表示以进行统计机器翻译（Learning Phrase Representations using RNN Encoder-Decoder for Statistical Machine Translation）](https://arxiv.org/abs/1406.1078)Introducción de GRU y el marco de los codificadores
- [Bahdanau、Cho、Bengio（2014）：联合学习对齐与翻译的神经机器翻译（Neural Machine Translation by Jointly Learning to Align and Translate）](https://arxiv.org/abs/1409.0473)En el caso de los niños, el tema es:
- [PyTorch 从零实现 NLP 教程（NLP from Scratch）](https://pytorch.org/tutorials/intermediate/seq2seq_translation_tutorial.html): se puede construir de secuencia de secuencia 加注意力代码──
