# Show-o 与离散扩散统一模型 (Modelos unificados de Show-o y Discreto-Difusión)

> Transfusión 混合连续与离散表示──Show-o(Xie 等人,2024 年 8 月)走另一条路:文本词元采用因果下一词元预测,图像词元采用 MaskGIT 式掩码离散扩散(Máscarada dispersón)── ambas se encuentran dentro del mismo cambio de máquina, utilizando la mezcla de atención掩码── Resultado en una red de base、 cada modelo un分词器、 una forma de pérdida  se va a ampliar el siguiente término para ocultar) 统一 VQA、文图、图像补充混合模生成──本课和理 Show-o 设计, explica por qué el ocultamiento de la distribución Transmu mu puede hacerse simultáneamente、 generar imágenes en pocos pasos,并与融合、E3 对照──

**Type:** Learn
**Languages:** Python, TypeScript（标准库，掩码离散扩散采样器）
**Prerequisites:** 阶段 12 · 13（Transfusion）
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释掩码离散扩散:均遮蔽词元,再要求变换器恢复它们的调度──
- Desde velocidad y calidad comparación y seguimiento de imágenes de resolución (Show-o、MaskGIT) y auto-regreso de imágenes de resolución (Chameleon、Emu3)
- Explicar Show-o con las mismas tareas de control de puntos de tratamiento:
- 选择掩码调度 (余弦、线性、截断), con el fin de determinar su impacto en la calidad de la muestra.

## 问题(El problema)

Transfusión 双损失训练有效,但动态更难处理: continuous扩散损失与离散 NTP 损失的数值尺度不同──平衡损失权重需要超参数搜索──架构有效,却复杂──

La respuesta de Show-o es mantener dos modalidades de separación como el camaleón, pero con ocultar la dispersión y la generación de imágenes, en lugar de la generación en orden.

## 概念(El concepto)

### 掩码离散扩散 ((mascarada difusión discreta,MaskGIT)

Chang 等人(2022) original MaskGIT 技巧很简洁──从完全遮蔽的图像开始, cada palabra es especial `<MASK>`ID── por paso y paso de pronóstico de todos los términos de cobertura, mantenimiento de la máxima de la máxima de la máxima K 预测, restante re-configuración── aproximadamente 8-16 veces代后, todos los términos se llenan── por paso de levantamiento de la cantidad de cobertura necesita regular, 余弦调度效果好──

訓練简单: desde [0, 1] 均采样遮蔽比例, aplicado a imágenes VQ 词元上, entrenamiento de cambios de máquina de recuperación de la parte cubierta── esto es exactamente lo que BERT hace en el texto, ampliado hasta la generación de imágenes──

### Show-o: un cambio de máquina,混合掩码(Show-o: un transformador, máscara híbrida)

Show-o va a poner en el modelo de lenguaje de cambio de la máquina de mostrar.

- 文本词元:因果, estándar LLM 方式──
- 图像词元: con el mismo área de imagen completamente doble, deja que el eclipse de los otros términos de imagen en la previsión.
- 文本与图像之间:文本关注前置图像,图像关注前置文本──

训练交替 llevar a cabo:
1. 文本序列上的标准 NTP──
2. T2I 样本:文本 → 图像, oscurecer imágenes
3. VQA 样本:图像 → 文本,遮蔽文本词元, en realidad es NTP。

统一损失是                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `<MASK>`词元上的交叉,同时覆盖文本 NTP(只遮蔽最后一个词元) y la imagen掩码扩散(随机子集被遮蔽)

### 并行采样 (muestreo paralelo)

Muéstrate unos 16 pasos para generar una imagen, en lugar de unos 1000 pasos para volver a la palabra o 20 pasos para extenderse.

Comparación:
- Cameleón / Emu3:对词元自归,需要 N_tokens 次前向传播,每图通常1024-4096 次。
- Transfusión: continuidad de expansión, aproximadamente 20 pasos, cada paso una vez completo cambio de máquina
- Show-o:掩码离散扩散, aproximadamente 16 pasos, cada paso una vez completo cambio de máquina

En comparación, Show-o 快于Chameleon, el número de pasos está casi cerca de la Transfusión, pero el costo de cada paso es más bajo.

### 同一检查点中的任务(Tascas en un puesto de control)

Muestra-o 推理支持四项任务,由提示词格式选择:

- 文本生成: estándar auto-regreso de la traducción de la traducción.
- VQA: entrada de imágenes, salida de texto.
- T2I:输入文本,通过掩码离散散散散输出图像──
- 图像修补(Inpainting):输入部分词元被遮蔽的图像,填补缺失部分──

图像修复能力自然来自掩码预测训练──遮蔽 VQ 词元网格的一个区块,输入其余部分及文本提示词,预测被遮蔽词元──

### 掩码调度 (horario de enmascaramiento)

Cada paso de despejar cuántos términos de la sombra afectará la calidad.

```math
\text{mask\_ratio}(t) = \cos\left(\frac{\pi t}{2T}\right) \qquad t = 0, \ldots, T
```

Se trata de un proyecto de investigación que se desarrolla en el ámbito de la salud y de la salud.$T$步无任何遮蔽──余弦将分布质量集中在预测最有信息量中比例──线性调度也有效,但更快进入平台期──

### El programa de trabajo

Show-o2(2025 年后续版本,arXiv 2506.15564) Extender Show-o:更大 LLM 基座、更好分词器、改进掩码调度──架构模式相同──

### La posición de Show-o (en el lugar donde se sienta Show-o)

Las siguientes categorías para el año 2026:

- 离散词元 + NTP:Chameleon、Emu3──简单,但推理慢──
- 离散词元 + 掩码扩散:Máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara, máscara.
- 连续 + 扩散:Transfusión, MMDiT, DIT, 质量最高,训练更复杂, 训练更复杂, 训练更复杂, 训练更复杂, 训练更复杂, 训练更复杂, 训练更复杂, 训练更复杂, 连续, 扩散, 连续, 扩散, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变, 转变,转变,转变,转变,转变,转变,转变,转变,转变,转变,转变,转变
- El número de personas que han sido víctimas de la violencia de género en el país se ha reducido a un total de dos millones de personas.

按任务选择: necesita un modelo abierto a una velocidad razonable para completar T2I + 修复 + VQA, seleccionar Show-o;质量至上且能承担双损失连接复杂度,选择转化──

```figure
masked-diffusion-unmask
```

## 实际应用(Use It)

`code/main.py`模拟 Show-o 采样:

- Una que contiene 16 palabras de VQ.
- Un modelo de cambio de palabras y de palabras de la actualidad.
- 按余弦调度执行 8 步并行掩码采样──
- 打印中间状态 (), y最终词元 (), y

¿Cómo se puede desaparecer?

## 交付成果(Envío)

本课交付                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `outputs/skill-unified-gen-model-picker.md`△给定需要同时理解(VQA、描述) con la producción(T2I、修补),且要求开放权重的产品,它在 Show-o 家族、Transfusion/MMDiT 家族、Emu3 / Chameleon 家族之间选择,并给出具体权衡──

## 练习(Ejercicios)

1. ¿Por qué no 1 paso? 0 paso levantando toda la sombra ¿Qué problema surge?

2. 掩码扩散天然支持修补―― proponer un uso real o falso de los productos, haciendo que Show-o 修补 tenga más ventajas que el modelo especial―

3. 余弦与线性调度: rastreo T=8 时每步未遮蔽词元数──¿cuál es el mejor equilibrio?

4. Una张 512x512 Show-o 图像包含 1024 词元──词表 $K=16384$时, modelo de salida $1024 \cdot \log_2(16384) = 14{,}336$位数据(cerca de 1.75 KiB) ――Difusión estable 输出 512*512*24 = 6,291,456 位原始像素(cerca de 768 KiB)。 tasa de compresión es cuánto, ¿qué calidad ha cambiado?

5. ¿Qué diferencia hay entre el método de ocultamiento y el método de auto-regreso de imágenes?

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 掩码离散扩散（Masked discrete diffusion） | “MaskGIT 风格” | 训练时预测被遮蔽词元，推理时迭代解除最有置信度预测的遮蔽 |
| 余弦调度（Cosine schedule） | “解除遮蔽调度” | 遮蔽比例随推理步骤衰减，将置信度增长集中在中间范围 |
| 并行解码（Parallel decoding） | “一次所有词元” | 每步用一次前向传播预测整个被遮蔽词元序列，再确定 top-K |
| 混合注意力（Hybrid attention） | “因果 + 双向” | 文本词元之间因果、图像区域内部双向的掩码 |
| 图像修补（Inpainting） | “填补生成” | 以部分词元被遮蔽的图像为条件，预测缺失词元，天然来自训练目标 |
| 确定速率（Commitment rate） | “每步 top-K” | 每次迭代声明为“完成”的词元数量，控制推理成本与质量权衡 |

## 延伸阅读(Lea más)

- [Xie 等人：Show-o（arXiv:2408.12528）](https://arxiv.org/abs/2408.12528)
- [Show-o2（arXiv:2506.15564）](https://arxiv.org/abs/2506.15564)
- [Chang 等人：MaskGIT（arXiv:2202.04200）](https://arxiv.org/abs/2202.04200)
- [Sun 等人：LlamaGen（arXiv:2406.06525）](https://arxiv.org/abs/2406.06525)
- [Chang 等人：Muse（arXiv:2301.00704）](https://arxiv.org/abs/2301.00704)
