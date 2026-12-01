# GPU de Kubernetes Autótipo de expansión de la CPU en Kubernetes: Carpenter ̊ KAI Scheduler y de la configuración

> Automático de expansión tiene tres niveles, en lugar de una capa. Carpenter 动态创建节点,耗时不到一分钟,比集群自动扩展器 快 40% 凯赛程师 负责组调调度 (Gang scheduling) 拓感知 (Topology awareness) 及分层队列 (hierárquico) 排队), prevenir 8 缺1 的部分分配陷:七节点等待缺1块 GPU,但持续产生费用.`DCGM_FI_DEV_GPU_UTIL` La medición es la cuota de espacio: 100 por ciento 既可能对应 10 个请求,也可能对应 100 个.`WhenEmptyOrUnderutilized`策略在推理途中终止GPU 作业──

**Type:** Learn
**Languages:** Python, TypeScript (标准库，队列深度扩缩容器的简化模拟器)
**Prerequisites:** 阶段 17 · 02（推理平台经济性，Inference Platform Economics）、阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 绘制扩缩容三层结构(节点创建、成组调度、应用层),指明各层工具──
-  Explicar por qué `DCGM_FI_DEV_GPU_UTIL`No está adaptado para la HPA signals de vLLM, y se indican dos señales alternativas: la profundidad de la línea de trabajo y la tasa de utilización de almacenamiento de KV.
- 描述成组调度, así como KAI Scheduler 防止部分分配故障: 8 blocks GPU en el que hay 7 blocks空等等.
- Indicando que el GPU está en proceso de ejecutarse`WhenEmptyOrUnderutilized`),并说明2026 年的安全替代设置──

## 问题背景 (El problema)

团队 en Kubernetes 上交付 LLM 服务,配置 HPA 以 `DCGM_FI_DEV_GPU_UTIL`Por ejemplo, el tiempo de trabajo de HPA en el país se ha mantenido en el 100%, pero el HPA no se ha expandido, ya que se ha creído que el recurso está lleno de carga.

Otro problema es el punto de uso del Cluster Autoscaler.

También hay un problema: tu implementación necesita atravesar 2 nodos utilizando 8 bloques de GPU de 70B 模型──集群 tiene 7 bloques huecos  GPU distribuidos en 3 nodos, también necesita añadir 1 bloco──Cluster Autoscaler por falta de 1 bloco de GPU  Creación de un punto──Kubernetes  inicializa el último bloque de GPU , entonces 7 bloques ya se han reservado de GPU  空转 等待 4 分钟,持续花钱──

Tres niveles de respuesta a tres tipos de fallas. La capacidad de expansión de la GPU para 2026 no se abre en HPA, sino que se combina con la creación de nodos, la regulación de los grupos y la expansión de la capacidad basada en la aplicación de señales.

## 核心概念 (El concepto)

### La primera capa: la primera capa: la primera capa: la base de datos, el centro de cálculo)

Carpenter 监视等待中的 Pod, en aproximadamente 45-60 segundos crear un punto; Cluster Autoscaler  crear un punto GPU  generalmente toma 90-120 segundos―de acuerdo con `NodePool`约束动态选择实例类型──Si el Pod 需要 8 blocks H100, y el grupo no tiene un punto de correspondencia, el Carpenter creará directamente uno, en lugar de ampliar el grupo de puntos existentes──

**整合陷阱（The consolidation trap）**Carpenter 默认的 `consolidationPolicy: WhenEmptyOrUnderutilized`Para la GPU 池很危险――它将终止运行中的 GPU 节点,将Pod 迁至更便宜、规格更合适的实例――对推理工作负载而言, esto significa que la solicitud en el ejecutado de la ejecución se despraza, y en el nuevo节点 se vuelve a cargar el modelo 70B, pérdida de cantidad de minutos de capacidad y causa el fracaso de la solicitud――

Configuración de seguridad de la GPU:

```yaml
disruption:
  consolidationPolicy: WhenEmpty
  consolidateAfter: 1h
```

Permite a Karpenter integrar los nodos del espacio real una hora después, pero no expulsar las tareas en el operario.

### Sección 2: Formación de grupos (Layer 2)

KAI Scheduler ([[{{lang-en_KAI-Scheduler}}}}) ([[{{lang-en_KAI-Scheduler}}) }}:

**成组调度（Gang scheduling）**Se necesita un pod de cálculo distribuido de 8 bloques de GPU, se necesitan 8 bloques para iniciar juntos, se necesitan 8 bloques para iniciar juntos, se necesitan 8 bloques para iniciar juntos, se necesitan 8 bloques para iniciar juntos, se necesitan 8 bloques para iniciar juntos, se necesitan 8 bloques para iniciar con un módulo de GPU, se necesitan 8 bloques para iniciar, se necesitan 8 bloques para iniciar, se necesitan 8 bloques para iniciar, se necesitan 8 bloques para iniciar, se necesitan 8 bloques para iniciar, se necesitan 8 bloques para iniciar, se necesitan 8 bloques para iniciar, se necesitan 7 bloques para iniciar, se necesitan 7 bloques para iniciar, se necesitan 7 bloques para iniciar, se necesitan 8 bloques para iniciar y se necesitan 7 bloques para continuar gastando dinero.

**拓扑感知（Topology awareness）**Identificar qué GPUs utilizan NVLink, qué están en la misma plataforma, qué están entre ellos a través de InfiniBand  Conexión, según se coloca en el Pod──DeepSeek-V3 67B 张量并行工作负载必须保持在同一 NVLink 域,KAI Scheduler将遵守这一要求──

**分层队列（Hierarchical queues）**En el caso de los equipos de la categoría A, el equipo B puede hacer una formación de forma que el equipo A pueda aprovechar los recursos de producción de la misma GPU.

KAI  como ajudador de ajuste y planificador y de la implementación, a través de la carga de trabajo  opciones de uso                                                                                                                                                                                                                                               

### 第 3 层: aplicaciones级信号(Layer 3  señales de nivel de aplicación)

**HPA 陷阱（The HPA trap）**¿Qué es esto ?`DCGM_FI_DEV_GPU_UTIL`Es posible que el porcentaje de utilizos de la GPU sea de 10 y 100 solicitudes; en ambos casos, la GPU está ocupada.

Peor aún, el VLLM y otros motores se asignarán KV 缓存显存, 上限由 `--gpu-memory-utilization`Decidir: aunque solo se solicite una sola, el HPA de la población activa no se reducirá nunca.

**2026 年的替代信号（2026 replacement signals）**¿Qué es esto ?

- 队列深度(depesa de cola): espera el preenllenamiento (preenllenamiento) de las solicitudes
- KV 缓存利用率(KV cache utilization): se distribuye a la cantidad de bloques de un conjunto activo.
- Cada uno de ellos tiene una señal de SLA.
- Tiene un buen rendimiento: por segundo satisface todas las solicitudes de servicio.

NVIDIA Dynamo Planner y llm-d Variante de Carga de Trabajo Autoscaler Utiliza estos signos ampliados, en LLM  servicios completamente sustituir HPA。

### 何时使用哪种工具 (cuándo usar qué)

| 扩缩容决策 | 工具 |
|----------------|------|
| 增删节点 | Karpenter |
| 调度多 GPU 作业 | KAI Scheduler |
| 增删副本 | Dynamo Planner / llm-d WVA，或基于队列深度的自定义 HPA |
| 选择 GPU 类型 | Karpenter NodePool |
| 抢占低优先级资源 | KAI Scheduler 队列 |

### Preemplen con un código separado para aumentar la complejidad

Si se adoptan los preemplazos y los desbloques de datos (fase 17 · 17), habrá dos tipos de pod y diferentes señales de desbloqueo:`Services`, según el papel de la configuración de HPA. No intentes usar el mismo HPA.

### El inicio frío aquí es igual de importante.

节点创建耗时会在冷启动缓解(阶段 17 · 10) 中变成用户可感知的延迟──卡普中心 需要45-60秒预热,再加上加载20GB 模型和初始化引擎,从零启动的请求需要2-5分钟──对SLO 关键路径保留预热池(`min_workers=1`), o en la aplicación de niveles de uso similar a Modal de controles de puntos de control (checkpointing) ⋅

### 应记住的数值 (Números que debes recordar)

- GPU 节点创建:Carpenter 约45-60s,Cluster Autoscaler 约90-120s──
- Programación de la CAI  prevenir la distribución de los desperdicios, es decir, 8                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          
- `DCGM_FI_DEV_GPU_UTIL`No está adaptado para HPA 信号, debería utilizar la profundidad de la línea de trabajo o la tasa de utilización de KV.
- Carpenter `WhenEmptyOrUnderutilized`Las GPU de la terminal de operación`WhenEmpty + consolidateAfter: 1h`¿Qué es eso?

```figure
autoscaling
```

## 实际应用(Use It)

`code/main.py`En突发 GPU 工作负载上模拟三层扩缩容器,比较简单 HPA(占空比) 队列深度 HPA 和 KAI 成组调度扩缩容量,报告未满足的请求数、空 GPU 分钟数和综合分分──

## 交付成果(Envío)

本课产 出  `outputs/skill-gpu-autoscaler-plan.md` En función de la forma y el SLO de la carga de trabajo de la colección, diseñar un esquema de expansión automática de tres niveles.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`◊突发负载下, simple ocupación de espacio que HPA 抛弃, mientras que la línea de profundidad de HPA 处理的请求有多少?
2. Para el H100 SXM5 上运行 Llama 3.3 70B FP8 的集群设计  Karpenter NodePool──指定 `capacity-type`¿Qué es esto?`disruption.consolidationPolicy`¿Qué es esto?`consolidateAfter`, así como evitar que las cargas de trabajo no GPU entren en estos puntos de contaminación (Taint)
3. 团队报告部署卡在等待, ya que 有GPU可用,但Pod 无法调度── 诊断问题属于卡珀, 库布-调度仪还是KAI调度仪; ¿qué indicadores pueden confirmarse?
4. Por separarse de la deposición de preempleo Pod y el código Pod separar seleccionar diferentes amplificadores de señales,并论证──
5. Un servicio de producción 24x7 en promedio aparece 60 veces al día, P99 TTFT > 10s `WhenEmptyOrUnderutilized`整合陷带来的成本──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Karpenter | “节点创建器” | Kubernetes 节点扩缩容器，创建耗时不到一分钟 |
| Cluster Autoscaler | “旧扩缩容器” | 较早的 Kubernetes 节点扩缩容器，按组扩容且较慢 |
| KAI Scheduler | “GPU 调度器” | 提供成组调度、拓扑和队列的辅助调度器 |
| 成组调度（Gang scheduling） | “全有或全无” | 原子调度 N 个 Pod，或全部延后 |
| 拓扑感知（Topology awareness） | “机架感知” | 依据 NVLink、IB 和机架位置放置 Pod |
| `DCGM_FI_DEV_GPU_UTIL` | “GPU 利用率” | 占空比指标，不适合作为 LLM 扩缩容信号 |
| 队列深度（Queue depth） | “等待的请求” | 预填充受限扩缩容的正确 HPA 信号 |
| KV 缓存利用率（KV cache utilization） | “显存压力” | 解码受限扩缩容的正确 HPA 信号 |
| 节点整合（Consolidation） | “Karpenter 整合” | 终止节点，迁往更便宜的实例类型 |
| `WhenEmpty + 1h` | “安全整合” | 不驱逐运行中 GPU 作业的策略 |

## 延伸阅读(Lea más)

- [KAI Scheduler GitHub 仓库](https://github.com/kai-scheduler/KAI-Scheduler): diseño y ejemplos de configuración
- [Karpenter 中断控制](https://karpenter.sh/docs/concepts/disruption/): integración de estrategias y GPU seguridad de configuración por defecto.
- [NVIDIA：Kubernetes 上的分离式 LLM 推理](https://developer.nvidia.com/blog/deploying-disaggregated-llm-inference-workloads-on-kubernetes/):Dynamo Planner 扩缩容信号──
- [Ray 文档：RayClusters 的 KAI Scheduler](https://docs.ray.io/en/latest/cluster/kubernetes/k8s-ecosystem/kai-scheduler.html)Ray está en el camino.
- [AWS EKS 计算与扩缩容最佳实践](https://docs.aws.amazon.com/eks/latest/best-practices/aiml-compute.html)El gobierno de la República de Turquía ha adoptado una política de protección de las personas.
- [llm-d GitHub 仓库](https://github.com/llm-d/llm-d)Carga de trabajo Variante Autoscaler 设计。
