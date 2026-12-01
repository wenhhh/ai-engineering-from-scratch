# 无服务器 LLM 的冷启动缓解(Cold Start Mitigation para LLM sin servidor)

> En el caso de los modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de la serie de modelos de la serie de la serie de modelos de la serie de la serie de modelos de la serie de la serie de modelos de la serie de la serie de modelos de la serie de la serie de modelos de la serie de la serie de modelos de la serie de la serie de modelos de la serie de la serie de modelos de la serie de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de la serie de modelos de los modelos de la serie de modelos de los modelos de la serie de los modelos de los modelos de la serie de los modelos de los modelos de la serie de los modelos de la serie de los modelos de los modelos de la serie de los modelos de los modelos de serie de los modelos de los modelos de serie de los modelos de los modelos de serie de los modelos de los modelos de serie de los modelos de serie de los modelos de los modelos de serie de los modelos de serie de los modelos de serie de los modelos de los modelos de serie de los modelos de los modelos de serie de los modelos de serie de los modelos de serie de los modelos de serie de serie de los modelos de serie de serie de los modelos de los modelos de serie de serie de serie de los modelos de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de serie de`min_workers=1`La cantidad de datos que se pueden obtener en el sistema de datos de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de datos de la red de datos de datos de la red de datos de datos de datos de datos de datos de la red de datos de datos de la red de datos de datos de datos de datos de la red de datos de datos de la red de datos de datos de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de la red de datos de la red de datos de datos de datos de datos de datos de datos de datos de datos de datos de la red de datos de datos de datos de

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化冷启动路径模拟器)
**Prerequisites:** 阶段 17 · 02（推理平台经济性，Inference Platform Economics）、阶段 17 · 03（GPU 自动扩缩容，GPU Autoscaling）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 列出冷启动缓解的五层,并为每层说出一个工具或模式──
- Para el modelo 70B, según el punto de creación, carga y carga, carga y carga en el HBM, inicialización del motor y cálculo del tiempo de arranque total.
- 解释在线迁移为何传输输入词元(KB) en lugar de KV 缓存(GB),以及代价是重新计算──
- Por ejemplo, el precio de la carga de carga de la máquina de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de`min_workers > 0`El valor de la SLA es:

## 问题背景 (El problema)

无服务器 LLM 端点夜间缩容到零,早晨 8 点流量突增──

1. Karpenter  crear GPU 节点:45-60s。
2. 容器拉取带权重的 30 GB 镜像:120-300s──
3. El motor se cargará en HBM:45-120s, dependiendo del tamaño del modelo y la velocidad de almacenamiento.
4. vLLM o TRT-LLM Iniciación CUDA 图、KV 缓存池、分词器:10-30s。

总计 220-510s, aproximadamente 3-8 分钟,才返回一个词元, mientras que SLA es 2s──部署预热池(`min_workers=1`Después, el problema parece desaparecer, pero ahora tienes que pagar todo el tiempo por un bloque de GPU.

El objetivo de la reducción de la actividad en frío es mantener la economía del servidor sin necesidad de llegar a la demora del servicio abierto.

## 核心概念 (El concepto)

### 第 1 层:预置节点镜像(Layer 1  imágenes de nodos pre-semeados, Botlerocket)

AWS Bottlerocket 双卷架构将操作系统与数据分开.`EC2NodeClass`En el caso de los nuevos nodos, el peso se ha desvanecido en el NVMe local, en el segundo paso y en el tercer paso.

GCP para el tratamiento de la solución es la configuración de la configuración de la capa de contenedor de VM 镜像, Azure 则使用相同模式的托管磁盘快照.

### Segundo nivel:模型流式加载(Layer 2  Modelo de transmisión,Run:ai Modelo de transmisión)

No es necesario cargar el archivo completo para responder a la primera solicitud, sino que cada uno de los niveles transferirá su peso a la GPU 显存, el primer transformer 块驻留后即可处理.

### 第 3 层:GPU 显存快照(Layer 3  Snapshots de memoria de GPU,Modal)

Modal en la primera carga después de GPU  estado de producción de control, incluyendo el peso, CUDA 图、KV 缓存区域──后续重启直反序列化到HBM,比重启动快10倍,最接近2秒启动预热 GPU──代价是快照绑定 GPU 拓, si Karpenter 迁移到另一个 SKU,就要重启检查点──

### 第4 层:预热池(Layer 4  piscinas cálidas,min_workers=1)

La solución más simple es mantener siempre una copia lista, el costo de un bloque de GPU, el tiempo todo, el tiempo todo.$0.85-$1.50/hora evitar 30s frío arranque; grande modelo más planea: gastar $4/hora evitar 5 minutos frío arranque.

### 第 5 层:分层加载(Layer 5  carga en niveles,ServerlessLLM)

El servidorlessLLM tendrá almacenamiento en niveles:NVMe 快且容量大,DRAM en el medio y no asume la carga de la capa media,HBM 小但访问即时――权重预载到DRAM,再按需载入HBM──论文报告,相比简单磁盘到HBM加载,冷载延迟降低10-200倍── la producción sigue siendo temprana, pero ya hay vLLM 集成──

### Seis niveles: en línea, mudanzas, extraños

节点因竞价实例回收或排空而不可用时,传统模式是冷启动另副本,并排空请求队列──在线迁移(Live migration) se ingresará en palabras, sólo un número de KB, se transferirá al punto objetivo del modelo cargado, y allí se volverá a calcular KV 缓存──重算比通过网络传输数 GB de KV 缓存便宜,适用于分离部署──

### 预热池计算(La matemática de la piscina caliente)

Para el servicio de P99 TTFT SLA para 2s, la cuestión no es si se necesita pre-calentadora, sino cuánta pre-calentadora se distribuye a qué rutas se distribuye.

- High value interaction pathways, como en línea chat 语音智能体:`min_workers=1-2`¿Qué es eso?
- 后台批处理路径,如夜间分类: permite reducir a cero, aceptable 5-10 minutos de inicio frío。
-  高级付费档位: por arrendamiento`min_workers`, utilizar capacidad especial:.

### 先测量再优化 (Mejura antes de optimizar)

Nuevo punto 70B  modelo frío iniciación descomposición, por ejemplo:

| 阶段 | 时间 | 缓解措施 |
|-------|------|-----------|
| 节点创建 | 50s | Bottlerocket + 预置镜像、预热池 |
| 镜像拉取 | 180s | 预置数据卷，可消除 |
| 权重载入 HBM | 75s | 模型流式加载减半；GPU 快照消除 |
| 引擎初始化 | 20s | 持久化 CUDA 图缓存 |
| 首次前向 | 3s | 固有延迟下限 |
| **原始冷启动总计** | **328s** | |
| **缓解后总计** | **~15s** | 降低 22 倍 |

### 应记住的数值 (Números que debes recordar)

- Modal frío: 2-4s, usando GPU 快照──
- Baseten 默认冷启动:5-10s,预热后低于一秒──
- 70B frío arranque: 3-8 minutos.
- Run:ai Model Streamer:权重加载约加速 2 倍──
- ServidorlessLLM 分层加载:延迟降低 10-200 倍,为论文数值──

```figure
cold-start-pipeline
```

## 实际应用(Use It)

`code/main.py`Para la realización de las medidas de alivio, se deben establecer las rutas de inicio en frío durante el inicio y el cierre, el coste total de la acumulación de calor previamente informado y el coste de recuperación de la acumulación de calor previamente posterior, así como la tasa de pérdidas y desequilibrio de las solicitudes de recuperación de los costes anteriores.

## 交付成果(Envío)

本课产 出  `outputs/skill-cold-start-planner.md` De acuerdo con el SLA, el tamaño del modelo y la forma de circulación, elegir qué medidas de alivio se pueden superponer.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Cuando se calcula la tasa de solicitud, el precio de pago es más barato que el precio de pago por el inicio frío que por el SLO extra.
2. 部署 13B 模型,P99 TTFT SLA 为 3s──选择能达到目标、层数最小的缓解组合──
3. Bottlerocket  preimposición elimina la imagen de retiro, pero el peso todavía necesita ser transferido de la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la imagen de retiro a la carga de retiro a la imagen de retiro a la carga de retiro a la carga de retiro a la carga de retiro a la retiro a la retiro a la retiro a la retiro a retiro a retiro a retiro de retiro.
4. 无服务器服务商 Modal 提供 GPU 快照,团队以快照泄露个人身份信息(PII) 为由拒绝──论证 Opinión de ambos lados: verdad风险是什么, cómo pasar por临时快照、加密、命名空间隔离缓解?
5. 设计分档预热池策略:付费用户、试用用户、批处理负载各需要多少预热副本?展示计算──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 冷启动（Cold start） | “长时间停顿” | 新副本从请求到首词元的时间 |
| 预热池（Warm pool） | “最少常开实例” | `min_workers >= 1`，至少一个副本就绪 |
| 预置镜像（Pre-seeded image） | “预制 AMI” | 容器权重预先驻留的节点镜像 |
| Bottlerocket | “AWS 节点系统” | AWS 面向容器优化的操作系统，支持双卷快照 |
| 模型流式加载器（Model streamer） | “流式加载” | 重叠权重 I/O 与计算准备 |
| GPU 快照（GPU snapshot） | “恢复检查点到 HBM” | 序列化加载后 GPU 状态，重启时反序列化 |
| 分层加载（Tiered loading） | “NVMe + DRAM + HBM” | 存储层级结构，按需加载 |
| 在线迁移（Live migration） | “移动词元” | 传输 KB 级输入，在目标重算 KV |
| `min_workers` | “预热副本数” | 无服务器最少保活数量 |
| 缩容到零（Scale-to-zero） | “完全无服务器” | 空闲不收费，但承担完整冷启动代价 |

## 延伸阅读(Lea más)

- [Modal：冷启动性能](https://modal.com/docs/guide/cold-start): public基准与检查点架构──
- [AWS Bottlerocket 仓库](https://github.com/bottlerocket-os/bottlerocket)El modelo de la información es el siguiente:
- [NVIDIA Run:ai Model Streamer 仓库](https://github.com/run-ai/runai-model-streamer)El tiempo de trabajo es de 5 años.
- [Baseten — 冷启动（Cold starts）](https://docs.baseten.co/deployment/autoscaling/cold-starts) 预热操作指南。
- [ServerlessLLM 论文（USENIX OSDI'24）](https://www.usenix.org/conference/osdi24/presentation/fu):分层加载设计──
- [NVIDIA：Kubernetes 上的分离式 LLM 推理](https://developer.nvidia.com/blog/deploying-disaggregated-llm-inference-workloads-on-kubernetes/): Separación de la Migración en línea.
