# 开放模型:架构详解(Modelos abiertos: Arquitectura Paseos)

> En la cuarta clase, tú construiste desde cero el modelo GPT-2 Small──2026 años de vanguardia abierto todavía pertenece a la misma familia, simplemente hiciste cinco cambios concretos: usar RMSNorm  sustituir LayerNorm, SwiGLU  sustituir GELU, RoPE  sustituir el código de posición de aprendizaje, GQA o MLA  sustituir el MHA completo, y en gran escala adoptar un mixto especializado  Mixture-of-Experts, MoE)──has dominado el 95% de la cobertura matemática de los cuales──本课并列阅读 L 3、DeepSeek-V3、Mixtral、Qwen 和 Gemma, señalando las diferentes estructuras específicas en donde producen diferencias.

**Type:** Learn
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10，第 04、05、12 课（预训练、扩展、推理）
**Time:** ~45 分钟

## 学习目标 (Objetivos de aprendizaje)

- 阅读 Llama 3、Mistral、Mixtral、Gemma 2、Qwen 2.5 和 DeepSeek-V3 的 config.json,并解释每个字段
-  señalar los cambios concretos de la estructura en relación con los modelos GPT-2 Small, y de la primera naturaleza
-  Sólo según la configuración, calcular la cantidad de parámetros del modelo abierto arbitrario  Cache de valor clave                                                                                                                                                                                                                                                                                                        
- De acuerdo con la limitación de la memoria y la capacidad, el objetivo de la implementación es seleccionar el modelo abierto adecuado

## 问题(El problema)

En la cuarta clase, se escribe un modelo de formato GPT-2 con 350 líneas de numpy. En el segundo ciclo, se escribe un informe técnico de 200 páginas. Se cree que las dos son completamente diferentes, en realidad no. Estas 200 páginas describen la misma estructura, además de cinco razones para la modificación completa, así como detalles de la gran cantidad de implementación de la ampliación.

Este curso es una diferencia de comparación. Para cada familia de modelos abiertos principales, hemos precisado la lista relativa de lo que ha cambiado GPT-2, por qué ha cambiado, cuánto cuesta.

 Recaudación real es: cuando Meta  lanza Llama 5 o DeepSeek  lanza V4, no tienes que re-establecer un modelo cognitivo―, ver la configuración, saber qué opciones de diseño conocidas cambian, entonces puedes entender los efectos de la infraestructura―, cada nuevo modelo solo elige diferentes subconjuntos―.

## 概念(El concepto)

### ¿Qué es el núcleo invariable?

Todos los modelos de auto-regreso abierto comparten la siguiente estructura:

- 词元嵌入矩阵(Token Embedding Matrix,vocab_size x hidden_dim)
- N 个解码器块堆叠:归一化、自注意力、残差、归一化、MLP、残差。
- Finalmente se unificó con la proyección a la dimensión vocab_size, normalmente con el derecho de compartir de emplazamiento.
- El resultado es un error de cálculo.

La estructura es esto, el resto son opciones de diseño ajustables.

### Los 6 nudos que realmente se mueven)

Cada modelo abierto de 2024-2026 años, todos en repetidas opciones de diseño de los mismos seis proyectos:

1. **归一化（Normalization）。**LayerNorm -> RMSNorm。
2. **位置编码（Positional Encoding）。**El aprendizaje de la posición absoluta -> RoPE, así como YaRN、NTK等变体──
3. **激活函数（Activation）。**GELU -> SwiGLU(or GeGLU)
4. **注意力头共享（Attention Head Sharing）。**MHA -> GQA -> MQA -> MLA。
5. **稠密与稀疏 MLP（Dense vs Sparse MLP）。**密 -> 混合专家──
6. **预归一化位置（Pre-norm Placement）。**Mantenerse pre-regulado, retrocederse regreso.

其他 contenidos, como la frecuencia de aprendizaje, la proporción de datos mezclados, la cantidad de grandes cantidades y la longitud de la letra, están en la configuración de entrenamiento, y no en la estructura.

### 选项 1:均方根归一化(Nodo 1: RMSNorm)

层归归一化 (LayerNorm) 次减减平均值、除以标准差、缩放并平移──均方根归归一化 (Rot Mean Square Normalization, RMSNorm) 仅保留缩放:

```math
\mathop{\mathrm{RMSNorm}}(x) = \frac{x}{\sqrt{\mathop{\mathrm{mean}}(x^2) + \epsilon}} \cdot \gamma
```

No se reduce el valor medio, no hay prejuicios, cada palabra se reduce una vez la matriz multiplicada.

代价:无──收益:少量吞吐量提升,代码更简单──

### 选项 2:旋转位置嵌入(Nodo 2: RoPE)

El modelo de GPT-2 está integrado en un módulo de búsqueda de 1024 tramos.

Rotando posición de inserción Rotario posición de inserción, RoPE, Su etc,2021) Antes de la concentración de puntos de concentración, cada Q y K 向量按二维对旋转来注入位置信息──Rotando ángulo es la función de determinación de la posición, por lo tanto no se necesita aprender, tampoco hay problema con el uso de la tabla──借助缩放技巧(NTK 感知插值、YaRN), en el modelo de entrenamiento en 8k 上下文 上下文上, en el momento razonable se puede ampliar a 128k, sólo perder poca precisión──

```
q_rotated = rotate(q, angle(pos))
k_rotated = rotate(k, angle(pos))
score = q_rotated . k_rotated
```

Llama、Mistral、Qwen、DeepSeek 和 Gemma 都使用 RoPE。Gemma 2 采用混合方式:多数层使用 RoPE,其他层使用局部滑动窗口注意力。

### 选项 3:Swish 门控线性单元(Nuevo: SwiGLU)

MLP de GPT-2`x -> gelu(xW1 + b1) -> (...)W2 + b2`✿Swish 门控线性单元(Swish Gated Linear Unit,SwiGLU,Shazeer,2020) se activará sustituido por la unidad de control:

```math
\mathop{\mathrm{SwiGLU}}(x) = (xW_1) \cdot \mathop{\mathrm{sigmoid}}(xW_1) \cdot xV
```

En el caso de las dos conjuntos de proyecciones, sustituye una proyección, por Swish  activar para realizar un control.`ff_dim = 4 * hidden`,SwiGLU en el uso `ff_dim = (2/3) * 4 * hidden = 8/3 * hidden`¿Qué es eso?

### 选项 4:注意力头共享(Nodo 4: Cuidado de la cabeza compartida)

GPT-2 使用**多头注意力（Multi-Head Attention，MHA）**Cada uno tiene su propio Q 、K 、V 投影。

**多查询注意力（Multi-Query Attention，MQA，Shazeer，2019）**让所有头共享一个K 和一个V;; clave de almacenamiento de valores reducido num_heads 倍, típico modelo puede reducirse 12 a 32 veces;; dificultad de precisión en el基准略有下降;;

**分组查询注意力（Grouped-Query Attention，GQA，Ainslie 等，2023）**Es un programa de trabajo de la Comisión.$G$组,组内共享一个K 和一个V──Llama 3 8B 使用 32 个Q 头和 8 个KV 头($G=8$), por lo tanto, el valor de la caché se reduce 4 veces en comparación con el MHA completo.

**多头潜在注意力（Multi-Head Latent Attention，MLA，DeepSeek，2024）**Se puede comprimir a K y V para compartir un potencial de bajo rango, reponerse a proyección de nuevo.

| 方案 | KV 头 | 键值缓存 | 准确性 |
|--------|----------|----------|----------|
| MHA | num_heads | 完整 | 最好 |
| GQA | num_groups (G < num_heads) | 缩小 num_heads / G 倍 | 接近 MHA |
| MQA | 1 | 缩小 num_heads 倍 | 略有损失 |
| MLA | 潜在表示，逐头解压 | 小于 MQA | 接近 MHA |

 Para modelos de más de 13B 参数, GQA o MLA                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

### 选项 5:混合专家(Knob 5: Mezcla de expertos)

密 MLP para cada palabra activar todos los parámetros。MoE MLP Cada bloque contiene K 个专家, así como para cada palabra seleccionar top-k 专家(normalmente top-2) de los routers(Router)。 sólo el peso del especialista seleccionado participar en la transmisión del previo de este palabra。

```
router_logits = xW_r
indices, weights = top_k(router_logits, k=2)
output = sum_i weights[i] * expert[indices[i]](x)
```

吸引力在于: puede tener 64 expertos de 7B, el total de los componentes es grande, pero cada uno de ellos sólo funciona 2 de ellos, por lo que cada componente calcula la cantidad de los componentes con el modelo de 7B es equivalente.

```mermaid
graph LR
    I["词元隐藏状态（Hidden State）"] --> R["路由器（Router）\n(linear -> softmax)"]
    R --> T["Top-k 选择"]
    T --> E1["专家 1\n(MLP)"]
    T --> E2["专家 2\n(MLP)"]
    T --> EN["专家 64\n(MLP，未使用)"]
    E1 --> S["加权求和（Weighted Sum）"]
    E2 --> S
    S --> O["输出（Output）"]

    style EN fill:#eeeeee,stroke:#999,color:#999
    style E1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style E2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style R fill:#1a1a2e,stroke:#e94560,color:#fff
```

优点: igual cálculo, más parámetros, mayor capacidad。缺点: especialista peso todavía necesita almacenarse, por lo que el servicio necesario para mantenerse en el mismo nivel de almacenamiento es más alto que el modelo de eficiencia 密; el balance de carga del router es difícil; el router en sí mismo es un campo de investigación。

### 选项 6: reserva预归一化(Nodo 6: permanece pre-norma)

Primero Transformer en cada subnivel después de la aplicación de la capa de regeneración. Desde GPT-2, cada modelo abierto se colocará en la subnivel antes de la regeneración.

### 逐模型差异比较(Modelo por modelo Diferencia)

Las diferencias se concretarán.

| 模型 | 年份 | 总参数 | 活跃参数 | 归一化 | 激活 | 位置 | 注意力 | MoE | 上下文 |
|-------|------|-------------|---------------|------|-----------|----------|-----------|-----|---------|
| GPT-2 Small | 2019 | 124M | 124M | LayerNorm | GELU | 学习式 | MHA (12 头) | 否 | 1k |
| Llama 3 8B | 2024 | 8B | 8B | RMSNorm | SwiGLU | RoPE | GQA (32/8) | 否 | 128k |
| Llama 3 70B | 2024 | 70B | 70B | RMSNorm | SwiGLU | RoPE | GQA (64/8) | 否 | 128k |
| Llama 3 405B | 2024 | 405B | 405B | RMSNorm | SwiGLU | RoPE | GQA (128/16) | 否 | 128k |
| Mistral 7B | 2023 | 7.2B | 7.2B | RMSNorm | SwiGLU | RoPE | GQA | 否 | 32k |
| Mixtral 8x7B | 2023 | 47B | 13B | RMSNorm | SwiGLU | RoPE | GQA | 是（8 个专家，top-2） | 32k |
| Gemma 2 9B | 2024 | 9B | 9B | RMSNorm (前置+后置) | GeGLU | RoPE + 滑动窗口 | GQA | 否 | 8k |
| Qwen 2.5 72B | 2024 | 72B | 72B | RMSNorm | SwiGLU | RoPE (YaRN) | GQA (64/8) | 否 | 128k |
| DeepSeek V2 236B | 2024 | 236B | 21B | RMSNorm | SwiGLU | RoPE | MLA | 是（160 个专家，top-6） | 128k |
| DeepSeek V3 | 2024 | 671B | 37B | RMSNorm | SwiGLU | RoPE | MLA | 是（256 个专家，top-8） | 128k |
| Spark-X2.5 4B | 2026 | 4.1B | 4.1B | RMSNorm | GeGLU | RoPE + 滑动窗口（3:1） | GQA（16/4），门控输出 | 否 | 1M |

逐列查看:RMSNorm 已普遍使用;SwiGLU 或近亲GeGLU 已普遍使用;RoPE 已普遍使用;7B 以上普遍使用 GQA, excepto por MLA 替代──高端模型的差异在 MoE──

### 阅读 config.json(Leer un config.json)

Llama 3 8B  Configuración:

```
{
  "hidden_size": 4096,
  "intermediate_size": 14336,
  "num_hidden_layers": 32,
  "num_attention_heads": 32,
  "num_key_value_heads": 8,
  "max_position_embeddings": 131072,
  "rope_theta": 500000.0,
  "rms_norm_eps": 1e-5,
  "vocab_size": 128256
}
```

Cada pasaje está a la altura de lo que ya has logrado.
La nueva configuración ha añadido varios segmentos que cambian los resultados del cálculo, por lo que el calculador los lee en estos segmentos:

- `head_dim`Cuando no es igual a`hidden_size / num_attention_heads`时显式设置──Gemma 2 9B 隐藏维度为 3584 头号为 16,但`head_dim`Por lo tanto, su proyección Q es 3584 x 4096, y no cuadrangular.
- `tie_word_embeddings`El problema es que el sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de 525M de configuración de un sistema de configuración de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de un sistema de configuración de configuración de un sistema de un sistema de un sistema de configuración de configuración de un sistema de un sistema de un sistema de un sistema de un sistema de un sistema de configuración de un sistema de un sistema de un sistema de un sistema de un sistema de un sistema de un sistema de un sistema de transmisión de transmisión de transmisión de transmisión de transmisión de transmisión de transmisión de transmisión de transmisión de transmisión de transmisión de transmisión de transmisión de transmisión de transmisión de transmisión de transmisión de transmisión de transmisión de transmisión de transmisión de transmisión de transm
- `layer_types`Con`sliding_window`¿Qué niveles se centran en el texto completo, qué niveles se centran en el texto reciente?

- `hidden_size`: Enlazada en la dimensión.
- `intermediate_size`MLP 隐藏维度,为隐藏的3.5倍, proviene de la cálculo de SwiGLU.
- `num_hidden_layers`¿Qué es lo que está pasando?
- `num_attention_heads`¿Qué es eso?
- `num_key_value_heads`:KV 头数(GQA)。
- `max_position_embeddings`: entrenamiento sobre la longitud de la siguiente.
- `rope_theta`:RoPE 基频──Meta 为长上下文外推, se ampliará de 10k 默认 a 500k──
- `rms_norm_eps`: Número de valores de estabilidad
- `vocab_size`:词元数量──

 Con estos sólo, podemos calcular la cantidad total de elementos                                                                                                                                                                                                                                                         `code/main.py`¿Qué es eso?

### 激活内存预算(Budget de memoria de activación)

参数超过几十亿后, activ value dominated training内存──使用梯度检查点 (梯度检查点) Gradient Checkpointing) 时,预训的经验公式为:

```
activation_mem ~ batch_size * seq_len * hidden_size * num_layers * bytes_per_element
```

Llama 3 8B, lote de tamaño 1, secuencia de longitud 8192, BF16,32 层, dimensiones ocultas 4096: uso de un punto de control sólo activa el valor de alrededor de 8 GB, no utiliza en 40 GB.

### 键值缓存预算(KV presupuesto de caché)

La máxima sobre la siguiente:

```
kv_cache = 2 * num_layers * num_kv_heads * head_dim * max_seq_len * bytes_per_element
```

Llama 3 8B,128k 上下文,BF16, cabeza_dim = oculta / num_heads = 128:
Cada secuencia es por`2 * 32 * 8 * 128 * 131072 * 2 = 17.2 GB`¿Qué es eso?

8B 权重采用BF16为16GB──单个128k 序列的键值缓存就大于权重──这种内存压力推动了GQA、MLA和键值缓存量化研究──

La fórmula asume que cada una de las capas almacenará toda la secuencia. La capa de la ventana de desplazamiento solo necesita guardar las palabras W 个 u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u u

```
kv_cache = 2 * num_kv_heads * head_dim * bytes_per_element
           * (full_layers * max_seq_len + sliding_layers * min(W, max_seq_len))
```

Spark-X2.5 4B Cada uno tiene una capa de atención completa en combinación con tres niveles de ventanas rodantes$W = 512$En su 1M de palabras en el modelo de abajo, cada secuencia en el BF16 es de aproximadamente 38.7 GB. Si todas las 36 capas están almacenadas en la siguiente, entonces se necesita 154.6 GB.

### Diferentes modelos de ventajas en el escenario

- **单张 80GB GPU，不用 MoE**El sistema de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información.
- **单节点（8 张 80GB），大容量**La máxima capacidad en el modelo abierto
- **最强开放能力，接受 MoE 复杂度**: Profundidad Buscar V3、Mixtral 8x22B──Unit activ浮点运算能力最佳──
- **长上下文需求**El proyecto de ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la
- **低延迟服务**Gemma 2 9B ((滑动窗口减少长上下文计算)
- **小内存预算下的长上下文**El modelo de ventana de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de

```figure
rmsnorm-vs-layernorm
```

## 动手实现(Construirlo)

Este código es un calculador. Se le da una configuración arbitraria. json, imprime los componentes de la configuración.

```python
config = {
    "hidden_size": 4096, "intermediate_size": 14336,
    "num_hidden_layers": 32, "num_attention_heads": 32,
    "num_key_value_heads": 8, "vocab_size": 128256,
    "max_position_embeddings": 131072,
}
```

脚本逐字段遍历架构,计算嵌入、注意力(考虑 GQA 缩减,并配置指定时使用显式 `head_dim`(Multiplexing) (incluyendo la configuración de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página de la página de de de de de de de de de de de de de de de de de de de de de de .

Para el modelo, el total de los parámetros y el número de parámetros de la publicación coinciden perfectamente: Llama 3 8B = 8,030,261,248, Gemma 2 9B = 9,241,705,984, Spark-X2.5 4B = 4,112,079,360;; Qwen 2.5 72B = 819,200, esto es exactamente el ejercicio 1──

实现见 `code/main.py`¿Qué es eso?

## 实际应用(Use It)

Utiliza guión de autocarga Llama 3 8B、Mistral 7B、Mixtral 8x7B 和 DeepSeek V3 配置运行计算器,比较参数分布──注意 MoE 模型总参数远超密模型,活跃参数却往往更小── también tenga en cuenta, DeepSeek V3 总参数更多,键值缓存却小于 Llama 3 405B,这是MLA的作用──

 Seguir comparando Gemma 2 9B con Spark-X2.5 4B。 Para ambos, el guión imprimirá el valor clave necesario real de la caché, así como la suposición de que cada nivel sea el valor clave necesario para toda la atención.

Luego ingrese cualquier configuración del modelo local, lea el resumen, y juzgue si su GPU puede o no admitirlo.

## 交付成果(Envío)

本课产 出  `outputs/skill-open-model-picker.md` Proponer un modelo abierto, un esquema de cuantificación de la clase 11, así como una recomendación de la clase 12, y explicar claramente las bases de la selección de seis estructuras.

## 练习(Ejercicios)

1. Desde HuggingFace leer Qwen 2.5 72B  Configuración, desde el cálculo de la cantidad total de elementos, desde el cálculo de la cantidad total de elementos, desde el cálculo de la cantidad total de elementos, desde el cálculo de la cantidad total de elementos, desde el cálculo de la cantidad total de elementos, desde el cálculo de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los cuentas de los cuento de los cuento de los cuento de los cuento de los cuento de los cuento de los cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de

2. DeepSeek V3 utiliza 256 especialistas ‧top-8 路由── calcular activar especialistas ocupa la proporción de especialistas en total, y comparar con Mixtral 8x7B de 8 选2 ‧ from rare疏 (del 25%) a más denso de rare疏 (del 3%), ¿qué significa para la capacidad de cada flotación de puntos de operación?

3. 计算 Llama 3 405B 在 128k 上下文下 FP8 和 BF16 键值缓存──FP8 为 BF16 的一半──单个 8张H100节点(每张80GB,共 640GB,减权重内存)能并行服务多少序列?

4. Gemma 2 交换使用完整注意与滑动窗口注意层―― Si la mitad de la capa utiliza 4096 词元滑动窗口而非完整上下文, escriba la fórmula de缓存键值――总上下文为 8k 时能节省多少内存?

5. Busca un modelo abierto de vanguardia de reciente período publicado después de escribir este curso, identifique cuál de los seis diseños ha elegido, si se introduce el séptimo. Cuando se publica una nueva estructura, el curso ya se ve obsoleto; el objetivo es actualizar el modelo, sin necesidad de reconstruir tu modelo cognitivo.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 均方根归一化（RMSNorm） | “不减均值的 LayerNorm” | 仅按均方根归一化，带可学习缩放，成本更低、效果与 LayerNorm 相当 |
| 旋转位置嵌入（RoPE） | “旋转位置” | 按依赖位置的角度，成对旋转 Q 与 K 向量的二维分量；借助缩放技巧可外推到训练长度之外 |
| Swish 门控线性单元（SwiGLU） | “新的 MLP 激活” | 带 Swish 的门控线性单元：`(xW1) * sigmoid(xW1) * xV`，2024 年后开放模型的标准 |
| 分组查询注意力（GQA） | “折中注意力” | Q 头分为 G 组，每组共享一个 K 和一个 V 头；缩小键值缓存，避免 MQA 的准确性损失 |
| 多头潜在注意力（MLA） | “DeepSeek 的注意力” | 将 K/V 压缩为共享低秩潜在表示，逐头解压，为大型模型提供最小键值缓存 |
| 混合专家（MoE） | “稀疏专家” | 每块 N 个 MLP，路由器逐词元选择 top-k，总参数巨大，活跃参数少 |
| Top-k 路由（Top-k Routing） | “每词元选 k 个专家” | 路由器为每个专家评分，激活最高的 k 个；典型 k 从 2（Mixtral）到 8（DeepSeek） |
| 又一种 RoPE 扩展（Yet another RoPE extension，YaRN） | “拉伸 RoPE” | 插值旋转角，在推理时将上下文从 8k 扩展到 128k 以上 |
| 滑动窗口注意力（Sliding-window Attention） | “不关注全部内容” | 每个词元仅关注最近 $W$ 个词元，将每词元注意力成本限制为 $O(W)$，Gemma 2 与早期 Mistral 使用 |
| 活跃参数（Active Params） | “每词元运行的部分” | MoE 模型中参与每个词元前向传播的参数量，远小于总参数量，决定每词元 FLOPs |

## 延伸阅读(Lea más)

- [Dubey 等，2024：《Llama 3 模型家族》](https://arxiv.org/abs/2407.21783)密 Llama 3 Familiar arquitectura y entrenamiento referencia
- [DeepSeek-AI，2024：《DeepSeek-V3 技术报告》](https://arxiv.org/abs/2412.19437)MLA 无辅助损失负载均衡及 671B MoE
- [Jiang 等，2024：《Mixtral 专家模型》](https://arxiv.org/abs/2401.04088): clásico MoE 开放模型论文
- [Su 等，2021：《RoFormer：以旋转位置嵌入增强 Transformer》](https://arxiv.org/abs/2104.09864): RoPE 论文
- [Shazeer，2020：《GLU 变体改进 Transformer》](https://arxiv.org/abs/2002.05202):SwiGLU、GeGLU 等变体
- [Ainslie 等，2023：《GQA：训练广义多查询 Transformer 模型》](https://arxiv.org/abs/2305.13245):GQA 论文
- [Gemma 2 Team，2024：《Gemma 2：以实用规模改进开放语言模型》](https://arxiv.org/abs/2408.00118): completa y movimiento de la atención mezcla, pre-regulación y posterior regulación
- [Qwen Team，2024：《Qwen 2.5 技术报告》](https://arxiv.org/abs/2412.15115)YaRN 上下文扩展及长上下文 entrenamiento
