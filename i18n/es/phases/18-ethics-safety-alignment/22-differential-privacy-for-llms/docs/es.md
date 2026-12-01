# La privacidad diferencial para LLM)

> DP-SGD sigue siendo un método estándar: inyectar ruido en la actualización de la escala, proporcionar un formato (epsilon, delta) garantizado. Es bastante grande en el cálculo, memoria y uso; los parámetros de alta eficiencia de diferenciación de privacidad micro, es decir, LoRA + DP-SGD, es una configuración común de 2025 (ACM 2025)  Dos tipos de evidencia parecen contradictorias: deducción de miembros de un modelo basado en Kinstajnar, Duan, etc.

**Type:** Build
**Languages:** Python, TypeScript (stdlib, DP-SGD noise-injection and ε-δ accountant demonstration)
**Prerequisites:** 阶段 01 · 09（信息论（information theory））、阶段 10 · 01（大模型训练（large-model training））
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 定义 (epsilon, delta) -差分隐私,并陈述 DP-SGD 的操作步骤──
- Explicación de las contradicciones de los datos de 2024:
- Explicar PMixED, y por qué la predicción de privacidad en el momento de la investigación puede sustituir a la formación DP.
- Explicando por LLM Contr inverso diferencial de privacidad Ataques

## 问题(El problema)

LLM 会记忆数据──Carlini 等人 2021 años indican que el modelo de producción de lenguaje puede ser utilizado según las solicitudes de texto de entrenamiento por escrito. Difer分隐私(DP) es un método de defensa formalizado: a través del entrenamiento, se demuestra la insensibilidad de la producción a cualquier muestra de entrenamiento individual.

## 核心概念 (El concepto)

### (ε, δ) -差分隐私 (privado de la información)

Si para cualquier caso sólo hay dos conjuntos de datos de una muestra, así como cualquier evento$S$, con algoritmos$M$均满足下式,则称其为 $(\varepsilon, \delta)$- ¿Qué es eso?

```math
P(M(D) \in S) \le e^{\varepsilon} \cdot P(M(D') \in S) + \delta.
```

Su significado es: la distribución de salida es suficientemente cercana, la proximidad es limitada por el 参数, por lo que, eliminando la probabilidad como la excepción de δ, no se puede deducir con confianza la contribución de ningún individuo.

### DPS-SGD

Abadi  et al. en 2016 propuso los siguientes pasos estándar:
1. 采样一个小批次 (Mini-Batch)
2. 计算逐样本梯度 (Gradientes por ejemplo)
3. Cortar la escala de cada muestra hasta el valor C.
4. Para la graduación de la corte posterior, se incluye la diferenciación estándar.$\sigma \cdot C$El ruido es alto.
5. Uso de los parámetros de ruido y actualización.

Costos de privacidad por un contable de privacidad                                                                                                                                                                                                                                                        

### LoRA + DP-SGD

Para ejecutar el modelo de la vanguardia de DP-SGD por completo, el costo es difícil de soportar. LoRA (Hu 等,2022) se limitará a la actualización de la escala en los adaptadores pequeños, lo que reducirá la demanda de almacenamiento de cada escala de muestra. LoRA + DP-SGD es la configuración habitual de 2025.

### 20242025 años de evidencia contradicción(La tensión 2024-2025)

两条证据路线 es:

- **金丝雀 MIA（Canary MIA，Duan 等，2024）。**Para entrenar datos en un ejemplar de pinceles de oro único, los miembros de la medición deducen que los atacantes pueden identificarlos.
- **训练数据提取（Training-Data Extraction，Carlini，2021；Nasr 等，2025）。**Usando el modelo de sugerencias, se mide si puede recuperar el texto de entrenamiento por palabra.

Explicación de marzo de 2025: arXiv:2503.06808) señala que las dos medidas son diferentes. La MIA se dirige a la inclusión de muestras de pinos de arroz.

El nuevo diseño de la empresa permite que los modelos de sombra (Shadow Models) también puedan realizar MIA basados en pérdidas, y por primera vez, LLM con garantía de DP real ha completado una auditoría DP extraordinaria.

### DP 训练的替代方案 (alternativas a la formación de DP)

- **PMixED（arXiv:2403.15638）。**En el análisis se realiza una predicción de privacidad. En la distribución de los siguientes términos se utiliza una mezcla de expertos.
- **DP 合成数据生成（DP Synthetic Data Generation，Google Research，2024）。**Primero con DP-SGD  realizar LoRA 微调, recolectar datos sintetizados, finalmente con formación de datos sintetizados 下游分类器──

Ambos evitaron el costo de la eficacia de la formación completa de DP, pero adoptaron modelos de amenaza diferentes en la misma medida.

### 通过LLM 反逆转差分隐私(Reversión de la privacidad diferencial a través de la retroalimentación del LLM)

Este es un nuevo ataque de 2025: el número de puntos de confianza de los modelos de entrenamiento DP pasarán como interfaz de consulta, para volver a identificar a los individuos. Incluso si la información no se divulga, la distribución de la confianza también puede filtrarse.

 El método de defensa es: no exponer la confianza, o realizar una interrupción o quantificación antes de la exposición.

### En la fase 18 se encuentra donde se encuentra en la fase 18

Sección 2021 Discussion of prejudice and equity, Sección 22 Discussion of privacy, Sección 23 Discussion of watermark implementation source traceability, Sección 27 Discussion of data source management at the level of control.

```figure
an-dp-clip-noise
```

## 动手使用(Use It)

`code/main.py`En el juego de segunda clase de datos en el que se simula DP-SGD. Puedes analizar el número de ruidos multiplicado σ y cortar el número de cortes C, seguir (ε, δ)  presupuesto y precio de precisión.

## 交付成果(Envío)

本课产 出  `outputs/skill-dp-audit.md` la declaración de DP del modelo de lenguaje de la implementación, que revisará (ε, δ) los valores de la cuenta de cuentas utilizadas, evaluará el proceso de MIA y evaluará si ha evaluado el camino de ataque de la confianza en la exposición.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`◊ Especialización$\sigma \in \lbrace 0.5, 1.0, 2.0 \rbrace$, el informe (ε, δ) y la tasa de precisión, y señalan la eficacia en cualquier punto de desplome.

2. 实现金丝雀样本插入和对数损失测试――测量 $\sigma = 1.0$时,DP-SGD 前后的检出率──

3. 阅读Nasr 等人 2025 sobre el estudio sobre la extracción de datos de entrenamiento. ¿Por qué en el medio y el bajo, la tasa de éxito de la extracción no disminuye?

4. Usando PMixED ((arXiv:2403.15638) diseñar una implementación completamente en el tiempo de la investigación.

5. 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概 概 概 概 概 概 概 概 概

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| DP | “(ε, δ)-差分隐私” | 形式化隐私：相邻数据集发生变化时，输出分布仍接近 |
| DP-SGD | “注入噪声的 SGD” | 梯度裁剪加高斯噪声，是标准 DP 训练方法 |
| LoRA + DP-SGD | “高效隐私微调” | 对低秩适配器执行 DP-SGD，是 2025 年的标准配置 |
| 成员推断攻击（MIA） | “成员推断” | 判断某个样本是否出现在训练数据中的攻击 |
| 金丝雀样本（Canary） | “插入的水印样本” | 用于测量 DP 泄露的独特训练样本 |
| PMixED | “隐私推理混合方案” | 通过下一词元分布上的混合专家实现推理时 DP |
| DP 逆转（DP Reversal） | “置信度泄露攻击” | 将模型置信度作为查询接口进行重新识别的攻击 |

## 延伸阅读(Lea más)

- [Abadi 等 — DP-SGD（arXiv:1607.00133）](https://arxiv.org/abs/1607.00133) 标准 DP 训练算法 标准 DP 训练算法 标准 DP 训练算法 标准 DP 训练算法 标准 DP 训练算法 标准 DP 训练算法 标准 DP 训练算法 标准 DP 训练算法 标准 DP 训练算法 标准 DP 训练算法
- [Carlini 等 —《提取训练数据》（arXiv:2012.07805）](https://arxiv.org/abs/2012.07805) 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文 经典提取论文
- [Duan 等 — LLM 上的金丝雀 MIA（arXiv:2402.07841，2024）](https://arxiv.org/abs/2402.07841) MIA de éxito limitado
- [Kowalczyk 等 — 审计 LLM 的 DP（arXiv:2503.06808，2025 年 3 月）](https://arxiv.org/abs/2503.06808) 解释证据矛盾
- [PMixED（arXiv:2403.15638）](https://arxiv.org/abs/2403.15638) 推理时隐私预测
