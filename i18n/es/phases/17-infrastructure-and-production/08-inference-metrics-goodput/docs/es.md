# 推理指标(Inferencia métrica):TTFT、TPOT、ITL、有效吞吐量与P99

> 五项指标决定推理部署是否有效──TTFT是预填充、排队与网络耗时之和──TPOT(sempre se informa como ITL, aunque diferentes herramientas se refieren a ITL 是否计首词元存在分歧) es el coste de descifrar el tiempo de almacenamiento y el tiempo de almacenamiento limitado de la palabra 解码成本──端到端延迟为 TTFT加上 TPOT 乘输出长度──吞吐量是整个集团的每秒汇总的单词数──但产品真正关心的是有效吞吐量──put:同时满足全部服务等级目标的目标──SLO) 要求比例──Good吐量高、有效吐量低,意味着你处理的单词元不能及时交交付的用户数量──2026年 TRT-M 上lama L-3.1B-Instrucción 参考: TTFT 平均吞吐量为 162 ms, TTFT 平均吞吐量为 7.33 ms, TTFT 平均输入, TTFT 平均输入, TTFT 平均输入, TTFT 平均输入, TTFT 平均输入, TTFT 平均输入, TTFT 平均输入, TTFT 平均输入, TTFT 平均输入, TTFT 平均 0.09 , TTFT                                                                                                 

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化百分位计算器与有效吞吐量报告器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 精确定义 TTFT、TPOT、ITL、E2E、吞吐量和有效吞吐量, indicar los componentes de sus respectivas mediciones。
- 解释为何平均值不适合 LLM 服务,以及如何解读 P50/P90/P99──
- 构建多约束 SLO, por ejemplo TTFT<500 ms 且TPOT<15 ms 且E2E<2 s,并计算有效吞吐量──
- Explicó las razones de las dos bases de trabajo incompatibles en el mismo funcionamiento.

## 问题背景 (El problema)

 Nuestra capacidad de producción es de 15.000 palabras por segundo. ¿Qué pasa? Si el 40% de la solicitud se retrasa más de 2 segundos, el usuario ya ha abandonado la capacidad de producción.

推理有多延迟维度,各自故障模式不同──预填受计算限制,随提示词长度变化;解码受内存带宽限制,随批次大小变化;排队延迟是运维问题;网络是物理距离问题──你需要分别测量这些指标、计算百分位,还需要一个回答用户是否得到预期结果的综合指标,即有效吞吐量──

## 核心概念 (El concepto)

### 首词元延迟(TTFT  tiempo para el primer token)

`TTFT = queue_time + network_request + prefill_time`

长提示词时预填充占主导──H100 上 Llama-3.3-70B FP8 的 32k提示词,仅预填充需要约800 ms──排队时间反映负载下调度行为,网络请求时间是包含 TLS 的传输时间──TTFT 是用户看到任何流式内容前的等待时间──

### 逐输出词元耗时与词元间延迟 (latencia entre tokens)

Una cantidad tiene varios nombres:`TPOT`(cada uno de los términos de producción se consume)`ITL`(词元间延迟)`decode latency per token`Todo indica la misma cantidad, es decir, el tiempo de separación de los primeros términos después de los otros términos.

`TPOT = (decode_forward_time + scheduler_overhead) / tokens_produced`

Con el mismo Llama-3.3-70B H100  activado por bloque preemplado, TPOT promedio ∼ 7 ms──不分块时, si la secuencia adyacente está siendo larga preemplada, TPOT podría llegar a 50 ms──应观察 P99, en lugar de un promedio de valores──

### 端到端延迟(E2E latencia)

`E2E = TTFT + TPOT * output_tokens + network_response`

长输出(>500 词元) de E2E por TPOT 主导;长提示词配短输出则由 TTFT 主导──应按输出长度分组报告 E2E──

### 吞吐量 (a través de la producción)

`throughput = total_output_tokens / elapsed_time`

Este es un indicador de la eficiencia del grupo, no indica la condición de salud de la solicitud.

### 有效吞吐量:真正关心的指标(Goodput  la métrica que realmente te importa)

`goodput = fraction of requests meeting (TTFT <= a) AND (TPOT <= b) AND (E2E <= c)`

SLO 包含多项约束──只有全部满足,请求才算合格;有效吞吐量是合格比例──也有论文和仪表盘将其报告为速度:每秒满足全部SLO的请求数;用合格比例乘以请求速度即可换计算──高吞吐量配额60% 有效吞吐量是失败,低吞吐量配额99% 有效吞吐量才是目标──

2026 años,MLPerf Inference v6.0  Resultados de presentación y AI

### ¿qué es el promedio de valores no corresponde?

LLM 延迟分布右偏──一个解码批次中若有长预填充的相邻序列,可能500个词元 TPOT 约7 ms,20个词元 TPOT 约60 ms──平均 TPOT es 9 ms,P99 TPOT es 65 ms──用户经常遇到P99,这就是他们离开的原因──

始终报告 P50、P90、P99 三元组──优化用户体验时,应关注 P99──

### 参考数值:2026年 TRT-LLM 上的 Llama-3.1-8B-Instrucción(Números de referencia  Llama-3.1-8B-Instrucción sobre TRT-LLM, 2026)

- 平均 TTFT:162 ms。
- 平均 TPOT: 7.33 ms。
- 平均 E2E:1,093 ms⋅
- P99 TPOT: con cambios de configuración de preempleo de bloques, por 10-25 ms.

Estos son puntos de referencia de NVIDIA, se desarrollan con el tamaño del modelo.

### 测量陷(La trampa de medición)

Dos tipos de instrumentos de base más comunes de 2026 diferentes a los TPOT que se ejecutan en la misma ocasión:

- **NVIDIA GenAI-Perf**:ITL 计算排除 TTFT, desde el segundo 个词元开始──
- **LLMPerf**:incluye TTFT, desde la primera palabra en inglés

假设一个请求 TTFT为500 ms,100 个输出词元的解码总耗时间为700 ms,GenAI-Perf 报告 `ITL = 700/99 = 7.07 ms`,LLMPerf  informe `ITL = 1200/100 = 12.00 ms`◊ herramienta seleccionará cambios en el número de valores.

必須説明工具,必須公開定義──

### 构建 SLO(Construir un SLO)

El modelo de 70B 聊天模型 de los consumidores en 2026 puede adoptar el siguiente SLO razonable:

- TTFT P99 <= 800 ms¬
- TPOT P99 <= 25 ms¬
- Para <300 词元的输出,E2E P99 <= 3 s⋅
- Tiene un objetivo de producción de >= 99%

企业 SLO normalmente se acerca TTFT hasta 200-400 ms, se expande E2E──重点是写清要求, se mide tres indicadores, se vuelve a utilizar la efectividad de la potencia como seguimiento de valor integral──

### 如何测量(Cómo medir)

- Utilice flujo real o flujo real de sintesis, por ejemplo LLMPerf  configurar `--mean-input-tokens 800 --stddev-input-tokens 300 --mean-output-tokens 150`¿Qué es eso?
- 基准运行以峰值并发的 2 倍为目标──
- 运行 30-50 轮,对合并样本计算百分位──
- 发布时附工具名、版本、模型、硬件、并发和提示词分布──

```figure
throughput-latency
```

## 实际应用(Use It)

`code/main.py`Es simplificar el cálculo de la efectividad de la capacidad de desglose: generar la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de la capacidad de desglose de la capacidad de la capacidad de desglose de la capacidad de la capacidad de desglose de la capacidad de la capacidad de desglose de la capacidad de la capacidad de la capacidad de desglose de la capacidad de la capacidad de desglose de la capacidad de la capacidad de la capacidad de desglose de la capacidad de la capacidad de la capacidad de desglose de la capacidad de la capacidad de desglose de la capacidad de la capacidad de la capacidad de la capacidad de desglose de la capacidad de la capacidad de la capacidad de desglose de la capacidad de la capacidad de la capacidad de desglose de la capacidad de desglose de la capacidad de desglose de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de desglose de la capacidad de la capacidad de la capacidad de desglose de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de la capacidad de

[Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?users=1)交互示例展示了NVIDIA L4 上逐输出词元耗时的来源──一次解码步会读取16.41 GB 权重, en 300 GB/s 带宽下至少需要54.7 ms,而实测单步耗时为60.16 ms──

## 交付成果(Envío)

本课产 出  `outputs/skill-slo-goodput-gate.md` En función de la carga de trabajo y el SLO, se debe elaborar un programa de base de CI/CD que pueda utilizarse como depósito de la capacidad de desglose efectiva y no de desglose.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`¿Cómo cambiará la densidad de P99 TPOT de 30 ms a 15 ms?
2. 服务商声称Llama 3.3 70B H100 上 15,000 tok/s──相信之前应问哪三个问题?
3. ¿Por qué el bloque de preempleo protege a P99 TPOT, y no a TPOT promedio?
4. Por lo tanto, el usuario puede ver y escuchar los signos de usuario.
5. 阅读 LLMPerf README 和 GenAI-Perf 文档, encontrar dos herramientas y otras tres definiciones diferentes de los indicadores.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 首词元延迟（TTFT） | “第一个词元多久到” | 排队 + 网络 + 预填充，长提示词下由预填充主导 |
| 逐输出词元耗时（TPOT） | “每个输出词元耗时” | 首词元后，受内存带宽限制的逐词元解码成本 |
| 词元间延迟（ITL） | “词元间隔” | 多数工具中等同 TPOT，但并非全部，见 GenAI-Perf |
| 端到端延迟（E2E） | “从开始到结束” | TTFT + TPOT * output_len，再加响应侧网络耗时 |
| 吞吐量（Throughput） | “tok/s” | 集群效率，没有延迟百分位就没有意义 |
| 有效吞吐量（Goodput） | “SLO 达标率” | 同时满足每项 SLO 约束的请求比例 |
| 第 99 百分位（P99） | “尾部” | 每 100 次中 1 次的最差延迟水平，反映用户体验 |
| 多约束 SLO（SLO multi-constraint） | “联合约束” | 三个延迟界限取 AND，任一违反即失败 |
| GenAI-Perf 与 LLMPerf | “工具陷阱” | 两工具对 ITL 是否包含 TTFT 意见不同 |

## 延伸阅读(Lea más)

- [NVIDIA NIM：LLM 基准指标](https://docs.nvidia.com/nim/benchmarking/llm/latest/metrics.html):TTFT、ITL、TPOT estándares de definición
- [Anyscale：LLM 服务基准指标](https://docs.anyscale.com/llm/serving/benchmarking/metrics): sustitución de definición y de medida de los esquemas
- [BentoML：LLM 推理指标](https://bentoml.com/llm/inference-optimization/llm-inference-metrics)El proyecto de investigación de la Comisión de Medio Ambiente y Medio Ambiente (CEDEFOP) se ha desarrollado en el marco de la investigación de la investigación y desarrollo de la tecnología.
- [LLMPerf 基准工具](https://github.com/ray-project/llmperf)Basado en el origen abierto de Ray.
- [GenAI-Perf 基准工具](https://github.com/triton-inference-server/perf_analyzer/blob/main/genai-perf/README.md)El proyecto de investigación de NVIDIA
- [MLPerf 推理基准](https://mlcommons.org/benchmarks/inference-datacenter/)El sector reconoce que la base de la capacidad de producción es válida.
