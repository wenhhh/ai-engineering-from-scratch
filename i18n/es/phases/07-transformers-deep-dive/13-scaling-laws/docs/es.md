# 扩展定律(Leyes de escala)

> El modelo es más grande, el pérdida es más bajo. Hoffmann dice que el proceso de cálculo es más complejo.

**Type:** Learn
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 07（GPT）
**Time:** ~45 分钟

## 问题(El problema)

 poseer C FLOPs  entrenar presupuesto 并 desea obtener el mejor modelo, tiene dos parámetros de ajuste:

1. **多少参数（N）？**模型越大, capacidad越高──
2. **多少训练词元（D）？**Cada vez más datos, cada vez más capacidad de utilización.

FLOPs 近似按 `6 × N × D`¿Qué mejor? ¿Qué mejor?

Antes de 2022, la respuesta es: 大力增加 N── GPT-3(2020) hay 175B 参数, en aproximadamente 300B 词元上训练, cada参数 alrededor de 1,7 词元── Kaplan 扩展定律支持这一做法──

Hoffmann 等(2022) entrenamiento Chinchilla 小型模型家族时发现不同结论:最优比例更接近**每参数 20 个词元** La cantidad de entrenamiento de GPT-3 es de aproximadamente 10 veces.  Chinchilla(70B 参数、1.4T 词元) con un costo de la evaluación de 2,5 veces más bajo, en todos los ensayos de base, derrotó a GPT-3(175B、300B 词元) 

En 2026 pertenece al mundo de la ley Chinchilla, pero hay un importante giro. Llama 3 8B ha entrenado 15 millones de palabras, cada parámetro 1,875 palabras, alcanzando Chinchilla 94 veces la mejor proporción. Para el modelo de uso a gran escala, el cálculo de costos es más importante que el costo de entrenamiento, por lo que superó el exceso de entrenamiento de Chinchilla, a cambio de tomar posesión de más pequeños, es la práctica estándar de 2026:

## 概念(El concepto)

![Chinchilla 曲线：不同 N/D 比例下损失与计算量的关系](../assets/scaling-laws.svg)

### Hoffmann 定律 (la ley de Hoffmann)

El artículo de Chinchilla 文章给出的损失规律为:

```math
L(N, D) = \frac{A}{N^\alpha} + \frac{B}{D^\beta} + E
```

- $N$= 参数量(不含嵌入)
- $D$= 训练词元数──
- $\alpha \approx 0.34$¿Qué es esto?$\beta \approx 0.28$(Gran número de palabras)
- $E \approx 1.69$, no hay límite de pérdida.
- $A \approx 406$¿Qué es esto?$B \approx 411$¿Qué es eso?

扩展时,两项相互权衡──固定计算量($C = 6ND$), para$N$求导并求解──采用上述 $\alpha$Con$\beta$时, el índice de ganancias se diferencia por$N$取 0.45 $D$El porcentaje de mejor calidad de la producción se incrementará con el presupuesto.`code/main.py`通过网格搜索求解──论文中直接测量最优点位置的前两种拟合方法将两个指数都定在0.5左右, de ahí obtener una relación fija de la experiencia.$D = 20N$¿ Qué pasa ?$C = 6ND$, experiência法则写作:

```math
\begin{aligned}
N_{\text{opt}} &\approx 0.22 \times (C/6)^{0.5} \\
D_{\text{opt}} &\approx 4.5 \times (C/6)^{0.5} \\
D_{\text{opt}} / N_{\text{opt}} &\approx 20
\end{aligned}
```

計算最优: cada参数 20 个词元。

### ¿Por qué todavía hay que sobreentrenar?

Sin embargo, el costo de entrenamiento sólo se paga una vez, y el costo de la evaluación se mantiene pagado.

Para el servicio mensual de mil millones de palabras, el método de Llama es entrenar más pequeños modelos, entrenar más tiempo, 8B  combinación de 15T 词元 profundidad optimizó el método:

- 能放入消费级GPU──
- 延迟仅为Chinchilla 最优 70B 模型的一小部分──
- La calidad de la mayoría de las tareas ya está suficientemente cerca.

DeepMind 2024 论文 过度训练是新的最优(Over-training es el nuevo óptimo) Se ha realizado formalización en este sentido.

### 涌现与平滑性 (emergencia frente a la suavidad)

Una de las teorías es que el cálculo, la teoría de varios pasos, la capacidad de seguir las ideas y la cadena de pensamiento surgen de forma repentina en una escala determinada.

Schaeffer etc. (en 2023) considera que es una hipótesis de medición: los indicadores de surgimiento utilizan no continuas evaluaciones, como la exactitud de la correspondencia, el nivel de precisión de la valuación, ocultando la mejora de la lógica de la base.

El consensus de 2026 es: basado en la predicción de pérdidas continuas, el salto de base es siempre un fenómeno de evaluación.

### 2026 年全貌(La imagen de 2026)

扩展定律 todavía vigente, pero:

| 因素 | 如何变化 |
|--------|-------------|
| 数据质量 | 筛选“好”词元（Phi 式）带来 >2× 有效计算量的曲线位移 |
| MoE | 总参数与激活 FLOPs 解耦，按激活 FLOPs 研究扩展定律 |
| 后训练 | 某些能力（指令遵循、代码）受 SFT+RLHF 影响大于预训练 |
| 多模态 | 图像与文本词元共同扩展，各模态有独立曲线 |
| 合成数据 | 模型生成训练数据，有效计算量可产生复合收益 |

Muon 优化器(Kimi Moonlight,2024) en comparación con AdamW 展示约2× 有效计算量收益──部分 2026年训练默认使用 Muon──它改变扩展定律的绝对常数,而不是形状──

```figure
scaling-laws
```

## 动手实现(Construirlo)

参见 `code/main.py` Hemos logrado la ecuación de pérdida de Chinchilla, y hemos logrado el mejor cálculo de varios presupuestos.$(N, D)$¿Qué es eso?

### Paso 1: pérdida de chinchilla)

```python
def chinchilla_loss(N, D, A=406.4, B=410.7, alpha=0.34, beta=0.28, E=1.69):
    return A / N ** alpha + B / D ** beta + E
```

En fijo$C = 6ND$¡¿Qué es eso?$L$ Sobre $(N, D)$de la línea alta no busca el valor mínimo.

### Paso 2: límite óptimo de cálculo)

¿ Qué ?`1e17`¿ Qué ?`1e25`FLOPs  presupuesto, busca satisfacción $6ND = C$Y hacer que las pérdidas sean mínimas $(N, D)$, % de pruebas$D/N \approx 20$¿Qué es eso?

### Paso 3: costo de formación excesiva

計算訓練小 10 倍模型時付額外損失,即 N 為最佳值的 1/10、D 為最佳值的 10 倍──同時報告改變推論 FLOPs 節省量,它與 N 成比例──

### 第 4 步:与真实模型比较(Pase 4: comparación con modelos reales)

代入 GPT-3、Chinchilla、Llama 3 8B、DeepSeek-V3(activparamén-`(N, D)`Para, comparar pérdidas de previsión con pérdidas de informe.

## 实际应用(Use It)

Usted no es probable que entrenar el modelo de la vanguardia, pero la ley de expansión puede decirte:

1. **微调数据是否足够。**Si los datos de tareas son inferiores a 20 palabras por parámetro del modelo básico, se prevé que la pérdida se produzca en algún límite inferior.
2. **是否选更大基础模型。**Si el presupuesto es total para la investigación, se debe priorizar el modelo más pequeño, el entrenamiento más largo.
3. **收益何时递减。** Más allá de Chinchilla                                                                                                                                                                                                                                                           

**2026 年研究方向：**

- **数据受限区间（Data-constrained regime）。**网络高质量词元有限,过后的英语约510亿.前沿预训练正接近这一上限.
- **计算倍增技巧（Compute-multiplier tricks）。**Muon, MoE, mejores datos se seleccionan para cambiar el número de frecuencias absolutas, y no el número de frecuencias.
- **强化学习扩展定律（Scaling laws for RL）。**尚未 resuelto. La evidencia temprana indica que el tipo de entrenamiento en la química es muy similar, pero el índice es muy diferente al de la preparación.

## 交付成果(Envío)

参见 `outputs/skill-training-budget-estimator.md` Esta habilidad se basa en el presupuesto de cálculo, la implementación de restricciones y pérdida de objetivos, para la selección de nuevos entrenamientos `(N, D, hours, GPU)`¿Qué es eso?

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, imprimir presupuesto `1e20`¿Qué es esto?`1e22`¿Qué es esto?`1e24`¡ Qué bueno !$(N, D)$, comparado con el modelo real.
2. **中等。**实现 Hoffmann's los perdidos  calcular la curva de la cantidad `log10(C)`关系──找出何时该定律预测再降低 0.1 交叉需要 $>10^{28}$Los FLOPs.
3. **困难。**En el mismo conjunto de datos entrenar 5 modelos de microtipo ((100K a 10M 参数), adaptarse a su propia ley de expansión, estimación $\alpha$Y $E$¿En qué medida su índice coincide con el valor público?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 参数（Parameters，N） | “模型大小” | 非嵌入权重数量，决定容量。 |
| 词元（Tokens，D） | “训练数据” | 见过的训练词元数量，决定参数利用程度。 |
| 计算量（Compute，C） | “花掉的 FLOPs” | 标准 Transformer 近似为 `6 × N × D`。 |
| Chinchilla 最优（Chinchilla-optimal） | “D/N ≈ 20” | 使每预训练 FLOP 损失最低的比例。 |
| 过度训练（Over-training） | “超过 Chinchilla” | 花额外训练 FLOPs 节省推理 FLOPs；D/N >> 20。 |
| 不可约损失（Irreducible loss） | “下限” | 扩展定律的 $E$ 项，即数据本身的熵。 |
| 涌现能力（Emergent capability） | “规模增大时突然跳跃” | 常是评分器假象；连续损失是平滑的。 |
| 有效计算量（Effective compute） | “训练效率倍增器” | 更好的数据、优化器或架构，使一次 FLOP 发挥更大作用。 |

## 延伸阅读(Lea más)

- [Kaplan 等（2020）：神经语言模型扩展定律（Scaling Laws for Neural Language Models）](https://arxiv.org/abs/2001.08361)El estudio de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de los Estados de los Estados de los Estados Unidos.
- [Hoffmann 等（2022）：训练计算最优的大语言模型（Training Compute-Optimal Large Language Models）](https://arxiv.org/abs/2203.15556)¿Qué es eso?
- [Schaeffer 等（2023）：大语言模型的涌现能力是海市蜃楼吗？（Are Emergent Abilities of Large Language Models a Mirage?）](https://arxiv.org/abs/2304.15004):将涌现视为测量假象──
- [Sardana、Frankle（2024）：超越 Chinchilla 最优：在语言模型扩展定律中计入推理（Beyond Chinchilla-Optimal: Accounting for Inference in Language Model Scaling Laws）](https://arxiv.org/abs/2401.00448)El exceso de entrenamiento de Lama ¿Por qué se adapta a su carga?
- [Jordan 等（2024）：Muon：神经网络隐藏层优化器（Muon: An optimizer for hidden layers in neural networks）](https://kellerjordan.github.io/posts/muon/)2× 计算倍增器──
