# 硬件专用推理编译(Hardware-Specialized Inference Compilation):Blackwell arriba de FP8 y NVFP4

> 硬件专用推理编译以可移植性换吞吐量──仅支持NVIDIA、针对Blackwell 调优的TensorRT-LLM, es un ejemplo de este peso de obtener el rendimiento──2026 Q1-Q2,SemiAnalysis InferenceX en Dynamo 编排的 GB200 NVL72 上测得:120B 模型每百万词元成本为$0.012，而 H100 + vLLM 为 $La tecnología generará dos tipos de flows de formato con dos tipos de tecnología de servicio:FP8 sigue siendo clave para el KV 缓存 y la atención interna, ya que necesitan su rango de movimiento;NVFP4(4 bits microencremento,Microscaling) procesamiento de peso y activación; Plur word predicción (MTP) y preemplen/descodificación dividido de nuevo trae 2-3 días de ganancias.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化 FP8/NVFP4 显存与成本计算器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 10 · 13（量化，Quantization）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar por qué el uso de NVFP4 ,FP8  en KV 缓存和注意仍关键
- 计算前沿模型在 BF16、FP8、NVFP4 下的HBM 占用,分析节省来自哪里──
- Explicar el uso de TRT-LLM Blackwell 专属功能:首日 FP4、MTP、分离式服务、全互连通信原语──
- 判断何时值得接受 TRT-LLM 的 NVIDIA 锁定, para obtener una diferencia de costo de 7 veces en comparación con Hopper 上 vLLM 

## 问题背景 (El problema)

La respuesta depende de cuatro niveles de selección: hardware代际: Hopper H100/H200 o Blackwell B200/GB200) 精度(BF16 → FP8 → NVFP4) 服务引擎(vLLM、SGLang、TRT-LLM), así como el modo de编排(普通、分离式、Dynamo) ⋅

Hopper 加 vLLM 上,120B 混合专家(Mixura de Expertos,MoE) modelo por millón de palabras$0.09；Blackwell 加 TRT-LLM + Dynamo 上，同一模型约 $0.012,便宜 7 倍──差距部分来自硬件:Blackwell 单 GPU LLM 吞吐量为Hopper的 11-15 倍;部分来自技术:FP4 权重、MTP 草稿、预填充/解码分离,以及用于MoE 专家通信的NVLink 5 全互连通信(All-to-all)

En NVIDIA 技术 no se pueden replicar estos beneficios, esto es un peso económico de la adaptabilidad.

## 核心概念 (El concepto)

### ¿Por qué FP8  todavía es KV 缓存的最低精度(Por qué FP8 sigue siendo el piso para KV cache)

El error común de 2026 es pensar que NVFP4 se aplica a todas las partes, en realidad no es así.

NVFP4 (en el período 2025-2026) se aplica a la carga y la activación. La microconcigación para cada bloque de carga proporciona un factor de aceleración independiente, permite que los pequeños bloques cubran diferentes ramas de movimiento, evitando la pérdida de la reducción de la cantidad de carga.

典型 Blackwell 配置:

- 权重:NVFP4,4 位微缩放──
- 激活:NVFP4──
- KV 缓存:FP8──
- Nota: FP32, garantizar la suavidad máxima  estabilidad.

### TRT-LLM 使用的 Blackwell 专属原语(Los primitivos específicos de Blackwell que utiliza TRT-LLM)

- **首日 FP4 权重（Day-0 FP4 weights）**El modelo de servicio de los usuarios de la plataforma de la plataforma de intercambio de datos (FP4) es el siguiente:
- **多词元预测（MTP）**El proyecto de investigación de la Comisión de Educación y Tecnología (CET-LLM) se desarrolló en el marco de la investigación de la tecnología de la información y de la información.
- **分离式服务（Disaggregated serving）**El código se encuentra en un GPU independiente, a través de NVLink o InfiniBand 传输 KV 缓存, con Dynamo 阶段 17 · 20) 理念相同──
- **全互连通信原语（All-to-all communication primitives）**El movimiento de comunicaciones de la NVLink 5 se adaptará a la tecnología de comunicación de la NVLink 5 y se adaptará a la tecnología de la NVLink 5 para que la tecnología de la NVLink 5 pueda ser utilizada en el mercado de comunicaciones de la NVLink 5 .
- **NVFP4 + MXFP8 微缩放（Microscaling）**: Blackwell Tensor Core con hardware acelerado para acelerar el procesamiento de factores.

### 应记住的数值 (Los números que debes memorizar)

- HGX B200  通过 TRT-LLM 运行 GPT-OSS-120B: $0.02/M 词元。
- GB200 NVL72  通过 Dynamo 编排 TRT-LLM: $0.012/M 词元。
- 可比负载下 H100 + vLLM: alrededor de $0.09/M 词元。
- El aumento de la producción de energía en el sector de la energía de la Unión Europea en el período de 2026 a 2026 ha aumentado de 2,8 veces la producción de energía de la Unión Europea.
- Blackwell 单 GPU LLM 吞吐量为Hopper的 11-15 倍──
- MLPerf Inference v6.0(2026 年 4 月):Blackwell 在每项提交任务中占优──

### FP4 实际付出的质量代价(Qué cuesta en realidad el FP4 en calidad)

NVFP4  muy activa. En el proceso de cálculo de carga de trabajo intenso, como la generación de código de pensamiento, la función de peso de la FP4 puede ser reducida pero no eliminada.

规则是: compromiso de adoptar NVFP4 权重前, debe verificar la calidad de la tarea en su propio conjunto de evaluación.

### ¿Por qué es NVIDIA  bloquear decisión ((¿Por qué es una decisión NVIDIA-bloqueo)

TRT-LLM es C++ + CUDA + 闭源内核, el modelo necesita para un SKU específico de GPU 编译―― no admite AMD、Intel o ARM。 Si la estrategia de infraestructura requiere de varios proveedores, TRT-LLM 服务层就不可行; usted todavía puede utilizar el servicio vLLM en hardware mixto―si solo utiliza NVIDIA,7 veces la diferencia suficiente para compensar el precio de bloqueo―

### 2026 年实践方案 (recepta práctica 2026)

Cuando el cálculo anual alcance los 100 millones de dólares, continúe utilizando Hopper + vLLM 会错失 7-10 倍收益──将主要成本负载迁移到Blackwell + TRT-LLM + Dynamo, experimental layer保留H100 + vLLM,以保证模型代速度──每转为NVFP4的模型进入生产前都应验证质量──

### Las ganancias extra del Departamento de Seguridad del Estado (BNP)

阶段 17 · 20 深入介绍 TRT-LLM's分离式服务,即独立预填池与解码池──Blackwell 上收益叠加:FP4 权重 × MTP 加速 × 分离式放置 × 缓存感知路由──7 倍数值假设使用这套完整技术──

```figure
pipeline-parallel
```

## 实际应用(Use It)

`code/main.py`计算模型在三套技术上 HBM 占用、内存带宽限时的解码吞吐量和每百万词元美元成本:H100 + BF16 + vLLM、H100 + FP8 + vLLM、B200 + NVFP4/FP8 + TRT-LLM──运行它,查看叠加效应及每项变化对差距的贡献──

## 交付成果(Envío)

本课产 出  `outputs/skill-trtllm-blackwell-advisor.md` Basándose en la carga, la escala del modelo y la cantidad de palabras de la temporada, juzgar si Blackwell + TRT-LLM es válido para aceptar NVIDIA  bloquear 

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` El volumen de movimiento de 120B MoE, calculado H100 BF16、H100 FP8、B200 NVFP4/FP8 de la capacidad de almacenamiento de un par de par de actives representa el 30%  ¿De dónde proviene el mayor aumento?
2. 客户每年在H100 + vLLM 上花$M$S. Supongamos que la diferencia económica sea 7 veces mayor, para la distribución de TRT-LLM 迁移成本 en 12 个月, ¿cuántos bloques de Blackwell GPU necesitarán comprar para alcanzar el equilibrio de pérdidas?
3. NVFP4  Peso de cambio, MATH 准确率下降 3 个百分点──给出两条恢复路径:质量优先保留FP8 权重,成本优先领域内数据校准──
4. 阅读MLPerf v6.0 推理结果──¿Qué tareas Blackwell comparado con Hopper 差距最小, por qué?
5. 计算 405B 模型在 NVFP4 权重、FP8 KV 缓存、128k 上下文下需要的HBM──单个GB200 NVL72 节点能否容纳?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| FP8 | “八位浮点” | 8 位浮点，因动态范围用于 KV 缓存和注意力 |
| NVFP4 | “四位微缩放” | NVIDIA 的 4 位微缩放浮点格式，用于 Blackwell 权重和激活 |
| MXFP8 | “MX 八位” | 微缩放 FP8 变体，由 Blackwell Tensor Core 硬件加速 |
| 首日 FP4（Day-0 FP4） | “直接交付 FP4 权重” | 模型服务商发布的权重已是 FP4，无训练后转换 |
| 多词元预测（MTP） | “一次预测多个词元” | TRT-LLM 集成的推测解码草稿（阶段 17 · 05） |
| 分离式服务（Disaggregated serving） | “拆开预填充与解码” | 两者使用独立 GPU 池，通过 NVLink/IB 传输 KV |
| 全互连通信（All-to-all） | “MoE 专家通信” | 将词元路由到专家 GPU 的通信模式，NVLink 5 延迟降至三分之一 |
| InferenceX | “SemiAnalysis 推理基准” | 2026 年行业认可的单词元成本基准 |

## 延伸阅读(Lea más)

- [NVIDIA：Blackwell Ultra MLPerf Inference v6.0](https://developer.nvidia.com/blog/nvidia-blackwell-ultra-sets-new-inference-records-in-mlperf-debut/):2026 年 4 月 MLPerf 结果──
- [NVIDIA：Blackwell 上的 MoE 推理](https://developer.nvidia.com/blog/delivering-massive-performance-leaps-for-mixture-of-experts-inference-on-nvidia-blackwell/)NVLink 5 - Comunicación total con el MoE
- [TensorRT-LLM 概览](https://nvidia.github.io/TensorRT-LLM/overview.html)El nombre de la empresa es el de la empresa.
- [NVIDIA：Dynamo 简介](https://developer.nvidia.com/blog/introducing-nvidia-dynamo-a-low-latency-distributed-inference-framework-for-scaling-reasoning-ai-models/):TRT-LLM de la división de la clasificación de la capa superior
- [MLPerf 推理基准](https://mlcommons.org/benchmarks/inference-datacenter/): publicar el conjunto de base de Blackwell Número de valores
