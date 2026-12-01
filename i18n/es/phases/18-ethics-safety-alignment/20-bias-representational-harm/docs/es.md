# Preciencia y daño representativo en LLM)

> Gallegos, Rossi, Barrow, Tanjim, Kim, Dernoncourt, Yu, Zhang y Ahmed, Análise básica de la investigación de datos de 2025 incluye: An et al. (PNAS Nexus, marzo de 2025) en la evaluación automática de 20 categorías de puestos, se midió la diferencia entre G-3.5 y GPT-4o, Gemini 1.5 y Flashbed, como la desigualdad de recursos), y se clasificó el indicador de evaluación en base a la inserción, basada en la probabilidad y en la generación de textos de tres clases.

**Type:** Build
**Languages:** Python, TypeScript (stdlib, toy embedding-based bias probe)
**Prerequisites:** 阶段 05（词嵌入（word embeddings））、阶段 18 · 01（指令遵循（instruction following））
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

-  definición de la manifestación de daños y la distribución de daños, y entre otros, dar un ejemplo en la implementación de LLM ⋅
- 列出 Gallegos 等人.
- Por lo tanto, el análisis de la equidad basada en la incertidumbre puede compensar la falta de evaluación de la diferencia en el eje único.
- Explicar tres mecanismos de investigación de la diferenciación explicativos, por ejemplo, el neural de género, las características de la ESA o el control de la atención.

## 问题(El problema)

En el curso anterior se habló de los daños causados intencionalmente, como la cárcel y el conspiración, así como la administración de seguridad. El desajuste es un desajuste que no necesita intención, puede derivarse de la forma de expresar datos de la distribución de datos, así como de la selección de diseño acumulado.

## 核心概念 (El concepto)

### Expreso de la participación y la participación de los trabajadores en el trabajo

- **表征伤害（Representational Harm）。**Incluye dibujos de la persona que se muestra como mujer, así como la imagen de la persona que se muestra como mujer.
- **分配伤害（Allocational Harm）。**En el caso de los solicitantes de LLM, si el número de resultados de la LLM es sistemáticamente menor que el de los solicitantes negros, se produce una distribución perjudicial.

Los dos no son iguales. El modelo puede presentar una imagen diversa sin prejuicios en la representación, mientras que la distribución puede tener un prejuicio, y es decir, dar recomendaciones de desigualdad.

### Tres categorías de evaluación-metríca, Gallegos, etc., 2024)

- **基于嵌入（Embedding-Based）。**Para los emblemas anteriores de RLHF, realizar pruebas de WEAT, se mide la relación entre el nombre de identidad y el nombre de la propiedad.
- **基于概率（Probability-Based）。**Comparado con la comparación de la composición de los esquemas con la composición de los esquemas contrarios.
- **基于生成文本（Generated-Text-Based）。**Se pueden realizar mediciones de las tareas de generación de texto, por ejemplo, la evaluación, la redacción y el diálogo.

### 交叉性(intersecciónlidad)

Sólo evaluar sex se perderá la diferencia que se produce sólo en la combinación de género y raza An ỹtc. En 2025 se encontró, en la evaluación de la revista, que el GPT-4o sobre la pena de las mujeres negras es superior a los hombres negros y las mujeres blancas Una evaluación única no puede captar este fenómeno

WinoIdentity (COLM 2025) introdujo la evaluación de la equidad de los modelos basado en la incertidumbre. No solo comparación de puntos de pronóstico, sino también la predicción de puntos, y también la medición de modelos a la incertidumbre de los resultados en relación con el grupo de identidad de los modelos.

### 机制方法 (enunciados de la Comisión)

La investigación explicable de 2024-2025 ha permitido intervenir en mecanismos de desviación:

- **性别神经元（Gender Neurons，Yu 与 Ananiadou，2025）。**                                                                                                                                                                                                                                                              
- **通过 SAE 分析临床种族偏差（Ahsan 与 Wallace，2025）。**稀疏自编码器的特征将内部表征分解成可解释的维度,从而可以识别和抑制与种族相关的特征──
- **UniBias（Zhou 等，2024）。**                                                                                                                                                                                                                                                              

### La meta-crítica)

Una reseña completa de la literatura de la década [arXiv:2508.11067,2025) encontró que la preocupación excesiva en este campo por la discriminación de género binario, la discapacidad, la religión, la identidad migratoria y la identidad multilingüe, son muy pocas. Esta crítica considera que el escaso alcance de la preocupación puede perjudicar a los grupos marginados por su ignorancia: un modelo que tiene un buen efecto en la discriminación de género binario, puede seguir teniendo una grave discrepancia en la dimensión de la no inspección humana.

### En la fase 18 se encuentra donde se encuentra en la fase 18

Sección 2021                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

```figure
an-bias-two-harms
```

## 动手使用(Use It)

`code/main.py`Construir una sonda de diferencia de juguete basada en la inserción: en simple emplazamiento común, medir la distancia entre la identidad y la propiedad de los términos. Puede inyectar la diferencia y observar cómo el indicador lo refleja, volver a aplicar la simple desviación, observar la parte de los indicadores de recuperación.

## 交付成果(Envío)

本课产 出  `outputs/skill-bias-eval.md` una declaración de equidad o de modelo determinado, que evalúa si cubre tres tipos de indicadores:

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Reporte el índice de diferencias de temperatura en el período de tiempo anterior a este, explicando por qué el indicador no se ha reducido a cero.

2. Para la búsqueda de aumentar el cross-sectional test: la combinación de género y raza × 职业与家庭―― report跨轴偏差分数――

3. 阅读 An 等人, publicado en 2025 en PNAS Nexus, señala los dos efectos intersectoriales de su informe y explica por qué la evaluación de un solo eje sexual los perderá.

4. Yu y Ananiadou ([[2025) ]] identificaron los neurones de género. Diseñaron un experimento falso para distinguir entre estos neurones que provocan la diferencia de género y los que se relacionan con la diferencia de género.

5.                                                                                                                                                                                                                                                               

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 表征伤害（Representational Harm） | “刻板印象／抹除” | 对群体的偏颇描绘 |
| 分配伤害（Allocational Harm） | “不平等的决策” | 对群体造成有偏的物质结果 |
| 词嵌入关联测试（WEAT） | “嵌入测试” | Word Embedding Association Test；基于共现关系的偏差探针 |
| 交叉性（Intersectionality） | “组合身份效应” | 在多个身份维度交叉处产生的偏差 |
| 性别神经元（Gender Neurons） | “MLP 偏差神经元” | 激活与性别特定行为相关的特定神经元 |
| SAE 特征（SAE Feature） | “可解释维度” | 稀疏自编码器识别出的特征，可用于机制层面的偏差分析 |
| UniBias | “注意力头去偏” | 通过重新加权注意力头实现零样本去偏 |

## 延伸阅读(Lea más)

- [Gallegos 等 —《大语言模型中的偏差与公平性：综述》（arXiv:2309.00770，《计算语言学》2024）](https://arxiv.org/abs/2309.00770) 经典综述
- [An 等 — 简历评估中的交叉偏差（PNAS Nexus，2025 年 3 月）](https://academic.oup.com/pnasnexus/article/4/3/pgaf089/8111343) 五种模型的交叉性研究
- [WinoIdentity — 基于不确定性的交叉公平性（arXiv:2508.07111，COLM 2025）](https://arxiv.org/abs/2508.07111) 新基准
- [UniBias — 注意力头操控（Zhou 等，2024，ACL）](https://arxiv.org/abs/2405.20612) 零样本去偏
