# 完整 Transformer:编码器与解码器(El Transformer completo  Encoder + Decoder)

> La atención es la principal parte, la diferencia, la regeneración, la red y la atención de la intersección, etc.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力），阶段 7 · 04（位置编码）
**Time:** ~75 分钟

## 问题(El problema)

                                                                                                                                                                                                                                                              

En el 2017 Vaswani integró seis decisiones de diseño, transformando una capa de atención en módulos que pueden ser acumulados.

Este curso explica este subconstrucción. Posterior cursos: sesiones 06  sesiones 07  sesiones 08  sesiones 08  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones  sesiones ones  sesiones  sesiones  sesiones  sesi ones  sesi ones  sesi ones  sesi ones  sesi ones  sesi ones  sesi ones  sesi ones  sesi ones  sesi ones  sesi ones  sesi  sesi ones  sesi ones  sesi ones  sesi  sesi  sesi ones  sesi  sesi  sesi  sesi ones  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi  sesi 

## 概念(El concepto)

![编码器与解码器模块内部及连接方式](../assets/full-transformer.svg)

### 六个组成部分 (Las seis piezas)

1. **嵌入与位置信号。**词元转为向量──通过 RoPE (现代) 或正弦编码 (经典) 进入位置──
2. **自注意力（Self-Attention）。**Cada posición está en todas las demás posiciones.
3. **前馈网络（Feed-Forward Network，FFN）。**逐位置的两层多层感知机(Multi-Layer Perceptron,MLP):`W_2 · activation(W_1 · x)`◊ la proporción de expansión es de 4×¬
4. **残差连接（Residual Connection）。** `x + sublayer(x)` Sin ella, más de 6 niveles de la escalera posterior desaparecerán
5. **层归一化（Layer Normalization）。** `LayerNorm`O moderno `RMSNorm`, estabilizar el residuo.
6. **交叉注意力（Cross-Attention，仅解码器）。** Inquiries de descifrador, clave y valor de descifrador de salida

 observar el flujo de la masa a través de un módulo: atención a través de la posición de la mezcla de información, residuos a su paso hacia adelante, FFN  ejecutar cambios, regeneración mantener la estabilidad del flujo,

```figure
transformer-block
```

### 编码器模块,供 BERT、T5 编码器使用(Bloque de codificación (utilizado por BERT, codificador T5)

```
x → LN → MHA(自注意力) → + → LN → FFN → + → 输出
                     ^              ^
                     |              |
                     └── 残差连接 ──┘
```

El codificador es doble, no tiene encubrimiento, todos los lugares pueden ver todos los lugares.

### 解码器模块,供 GPT、T5 解码器使用(bloque de decodificación (utilizado por GPT, T5 decodificador))

```
x → LN → MHA(带掩码自注意力) → + → LN → MHA(与编码器交叉注意力) → + → LN → FFN → + → 输出
```

En la estructura del GPT, la atención de la intersección se omite, sólo se conserva con la atención de la intersección y FFN.

### Antes de la norma y después de la norma)

El artículo original involucrado en la comparación es:`x + sublayer(LN(x))`Con`LN(x + sublayer(x))`◊ Posterior integración en 2019 años antes y después perder el青, porque no hay un pre-calor preciso es difícil de entrenar en la red profunda── Posterior integración  Sublayer*之前* aplicación `LN`) es el 2026 año de acuerdo:Llama, Qwen, GPT-3+, Mistral 都使用它.

### Modelo de modernización de 2026 años (Bloque modernizado de 2026)

Vaswani 2017 utiliza LayerNorm y ReLU。现代技术将两者都替换了──

| 组件 | 2017 | 2026 |
|-----------|------|------|
| 归一化 | LayerNorm | RMSNorm |
| FFN 激活 | ReLU | SwiGLU |
| FFN 扩展比例 | 4× | 2.6×（SwiGLU 使用三个矩阵，总参数量相同） |
| 位置 | 正弦绝对位置 | RoPE |
| 注意力 | 完整 MHA | GQA（或 MLA） |
| 偏置项 | 有 | 无 |

均方根归一化(Rot Mean Square Normalization,RMSNorm) elimina la media de LayerNorm, menos una vez reducción,节省计算,且实测至少同样稳定──在 Llama、PaLM 和 Qwen 论文中,SwiGLU(`Swish(W1 x) ⊙ W3 x`En comparación con la RELU/GELU FFN, la dificultad se ha mejorado aproximadamente en 0,5 puntos.

### 参数量 (conto de parámetros)

 para `d_model = d`、FFN                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `r`De un módulo:

- El MHA:`4 · d²`(Q、K、V、O 投影)
- FFN(SwiGLU):`3 · d · (r · d)`¿ Qué es esto ?`3rd²`
- 归一化:可忽略

En el`d = 4096, r = 2.6, layers = 32`(大致为 Llama 3 8B)时,总量为:`32 · (4·4096² + 3·2.6·4096²) ≈ 32 · (67M + 131M) ≈ 32 · 198M ≈ 6.3B`个模块参数,加上约1B的嵌层与输出头参数(128K 词表 × 4096,非共享权重),总计接近公布的8B──真实模型使用GQA(更小的K 和 V 投影) 与更宽的FFN(`r = 3.5`), el parámetro se trasladará de la atención a FFN, pero el total sigue cerca de 8B¬.

## 动手实现(Construirlo)

### 第 1 步:基础模块(Pase 1: los bloques de construcción)

Uso de la sección 03 课的微型 `Matrix`类(为保持独立,复制到本文件):

- `layer_norm(x, eps=1e-5)`: reducción del valor medio,
- `rms_norm(x, eps=1e-6)`: Más allá de la raíz media, no menos la media.
- `gelu(x)`Con`silu(x) * W3 x`(SwiGLU)
- `ffn_swiglu(x, W1, W2, W3)`¿Qué es eso?
- `encoder_block(x, params)`Con`decoder_block(x, enc_out, params)`¿Qué es eso?

完整连接见 `code/main.py`¿Qué es eso?

### Paso 2: conectar un codificador de 2 capas y un decodificador de 2 capas)

Para la composición de módulos, para la salida de los codificadores, para la entrada de los codificadores, para cada nivel de atención de la intersección.

```python
def encode(tokens, params):
    x = embed(tokens, params.emb) + sinusoidal(len(tokens), params.d)
    for block in params.encoder_blocks:
        x = encoder_block(x, block)
    return x

def decode(target_tokens, encoder_out, params):
    x = embed(target_tokens, params.emb) + sinusoidal(len(target_tokens), params.d)
    for block in params.decoder_blocks:
        x = decoder_block(x, encoder_out, block)
    return x
```

### Paso 3: ejecutar en un ejemplo de juguete

输入 6 个词元的源序列与 5 个词元的目标序列──验证输出形状为 `(5, vocab)` No se practica entrenamiento, se centra en la estructura y no en la pérdida.

### 第 4 步:换入 RMSNorm 与 SwiGLU(Pase 4: intercambiar en RMSNorm + SwiGLU)

Para reemplazar la capa Norma y ReLU-FFN por RMSNorm y SwiGLU, confirma la forma todavía corresponde.

## 实际应用(Use It)

PyTorch/TF                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `nn.TransformerEncoderLayer`¿Qué es esto?`nn.TransformerDecoderLayer`Pero la mayoría de 2026 años producir código de auto-realización de módulos, porque:

- La atención flash en la atención interna se utiliza, y no a través de `nn.MultiheadAttention`¿Qué es eso?
- 标准库参考实现没有 GQA / MLA。
- RoPE、RMSNorm、SwiGLU no es la configuración por defecto de PyTorch.

Abrazar la cara`transformers`Hay un claro módulo de referencia que vale la pena leer:`modeling_llama.py`Es un módulo típico de módulos de codificación de 2026 de aproximadamente 500 páginas, que vale la pena leerlo por completo una vez.

**编码器、解码器与编码器—解码器如何选择：**

| 需求 | 选择 | 示例 |
|------|------|---------|
| 分类、嵌入、文本问答 | 仅编码器 | BERT, DeBERTa, ModernBERT |
| 文本生成、聊天、代码、推理过程 | 仅解码器 | GPT, Llama, Claude, Qwen |
| 结构化输入 → 结构化输出（翻译、摘要） | 编码器—解码器 | T5, BART, Whisper |

仅解码器在语言领域胜出,因为它扩展最直接,兼顾理解与生成──当输入具有明确源序列身份时,例如翻译、语音识别、结构化任务,编码器解码器仍然最适合──

## 交付成果(Envío)

参见 `outputs/skill-transformer-block-reviewer.md`◊ este conocimiento se aplica a la formación de los nuevos transformadores 模块实现,标出缺失部分 (RMSNorm, GQA, FFN 扩展比例) ◊

## 练习(Ejercicios)

1. **简单。**En el`d_model=512, n_heads=8, ffn_expansion=4, swiglu=True`下计算 encoder_block 的参数──实现模块,并用 `sum(p.numel() for p in block.parameters())`验证。
2. **中等。**Desde la posterior regeneración de cambios a la anterior regeneración. Iniciación de ambos, en la medida de la composición de 12 niveles de entrada y entrada.
3. **困难。**En la tarea de reproducción de juguetes se realiza 4 niveles de codificador 解码器 逆序复制 `x`• ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 模块（Block） | “一个 Transformer 层” | 归一化、注意力、归一化、FFN 的堆叠，外包残差连接。 |
| 残差（Residual） | “跳跃连接” | 输出 `x + f(x)`，使梯度能流过深层堆叠。 |
| 前置归一化（Pre-norm） | “先归一化，而非后归一化” | 现代方案 `x + sublayer(LN(x))`，无需复杂预热即可训练更深网络。 |
| 均方根归一化（RMSNorm） | “不减均值的 LayerNorm” | 除以均方根，少一次操作，实测稳定性相同。 |
| SwiGLU | “大家都换用的 FFN” | `Swish(W1 x) ⊙ W3 x → W2`，语言模型困惑度优于 ReLU/GELU。 |
| 交叉注意力（Cross-attention） | “解码器如何看到编码器” | Q 来自解码器、K/V 来自编码器输出的 MHA。 |
| FFN 扩展比例（FFN expansion） | “中间 MLP 有多宽” | 隐藏大小与 d_model 之比，通常为 4（LayerNorm）或 2.6（SwiGLU）。 |
| 无偏置（Bias-free） | “去掉 +b 项” | 现代技术栈在线性层省略偏置；困惑度略有改善，模型更小。 |

## 延伸阅读(Lea más)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）](https://arxiv.org/abs/1706.03762)El proyecto de ley de la Unión Europea (UE) se ha desarrollado en el marco de la política de la Unión Europea.
- [Xiong 等（2020）：论 Transformer 架构中的层归一化（On Layer Normalization in the Transformer Architecture）](https://arxiv.org/abs/2002.04745): Preposición en la red profunda ¿qué es mejor que posterior reposición?
- [Zhang、Sennrich（2019）：均方根层归一化（Root Mean Square Layer Normalization）](https://arxiv.org/abs/1910.07467)Es una norma.
- [Shazeer（2020）：GLU 变体改进 Transformer（GLU Variants Improve Transformer）](https://arxiv.org/abs/2002.05202)El trabajo de la empresa es de gran alcance.
- [HuggingFace 的 `modeling_llama.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/llama/modeling_llama.py):2026 典型仅解码器模块──
