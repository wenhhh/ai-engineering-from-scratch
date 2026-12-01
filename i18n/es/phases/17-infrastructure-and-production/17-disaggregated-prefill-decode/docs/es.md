# 预填充与解码分离(Preemplazo/decodificación desagregada):NVIDIA Dynamo y llm-d

> 预填充(prefill) 接受计算能力限制,解码(decode) 接受内存限制. 基于同一块GPU 上运行两块,将浪费其中一个资源――分离架构将它们放入独立资源池,并通过NIXL, RDMA/InfiniBand,或回归TCP) 传输KV缓存――NVIDIA Dynamo 发布于GTC 2025 发布,1.0 已正式可用; se encuentra en vLLM/SGLang/TRT-LLM 之上,其规划师$2M 量级的推理支出节省 30–40%，即每年 $600 800K ∙$2M→$600800K números son un resultado interno integral, no un solo caso publicado, sólo se aplica a la referencia cuantitativa, sino a la referencia en base.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的分离与混部对比模拟器）
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制），阶段 17 · 08（推理指标）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar por qué preemplazo y descomposición requieren diferentes GPUs, y el tamaño de los residuos causados por la mezcla.
- 绘制分离架构:预填充池、解码池、通过NIXL 传输 KV的链路,以及路由器──
- 指出分离架构不划算的条件,即短提示词和短输出──
- 区分 NVIDIA Dynamo (位于服务之上) con llm-d (Kubernetes 原生),并将两者匹配到适当运维环境──

## 问题(El problema)

Usted en 8 bloques H100 上运行 Llama 3.3 70B. Para el largo tiempo de la palabra加短输出混合工作负载, la mayor parte del cálculo ocurre en la fase de preempleo, GPU durante el tiempo de descalificación. Para otro tipo de trabajo de carga, es decir, el largo tiempo de la palabra加长输出, la situación es opuesta.

El impacto sobre el presupuesto es que el 2040% del tiempo de la GPU se pierde en recursos no iguales. Compras la capacidad de cálculo de H100, pero con un código de ejecución limitado en memoria; o compras la banda ancha de HBM de H100, pero con un preempleo de ejecución limitada en cálculo.

Se separará la estructura para preemplar y colocar el código en un conjunto de recursos independientes, según el tamaño determinado de cada botella.

## 概念(El concepto)

### ¿qué botellas diferentes? ¿Por qué los cuellos de botella son diferentes?

**预填充（prefill）**En una vez, la transmisión de la información de la transmisión de datos de la transmisión de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de datos de la transmisión de datos de datos de datos de datos de la transmisión de datos de datos de datos de datos de la transmisión de datos de datos de datos de datos de datos de la transmisión de datos de datos de datos de datos de datos de la transmisión de datos de datos de datos de datos de datos de la transmisión de datos de datos de datos de datos de datos de la transmisión de datos de datos de datos de datos de datos de la transmisión de datos de datos de datos de datos de datos de datos de la transmisión de datos de datos de datos de datos de datos de datos de la transmisión de datos de datos de datos de datos de datos de datos de la transmisión de datos de datos de datos de datos de la transmisión de datos de datos de datos de datos de la transmisión de datos de datos de datos de la transmisión de datos de datos de datos de datos de la transmisión de datos de datos de datos de la transmisión de datos de datos de datos de la transmisión de datos de datos de datos de la transmisión de datos de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de datos de la transmisión de datos de la transmisión de datos de la transmisión de datos de datos de la transmisión de datos de la transmisión de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de datos de datos de la transmisión de la transmisión de la transmisión de datos

**解码（decode）**Por lo tanto, se puede proporcionar aproximadamente 3 TB/s HBM3 sólo en alta y baja de la producción, la eficiencia de procesamiento de la serie es buena, ya que el costo de la lectura de la serie puede distribuirse a toda la serie.

La combinación de ambos, significa comprar simultáneamente para ambos GPUs. H100                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

### 架构(La arquitectura)

```
            ┌──────────────┐
  请求 →    │    路由器    │ ───────────────────────┐
            └──────┬───────┘                        │
                   │                                │
                   ▼（仅提示词）                    │
            ┌──────────────┐    KV 缓存     ┌───────▼──────┐
            │   预填充池   │ ─── NIXL ────► │    解码池    │
            │ （计算密集） │                │ （内存密集） │
            └──────────────┘                └──────┬───────┘
                                                   │ 词元
                                                   ▼
                                                 客户端
```

NIXL es el mecanismo de transmisión de NVIDIA entre los puntos de NVIDIA. Hay RDMA/InfiniBand 时使用它们,否则回归TCP. El retraso de transmisión es ineludible.

### Dinamo vs llm-d

**NVIDIA Dynamo**(GTC 2025 发布, 1.0 está disponible):
- 作为编排器运行在 vLLM、SGLang 和 TRT-LLM 之上──
- Profilador de planificadores  medida de trabajo carga, SLA Planner Automática de configuración preemplazo y descomposición proporción
- 核心使用 Rust,并支持 Python 扩展──
- 吞吐量增益:NVIDIA 报告 DeepSeek-R1 MoE 在 GB200 NVL72 + Dynamo 上、中等延迟区间内提升 6 倍(developer.nvidia.com,2025-06);社区关于完整Blackwell + Dynamo + DeepSeek-R1 服务最高30 倍报告缺少单一一手来源,应视为趋势性描述;;
- GB300 NVL72 + Dynamo: Según Dynamo 产品页(developer.nvidia.com,未注明期),MoE 吞吐量相比 Hopper 最高提升 50 倍──

**llm-d**(Red Hat + AWS, Kubernetes 原生):
- 预填充、解码和路由器分别作为独立 Kubernetes Service──
- 按角色配置 HPA,预填充使用队列深度信号,解码使用 KV利用率信号──
- `topologyConstraint packDomain: rack`Se colocará el preempleo y el desmantelamiento de ejemplos en la misma plataforma, para lograr una alta banda ancha de KV  transmis­sión.
- llm-d 0.5(2026):分层 KV 卸载、缓存感知 LoRA 路由、UCCL 网络、缩容到零──

Si desea utilizar el ordenador de gestión situado en el servicio, elija Dynamo. Si desea adoptar la capacidad de base de Kubernetes, no ha decidido poner en el CNCF 生态, elija llm-d.

### 经济性 (economía)

内部综合结果, no un solo caso publicado, sólo para la referencia cuantitativa:

- 混部服务每年推算支出为2M$──
- 切换为使用Dynamo's分离式服务──
- Petición de cantidad no cambia, P99 延迟 SLA 不变──
-  报告的节省为每年                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     $600K–$800K, disminución del 30 40%
- 没有新增硬件──

Este número viene de un conjunto de información divulgada por varios clientes, no es un solo caso citable. El punto de datos público más cercano es: Baseten utiliza Dynamo KV 路由后,TTFT aceleró 2 veces, aumentó la throughput 61%; baseten.co,2025-10); VAST + CoreWeave 则预测, en KV 预期率为4060% 时, el número de palabras disponibles para cada dólar aumentará 60130% vastdata.com,2025-12)  Sección proviene de diferentes recursos para la distribución de la piscina .

### 何时不应分离 (cuando NO se desagrega)

- 提示词少于512词元,且输出少于200词元:传输开销超过收益──
- 型集群 ((<4 块 GPU): no puede formar suficiente cantidad de recursos disponibles.
- 团队 no puede transportar dos GPUs en función de sus funciones, pero no es fácil de llevar.
- 没有 RDMA 网络:TCP 的传输开销更高──

### 路由器与阶段 17 · 11 的集成(El router se integra con la fase 17 · 11)

Se puede añadir la capacidad de almacenamiento de datos de los dispositivos de almacenamiento de datos de los datos de almacenamiento de datos de los datos de almacenamiento de datos de los datos de almacenamiento de datos de los datos de almacenamiento de datos de los datos de almacenamiento de datos de los datos de almacenamiento de datos de los datos de almacenamiento de datos de los datos de almacenamiento de datos de los datos de almacenamiento de datos de los datos de almacenamiento de datos de los datos de almacenamiento de datos de los datos de almacenamiento de datos de los datos de almacenamiento de datos de los datos de almacenamiento de datos de los datos de almacenamiento de datos de los datos de almacenamiento de datos de los datos de almacenamiento de datos de los datos de almacenamiento de datos de los datos de almacenamiento de datos de datos de almacenamiento de datos de datos de datos de almacenamiento de datos de datos de datos de almacenamiento de datos de datos de datos de datos de almacenamiento de datos de datos de datos de datos de almacenamiento de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos

### El MoE de Blackwell es donde están los números reales)

GB300 NVL72 + Dynamo 相比 Hopper 基准, mostró 50 veces más de MoE 吞吐量──MoE 专家路由在预填充阶段偏重计算,在解码阶段偏重内存(专家缓存), por lo que la estructura separada puede optimizar simultáneamente los dos aspectos──2026 años del modelo de servicio en la vanguardia con el objetivo de MoE, incluyendo DeepSeek-V3 和未来的 GPT-5 变体──

### 应记住的数字(Números que debes recordar)

基准数字会变化,NVIDIA 和推理服务 cada trimestre se publican los resultados de la actualización.

- GB200 NVL72 + Dynamo 上的 DeepSeek-R1:中等延迟区间内,相比基准吞吐量约提升6倍(developer.nvidia.com,2025-06);社区对完整Blackwell + Dynamo 服务最高30倍的说法是趋势性汇总,缺少单一手来源──
- GB300 NVL72 + Dynamo:相比Hopper,MoE 吞吐量最高提升 50 倍(developer.nvidia.com,未注明期)
- 省参考值,内部综合结果而不是单个案例: en caso de que el SLA no cambie, desde el año $2M 支出中节省 $600 800K.
- Se puede obtener un valor de: +512 词元, y / o +200 词元.
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

```figure
prefill-decode-split
```

## 动手使用(Use It)

`code/main.py`模拟混部与分离式服务, informe de la capacidad de producción, de los costes de cada solicitud, así como de la duración de la propuesta para determinar cuál es el valor de la separación.

## 交付成果(Envío)

本课产 出  `outputs/skill-disaggregation-decider.md` De acuerdo con la carga de trabajo y el grupo, se decide si se adopta una estructura separada.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`¿Cuándo se separa la estructura de un grupo?
2. Por P99 PreDuración de 8K 输出 300 词元的 RAG 服务设计预填池和码池──
3. 对于完全使用Kubernetes、对Python 运行时没有偏好的团队, 在Dynamo和 llm-d中选择一个──
4. 计算 KV 传输成本:70B FP8 上的 4K 预充充 = 约500 MB KV──RDMA 100 GB/s 下,传输 = 5ms;TCP 10 GB/s 下 = 50ms── ¿cuál afectará a su SLA?
5. ¿Cómo se puede comportar la división de la estructura si la MOE activa diferentes profesionales para cada palabra?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 分离式服务（Disaggregated serving） | “拆开预填充与解码” | 为两个阶段使用独立 GPU 池 |
| NIXL | “NVIDIA 传输” | Dynamo 的节点间 KV 传输机制（RDMA/TCP） |
| NVIDIA Dynamo | “编排器” | 位于 vLLM/SGLang/TRT-LLM 之上的协调器 |
| llm-d | “Kubernetes 原生” | Red Hat + AWS 的 K8s 分离式服务栈 |
| Planner Profiler | “Dynamo 自动配置” | 测量工作负载，配置资源池比例 |
| SLA Planner | “Dynamo 策略” | 自动匹配预填充与解码速率，以满足 SLO |
| `packDomain: rack` | “llm-d 拓扑” | 将预填充与解码放在同一机架，以加快 KV 传输 |
| UCCL | “统一集合通信” | llm-d 0.5 中支持缩容到零的网络层 |
| MoE 专家路由（MoE expert routing） | “逐词元选择专家” | DeepSeek-V3 的模式，分离架构有助于优化 |

## 延伸阅读(Lea más)

- [NVIDIA：Dynamo 简介](https://developer.nvidia.com/blog/introducing-nvidia-dynamo-a-low-latency-distributed-inference-framework-for-scaling-reasoning-ai-models/)
- [NVIDIA：在 Kubernetes 上部署分离式 LLM 推理](https://developer.nvidia.com/blog/deploying-disaggregated-llm-inference-workloads-on-kubernetes/)
- [TensorRT-LLM 分离式服务博客](https://nvidia.github.io/TensorRT-LLM/blogs/tech_blog/blog5_Disaggregated_Serving_in_TensorRT-LLM.html)
- [llm-d 的 GitHub 仓库](https://github.com/llm-d/llm-d)
- [llm-d 0.5 发布说明](https://github.com/llm-d/llm-d/releases)
