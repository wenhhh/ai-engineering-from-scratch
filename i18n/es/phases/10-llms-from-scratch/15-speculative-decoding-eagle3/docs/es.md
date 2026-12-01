# 推测解码与 EAGLE-3(Descodificación especulativa y EAGLE-3)

> 阶段 7 第 16 课已证明数学结论:Leviathan 拒绝规则精确保留验证模型的分布──本课从训练角度解读 2026年生产推测解码──EAGLE-3 将草稿模型从廉价近似变成专门设计的小网络,使用验证模型自隐状态训练,再加入训练时测试循环,使训练与推理分布一致──结果是端到端提升速度3到6.5倍,聊天任务逐词接受率超过0.9,且不牺牲分布精度──2026年每一个生产推都默认提供了它理性──

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 7 第 16 课（推测解码数学），阶段 10 第 12 课（推理优化）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Usando una frase, el teorema de Leviatán se describe como un modelo de prueba y distribución de la producción de un ciclo de prueba.
- Rício desde el principio de la teoría de los ejemplos de Leviathan (2023) hasta el desarrollo de EAGLE EAGLE-2 y EAGLE-3, señalando cada paso para eliminar las limitaciones concretas.
- 根据接受率 `α`Comparado con el coste del modelo de proyecto y de prueba`c`计算预期加速,并为各区间选择最优草稿长度 `N`¿Qué es eso?
- Desde el 0 hasta el ciclo completo de la sugerencia: desde el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el 0 hasta el punto de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de la fecha de fecha de fecha de fecha de la fecha de la fecha de fecha de la fecha de la fecha de la fecha de la fecha de fecha de la fecha de fecha de fecha de la fecha de fecha de fecha de la fecha de fecha de la fecha de fecha de fecha de la fecha de fecha de fecha de la fecha de fecha de fecha de la fecha de fecha de fecha de fecha de fecha de fecha de la fecha de fecha de fecha de la fecha de fecha

## 问题(El problema)

70B 模型在 H100 上自归归解码,可能每秒只生成 35 词元──GPU 远未和,上限来自内存带宽: cada palabra元从高带宽内存(HBM) carga en 70B 权重, ejecutar un cálculo de paso, generar un flotepoint number──计算单元大多置──

推测解码将将其转化为可解决的吞吐量问题――低成本草稿通过 `N`Siguiente: Proposición de la Comisión`N`个词元──验证模型对前和全部 `N`个草稿只运行一次――如果位置 `i`La distribución de los resultados de la investigación se encuentra en el contexto de la distribución de los resultados de la investigación.`N+1`个接受词元,而非一个──

关键定理由 Leviathan、Kalman、Matias en ICML 2023 提出: la distribución de salida es completamente la misma que la de la prueba del modelo de toma directa, no es casi, sino totalmente coincidente.

阶段 7 第 16 课提供数学,本课提供训练──优质草稿的加速收益可达到廉价草稿的2倍──EAGLE、EAGLE−2、EAGLE-3;;Li 等,20242025)

## 概念(El concepto)

### 不变量:Leviathan 拒绝采样(La invariante: muestreo de rechazo de Leviathan)

¿ Qué ?`p(t)`Para determinar la distribución de los siguientes términos del modelo del proyecto,`q(t)`Para probar el modelo de distribución.`d ~ p`, en la probabilidad`min(1, q(d) / p(d))` Acceptar y rechazar, desde la distribución de residuos `(q - p)_+ / ||(q - p)_+||_1`采样──最终样本服从 `q` `p`Hay más, esto es todo: más, menos, menos, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más, más.

¿ Qué ?`N`Se trata de un proyecto de investigación que se ha desarrollado en el sector de la energía.`prefix + d_1 + ... + d_N`Sólo ejecutar una prueba de modelo de previo a la difusión.`q_1, q_2, ..., q_{N+1}` De izquierda a derecha, primera vez en posición `j` rechazar  `residual(q_j, p_j)`采样并停止──全部接受时,从 `q_{N+1}`采样一个奖励词元(Token de bonificación)。

### 加速由什么决定 (¿Qué determina la velocidad)

¿ Qué ?`α`Por lo que respecta a la tasa de aceptación prevista de cada proyecto,`c = cost(draft) / cost(verifier)`Por el costo comparado, el número de palabras aceptadas esperadas para cada prueba se traduce en:

```math
\mathbb{E}[\text{accepted}] = \frac{1 - \alpha^{N+1}}{1 - \alpha}
```

El tiempo real de cada aceptación es el tiempo total de cada aceptación.`(N * c + 1) / E[accepted]`¿Qué es esto?`N`Lo más mínimo, es encontrar el mejor punto.`α = 0.8, c = 0.05`, el mejor `N`Aproximadamente 57, acelerando 3,2 veces.`α = 0.95, c = 0.02`, el mejor `N`Aproximadamente 810 veces, acelerando casi 5 veces.

El factor más importante es:`α`❖ Fija`N = 5`时, de `α = 0.6`(原始草稿) mejoró hasta `α = 0.9`(EGLE-3), el número de palabras aceptadas esperadas de cada prueba previo a la difusión aumentó de 2.2 a 4.1

### 两年的演进 (La progresión de dos años)

**原始推测解码（Vanilla Speculative，Leviathan，2023）。**El proyecto es un modelo de lenguaje más pequeño y más grande, fácil de incorporar,`α ≈ 0.6`, mejor que acelerar dos veces.

**EAGLE-1（Li 等，2024）。**El proyecto es generalmente un pequeño transformador de dos capas, con la última capa oculta del modelo de verificación para su entrada, directamente predicción.`α`提升到0.70.8──

**EAGLE-2（Li 等，2024）。**增加动态草稿树(Dynamic Draft Tree): no se ha propuesto `N`个词元的单序列, sino que propone un pequeño árbol candidato, con el modelo de prueba una vez hacia adelante propagada a través del árbol de evaluación de la atención, en el camino de la mayor probabilidad.`α` Más de 0,85¬

**EAGLE-3（Li 等，2025，NeurIPS）。**Reaccionar dos modificaciones. En primer lugar, eliminar completamente las características de la pérdida de predicción: EAGLE-1/2  entrenamiento  entrenamiento                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

### 键值缓存回滚(KV caché de regreso)

验证在一次传播中将验证模型键值缓存扩展 `N`个条目──如果位置 `j`Fue rechazado, puesto.`j-1`后后缓存内容就不再正确──常见实现有两种:写入临时缓冲区,接受后提交(vLLM、TensorRT-LLM);或维护物理缓存与逻辑长度,在拒绝时截断──无论哪种,回滚成本都是层次的字节操作,相对前向传播可忽略──

EAGLE-2 树搜索中,验证模型 utiliza el método de cálculo de la atención, pero el cálculo en sí mismo es el estándar de la búsqueda de la búsqueda de la búsqueda de los árboles.

### 2026 年草稿架构(Drafts de arquitecturas en 2026)

| 策略 | 草稿类型 | `α` | 加速 | 训练成本 |
|----------|-----------|-----|---------|---------------|
| 原始方法（Vanilla） | 独立小型大语言模型 | 0.55-0.70 | 1.8-2.3× | 无（复用已有小模型） |
| Medusa | 验证模型上的额外语言模型头 | 0.65-0.75 | 2-3× | ~1B SFT 词元 |
| EAGLE-1 | 基于隐藏状态的单层 Transformer | 0.70-0.80 | 2.5-3× | ~60B 词元 |
| EAGLE-2 | EAGLE-1 + 动态草稿树 | 0.80-0.88 | 3-4× | ~60B 词元 |
| EAGLE-3 | 多层特征融合 + TTT | 0.88-0.92 | 3.5-6.5× | ~60-200B 词元 |
| 前瞻方法（Lookahead） | 无草稿（雅可比迭代，Jacobi Iteration） | 不适用 | 1.3-1.6× | 无 |

Aquí está .`α`列是接受路径上每个词元的接受率,测量于聊天基准,且草稿模型在匹配的聊天数据上训练――这属于上限区间――阶段 10 · 25 在不同实验配置下引用EAGLE-3的0.82,而阶段 17 · 05 在规划通用聊天生产部署时按0.6至0.8 估算――在选择中.`N`Antes, por favor, primero en su propio tráfico`α`¿Qué es eso?

En 2026 años de producción, vLLM y SGLang tienen puntos de inspección disponibles en el momento de adoptar EAGLE-3, en caso contrario adoptar EAGLE-2.

```figure
l5-spec-decode-eagle
```

## 动手实现(Construirlo)

¿ Qué ?`code/main.py` Este es un ciclo de proposición completo de Leviathan, que contiene N 词元草稿、验证模型并行传播、逐位置拒绝、残差采样、奖励词元、键值回滚, así como la distribución de salida y directamente de `q`采样一致的经验证── también se puede decir que el proceso de desarrollo de la tecnología es un proceso de desarrollo de la tecnología.

### 第 1 步: rechazar la regla

```python
def accept(q_prob, p_prob, u):
    if p_prob <= 0:
        return True
    return u < min(1.0, q_prob / p_prob)
```

### 第 2 步: residual distribution (fase 2: distribución residual)

```python
def residual(q, p):
    raw = [max(0.0, qi - pi) for qi, pi in zip(q, p)]
    s = sum(raw)
    if s == 0:
        return list(q)
    return [r / s for r in raw]
```

### Paso 3: un paso especulativo completo)

`spec_step`Desde`p`起草    proyecto de ley`N`个词元, otra vez a través de una vez并行 `q`评估验证全部草稿── para cada palabra aplicación rechazar la regla, rechazo por primera vez desde la distribución de residuos en la misma modificación──`q_{N+1}`输出奖励词元──

### 第 4 步:key value回滚记账(Pase 4: contabilidad de KV)

模拟器为每工作器跟踪逻辑                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  `kv_length` Acceptar`k`个草稿时, ejecutar `kv_length += k` Posiciones`j` rechazar                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `j`后,但逻辑长度设为 `prefix_length + j + 1`, es decir, una posición después de la palabra modificada.

### 第 5 步: Leviatán 检验(Pase 5: el cheque de Leviatán)

运行 50,000 个推测步骤, estadística de la distribución de experiencias de los términos, con`q`采样 50,000 样本比较;;卡方统计量(Chi-quadrado Statistics) debe ser muy inferior al valor crítico, en la práctica

### Sección 6: Aceleración con α: Paso 6: aceleración con α:

Usando diferentes amplitudes`p` perturbado por el`q`,扫描草稿质量──测量 `α`, volver a dibujar el número de palabras de la prueba de cada uno`α`Con`N`La información de la empresa se ha modificado en el marco de la investigación de la empresa.`α ≈ 0.9`) ¿Cómo hacer que cada prueba de uso obtenga 45 个词元──

## 实际应用(Use It)

Uso de EAGLE-3 de producción de la clase `vllm serve`¿Qué es esto ?

```bash
vllm serve meta-llama/Llama-3.3-70B-Instruct \
  --speculative-config '{
    "model": "yuhuili/EAGLE3-LLaMA3.3-Instruct-70B",
    "num_speculative_tokens": 5,
    "method": "eagle3"
  }'
```

Según el artículo de EAGLE-3, en H100, la saturación de EAGLE-3 fue de aproximadamente 1,38 veces mayor que la de la saturación de 64 unidades.

适合使用推测解码的场景:

- p50 延迟比峰值吞吐量更重要任何交互聊天负载──
- 代码生成与结构化输出(JSON、SQL) ―― objetivo distribución altitud predecible, por lo tanto `α` Más de 0,9 ⋅
- 长文本生成(1000词元) ―― la aceleración de la post-apropiación continúa generando beneficios。

No está bien.

- 很小的模型(< 3B), el proyecto no es tan barato que el modelo de prueba.
- La distribución de CPU de lote 1 de pequeña escala, el proyecto de modelo de memoria puede no valer la pena.
- 导致  `α`骤降的超高温度创作采样──

## 交付成果(Envío)

本课产 出  `outputs/skill-eagle3-tuner.md`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                    `N`、 árbol profundidad、 temperatura 感知切换──

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`En el análisis de distribución de 50,000 muestras de Leviatán, la estadística de la carpeta de carbono es inferior al 95% del valor crítico.

2.  Fija `α`Por 0,9`c`Por 0.04, el`N`Desde 1 扫描到10 绘制每次试验调用预期词元数与每词元实际时间, encontrar el tiempo real mínimo `N`, explicación de la forma de la línea.

3. 修改代码模拟 EAGLE-2 树搜索: cada paso del proyecto se propone forma为 `[2, 2, 2]`El modelo de prueba se ejecuta una vez, la probabilidad más alta de que el método de aceptación sea ganado.`α`Con cada prueba de la combinación de un número de palabras, en la misma cantidad de cálculo con la línea de cadena de la comparación de un número de palabras.

4. Para dos procesos de desarrollo de la serie de ejecución de la serie de valores de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de la serie de cambios de cambios de la serie de cambios de la serie de cambios de cambios de la serie de cambios de cambios de la serie de cambios de cambios de la serie de cambios de cambios de la serie de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios de cambios`kv_length`, y no hay trabajo perdido.

5. 阅读EAGLE-3 论文第 4 节(训练时测试,Training-Time Test) ――用两句解释:没有TTT的朴素草稿训练为何存在暴露偏差(Exposure Bias),以及训练时输入自预测为何能修改它──联系序列到序列(seq2seq) 中的计划采样(Scheduled Sampling)文献──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Leviathan 规则（Leviathan Rule） | “min(1, q 除以 p)” | 以 `min(1, q(d)/p(d))` 进行伯努利接受或拒绝；拒绝时从残差采样即可精确保留验证分布 |
| 残差分布（Residual Distribution） | “q 减 p 的正部，再归一化” | 将 `(q - p)_+` 截断到非负并重新归一化，是拒绝时应采样的正确分布 |
| 接受率 α（Acceptance Rate α） | “草稿答对的频率” | 拒绝规则下预期的逐词元伯努利成功概率，决定所有加速计算 |
| EAGLE-1 | “隐藏状态草稿” | 以验证模型最后一层隐藏状态为条件的小型 Transformer 草稿（Li 等，2024） |
| EAGLE-2 | “动态草稿树” | EAGLE-1 加候选续接树，通过一次验证传播中的树注意力评分 |
| EAGLE-3 | “训练时测试” | 去掉特征预测损失，直接训练词元预测，训练时向草稿输入自身输出 |
| 训练时测试（Training-time Test，TTT） | “修复暴露偏差” | 训练时自回归运行草稿，使训练与测试输入分布匹配，直接对应计划采样 |
| 键值回滚（KV Rollback） | “撤销拒绝草稿” | 拒绝后将验证模型键值缓存重置到已接受前缀长度的记账操作 |
| 奖励词元（Bonus Token） | “免费那个” | 全部 `N` 个草稿被接受时，从 `q_{N+1}` 额外采样一个，无需额外验证模型成本 |
| 树注意力（Tree Attention） | “一次验证很多候选” | 使用遵循草稿树拓扑的非因果掩码，一次前向传播计算树中每个节点的 `q_i` |

## 延伸阅读(Lea más)

- [Leviathan、Kalman、Matias：《通过推测解码实现 Transformer 快速推理》（arXiv:2211.17192，ICML 2023）](https://arxiv.org/abs/2211.17192): La base de la teoría de los precios
- [Chen 等：《使用推测采样加速大语言模型解码》（arXiv:2302.01318）](https://arxiv.org/abs/2302.01318)El método propuesto por la Comisión de Asuntos Exteriores
- [Li 等：《EAGLE：推测采样需要重新思考特征不确定性》（arXiv:2401.15077）](https://arxiv.org/abs/2401.15077):Eagle-1, en estado oculto en condiciones de redacción
- [Li 等：《EAGLE-2：通过动态草稿树加速语言模型推理》（arXiv:2406.16858）](https://arxiv.org/abs/2406.16858):动态树搜索
- [Li 等：《EAGLE-3：通过训练时测试扩展推理加速》（arXiv:2503.01840，NeurIPS 2025）](https://arxiv.org/abs/2503.01840):2026 años de producción
- [Cai 等：《Medusa：多解码头》（arXiv:2401.10774）](https://arxiv.org/abs/2401.10774): no necesita un modelo de proyecto
- [vLLM 推测解码文档](https://docs.vllm.ai/en/latest/features/spec_decode.html): Integración de todas las estrategias de referencia de producción estándar
