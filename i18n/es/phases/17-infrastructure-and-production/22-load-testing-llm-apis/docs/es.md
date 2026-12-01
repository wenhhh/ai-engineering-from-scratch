# LLM API 负载测试:为什么 k6 和 Locust 会误导你(Load Testing LLM API  Por qué k6 y Locust Mienten)

> 传统负载测试工具并非为流式响应、可变输出长度、词元级指标或 GPU 和设计的──大多数团队会遇到两个陷──GL 陷:Los términos de la medida de la carga en Python GIL 下执行分词,高并发时与请求生成争;分词积压抬高报告的词元间延迟,瓶其实是客户端,不是服务端──提示词单化陷:循环使用相同提示词,只测试词元分布中的一个点; la longitud y la situación de la verdadera cantidad de flujo 匹配的情况不同──MPerf  用`--mean-input-tokens`¿ Qué es eso ?`--stddev-input-tokens` resolver este problema. │2026 años de herramientas seleccionadas como: LLM 专用工具 GenAI-Perf、LLMPerf、LLM-Locust、guidellm 适合准确测量词元级指标;**k6 v2026.1.0**¿ Qué es eso ?**k6 Operator 1.0 GA（2025 年 9 月）**支持流式响应,通过 TestRun/PrivateLoadZone CRD 实现 Kubernetes 原生分布式测试,最适合CI/CD 门禁;Vegeta 是 Go 实现恒定速率和测试工具;Locust 2.43.3 只有搭配LLM-Locust 扩展才适合流式测试──负载模式包括稳态、爬升、尖峰(测试自动扩缩) y浸泡检测(内存泄漏)

**Type:** Build
**Languages:** Python, TypeScript（标准库，简化的真实提示词生成器与延迟采集器）
**Prerequisites:** 阶段 17 · 08（推理指标），阶段 17 · 03（GPU 自动扩缩）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释两种让通用负载工具误报 LLM API 性能的反模式:GIL 陷和提示词单一化陷──
- 按目标选择工具:LLMPerf Used for基准运行,k6 加流式扩展 Used for CI 门禁,guidellm Used for large scale synthetic testing,GenAI-Perf Used for NVIDIA 参考测试──
- Diseñar cuatro modos de carga: estabilidad, subida, punta, inmersión, y señalar los modos de falla que pueden detectar.
- Utilize input words de la cantidad de valores promedio y estándar diferencias, en lugar de longitud fija, construire true提示词分布──

## 问题(El problema)

Cuando el servicio se desplomó, el servicio se llenó de carga.

Se produjeron dos cosas. En primer lugar, K6 envió 500 palabras de la misma manera, la solicitud de combinación y la anterior caché de caché te hace ver como que procesas 500 palabras de la misma manera, en realidad sólo procesas una. En segundo lugar, K6 no sigue el modo de salida de la percepción del usuario.

El LLM 负载测试 es una práctica independiente de ingeniería.

## 概念(El concepto)

### La trampa de la GIL, Locust)

Locust utiliza Python, en el cliente GIL 下分词──高并发时,分词器排在请求生成后──报告的词元间延迟包含客户端分词积压──你以为服务端慢,实际上慢的是测试框架──

修复方式: utilizar LLM-Locust 扩展将分词移至独立进程, o utilizar编译型语言测试框架, por ejemplo k6, o utilizar LLMPerf de tokenizers.rs。

### 提示词单一化陷(La trampa de la uniformidad rápida)

Todos los instrumentos de prueba de carga conocidos permiten configurar una palabra de sugerencia. En un ciclo de 10,000 veces de prueba, cada vez que se envían las mismas palabras de sugerencia.

修复方式:从提示词分布抽样──LLMPerf 使用 `--mean-input-tokens 500 --stddev-input-tokens 150`, que la longitud y el contenido sean diversos.

### 4 modelos de carga

1. **稳态（steady-state）**: En constante RPS 运行 3060 分钟, encontró la degradación de la capacidad de base.
2. **爬升（ramp）**15 minutos en el RPS aumentará de 0 线性 a objetivo, encontrando un punto de conversión de capacidad y una anomalía de precalentamiento.
3. **尖峰（spike）**RPS aumentará de repente hasta 310 veces, durará 2 minutos después de la recuperación, encontrará una expansión automática de la demora, la colación y el efecto de inicio frío.
4. **浸泡（soak）**El sistema de observación se encuentra en el sistema de observación.

### 2026 年工具选型(2026 cartografía de herramientas)

**LLMPerf**(Anyscale): utiliza Python, pero分词由 Rust 支──支持提示词均值与标准差、流式响应, es la mejor opción de prueba de rendimiento──

**NVIDIA GenAI-Perf**NVIDIA  referencia herramienta, utilizar Triton 客户端, 标标覆盖全面――注意其 ITL 不包含 TTFT,而 LLMPerf 的包含―― dos herramientas se realizarán para el mismo servidor de informes diferentes TPOT――

**LLM-Locust**(TrueFoundry):修复 GIL 陷的 Locust 扩展, proporcionar conocidos Locust DSL 和流式指标──

**guidellm**Para el análisis de base de base de la base de datos:

**k6 v2026.1.0**¿ Qué es eso ?**k6 Operator 1.0 GA（2025 年 9 月）**¿Qué es esto ?
- k6 本身使用 Go,编译执行,没有 GIL,并增加流式感知标标――
- Operador utiliza TestRun / PrivateLoadZone CRD, proporciona Kubernetes
- Última opción para el CI/CD 门禁和 SLA 测试──

**Vegeta**En el caso de los programas de investigación, el método de evaluación de la calidad de la información es el método de evaluación de la calidad de la información.

**原版 Locust 2.43.3**Para el LLM 时存在GIL 陷, sólo puede combinarse con LLM-Locust 扩展使用──

### CI 中的 SLA 门禁(puerta de SLA en CI)

En PR 上运行 k6:

- Cada grupo según el RPS 运行 3050 次代。
- 门禁:P50/P95 TTFT、5xx <5%、TPOT 低于值──
- 违规时让构建失败──

### verdad提示词分布 (distribución realista de la respuesta rápida)

Si hay un ejemplo de flujo real, se debe construir una distribución; si no, se debe utilizar una distribución pública, por ejemplo, el chat chat con ShareGPT 提示词、代码 con HumanEval──, se transmitirá el promedio y el estándar de diferencia a LLMPerf──, es necesario evitar el ciclo de envío de un solo提示词──.

### 应记住的数字(Números que debes recordar)

- k6 Operador 1.0 GA:2025 年 9 月。
- k6 v2026.1.0: apoyo de la corriente de percepción
- 典型 LLMPerf 运行:并发 X 下执行 1001000 个请求──
- 典型CI 门禁: cada PR 运行 3050 次代。
- Cuatro modos: estabilidad, subida, punta, humedad.

```figure
load-pattern-waves
```

## 动手使用(Use It)

`code/main.py`模拟使用真实提示词分布的负载测试,测量有效 TPOT,并展示单一提示词陷──

## 交付成果(Envío)

本课产 出  `outputs/skill-load-test-plan.md` Se basa en la carga de trabajo y en el SLA  seleccionar herramientas, diseñar cuatro tipos de carga 

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`◊ Comparado con la distribución única y la distribución real, ¿en qué diferencia?
2. 编写用于 CI 门禁的 k6 脚本:100 并发下 TTFT P95 <800ms,运行 5 分钟──
3. El análisis de la inervación muestra un crecimiento de 50 MB por hora. Se han enumerado tres razones y los medios de observación necesarios para distinguirlos.
4. Desde 10 RPS 尖峰升至100 RPS──Si ya se ha colocado Karpenter + vLLM en producción-stack (fase 17 · 03 + 18), ¿cuánto es el tiempo de recuperación esperado?
5. En el mismo servidor, GenAI-Perf  report TPOT=6ms, LLMPerf  report TPOT=11ms── explicación de la razón──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| LLMPerf | “LLM 测试框架” | Anyscale 基准工具，支持流式响应 |
| GenAI-Perf | “NVIDIA 工具” | NVIDIA 参考测试框架 |
| LLM-Locust | “LLM 版 Locust” | 修复 GIL 陷阱的 Locust 扩展 |
| guidellm | “合成基准” | 大规模合成测试工具 |
| k6 Operator | “K8s k6” | 基于 CRD 的分布式 k6 |
| GIL 陷阱（GIL trap） | “Python 客户端开销” | 分词积压抬高报告延迟 |
| 提示词单一化陷阱（Prompt-uniformity trap） | “单提示词假象” | 相同提示词循环命中缓存，抬高吞吐量 |
| 稳态（Steady-state） | “恒定负载” | 保持固定 RPS，运行 N 分钟 |
| 爬升（Ramp） | “线性增加” | 在指定时间内从 0 增加到目标 |
| 尖峰（Spike） | “突发测试” | 突然增加数倍，然后恢复 |
| 浸泡（Soak） | “长时间测试” | 运行数小时以检测泄漏 |

## 延伸阅读(Lea más)

- [TianPan：LLM 应用负载测试](https://tianpan.co/blog/2026-03-19-load-testing-llm-applications)
- [PremAI：2026 年 LLM 负载测试](https://blog.premai.io/load-testing-llms-tools-metrics-realistic-traffic-simulation-2026/)
- [NVIDIA NIM：LLM 推理基准测试简介](https://docs.nvidia.com/nim/large-language-models/1.0.0/benchmarking.html)
- [TrueFoundry：LLM-Locust](https://www.truefoundry.com/blog/llm-locust-a-tool-for-benchmarking-llm-performance)
- [LLMPerf 仓库](https://github.com/ray-project/llmperf)
- [k6 Operator 仓库](https://github.com/grafana/k6-operator)
