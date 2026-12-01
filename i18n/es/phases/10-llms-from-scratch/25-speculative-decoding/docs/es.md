# 推测解码与EAGLE(Descodificación especulativa y EAGLE)

> El modelo de lenguaje grande (Language Model, LLM) genera un vocabulario, necesita ejecutar miles de millones de parámetros en su totalidad.

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10 第 12 课（推理优化）、阶段 10 第 04 课（预训练 Mini-GPT）
**Time:** 约 75 分钟

## 问题(El problema)

El modelo de clase 70B en H100 tiene una capacidad de resolución de 40 80 词元/s. Cada palabra necesita una potencia total, desde alta banda ancha hasta alta memoria, HBM) para obtener todo el peso. El modelo reducido cambia la salida, el volumen de la cantidad de la cantidad de la cantidad de palabras que se puede extraer de la cantidad de palabras que se pueden extraer.

Se vuelve a generar parece que es natural:`x_{t+1} = sample(p(· | x_{1:t}))`, pero existen y se desarrollan oportunidades: si el pronóstico de precios asegura que 接下来 4 个词元大概是 [a, b, c, d], entonces se puede**大模型的一次前向中**验证全部 5 个位置, aceptar el máximo

Leviathan, Kalai, Matias, 2023,                                                                                                                                                                                                                                                          

## 概念(El concepto)

### 双模型配置(La configuración de dos modelos)

- **目标模型（Target Model）** `M_p`: tu realmente quieres que el modelo grande, más lento, de alta calidad, distribuido por`p(x)`¿Qué es eso?
- **草稿模型（Draft Model）** `M_q`Modelo de menor calidad, distribuido por`q(x)`, tamaño pequeño 530 倍──

Cada paso:

1. 草稿模型自归提议                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `K`个词元:`x_1, x_2, ..., x_K ~ q`¿Qué es eso?
2. 目标模型一次前向并行处理全部 `K+1`个位置,为各提议词元产生 `p(x_k)`¿Qué es eso?
3. 按下述修正拒绝采样 (Regacción de muestras) 规则, de izquierda a derecha aceptar o rechazar cada palabra, aceptar
4. Si alguna palabra es rechazada, se puede modificar la distribución de la palabra y no dejar de hacerlo.`p(· | x_1...x_K)`额外采样一个奖励词元(Token de bonificación)

草稿 perfectamente coincide con el objetivo, cada objetivo se obtiene K+1 词元; si la primera posición está equivocada, sólo se obtiene 1 个.

### 精确性规则 (la regla de exactitud)

推测解码**在分布上可证明等价于从 p 采样**                                                                                                                                                                                                                                                              

```
对每个草稿词元 x_t：
    r ~ Uniform(0, 1)
    if r < p(x_t) / q(x_t):
        接受 x_t
    else:
        从残差分布采样替代词元：(p - q)+ / ||(p - q)+||_1
        停止
```

Entre ellos `(p - q)+`Indicar el valor de cada punto.`p ≈ q`) cuando la probabilidad de aceptación es cercana a 1; cuando no coincide, la distribución residual) de la estructura asegura que el modelo entero sigue siendo preciso`p`¿Qué es eso?

**贪心情况（Greedy Case）。**Temperatura: sólo necesita un examen.`argmax(p) == x_t` 相等则接受,否则输出 `argmax(p)`Y no se detiene.

### 预期加速(Esperado acelerado)

Rate de aceptación de los proyectos`α`, por el objetivo anterior del previo palabra de la cantidad de valores:

```math
\mathbb{E}[\text{tokens}] = \frac{1 - \alpha^{K+1}}{1 - \alpha} \qquad K = \text{draft length}, \ \alpha \in [0, 1]
```

En el`α = 0.8, K = 4`时, cada vez que se hace`(1 - 0.8^5)/(1 - 0.8) = 3.36`个词元──一轮目标前向总成本约为 `cost_q * K + cost_p`, es decir, K 步草稿加一次目标验证──若 `cost_p >> cost_q * K`, por lo que el volumen de`3.36× / 1 = 3.36×`¿Qué es eso?

Los parámetros de verdad clave son sólo `α`, depende totalmente de la exactitud del proyecto y de su objetivo.

### 训练草稿:蒸(Formación del proyecto: Distillación)

随机小模型不是好草稿──标准方法是从目标模型蒸(Distillación):

1. 选择小架构:70B 目标配约 1B,7B 目标配约 500M。
2. En el texto principal, el modelo objetivo se ejecuta en el texto principal.
3. Utiliza con objetivo distribuido KullbackLeibler 散度(KullbackLeibler Divergencia,KL) entrenamiento rascacielos, en lugar de对照真实词元训练──

结果: 编程任务   proyectos de desarrollo`α`Normalmente se calcula en 0,60.8, natural language chat chatten en 0,70.85, producción en aceleración 23 倍──

### EL ÁGuila: bosquejo de rasgos y rasgos de árboles

Li Wei Zhang Zhang 

1. 草稿执行 K 个串行步骤, cada paso a través de la red completa. Pero se puede repetir con la característica calculada por el último objetivo de la prueba, es decir, el estado oculto.
2. 草稿输出线性链──若改为候选树每个节点有多猜测),目标就能用树注意力掩码 (Tree Attention Mask) 在一次前向中并行验证多条路径,选择最长接受分支──

Variaciones de EAGLE-1:
- 草稿输入为目标在位置 t 的最终隐藏状态,而不是原始词元──
- La estructura del proyecto es de 1 nivel.
- 输出为树, per profundidad K = 48 个候选, profundidad 46。

EAGLE-2(2024) aumentar la actividad de árboles en el área de desarrollo:`α_effective`Y no aumentan los costos de prueba.

EAGLE-3 (Li 等人,2025,EAGLE-3: a través de la capacitación en el tiempo de prueba para ampliar el modelo de lenguaje de la racionalización acelerada) se elimina la dependencia de la característica de la capa fija, con nuevos  pruebas para la simulación de los rasgos de la pérdida de la capacitación de la distribución de los objetivos de la prueba de la prueba, y no la distribución de la capacitación de los profesores obligatorios  Teacher Forcing)                                                                                                                                                                                                    

### 树注意力验证(Verificación de la atención del árbol)

草稿输出树时, objetivo**树注意力掩码**En una ocasión, el método de prueba de la forma en que se encuentra el árbol es un método de prueba de la forma en que se puede encontrar la forma en que se puede encontrar el árbol.

```
        根（Root）
       /    \
      a      b
     / \    / \
    c  d   e   f
```

Si`a, b`Es el primer candidato de la competencia,`c, d, e, f`Es el segundo término de la lista de candidatos, todas las seis posiciones una vez hacia adelante.

### ¿Cuándo gana, cuándo no gana?

**获益：**
- 文本可预测的聊天或补充, por ejemplo, código 常见英语 结构化输出,`α`Más alto.
- 解码时 GPU 计算能力置,即内存受限(Memory-Bound)阶段,树状草稿可利用空浮点运算能力(FLOPs)

**亏损或无收益：**
- Alta producción de forma aleatoria, por ejemplo alta temperatura`α`¿ Qué ?`1/|vocab|`Bajo abajo.
- Y发发极高的批量服务,批量处理已满满FLOPs,树验证空间很少──
- 目標模型很小,草稿没有小很多──

Los equipos de producción suelen informar: el tiempo de conversación real se acelera 23 veces, la generación de códigos 35 veces, la creación de escritura se acerca a los beneficios.

```figure
speculative-decoding
```

## 动手实现(Construirlo)

`code/main.py`¿Qué es esto ?

- 参考实现 `speculative_decode(target, draft, prompt, K, temperature)`, realzar el repudio de la norma,并验证 mantener la distribución de objetivos: en relación con la experiencia de la toma de objetivos directa KL < 0.01──
- EAGLE 式树状草稿生成器, según la base de datos
- 树注意力掩码构建器, para que el verificador produzca un modelo de causa correcto.
- 接受率测试工具,在微型语言模型 (Language Model,LM) 上运行两种方法: desde GPT-2-medium 目标蒸 GPT-2-small。

```python
def speculative_step(p_target, q_draft, K, temperature=1.0):
    """One round of speculative decoding. Returns list of accepted tokens."""
    # 1. Draft K tokens
    draft_tokens = []
    q_dists = []
    state = draft_state_init()
    for _ in range(K):
        probs = softmax(q_draft(state) / temperature)
        t = np.random.choice(len(probs), p=probs)
        draft_tokens.append(t)
        q_dists.append(probs)
        state = draft_step(state, t)

    # 2. Target computes p at every drafted position + 1 extra
    p_probs_all = target_forward_batched(p_target, draft_tokens, temperature)

    # 3. Accept/reject left-to-right
    accepted = []
    for k, tok in enumerate(draft_tokens):
        r = np.random.uniform()
        if r < p_probs_all[k][tok] / q_dists[k][tok]:
            accepted.append(tok)
        else:
            residual = np.maximum(p_probs_all[k] - q_dists[k], 0)
            residual /= residual.sum()
            accepted.append(np.random.choice(len(residual), p=residual))
            return accepted
    # 4. All K accepted → sample bonus token from target
    accepted.append(np.random.choice(len(p_probs_all[-1]), p=p_probs_all[-1]))
    return accepted
```

## Usar el método

- **vLLM**Y **SGLang**Todos los usuarios de la plataforma de acceso a Internet pueden utilizar el código de acceso a Internet como un primer recurso de apoyo.`--speculative-config`传入包含 `method`¿Qué es esto?`model`Y `num_speculative_tokens`de objetos JSON;`"method": "eagle3"`¿Qué es eso?
- **NVIDIA TensorRT-LLM**Origin生支持 Medusa 和 Eagle 树──
- **参考草稿模型：** `Qwen/Qwen3-0.6B`(para Qwen3-32B 生成草稿)`meta-llama/Llama-3.2-1B-Instruct`(Por Llama 3.x 70B 生成草稿)
- **Medusa 头（Medusa Heads）**(Cai 等人,2024,Medusa: Based on multiple solutions 推理加速框架): no utiliza modelos de proyecto, sino que en el objetivo mismo aumenta el K 个并行预测头, la implementación es más simple, la tasa de aceptación es un poco menor que EAGLE.

## 交付成果(Envío)

本课产 出  `outputs/skill-speculative-tuning.md`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , y , , , , , , y , , y , , , , , y , , , , , , , , , , , , , y , , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y y , y , y y y y y y y y y y y y , y , y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y

## 练习(Ejercicios)

1. 实现精确拒绝规则并实测验证──分别用 `speculative_decode`Y directamente objetivo de la producción de 10K muestras, calcular dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las dos de las de las dos de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las de las

2. 计算加速公式──给定固定 `α`Y `K`, dibujar el número de palabras de espera de cada objetivo,$\alpha \in \lbrace 0.5, 0.7, 0.9 \rbrace$时的最佳 $K$¿Qué es eso?

3. 訓練微型草稿──以 124M GPT-2 为目标,在 100M 词元上使用 KL 损失蒸 30M GPT-2 草稿──在留出文本上测量 `α`, previo período de espera: 0,60,7

4.  Realizar EAGLE 式树状草稿── 草稿不再输出链, sino que en cada profundidad de la salida anterior 3 分支── construir árbol 量度掩码,验证目标接受最长正确分支──

5. 测量失败模式──在高随机性下运行推测解码,显示 α 大幅下降,且因草稿开销导致算法比普通解码慢──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 目标模型（Target Model） | “大模型” | 希望从中采样的慢速高质量模型，服从 p 分布 |
| 草稿模型（Draft Model） | “推测者” | 小型快速预测器，服从 q 分布，规模小 5–30 倍 |
| K / 草稿长度（Draft Length） | “向前看” | 每轮验证所推测的词元数 |
| α / 接受率（Acceptance Rate） | “命中率” | 每词元草稿提议被接受的概率 |
| 精确拒绝规则（Exact Rejection Rule） | “接受测试” | 保持目标分布的 r < p/q 比较 |
| 残差分布（Residual Distribution） | “修正后的 p-q” | (p - q)+ / ||(p - q)+||_1，拒绝时用于采样的分布 |
| 树状草稿（Tree Drafting） | “分支推测” | 草稿输出候选树，用树结构注意力掩码一次验证 |
| 树注意力掩码（Tree Attention Mask） | “拓扑掩码” | 编码树拓扑的因果掩码，各节点只关注祖先 |
| Medusa 头（Medusa Heads） | “并行头” | 在目标本身增加 K 个预测头，不需要独立草稿模型 |
| EAGLE 特征复用（EAGLE Feature Reuse） | “隐藏状态草稿” | 输入为目标最后隐藏状态而非原始词元，从而缩小草稿 |
| 测试时模拟损失（Test-Time Simulation Loss） | “EAGLE-3 训练” | 用匹配目标测试时分布的输出训练草稿，而非教师强制 |

## 延伸阅读(Lea más)

- [Leviathan、Kalai、Matias，2023：通过推测解码实现 Transformer 快速推理](https://arxiv.org/abs/2211.17192): 精确拒绝规则及理论加速分析──
- [Chen、Borgeaud、Irving 等人，2023：用推测采样加速大语言模型解码](https://arxiv.org/abs/2302.01318)La mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda, la mente profunda y la mente profunda.
- [Cai、Li、Geng、Wang、Wang、Zhu、Dao，2024：Medusa，基于多个解码头的简单 LLM 推理加速框架](https://arxiv.org/abs/2401.10774):以并行头替代草稿模型──
- [Li、Wei、Zhang、Zhang，2024：EAGLE，推测采样需要重新思考特征不确定性](https://arxiv.org/abs/2401.15077): características de la recopilación y bosquejo de la
- [Li 等人，2024：EAGLE-2，通过动态草稿树加速语言模型推理](https://arxiv.org/abs/2406.16858)El proyecto de ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de los Estados Unidos.
- [Li 等人，2025：EAGLE-3，通过训练时测试扩大大语言模型推理加速](https://arxiv.org/abs/2503.01840)El desarrollo de la formación y la distribución de los ensayos se ajusta a la de la formación y la de la formación.
- [Fu、Haotian、Peng 等人，2024：用前瞻解码打破 LLM 推理的顺序依赖](https://arxiv.org/abs/2402.02057)El método de descifrado de la cabeza (Lookhead Decoding), no necesita sugerir modelos de sustitución.
