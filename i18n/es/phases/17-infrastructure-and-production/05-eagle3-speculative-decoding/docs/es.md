# 推测解码  生产环境中的 EAGLE-3 推测解码                                                                                                                                                                                                                                                      

> 推测解码(Descodage especulativo) se va a hacer rápidamente el modelo de proyecto con el modelo objetivo: el proyecto propone K 个词元, el modelo objetivo una vez más hacia el cálculo de prueba, los términos aceptados ya no generan un costo adicional. En 2026, EAGLE-3 es una variable de nivel de producción, se basa en el modelo objetivo oculto estado y no en el original.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化接受率模拟器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 10 · 18（多词元预测，Multi-Token Prediction）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar el modelo de la estrategia de EAGLE-3 en comparación con EAGLE-2 y el modelo de la estrategia clásica ha cambiado lo que...
- 定义接受率(Acceptance rate)alpha, según el alfa 和草稿长度 K 计算预期加速比,识别目标并发下亏平衡 alfa。
- Explicación de por qué el 2026 vLLM tiene que ser activado de forma activa y no por defecto, y por qué no se mide alfa en forma activa en el modo de producción.
- 编写测量计划,明确基准、提示词分布、并发测试点和门禁标标――

## 问题背景 (El problema)

解码受内存带宽限制──H100 上运行 Llama 3.3 70B FP8 时, cada paso de resolución debe leerse de HBM 读取全部约70 GB 权重,并为每序列输出一个词元──解码期间 GPU 计算单元几乎置,瓶是 HBM 带宽,而不是矩阵乘法吞吐量──

推测解码利用这个空隙──先用低成本草稿模型生成 K 个候选词元,再让目标模型一次前向计算验证全部 K 个── cada uno de los términos de la prueba en realidad no tiene un costo adicional, ya que el costo se coloca en el modelo objetivo que se debe realizar K 元批量前向计算──

El método de modelo de bosquejo clásico utiliza la misma serie de pequeños modelos, por ejemplo Llama 3.2 1B para Llama 3.3 70B 起草── es válido, pero es aceptado en general, ya que el pequeño modelo se encuentra alejado del objetivo──EAGLE、EAGLE-2、EAGLE-3  directamente en el estado interno del modelo objetivo.

限制是:2026年 vLLM de EAGLE-3 必须启动,显式设置 `speculative_config`▽ no se establece no se acelera. ▽ no se mide el flujo real en el grupo de alfás, siempre se encuentra que el final se retrasa, no se baja, no se vuelve más alto.

## 核心概念 (El concepto)

### 推测解码 realmente trajo los beneficios de la descodificación especulativa realmente compra)

没有推测解码时, por palabra元成本为一次目标模型前向计算──草稿长度 K、接受率 alpha 下, por palabra元数为每次目标前向的预期词元数`1 + K * alpha`◊ acelerar`(1 + K * alpha) / (1 + epsilon)`, de los cuales el epsilón es el ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras ras`(1 + 5*0.7) / (1 + 0.1) = 4.5 / 1.1 = 4.1x`◊ El resultado real es normalmente de 2-3 veces, ya que el volumen de producción alfa                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

### ¿Por qué el alfa es el único indicador importante?

拒绝的词元不会随空消失: el primer 拒绝的词元需要目标模型再做一次前向计算──alpha 降至0.4 时,你应承担草稿、验证和重生开销──高并发,比如 256 并发时,解码批量已经足够大,仅目标模型与目标模型加验的内存带宽差缩小──在大多数 2026 年硬件上,alpha 低于0.55 时推测解码收益为负面.

alfa 随工作负载变化──在 ShareGPT 式通用聊天天, utilizar ShareGPT 训练的 EAGLE-3 达到 0.6-0.8── en los campos de código, medicina, ley y otros, en el flujo de datos generales, el título de proyecto del entrenamiento general se reducirá a 0.4-0.6── en el campo de entrenamiento, el título de proyecto de proyecto de trabajo puede recuperar alfa; en comparación con el modelo objetivo, es una tarea de entrenamiento ligera y rápida.

### Las generaciones de águila en un vistazo)

- **经典草稿模型（Classic draft model）**Se trata de un proyecto de investigación que se desarrolla en el ámbito de la educación y la educación.
- **EAGLE-1（2024）**En la última capa de entrenamiento del estado oculto del objetivo, el título de un solo proyecto, alfa, aproximadamente 0.5-0.6, aumenta la cantidad de parámetros en el modelo objetivo.
- **EAGLE-2（2025）**El proyecto de ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de ley de ley de la ley de ley de ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de ley de la ley de la ley de ley de la ley de ley de ley de ley de ley de ley de la ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley
- **EAGLE-3（2025-2026）**En el objetivo de múltiples niveles y no sólo la última capa de entrenamiento, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, el plan de trabajo, etc.

### 2026 年生产实施步骤 (la receta de producción de 2026)

1. Antes de desplegar un modelo de objetivo puro, en el objetivo y desarrollar una línea de medición de base TTFT、ITL 和吞吐量──
2.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `speculative_config`Initial de EAGLE-3 草稿,重跑基准──
3. 记录接受率 alpha──vLLM V1 通过 `spec_decode_metrics.accepted_tokens_per_request`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
4. Si la distribución de la producción de flujo en alfa < 0.55, cierre de la oferta de la producción, o en el campo de la formación especial EAGLE-3 草稿──
5. En producción并发下重跑, confirmar P99 ITL 没有变差──

### 生产陷:P99 尾延迟(La trampa de producción: P99 cola)

推测解码会降低平均 ITL, pero no调优可能使P99 变差──被拒绝的草稿触发双遍执行序列:草稿、验证失败、重生──满批次时,两次执行会串行化──应观察P99 ITL,而不是P50──

### EAGLE-3 已部署在哪里 (en el que ya está desplegado)

Google en 2025 implementó un código de prueba de inteligencia artificial para proporcionar una respuesta más rápida con la misma calidad.`speculative_config` Como interfaz documentada, su función matriz se propondrá a la solución de código y a los bloques de preempleo marcados como compatibles  Para una gran cantidad de carga de trabajo compartida, SGLang 支持并推使用EAGLE-3 作为草稿方案

### Una línea de cálculo (Break-even math in one line)

预期 aceleración比:`S(alpha, K) = (1 + K*alpha) / (1 + verify_overhead)`¿Qué es eso?`S = 1`, lo conseguí`alpha_breakeven = verify_overhead / K` típico control sobrecargo 约0.15、K=5 时:`alpha_breakeven = 0.03` Pero esto es sólo el cálculo original.                                                                                                                                                                                                                                                          

### 何时不使用推测解码 (cuando no usar la descodificación especulativa)

- 延迟不重要、批次为 1 的离线生成, utilizando el modelo de objetivo puro.
- 输出很短,少于50 词元时,草稿与验证成本占主导. 输出很短,少于50 词元时,草稿与验证成本占主导.
- 专业领域没有领域训练的草稿头时,alpha 太低──
- 想当然地认为任意两项功能都能组合──应核查所使用的版本的 vLLM 兼容性矩阵:v0.18.0 将推测解码与分块预填标记为兼容──

```figure
mx-speculative-tree
```

## 实际应用(Use It)

`code/main.py`针对不同 alfa与草稿长度 K,模拟启用和不启用推测解码的解码循环,印打亏平衡 alfa、实测加速比和尾延迟行为──运行多组 (alpha, K),精确观察推测解码何时不再划算──

## 交付成果(Envío)

本课产 出  `outputs/skill-eagle3-rollout.md` Basado en el modelo objetivo  Descripción y desarrollo de la distribución de flujo, establecer los objetivos de EAGLE-3 en las fases siguientes:

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`¿Cuánto alfa necesita para verificar la sobrecarga? ¿Algo más sensible?
2. 假设生产流量为70% 通用聊天、30%代码──ShareGPT 训练的EAGLE-3 在聊天天天上为0.7,代码上为0.4──混合 alpha是多少? 推测解码是否带来正确收益?
3. 阅读 vLLM de `speculative_config`文档──列出三种模式(草稿模型、EAGLE、N-gram),并核查您使用的vLLM 版本中,它们分别可以与哪些功能组合──
4. Después de la EAGLE-3, la ITL promedio  disminuyó un 25%, pero la P99 ITL aumentó un 15%―
5. 计算 Llama 3.3 70B  EAGLE-3 草稿头显存费, ¿Cómo se compara con el funcionamiento Llama 3.2 1B  como un clásico proyecto?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 推测解码（Speculative decoding） | “草稿加验证” | 低成本模型提出 K 词元，目标模型一次前向验证全部 K 个 |
| 接受率 alpha（Acceptance rate alpha） | “推测接受率” | 目标接受的草稿词元比例，是唯一重要的指标 |
| 草稿长度 K（Draft length K） | “spec k” | 每次目标前向前草稿提出的词元数，典型为 4-8 |
| 验证开销 epsilon（Verify overhead epsilon） | “推测开销” | 验证加重新生成相对纯目标前向的额外成本，随批次增大 |
| EAGLE-3 | “最新 EAGLE” | 2025-2026 年变体，多目标层训练草稿头，聊天 alpha 为 0.6-0.8 |
| `speculative_config` | “vLLM 推测配置” | vLLM V1 的显式启用入口，不默认启用就没有加速 |
| N-gram 推测解码（N-gram spec decode） | “N-gram 草稿” | 在 GPU 上查找提示词 N-gram 起草，兼容分块预填充 |
| 盈亏平衡 alpha（Break-even alpha） | “无收益 alpha” | 推测解码加速收益为零时的 alpha，应在生产并发下观察 |
| 被拒草稿双遍执行（Rejected-draft two-pass） | “重新生成成本” | 草稿被拒后执行两次目标前向，是 P99 尾延迟来源 |

## 延伸阅读(Lea más)

- [vLLM：推测解码文档](https://docs.vllm.ai/en/latest/features/spec_decode/)¿Qué es esto ?`speculative_config`Y V1 分块预填充兼容性权威资料──
- [vLLM 推测配置 API](https://docs.vllm.ai/en/latest/api/vllm/config/speculative/):精确字段集合──
- [EAGLE 论文（arXiv:2401.15077）](https://arxiv.org/abs/2401.15077): inicial de EAGLE 草稿头形式化描述──
- [EAGLE-2 论文（arXiv:2406.16858）](https://arxiv.org/abs/2406.16858)El proyecto de ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de los Estados Unidos.
- [UC Berkeley EECS-2025-224 技术报告](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2025/EECS-2025-224.html)El sistema de LLM de alto rendimiento
- [BentoML：推测解码](https://bentoml.com/llm/inference-optimization/speculative-decoding)Producción en línea
