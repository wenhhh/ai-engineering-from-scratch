# 生产服务:KV 卸载与缓存感知路由(Producción Servir la pila  KV Descarga y enrutamiento de caché-aware)

> Producción de servicios  se conectará a un mismo conjunto de router, motor y observabilidad  implementar, y se considerará KV 缓存 como un modo de transferir recursos de GPU  KV 卸载(KV 卸载) sacará KV 缓存 de la GPU 內存, pre-salvará en CPU DRAM, re-salvará en disco/Ceph, para diferentes consultas y la utilización de la máquina  VLLM  Producción-estaca de CPU                                                                                                                                                                                                     

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的 KV 溢出模拟器）
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制），阶段 17 · 06（SGLang/RadixAttention）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Mágrama de las diferentes capas de la pila de producción de VLLM:
- 解释 KV Descarga de Conector API ((v0.9.0+), así como 0.11.0 de los diferentes pasos de cómo ocultar el descargo de tarder.
- 量化 LMCache CPU-DRAM 何時有幫助 (KV > HBM),何時只增加开销 (KV 足够小,能放入HBM)
- Según la implementación, se hace una elección entre el descarga de la CPU y el conector de LMCache en vivo.

## 问题(El problema)

Su vLLM  servicio muestra que el HBM de la GPU  ya ocupa,并发一升就出现抢占事件──请求被驱逐、重新排列,导致同一个2K词元提示词在一分钟内被重新预充四次──GPU 计算耗在重复预充上,有效吞吐量(goodput)远低于原始吞吐量──

 aumentar la GPU permitirá un aumento de los costos lineal, aumentar la capacidad de HBM de la GPU existente  no se hace.  Pero la CPU DRAM  es muy barato: un solo enchufe puede proporcionar 512 GB de memoria superior, retraso  Aunque en comparación con HBM, hay varios niveles de cantidad, pero suficiente para almacenar  temporalmente mantener la temperatura  de KV 缓存.

LMCache retirará KV 缓存到CPU DRAM, permitirá que la solicitud de recuperación rápida, y permitirá que los diferentes motores vuelvan a compartir 缓存, sin necesidad de que cada motor se replene.

## 概念(El concepto)

### VLLM 生产服务(vLLM producción-estaca)

`github.com/vllm-project/production-stack`Para referirse a la organización Kubernetes:

- **路由器（router）**El proceso de desarrollo de la tecnología de la información (CAP) se ha desarrollado en el campo de la información y la información.
- **引擎（engines）**El proceso de trabajo de cada CPU o cada TP/PP
- **KV 缓存卸载（KV cache offload）**:LMCache 部署或原生连接器──
- **可观测性（observability）**Prometeo: 抓取、Grafana 仪表盘、OTel 链路追踪──
- **控制平面（control plane）**Servicio de detección, configuración y actualización de rotación.

以 Helm chart + forma de operador 交付──

### KV 卸载连接器 API(La API del conector de descarga de KV, v0.9.0+)

vLLM 0.9.0  Introducción de la API de conector, para usar KV 缓存后端可插拔的. El motor descargará los bloques al conector, el conector será responsable de almacenarlos, se puede usar RAM, disco, objeto de almacenamiento o LMCache.

vLLM 0.11.0(2026 年 1 月) aumentó el camino de descarga de energía: la descarga se puede realizar en la base, por lo que generalmente no obstruye el motor.

### Origin生 CPU  descarga y descarga con LMCache(descarga de CPU nativo vs LMCache)

**原生 vLLM CPU 卸载（native vLLM CPU offload）**El KV se puede almacenar en la memoria del host.

**LMCache 连接器（LMCache connector）**El bloque de almacenamiento de datos de la CPU se puede acceder a estos bloques.

单个引擎有HBM 压力时选择原生卸载――多个引擎共享前时,例如使用共同系统提示词的RAG或共享模板的多租户服务,选择LMCache――

### 基准表现(Conducto de referencia)

测试使用分布在 4 个 a3-highgpu-4g 实例上的 16 块 H100(80 GB HBM):

- KV 占用低,提示词短、并发低: las diferentes configuraciones y bases de datos son equivalentes, LMCache  aumentó aproximadamente el 35% 开销──
- 占用中等:LMCache 开始通过跨引擎前复用带来收益──
- KV más que HBM: CPU original  descarga y LMCache han aumentado significativamente la capacidad de desgaste; LMCache por el uso compartido de motores y los beneficios más grandes.

### LMCache 何時起決定性作用 (cuando el LMCache es decisivo)

- En el caso de los servicios de varios tipos de servicios, diferentes tipos de servicios de servicios de servicios de otros tipos de servicios de servicios de servicios de servicios de servicios de otros tipos de servicios de servicios de servicios de servicios de servicios de otros tipos de servicios de servicios de servicios de servicios de servicios de otros tipos de servicios de servicios de servicios de servicios de servicios de otros tipos de servicios de servicios de servicios de servicios de servicios de otros tipos de servicios de servicios de servicios de servicios de servicios de servicios de otros tipos de servicios de servicios de servicios de servicios de servicios de servicios de otros tipos de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de otros tipos de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de otros tipos de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de otros tipos de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de
- En el RAG, diferentes preguntas重复使用文档块──
- Como en el modelo de base, los cambios de la base de KV se reducen a la redundancia de la obra.
- 频繁抢占工作负载: desde CPU 恢复比重新预充更便宜──

### 何时不应启用 (cuando no habilitar)

- HBM 压力小: Sólo se vende, no hay beneficios.
- 上下文短(<1K 词元): el tiempo de transmisión supera el tiempo de re-pre-empleno。
- 单租户、单提示词工作负载: no hay oportunidades de uso repetido utilizable¬

### 与分离式服务集成 (Integración con servicio desagregado)

阶段 17 · 17 de separación de servicio con LMCache pueden superponerse beneficios: desde preempleo de la cuenca de transmisión a KV de la cuenca de código, si no se utiliza, en el LMCache; posterior consulta de nuevo de LMCache 获取;;

### 应记住的数字(Números que debes recordar)

- vLLM 0.9.0: lanzar API del conector
- VLLM 0.11.0(2026 年 1 月): Rastre de descarga de los cambios; el impacto de la demora de terminación a terminación depende de la carga de trabajo, KV, la tasa de vida y la presión del sistema,并非绝对保证──
- 16 bloques de H100 基准:KV 占用超过HBM 时,LMCache 有帮助.
- HBM 压力小时: aumento del 35% 开销, pero no hay beneficios.

```figure
zero-sharding
```

## 动手使用(Use It)

`code/main.py`模拟频繁抢占工作负载, comparar el uso y no uso de LMCache.

## 交付成果(Envío)

本课产 出  `outputs/skill-vllm-stack-decider.md` De acuerdo con la forma de carga de trabajo y la implementación de vLLM, decide usar el descarga de LM original  Cache, o ambos no son necesarios 

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`¿Cuánto tiempo alcanza la tasa de utilización de HBM, LMCache?
2. 某租户每小时 200 次查询共享一个6K 词元系统提示词――计算 LMCache 预计能为每租户节省多少──
3. LMCache  servidor                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        
4. LMCache almacenará datos en el Ceph de disco mecánico. ¿Cómo se compara el tiempo de lectura con el tiempo de repleno?
5. ¿Es un camino diferente? ¿Es un camino diferente?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Production-stack | “参考部署” | vLLM 的 Kubernetes Helm chart + operator |
| Connector API | “KV 后端接口” | vLLM 0.9.0+ 的可插拔 KV 存储接口 |
| 原生 CPU 卸载（Native CPU offload） | “引擎本地溢出” | 将 KV 存入同一引擎的宿主机 RAM |
| LMCache | “集群 KV 缓存” | 基于 CPU DRAM 与磁盘的跨引擎 KV 缓存服务器 |
| 0.11.0 异步路径（0.11.0 async） | “非阻塞卸载” | 将卸载隐藏在引擎执行流之后 |
| 抢占（Preemption） | “驱逐以腾出空间” | HBM 满时调整 KV 缓存存放位置 |
| 前缀复用（Prefix reuse） | “相同系统提示词” | 多个查询共享开头，从而命中缓存 |
| Ceph 层（Ceph tier） | “磁盘层” | 缓存层级中位于 DRAM 之下的持久化存储 |

## 延伸阅读(Lea más)

- [vLLM 博客：KV 卸载连接器（2026 年 1 月）](https://blog.vllm.ai/2026/01/08/kv-offloading-connector.html)
- [vLLM Production Stack 的 GitHub 仓库](https://github.com/vllm-project/production-stack):Helm chart + operador。
- [用于企业级 LLM 推理的 LMCache（arXiv:2510.09665）](https://arxiv.org/html/2510.09665v2)
- [LMCache 的 GitHub 仓库](https://github.com/LMCache/LMCache): Conexión de dispositivos de realización.
- [vLLM 0.11.0 发布说明](https://github.com/vllm-project/vllm/releases)Por lo tanto, no hay nada que hacer.
