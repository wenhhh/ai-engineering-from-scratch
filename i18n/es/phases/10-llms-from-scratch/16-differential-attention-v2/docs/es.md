# 差分注意力 V2(Attención diferencial (V2))

> Softmax Attention se distribuirá por cada palabra no coincidente en una pequeña probabilidad. Tras el transcurso de 100 mil palabras, el ruido acumulado y inundado de señales. Diferencia Transformer.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 7 第 02 课（自注意力）、阶段 7 第 15 课（注意力变体）、阶段 10 第 14 课（架构详解）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 准确说明 softmax 注意力为什么存在噪音底 (噪楼) y por qué crece con la longitud de la letra abajo.
- 推导差分注意力公式,解释减法为什么能抵消共享噪音分量,同时保留信号──
- La diferencia entre V1 y V2: ¿qué es más rápido, más simple, más estable, y por qué es necesario realizar los cambios necesarios para la producción de entrenamiento previo?
- Utiliza Python puro para realizar la diferenciación de atención de cero y para sintetizar señales y preguntas de ruido para verificar la calidad del ruido.

## 问题(El problema)

标准 softmax Atención es un tema de carácter matemático, en gran escala, se convierte en un problema de ejecución.`q`, atención`softmax(qK^T / sqrt(d))` Softmax 永远不能产生精确零值: cada palabra no coincidente obtendrá un buen probabilidad de calidad. Estos residuos de probabilidad de calidad son ruido, con el aumento de longitud de la siguiente. En 128k 词元下, incluso cada palabra no coincidente sólo representa 0.0001% de la probabilidad. 127.999 相加也占约总量的13%.

实测表现为注意力头干扰:长上下文检索增强生成(RAG) en el fenómeno de la cesión de datos, 100k 词元检索任务中中间信息丢失(Lost in the Middle), así como más de 32k 后大海捞针(Needle-in-haystack) en el基准.

Los tres problemas de DIFF V1 hacen que no pueda entrar en la línea de entrenamiento previo de la línea de agua: cada paso de descifrado necesita cargar dos veces de valor en el caché; requerir auto-definición CUDA 内核, destruir FlashAttention 兼容性; cada uno de los RMSNorm 使 70B以上的长期训练不稳定──DIFF V2(Microsoft unilm 博客,2026 年 1 月 20 日) resolvió tres dos versiones, construir diferencias en el cálculo, y utilizar el control de ruido de la consulta docente.

## 概念(El concepto)

### Softmax 的噪音底 (el suelo de ruido de softmax)

 Para la consulta `q`Con la clave`K = [k_1, ..., k_N]`, atención

```math
w_i = \frac{\exp(q \cdot k_i / \sqrt{d})}{\sum_j \exp(q \cdot k_j / \sqrt{d})}
```

No hay nada .`w_i`Se lo haría si.`k_i`Con`q`完全无关,分数 `q . k_i`También no es 0, sino que en la proximidad de 0 , la diferencia es `||q||^2 / d` Softmax                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `O(1/N)`◊无关词元总贡献为 `O((N-1)/N) = O(1)`, no es una pequeña cantidad.

模型想要类似硬顶-k 的行为:匹配词元权重高,其他位置接近零──Softmax 太平滑,无法直接做到──

### 差分思想 (La idea diferencial)

Se dividirá en dos partes cada Q y K:$Q = (Q_1, Q_2)$¿ Qué ?$K = (K_1, K_2)$△计算两个注意力图:

```math
\begin{aligned}
A_1 &= \mathop{\mathrm{softmax}}(Q_1 K_1^T / \sqrt{d}) \\
A_2 &= \mathop{\mathrm{softmax}}(Q_2 K_2^T / \sqrt{d})
\end{aligned}
```

输出:

```math
\mathop{\mathrm{DiffAttn}} = (A_1 - \lambda \cdot A_2) V
```

减法抵消两个图共享的噪声分布――如果两个图在127,000 无关词元上有近似均权重,随时初始化时就这样,这些权重就会抵消――信号, es decir, el peso máximo en las pocas palabras realmente relacionadas, sólo se抵消在两个图中度相同时; después del entrenamiento del modelo no ocurrirá así―

`lambda`Es un proceso de aprendizaje de la forma en que se puede aprender la forma de`lambda = exp(lambda_q1 dot lambda_k1) - exp(lambda_q2 dot lambda_k2) + lambda_init`Puede ser negativo.`lambda_init`默认是0.8 这样小正数──

### ¿Por qué parece分头降噪(Por qué esta coincide con la cancelación de ruido)

Imagina dos micrófonos con ruido que graban la misma voz, ambos recogiendo voz de conversación y ruido de contexto relacionado. Los dos se reducen, el ruido compartido desaparece.`lambda`El aprendizaje es justo este equilibrio.

### V1 vs V2 de diferencia(V1 vs V2: la diferencia)

V1  mantener los mismos parámetros que el Transformer de línea de base. Para que cada cabeza tenga dos consultas, disminuirá la dimensión de la cabeza a la mitad, la capacidad de expresión de la cabeza se verá afectada, más grave es que cada cabeza también se reduce a la mitad.

V2 duplicará el número de cabezas de consulta, mantendrá el KV  constant, desde el parámetro de proyección superior                                                                                                                                                                                                                                               $O_W$投影── Tres cosas sucedieron al mismo tiempo:

1. 解码速度与基线相当, key value cache sólo se carga una vez.
2. FlashAttention 无需修改,不用自定义内核──
3. 解码算术强度(Arithmetic Intensity) Mejorar, cada uno desde HBM 载入一字节, ejecutar más cálculos。

V2 también ha desplazado el V1 utilizado para la reducción de estabilidad por el RMSNorm. En el entrenamiento previo de la clase 70B, este RMSNorm utiliza el entrenamiento de la última fase no está estable.

### 适用时机(Cuándo alcanzarlo)

| 工作负载 | 收益 |
|----------|---------|
| 长上下文 RAG（64k 以上） | 更干净的注意力图，更少幻觉引用 |
| 大海捞针基准 | 超过 32k 后准确性明显提升 |
| 多文档问答（Multi-document QA） | 减少跨文档干扰 |
| 8k 代码补全 | 收益很小，不值得修改架构 |
| 短对话（< 4k） | 与基线基本无法区分 |

价值随着下文长度增长──4k 词元时,噪音底足够小,标准注意力就好;128k 时,就会带来损害──

### Comparación con otros 2026 años de diseño (¿Cómo se apila con otros 2026 botones)

| 特性 | 是否兼容 DIFF V2？ |
|---------|------------------------|
| GQA | 是，V2 增加 Q 头而非 KV 头 |
| MLA（DeepSeek） | 原理上可以，但尚无将两者结合的公开论文 |
| MoE | 是，注意力独立于 MLP 块 |
| RoPE | 是，无变化 |
| YaRN / 长上下文缩放 | 是，正是 DIFF 最有帮助的场景 |
| FlashAttention | V2 兼容，V1 不兼容 |
| 推测解码（Speculative Decoding） | 是，注意力变化对推测解码循环不可见 |

```figure
differential-attention
```

## 动手实现(Construirlo)

`code/main.py`Usar Python para lograr la diferenciación de atención. Las consultas educativas tienen una estructura de señal y ruido conocida, facilitando la medición directa del ruido.

### 第 1 步: estándar de la máxima atención

Utilizaciones de la base de datos: Lista de la base de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, Lista de datos, de datos, de datos, de datos, de datos, de datos y de datos, de datos, de datos, de datos, de datos, de datos y de datos, de datos, de datos, de datos y de datos, de datos, de datos, de datos y de datos, de datos, de datos y de datos, de datos, de datos, de datos y de datos, de datos, de datos, de datos, de datos y de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de acuerdo con el sitio de un sitio de un sitio de correo de, de, de correo de, de, de un sitio de correo de, de, de correo de, de, de, de, de un sitio de correo de, de, de, de, de, de, de, de un sitio de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de

```python
def softmax(row):
    m = max(row)
    exps = [math.exp(x - m) for x in row]
    s = sum(exps)
    return [e / s for e in exps]
```

### 第 2 步:将 Q、K 拆为两半(Pase 2: Divide Q, K en dos mitades)

V1 方式是头维度减半; V2 方式是保持头维度、头数翻倍──教学实现为清晰起见采用V1,数学完全相同,只是维度管理不同──

### Paso 3: dos ramas de la máxima de la masa suave + subtracción)

```python
A1 = [softmax([dot(q1, k) / scale for k in K1]) for q1 in Q1]
A2 = [softmax([dot(q2, k) / scale for k in K2]) for q2 in Q2]
diff_weights = [[a1 - lam * a2 for a1, a2 in zip(r1, r2)] for r1, r2 in zip(A1, A2)]
out = [[sum(w * v[j] for w, v in zip(row, V)) for j in range(d_v)] for row in diff_weights]
```

Nota: el valor de la reserva se puede absorber en forma negativa.

### 第 4 步:测量噪声抵消(Pase 4: medición de la cancelación del ruido)

Construir una longitud de 1024 secuencias de síntesis, colocar los términos de señal en una posición conocida, el resto de rellenar el ruido.

### Sección 5: V1 vs V2 (contabilidad de parámetros V1 vs V2)

给定配置 ((hidden=4096  heads=32  heads=128), imprimir:

- 基线 Transformer: Q、K、V                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   `hidden * hidden`, MLP para 4 * oculto
- DIFF V1: Q、K                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `hidden * hidden`, V por`hidden * hidden`, invariable; interior dimensiones reducidas a la mitad, aumentando de cabeza en cabeza `lambda`参数                      $(O(\text{heads} \cdot d_{\text{head}}))$¿Qué es eso?
- DIFF V2: Q`2 * hidden * hidden`¿Por qué?`hidden * hidden`, V por`hidden * hidden`◊ 额外维度在 $O_W$Antes de proyectar hacia abajo, aumentar lo mismo.`lambda`参数。

El costo adicional de los parámetros de la impresión de V2 se incrementa aproximadamente por cada bloque de atención.`hidden * hidden`¿Qué es eso?

## 实际应用(Use It)

截至 2026 年 4 月,DIFF V2  aún no ha aparecido en todos los servidores de producción, pero vLLM y SGLang están en integración.

- Microsoft 内部长上下文生产模型──
- Muchos proyectos orientados a 256k o más de la siguiente de la siguiente de la capacitación de modelo abierto de estudio de la repetición.
- En cambio de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura.

En el año 2026:

- Desde el principio, se ha incorporado la diferenciación de atención, después el costo de la reentrenamiento es muy alto.
- 微调长上下文模型,且评估失败主要来自中间信息丢失――在 Q 投影上进行低排适配 (Low-Rank Adaptation, LoRA), puede ser similar a DIFF 结构――

No adaptado a la adopción:

- El modelo secreto de preparación está en funcionamiento en el Ministerio de Educación y Ciencias del Medio Ambiente.
- Por último, el ruido es menos que 16K.

## 交付成果(Envío)

本课产 出  `outputs/skill-diff-attention-integrator.md` Dado un modelo de estructura, objetivos, longitud, imagen y presupuesto de entrenamiento, generará una diferencia de atención para incorporar nuevos entrenamientos o programas de integración de la LORA 微调.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Verificación de la consulta de sintesis sobre el diferencial de la atención del informe de la señal de ruido superior al estándar de la máxima atención suave.

2. Para los modelos de la clase 7B ((oculto=4096]], cabezas=32、d_cabeza=128、32 层), calcular los parámetros de los parámetros de DIFF V1、基线 de DIFF V2, mostrar qué componentes aumentan los parámetros, qué mantienen invariables―

3. 阅读DIFF V1 论文(arXiv:2410.05258) 节 3 y DIFF V2 Hugging Face 博客第 2 节──用两句话解释V1的逐头RMSNorm为何必要,以及V2为何能够移除它而不会导致训练发散──

4. 实现消融实验(Ablación): uso `lambda = 0`(pura primera softmax) con`lambda = 1`(Fase completa reducida) Calculación de diferenciación de atención.`lambda`¿Qué es eso?

5. Para implementar la expansión de la enseñanza, se deben utilizar 8 cabezas KV y 32 cabezas Q.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 差分注意力（Differential Attention） | “两个 softmax 相减” | 将 Q、K 各拆成两半，计算两个 softmax 图，从第一个中减去经 $\lambda$ 缩放的第二个，再乘 V |
| 噪声底（Noise Floor） | “softmax 非零尾部” | softmax 为每个无关词元分配 $O(1/N)$ 权重，在长上下文中总和为 $O(1)$ |
| lambda | “相减缩放量” | 逐头可学习标量，参数化为 `exp(lq1.lk1) - exp(lq2.lk2) + lambda_init`，可为负 |
| DIFF V1 | “ICLR 2025 版本” | 原始差分 Transformer，为保持参数量而将头维度减半，需要自定义内核，解码较慢 |
| DIFF V2 | “2026 年 1 月修正版” | Q 头翻倍、KV 头不变，解码速度与基线相当，兼容 FlashAttention |
| 逐头 RMSNorm（Per-head RMSNorm） | “V1 稳定器” | V1 在相减后应用的额外归一化，V2 为防止训练后期不稳定而移除 |
| 信噪比（Signal-to-noise Ratio） | “多少注意力被浪费” | 真实信号位置权重与无关位置平均权重之比 |
| 中间信息丢失（Lost in the Middle） | “长上下文故障模式” | 长上下文中间文档的检索准确性下降的经验现象，DIFF 可缓解 |
| 算术强度（Arithmetic Intensity） | “每载入字节的 FLOPs” | V2 通过每次 KV 载入处理双倍查询，提高解码算术强度，对内存受限解码很重要 |

## 延伸阅读(Lea más)

- [Ye 等：《差分 Transformer》（arXiv:2410.05258，ICLR 2025）](https://arxiv.org/abs/2410.05258): original, contenido en el estudio de la teoría de la eliminación de ruido y el desarrollo de la experiencia de la eliminación de ruido
- [Microsoft unilm：《差分 Transformer V2》（Hugging Face 博客，2026 年 1 月）](https://huggingface.co/blog/microsoft/diff-attn-v2)Producción: 重写,解码与基线相当,兼容 FlashAttention
- [《理解差分 Transformer 如何释放预训练自注意力》（arXiv:2505.16333）](https://arxiv.org/abs/2505.16333): análisis reducción ¿qué puede recuperar el entrenamiento precoz
- [《共享 DIFF Transformer》（arXiv:2501.17900）](https://arxiv.org/html/2501.17900): Parámento compartido
- [Vaswani 等：《注意力就是你所需要的一切》（arXiv:1706.03762）](https://arxiv.org/abs/1706.03762)Transformer base de la línea
- [Liu 等：《迷失在中间》（arXiv:2307.03172）](https://arxiv.org/abs/2307.03172)DIFF: Atención dirigida a la longitud de la base
