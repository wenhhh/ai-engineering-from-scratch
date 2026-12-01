# 推测解码:起草、验证、重复(Descodificación especulativa  Proyecto, Verificación, Repetición)

> El modelo de bajo costo se inicia N 个词元, el modelo de alto costo una vez antes de verificar todo N 个.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 07（GPT 因果语言模型），阶段 7 · 12（KV 缓存与 Flash Attention）
**Time:** ~60 分钟

## 问题(El problema)

70B 大语言模型在 H100 上采样一个词元约30 ms,3B 草稿模型约3 ms──如果让3B 提前起草 5 词元,再使用70B *一次*验证全部 5 词,总计 $5 \times 3 + 30 = 45$ms, más aceptado 5 个词元; directamente generar`5×30 = 150 ms`                                                                                                                                                                                                                                                              

Esta técnica debe mantenerse distribuida. Leviathan etc. (en 2023) y el mismo período Chen, etc. propusieron una muestra de la producción, asegurando la secuencia de salida con la secuencia de generación independiente del gran modelo.**分布完全相同**No sacrifiquen la calidad, sólo aceleran.

Cuatro proyectos de investigación y desarrollo

1. **标准推测解码（Vanilla speculative，Leviathan，2023）。**独立草稿模型, como Llama 3 1B,加验证模型, como Llama 3 70B──
2. **Medusa（Cai，2024）。**验证模型多个解码头并行预测位置 `t+1..t+k`, no necesita un modelo de proyecto independiente
3. **EAGLE 家族（Li，2024、2025）。**轻量草稿复用验证模型隐藏状态, tiene una tasa de aceptación más alta que el programa estándar, normalmente 34 veces ──
4. **前瞻解码（Lookahead decoding，Fu，2024）。**Jacobi 代, totalmente no necesita modelo de proyecto.

2026 Todos los productos de producción de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la tecnología de la

## 概念(El concepto)

### 核心算法 (El algoritmo central)

给定验证模型                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        $M_q$Con un modelo de proyecto más barato$M_p$¿Qué es esto ?

1. 设 $x_1 \ldots x_k$Por el que ya lo he hecho.
2. **起草**:用 $M_p$Proposición de la Comisión$d_{k+1}, d_{k+2}, \ldots, d_{k+N}$, 草稿概率为$p_1 \ldots p_N$¿Qué es eso?
3. **并行验证**En el$x_1 \ldots x_k, d_{k+1}, \ldots, d_{k+N}$Una vez más.$M_q$, conseguir la posición$k+1 \ldots k+N+1$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $q_1 \ldots q_{N+1}$¿Qué es eso?
4. **从左至右接受或拒绝草稿词元**: para cada uno $i$, en la probabilidad$\min(1, q_i(d_i) / p_i(d_i))$¿Qué es esto?
5. En su posición$j$ Primera rechazo, de la distribución de residuos $(q_j - p_j)_+$采样                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           $t_j$ Desamparado $j$Después de todo el proyecto.
6. Si todo$N$个都接受, desde $q_{N+1}$额外采样一个                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        $t_{N+1}$, es decir, gratis de premios

Las técnicas de distribución de diferencia son clave en matemáticas, para que la distribución de salida sea exactamente igual a la de la distribución de la diferencia.$M_q$Desde el principio.

### ¿Qué decide acelerar en comparación con lo que determina la aceleración)

设 $\alpha$Por cada proyecto de ley, el porcentaje de aceptación esperado,$c$Por el proyecto y el costo de la prueba:

- 朴素生成每词元调用一次大模型──
- $\alpha$较高时,推测解码每 $(1 - \alpha^{N+1}) / (1 - \alpha) \approx 1/(1-\alpha)$个词元调用一次大模型──

典型经验:$\alpha = 0.75$¿Qué es esto?$N = 5$时,大模型调用减少3倍──草稿成本是5次低成本调用,总实际耗时减少约2.5倍──

**$\alpha$ 取决于：**

- 草稿近近验证模型的程度──同家族、同训数据可显著提高$\alpha$¿Qué es eso?
- 解码策略──贪心草稿对贪心验证模型时 $\alpha$Alta temperatura, más difícil de adaptar, la tasa de aceptación baja.
- 任务类型──代码和结构化输出更可预测, tasa de aceptación más alta; libertad de creación tasa de aceptación más baja──

### Medusa:没有草稿模型的草稿(Medusa  proyectos sin un modelo de proyecto)

Medusa utiliza el modelo de prueba extra de salida en el modelo de proyecto de cambio.`t`¿Qué es esto ?

```
共享主干 → 隐藏状态 h_t
    ├── head_0：预测 t+1 的词元（标准语言模型头）
    ├── head_1：预测 t+2 的词元
    ├── head_2：预测 t+3 的词元
    ├── head_3：预测 t+4 的词元
```

Cada uno de ellos ha emitido su propio valor lógico. Cuando se recomienda formar una serie de candidatos de cada uno de ellos, se vuelve a utilizar el programa de atención de árbol una vez más para verificar y, al mismo tiempo, considerar la totalidad de los candidatos.

优点是没有第二模型──缺点是增加训练可参数,需要约1B 词元的监督微调阶段,接受率略低于具有优质草稿模型的标准推测解码──

### Eagle: Reutilice el estado oculto para obtener mejor plan de trabajo

EAGLE-1/2/3(Li 等,20242025) utiliza el modelo de proyecto de modelo de transformador de tipo pequeño, normalmente de 1 nivel, el modelo de recepción de pruebas de última capa oculto. El proyecto de estudio muestra las características del modelo de pruebas de que la distribución de pronóstico y la producción de pruebas de prueba está altamente relacionada, la tasa de aceptación de los programas estándar de aproximadamente 0.6  aumentó a 0.85 +. Estos son los datos de aceptación de cada palabra en el chat base, y el proyecto de modelos en el chat de datos de la formación. En el flujo de producción mixta, la fase 17 · 05  según el programa de EAGLE-3 de 0.6 a 0.8, la tasa de aceptación de la cantidad de áreas específicas puede ser más baja.

EAGLE-3(2025) aumentar candidatos续写树搜索──vLLM 和 SGLang 将EAGLE-2/3 作为Llama 3/4和Qwen 3 的默认推测路径──

### KV 缓存的协调(La danza de caché de KV)

验证把                                             $N$个草稿词元一次前向送入验证模型,其 KV 缓存增长                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       $N$ Si rechazan parte del proyecto, debe volver a rollolarse hasta que haya sido aceptado.

Producción de la realización de la`--speculative-config`、TensorRT-LLM's LookaheadDecoder) utiliza el KV 缓冲区 de tratamiento temporal de este problema: primero escribir, en el proyecto se acepta y luego volver a presentar.

```figure
draft-verify-tokens
```

## 动手实现(Construirlo)

参见 `code/main.py` Implementar el algoritmo de evaluación central, es decir, rechazar los pasos y la distribución de los residuos, incluye:

- 大模型:对手写分布执行确定性软max,便于解析验证接受概率数学──
- 草稿模型: para la distribución del gran modelo
-  aceptación/rechazo de ciclo, producido por la misma distribución marginal que el de la muestra directa

`code/main.rs`Rust 移植 version de la misma función y la misma versión de la demostración, sólo se utiliza la base de datos estándar.

```bash
python3 code/main.py
rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson
```

### 第 1 步: rechazar 步骤(Etap 1: el paso de rechazo)

```python
def accept_or_reject(q_prob, p_prob, draft_token, u):
    ratio = q_prob / p_prob if p_prob > 0 else float("inf")
    return u < min(1.0, ratio)
```

`u`Es un número de veces,`q_prob`Es la probabilidad de que el modelo de prueba otorgue un proyecto de texto,`p_prob`Es probable que el modelo de proyecto haya sido rechazado.

### 第 2 步: residual distribution (fase 2: distribución residual)

```python
def residual_dist(q, p):
    raw = [max(0.0, qi - pi) for qi, pi in zip(q, p)]
    s = sum(raw)
    return [r / s for r in raw]
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `q`                                                  `p`, valor negativo a partir de cero, reintegrado, ocurriendo rechazo, se distribuye de esta manera.

### 第 3 步:一次推测步骤(Pase 3: un paso especulativo)

```python
def spec_step(prefix, q_model, p_model, N, rng):
    drafts = []
    p_probs = []
    ctx = list(prefix)
    for _ in range(N):
        p_dist = p_model(ctx)
        d = sample(p_dist, rng)
        drafts.append(d)
        p_probs.append(p_dist[d])
        ctx.append(d)

    q_dists = [q_model(prefix + drafts[:i]) for i in range(N + 1)]

    for i, d in enumerate(drafts):
        u = rng.random()
        q_prob = q_dists[i][d]
        p_prob = p_probs[i]
        if u < min(1.0, q_prob / p_prob if p_prob > 0 else float("inf")):
            prefix = prefix + [d]
        else:
            res = residual_dist(q_dists[i], p_model(prefix))
            prefix = prefix + [sample(res, rng)]
            return prefix
    prefix = prefix + [sample(q_dists[N], rng)]
    return prefix
```

接受五个,加一个奖励词元,一次验证前向产生六个词元──

### Sección 4: Capacidad de evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la cuento de la evaluación de la cuento de la cuento de la cuento de la cuento de la

En diferentes proyectos de trabajo, se han realizado 10.000 propuestas y se han realizado más de 10.000 proyectos de investigación y de investigación.

### Sección 5: Verificar la equivalencia de distribución)

实测推测循环生成词元的直方图,应与直接从验证模型采样的直方图一致── es la práctica de la teoría de Leviathan, y el análisis de las caras puede confirmar diferencias en la toma de errores──

## 实际应用(Use It)

Producción de productos:

```bash
# vLLM with EAGLE
vllm serve meta-llama/Llama-3.1-70B-Instruct \
    --speculative-config '{"method": "eagle", "model": "/models/llama-3.1-eagle-70b", "draft_tensor_parallel_size": 1, "num_speculative_tokens": 5}'

# vLLM with vanilla draft model
vllm serve meta-llama/Llama-3.1-70B-Instruct \
    --speculative-config '{"method": "draft_model", "model": "meta-llama/Llama-3.2-1B-Instruct", "num_speculative_tokens": 5}'
```

截至2026年中,TensorRT-LLM 提供最快的梅杜萨路径──`faster-whisper`Por susurros grandes, envuelve un pequeño proyecto de la obra.

**选择草稿方案：**

| 策略 | 何时选择 | 加速比 |
|----------|--------------|---------|
| 标准草稿（1B/3B Llama 家族） | 快速原型，无需训练 | 1.8–2.3× |
| Medusa 头 | 可以微调验证模型 | 2–3× |
| EAGLE-2 / 3 | 生产环境，追求最高速度 | 3–4× |
| 前瞻解码 | 无草稿、无训练、无额外参数 | 1.3–1.6× |

**何时不使用推测解码：**

- 单序列 sólo genera 15 个词元, cuyo volumen de negocios es superior.
- Alta creatividad o alta temperatura,$\alpha$¡Me voy a bajar!
- En el caso de los proyectos de desarrollo, el proyecto de ley de la Unión Europea (UE) se ha desarrollado en el marco de la investigación de la Unión Europea.

## 交付成果(Envío)

参见 `outputs/skill-spec-decode-picker.md`△ Este habilidad para la nueva tendencia                                                                                                                                                                                                                                                          

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, en 50,000 词元 确认推测分布与验证模型直接采样分布一致,卡方检验 p > 0.05──
2. **中等。**En el$\alpha = 0.5, 0.7, 0.85$Se trata de un proyecto de investigación que se desarrolla en el campo de la investigación.$N$de la función, encontrar$\alpha$Lo mejor .$N$△  提示: 每验证调用的预期词元数 = $(1 - \alpha^{N+1}) / (1 - \alpha)$◊)
3. **困难。**实现微型Medusa:取第14 课综合实践 GPT,添加 3 额外语言模型头,预测 t+2、t+3、t+4── 上用联合多头损失训练,与截断相同模型得到的标准草稿比较接受率在小小小小小小时时时内 上用联合多头损失训练,与截断相同模型得到的标准草稿比较率──
4. **困难。**实现回滚:从 10 词元前 KV 缓存开始,输入 5 草稿,模拟在位置 3 拒绝――验证下次代读取缓存正确对应前加前 2 已接受草稿──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 草稿模型（Draft model） | “便宜的那个” | 提出候选词元的较小模型，通常比验证模型便宜 10–50 倍。 |
| 验证模型（Verifier） | “大的那个” | 我们要保持其分布的目标模型，每推测步骤运行一次。 |
| 接受率（Acceptance rate，$\alpha$） | “草稿多常正确” | 验证模型接受草稿的逐词元概率，通常 0.7–0.9。 |
| 残差分布（Residual distribution） | “拒绝后的备用分布” | 归一化的 `(q - p)_+`，拒绝时从中采样可保留验证模型分布。 |
| 奖励词元（Bonus token） | “免费的那个” | 全部 N 个草稿被接受时，再从验证模型下一步分布采样一个。 |
| Medusa | “无独立草稿的推测” | 验证模型上的多个语言模型头并行预测 t+1..t+k。 |
| EAGLE | “隐藏状态草稿” | 以验证模型最后一层隐藏状态为条件的微型 Transformer 草稿。 |
| 前瞻解码（Lookahead decoding） | “Jacobi 迭代” | 通过不动点迭代自我推测，无需草稿模型。 |
| 树注意力（Tree attention） | “同时验证多个候选” | 同时考虑多条草稿续写的分支验证。 |
| KV 回滚（KV rollback） | “撤销拒绝的草稿” | 临时 KV 缓冲区，接受时提交，拒绝时丢弃。 |

## 延伸阅读(Lea más)

- [Leviathan、Kalman、Matias（2023）：通过推测解码实现 Transformer 快速推理（Fast Inference from Transformers via Speculative Decoding）](https://arxiv.org/abs/2211.17192)El objetivo de la investigación es mejorar la calidad de los productos y los resultados de los mismos.
- [Chen 等（2023）：用推测采样加速大语言模型解码（Accelerating Large Language Model Decoding with Speculative Sampling）](https://arxiv.org/abs/2302.01318)El mismo año, Bernouli rechazó demostrar claridad.
- [Cai 等（2024）：Medusa：具有多个解码头的简易大语言模型推理加速框架（Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads）](https://arxiv.org/abs/2401.10774)Medusa 论文与树注意力验证──
- [Li 等（2024）：EAGLE：推测采样需要重新思考特征不确定性（EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty）](https://arxiv.org/abs/2401.15077):Eagle-1, 隐藏状态条件草稿──
- [Li 等（2024）：EAGLE-2：用动态草稿树加速语言模型推理（EAGLE-2: Faster Inference of Language Models with Dynamic Draft Trees）](https://arxiv.org/abs/2406.16858):Eagle-2, 动态树深度
- [Li 等（2025）：EAGLE-3：通过训练时测试扩大大语言模型推理加速（EAGLE-3: Scaling up Inference Acceleration of Large Language Models via Training-Time Test）](https://arxiv.org/abs/2503.01840):Eagle-3:
- [Fu 等（2024）：用前瞻解码打破大语言模型推理的串行依赖（Break the Sequential Dependency of LLM Inference Using Lookahead Decoding）](https://arxiv.org/abs/2402.02057)El proyecto de ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley.
- [vLLM 文档：推测解码（Speculative Decoding）](https://docs.vllm.ai/en/latest/features/spec_decode.html)En el caso de las empresas, el número de empresas es de 1.
- [SafeAILab / EAGLE 参考实现](https://github.com/SafeAILab/EAGLE):Eagle-1/2/3 参考代码──
