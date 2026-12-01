# 评估:FID、CLIP 分数与人类偏好(Evaluación  FID, CLIP Score, Preferencia humana)

> Cada uno de los modelos de generación en la clasificación se refiere a la FID, CLIP y el porcentaje de ganancias de la competencia humana. Cada uno de ellos tiene un modelo de falla que puede ser utilizado intencionalmente.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 01（分类），阶段 2 · 04（评估指标）
**Time:** ~45 分钟

## 问题(El problema)

Los modelos deben ser colorados en 10.000 imágenes, y de alguna manera, para darles números, también debe creer que estos números pueden atravesar las clases de modelos, la resolución, la estructura, la comparación, los tres indicadores que se pueden probar en 2014-2026:

- **弗雷歇起始距离（Fréchet Inception Distance，FID）。**Incepción 网络特征空间中真实与生成分布间的距离,越低越好──
- **CLIP 分数（CLIP Score）。**Clip de imagen Imagen de CLIP Imagen de inserción y de sugerencia Lexito de CLIP Lexito de inserción entre el yeso de la semejanza, más alto, mejor, medida de la sugerencia de seguimiento 
- **人类偏好（Human Preference）。**两个模型在同一提示词上对决,由人类 (或 GPT-4级模型) seleccionó mejor, re汇总为 Elo 分数――

Usted también encontrará: 起始分数(Inception Score,IS;基本退役) 核起始距离(Kernel Inception Distance,KID) 、CMMD、ImageReward、PickScore、HPSv2、MJHQ-30k──每种都修正前一种的某项不足──

## 概念(El concepto)

![FID、CLIP 与偏好：三个维度，不同失效模式](../assets/evaluation.svg)

### FID:样本质量(FID  calidad de la muestra)

Heusel 等(2017)。步骤:

1. 提取 N 张真实图像与 N 张生成图像的 Inception-v3 特征(2048 维) 』
2. Por cada grupo de la distribución de la tasa de altitud, el valor medio calculado.$\mu_r, \mu_g$Con el mismo$\Sigma_r, \Sigma_g$¿Qué es eso?
3. $\text{FID} = \lVert \mu_r - \mu_g \rVert^2 + \mathop{\mathrm{Tr}}\left(\Sigma_r + \Sigma_g - 2 \cdot (\Sigma_r \cdot \Sigma_g)^{0.5}\right)$¿Qué es eso?

Explicación: características del espacio entre dos múltiples valores distribuidos entre distancias de flujo.

失效模式:
- **小 N 时有偏。**FID en la distribución de características calculada media, pequeña N 低估协方差, dar una FID虚低──始终使用 $N \ge 10{,}000$¿Qué es eso?
- **依赖 Inception。**La creación de imágenes en Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de (Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de (Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de (Internet
- **刷分。**过拟合 Inception 先验可降低 FID,但不提升视觉质量──用下文 CMMD 应对──

### CLIP 分数:提示词遵循(Clip puntaje  aceleración de la adhesión)

Radford 等(2021)。对生成图像与提示词:

```text
clip_score = cos_sim( CLIP_image(x_gen), CLIP_text(prompt) )
```

En 30k 张 generar imágenes en promedio, obtener un tamaño comparable entre el modelo.

失效模式:
- **CLIP 自身盲点。**El modelo puede CLIP por un número elevado, pero no sigue el complejo consejo.
- **短提示词偏差。**现实数据中短提示词有更多 CLIP 图像匹配──长提示词在机器上分数较低──
- **提示词刷分。**提示词加入高质量、4k、杰作会升高 CLIP 分数, pero no mejora la grabación enlazado。

CMMD(Jayasumana等,2024)修复部分问题:Use CLIP特征替换Inception,use最大平均值差异(Maximum Mean Discrepancy,MMD)替换弗雷歇距离,更能检测细微质量差异──

### La preferencia humana es la verdad de fondo.

提示选择词集合,用模型 A、B 生成,将配对展示给人类或强大语言模型 (LLM) al juez,把胜负汇总为 Elo 或 Bradley-Terry 分数──基准包括:

- **PartiPrompts（Google）**:1,600 个多样提示词,12 类──
- **HPSv2**:107k 人类标注, ampliamente utilizado como indicador de agente automático.
- **ImageReward**Se trata de un proyecto de ley de la Universidad de Nueva York.
- **PickScore**: en Pick-a-Pic de 2.6M  prefer prefer preferente en el entrenamiento
- **Chatbot Arena 式图像竞技场**¿Qué es esto ?https://imagearena.ai/Y así.

失效模式:
- **裁判差异。**Los preferencias de los no expertos y los expertos son diferentes, ambos son utilizados.
- **提示词分布。**精选提示词可能偏某类模型, tiene que registrar la distribución.
- **LLM 裁判奖励投机（Reward Hacking）。**GPT-4  Arbitro será un buen pero equivocado engaño de salida, para hacer frente a la humanidad

## 组合使用(Usar juntos)

El informe de evaluación de la producción debe incluir:

1. En 10k a 30k muestras, en comparación con el resto de la verdadera distribución de la FID (muestra calidad)
2. Con un grupo de ejemplos en comparación con la palabra de la muestra CLIP 分数/CMMD(seguir)
3. En el caso de los juegos de fútbol, el juego de fútbol de la ciudad de Nueva York es un juego de fútbol de la ciudad de Nueva York.
4. 失效模式分析:随机抽取 50 输出,标记已知问题(手部解剖、文字染、物体数量一致性)

单一标标都不可信――三个相互证证的标标加定性评审,才支结论――

```figure
gx-fid-distributions
```

## 动手实现(Construirlo)

`code/main.py`En sintesis特征向量上实现 FID、类 CLIP 分数与 Elo 汇总(u using四维向量替代Inception特征) 你会看到:

- 小 N 与大 N 的 FID 计算及其偏差──
- Características de conjunto entre los cuerpos de la forma de similitud de CLIP
- 合成偏好流驱动的 Elo 更新规则──

### 第 1 步:四行实现 FID(Pase 1: FID en cuatro líneas)

```python
def fid(real_features, gen_features):
    mu_r, cov_r = mean_and_cov(real_features)
    mu_g, cov_g = mean_and_cov(gen_features)
    mean_diff = sum((a - b) ** 2 for a, b in zip(mu_r, mu_g))
    trace_term = trace(cov_r) + trace(cov_g) - 2 * sqrt_cov_product(cov_r, cov_g)
    return mean_diff + trace_term
```

### 第 2 步:CLIP 式余弦相似度(Paseo 2: similitud cosina estilo CLIP)

```python
def clip_like(image_feat, text_feat):
    dot = sum(a * b for a, b in zip(image_feat, text_feat))
    norm = math.sqrt(dot_self(image_feat) * dot_self(text_feat))
    return dot / max(norm, 1e-8)
```

### 第 3 步:Elo 汇总(Etap 3: Aggregación de Elo)

```python
def elo_update(r_a, r_b, winner, k=32):
    expected_a = 1 / (1 + 10 ** ((r_b - r_a) / 400))
    actual_a = 1.0 if winner == "a" else 0.0
    r_a_new = r_a + k * (actual_a - expected_a)
    r_b_new = r_b - k * (actual_a - expected_a)
    return r_a_new, r_b_new
```

## 常见陷(Pitras)

- **N=1000 的 FID。**N 低于 10k 时这种启发式不可靠――报告低 N FID 论文在刷分――
- **跨分辨率比较 FID。**La distribución de las características se modifica en la distribución de las características de la base, sólo en la comparación de la resolución de la base.
- **仅报告一个种子。**Al menos 3 semillas, según los criterios.
- **负向提示词抬高 CLIP 分数。**Algunos flujos de agua a través de la línea de información
- **提示词重叠造成 Elo 偏差。**两模型若训练时都见过基准提示词,Elo 就无意义──使用留出提示词集──
- **付费众包人评偏差。**Prolific、MTurk 标注者偏年轻、偏技术友好──混合招募美术/设计专家──

## 实际应用(Use It)

Programa de evaluación de la producción para 2026:

| 支柱 | 最低要求 | 推荐 |
|--------|---------|-------------|
| 样本质量 | 10k 样本对留出真实集的 FID | 加 5k CMMD 与逐类子集 FID |
| 提示词遵循 | 30k CLIP 分数 | 加 HPSv2、ImageReward、视觉问答（Visual Question Answering，VQA）式问答 |
| 偏好 | 相对基线的 200 对盲测 | 加 2000 对人评、LLM 裁判、Chatbot Arena |
| 失效分析 | 人工标记 50 个 | 人工标记 500 个，加自动安全分类器 |

Los cuatro pilares se colocan en un informe para formar conclusiones.

## 交付成果(Envío)

保存 `outputs/skill-eval-report.md` habilidades para recibir nuevos modelos de control y base, para producir un plan de evaluación completo: muestra de datos, indicadores, modelos de errores, pruebas de resultados, criterios nucleares.

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` En comparación con la distribución de la misma composición, N=100 y N=1000 de FID, reportar el diferencial de amplitud.
2. **中等。**Utilizando un conjunto de características CLIP para lograr CMMD (formulariz see Jayasumana et al. 2024) en comparación con FID, la sensibilidad a la diferencia de calidad.
3. **困难。**复现 HPSv2 设置:从 Pick-a-Pic 子集取 1000 个图像与提示词对, en función de la preferencia de los pequeños clasificadores de CLIP, la medida y la concordancia de los resultados de los resultados de la muestra.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| FID | “弗雷歇起始距离” | 真实与生成 Inception 特征高斯拟合之间的弗雷歇距离。 |
| CLIP 分数（CLIP Score） | “图文相似度” | CLIP 图像与文本嵌入间余弦相似度。 |
| CMMD | “FID 替代品” | CLIP 特征 MMD，偏差更小，无高斯假设。 |
| IS | “起始分数” | Exp KL(p(y|x) || p(y))；与现代模型质量相关性差，已退役。 |
| HPSv2 / ImageReward / PickScore | “学习得到的偏好代理” | 在人类偏好上训练的小模型，用作自动裁判。 |
| Elo | “国际象棋等级分” | 配对胜负的 Bradley-Terry 汇总。 |
| PartiPrompts | “基准提示词集” | Google 精选的 1,600 个提示词，覆盖 12 类。 |
| FD-DINO | “自监督替代品” | 使用 DINOv2 特征的弗雷歇距离（FD），更适合 ImageNet 之外领域。 |

## 生产说明: evaluación también推理负载(Nota de producción: la evaluación es también una carga de trabajo de inferencia)

Para calcular el FID de 10k muestras, significa generar 10k 张图像──单张 L4 上,10242、50 步 SDXL base de la solicitud única de la racionalización requiere aproximadamente 11 horas── evaluar el presupuesto real existe, pertenece totalmente a la racionalización de la racionalización: maximizar la capacidad de desglose, ignorar el tiempo de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionalización de la racionali

- **增大批次，忽略延迟。**离线评估是采用显存可容量的最大静态批次──80GB H100 上使用 `pipe(...).images`Y `num_images_per_prompt=8`, el tiempo de uso real es de 4 a 6 veces más rápido que una sola solicitud.
- **缓存真实特征。**En el caso de los productos de la industria de la industria, el precio de la producción de productos de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la industria de la del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del`.npz`No vuelvas a evaluar cada vez.

持续集成 (Continuous Integration,CI) /回归门禁: cada PR en 500 样本子集上运行 FID与CLIP 分数(约30分钟); cada noche se ejecuta en su totalidad 10k FID、HPSv2 和 Elo。

## 延伸阅读(Lea más)

- [Heusel 等（2017）：双时间尺度更新规则训练的 GAN 收敛到局部纳什均衡（GANs Trained by a Two Time-Scale Update Rule Converge to a Local Nash Equilibrium，FID）](https://arxiv.org/abs/1706.08500)El proyecto de ley de la FID
- [Jayasumana 等（2024）：重新思考 FID：迈向更好的图像生成评估指标（Rethinking FID: Towards a Better Evaluation Metric for Image Generation，CMMD）](https://arxiv.org/abs/2401.09603)¿Qué es eso?
- [Radford 等（2021）：从自然语言监督学习可迁移视觉模型（Learning Transferable Visual Models from Natural Language Supervision，CLIP）](https://arxiv.org/abs/2103.00020)¿Qué es eso?
- [Wu 等（2023）：HPSv2：全面的人类偏好分数（HPSv2: A Comprehensive Human Preference Score）](https://arxiv.org/abs/2306.09341)El número de personas que se encuentran en el centro de la ciudad es de:
- [Xu 等（2023）：ImageReward：学习和评估文生图的人类偏好（ImageReward: Learning and Evaluating Human Preferences for Text-to-Image Generation）](https://arxiv.org/abs/2304.05977)Imagen de la recompensa.
- [Yu 等（2023）：扩展自回归模型以生成内容丰富的文生图（Scaling Autoregressive Models for Content-Rich Text-to-Image Generation，Parti + PartiPrompts）](https://arxiv.org/abs/2206.10789):PartiPrompts。
- [Stein 等（2023）：揭示生成模型评估指标的缺陷（Exposing flaws of generative model evaluation metrics）](https://arxiv.org/abs/2306.04675)El sistema de gestión de los recursos humanos
