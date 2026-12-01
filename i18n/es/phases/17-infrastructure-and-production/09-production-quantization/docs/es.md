# Producción Cuantización:AWQ、GPTQ、GGUF K-quantes、FP8、MXFP4/NVFP4

>  El formato cuantitativo no tiene respuesta general, depende del hardware, motor de servicio y carga de trabajo.  GGUF Q4_K_M o Q5_K_M                                                                                                                                                                                                                                          

**Type:** Learn
**Languages:** Python, TypeScript (标准库，不同格式的显存与吞吐量简化比较)
**Prerequisites:** 阶段 10 · 13（量化基础，Quantization foundations）、阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Se han desarrollado seis tipos de producción y sus ventajas para el año 2026.
- Según los equipos de la CPU, el CPU, el Hopper, el Blackwell, el motor y la carga de la máquina.
- 计算选式节省权重显存,以及未受影响的KV缓存──
- Se dice que el sector de la circulación en el modelo de la cuantificación se ha ido desintegrando en el marco de los datos de calificación.

## 问题背景 (El problema)

量化(Quantization) Reducir el almacenamiento y el consumo de HBM 带宽, justo para satisfacer la necesidad de código. FP16 模型权重为140 GB,量化到INT4(AWQ o GPTQ)后为35 GB,能装入单块H100并留出KV 缓存空间── Esto es importante, ya que 128 并发序列、2k 上下文时, sólo KV 缓存就有20-30 GB──

Pero la cualización no es gratuita. La cualización de la cualidad puede dañar, especialmente en el proceso de cálculo.

## 核心概念 (El concepto)

### 六种格式 (Los seis formatos)

| 格式 | 位数 | 优势场景 | 引擎 |
|--------|------|-----------|---------|
| GGUF Q4_K_M / Q5_K_M | 4-5 | CPU、边缘设备、笔记本 | llama.cpp, Ollama |
| GPTQ | 4-8 | vLLM 上的多 LoRA | vLLM, TGI |
| AWQ | 4 | 数据中心 GPU 生产服务 | vLLM (Marlin-AWQ), TGI |
| FP8 | 8 | Hopper/Ada/Blackwell 数据中心 | vLLM, TRT-LLM, SGLang |
| MXFP4 | 4 | Blackwell 多用户服务 | TRT-LLM |
| NVFP4 | 4 | Blackwell 多用户服务 | TRT-LLM |

### GGUF:CPU 与边缘默认选择(GGUF  el CPU/edge por defecto)

GGUF se trata de un formato de archivo, y no de un esquema cuantitativo, que va a K-quant variable Q2_K、Q3_K_M、Q4_K_M、Q5_K_M、Q6_K、Q8_0 封装在同一容器中──生产默认 Q4_K_M 和 Q5_K_M, con 4-5 puestos de obtención de cerca de la calidad de BF16── es el más adecuado para la CPU y el servicio de borde, ya que llama.cpp es actualmente el mayor motor de CPU 推理.

En el vLLM hay un volumen de desglose de 7B 约93 tok/s, ya que el formato no está dirigido a la optimización de GPU interno.

### GPTQ:vLLM 上的多 LoRA(GPTQ  multi-LoRA en vLLM)

GPTQ es un algoritmo de calificación posterior al proceso de formación.

                                                                                                                                                                                                                                                              

### AWQ: GPU del centro de datos 默认选择(AWQ  el GPU por defecto del centro de datos)

激活感知权重化 (Activación-Consciente de la Cuantización del Peso) durante la cuantificación de la cantidad de protecciones de aproximadamente 1% de peso.

Nueva GPU  servicios deben seleccionar AWQ, excepto que necesite más LoRA(GPTQ), o activar Blackwell FP4(NVFP4)。

### FP8: programa de flexibilidad fiable (FP8  el medio fiable)

8 puntos de subida, cerca de inadecuado y de apoyo amplio. El núcleo de tensión de Hopper originalmente aceleró FP8, Blackwell  recaudó esta capacidad.

### MXFP4 / NVFP4:激进的 Blackwell 格式(MXFP4 / NVFP4  Blackwell agresivo)

微缩放 FP4 为每块权重设置独立缩放因子──虽然激进,但有黑威尔电压核心硬件加速──相比FP8,每词元字节数减半,即阶段 17 · 07 的经济收益──

Nota:
- 2026 años de edad
- 推理过程密集负载会出现可见质量下降──
-  debe evaluarse cada modelo en su propio conjunto de pruebas

### 校准陷(La trampa de calibración)

AWQ y GPTQ 需要校准数据集(Calibration dataset), generalmente C4 o WikiText──代码、医疗、法律等领域模型若用通用网络文本校准,算法会错误决定保护哪些权重,HumanEval 的 Pass@1可能下降几百分点──

修复方式是使用领域内数据校准, normalmente cientos de campos muestran que es suficiente.

### KV 缓存陷(La trampa de caché de KV)

AWQ se reducirá a 4 bits, pero KV 缓存独立, todavía está en el presupuesto de FP16/FP8―70B AWQ 模型:

- 权重: aproximadamente 35 GB, desde 140 GB 量化为INT4──
- 128 并发 × 2k 上下文的 KV 缓存: alrededor de 20 GB。
- 激活: alrededor de 5 GB.
- 总计: alrededor de 60 GB, puede instalarse en H100 80 GB.

 Después de la cuantificación del modelo sólo se han ignorado 4 GB esta simple teoría de 30 a 50 GB¬¬HBM  presupuesto debe tenerse en cuenta en su totalidad¬¬

Además, el KV 缓存量化 (FP8 KV o INT8 KV) es una opción independiente, tiene su propio peso, afecta directamente a la precisión de la atención, y no es un beneficio inestimable.

### AWQ INT4 para el proceso de la evaluación tiene riesgo ((AWQ INT4 es peligroso para el razonamiento)

La generación de código se ve claramente afectada por la intensificación cuantitativa. AWQ INT4 en MATH pierde alrededor de 3-5 puntos porcentuales.

### 2026 年选型指南(2026 guía de selección)

- CPU/边缘服务:GGUF Q4_K_M, directamente seleccionarlo
- GPU 服务、常规聊天、无 LoRA:AWQ。
- GPU 服务、多 LoRA:GPTQ 搭配 Marlin。
- 推理过程负载:FP8──
- Centro de datos y calidad de Blackwell ya está verificado: NVFP4 + FP8 KV
-  indefinido: cada tipo de candidato se ejecuta en 1.000 样本评估──

```figure
gpu-memory-breakdown
```

## 实际应用(Use It)

`code/main.py`Para la escala del modelo, calcularse el uso de seis tipos de almacenamiento en forma de peso + KV + activar) y la capacidad de absorción relativa, mostrando cuándo KV 缓存主导、 cuándo peso de compresión de esquema, y cuándo FP8 es una opción segura―.

[Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?dtype=fp8&users=64)交互示例展示了NVIDIA L4 上的 FP8表现──权重从15.28 GB 降至8.81 GB,KV 池从24.094 增长至142.369 词元,64 并发用户下实测输出吞吐量从250.85 提升至735.91 词元/秒──

## 交付成果(Envío)

本课产 出  `outputs/skill-quantization-picker.md` Basándose en el hardware, la escala del modelo, el tipo de carga y la tolerancia a la calidad, seleccionar el formato y establecer un programa de calificación/evaluación.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`△70B 模型在 128 并发、2k 上下文下, en cada formato total HBM es ¿cuánto? ¿cuál tipo puede instalarse en un solo bloque H100 80GB?
2. ¿Tienes un modelo de código 7B, seleccionar el formato y el teorema... si se determina mal la tolerancia de la calidad, ¿cuál es el camino de recuperación?
3. 计算医疗领域模型 AWQ 校准所需数据集大小――¿Por qué los datos no son más mejores?
4. 阅读 Marlin-AWQ 内核论文或发行说明,用三句话解释为何 7B 上 AWQ 达到 741 tok/s,而原始 GPTQ 约 712──
5. ¿Cuándo debe combinarse AWQ 权重与 FP8 KV 缓存, ¿cuándo conservar BF16 KV?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| GGUF | “llama.cpp 格式” | 封装 K-quant 变体的文件格式，CPU/边缘默认 |
| Q4_K_M | “Q4 K M” | 4 位 K-quant 中等方案，生产 GGUF 默认 |
| GPTQ | “按字母读 GPTQ” | 带校准的训练后 INT4，vLLM 中支持 LoRA |
| AWQ | “按字母读 AWQ” | 激活感知 INT4，Marlin 内核，INT4 下最佳 Pass@1 |
| Marlin 内核（Marlin kernels） | “快速 INT4 内核” | Hopper 上的定制 INT4 CUDA 内核，加速 10 倍 |
| FP8 | “八位浮点” | Hopper/Ada/Blackwell 上的安全精度默认值 |
| MXFP4 / NVFP4 | “四位微缩放” | Blackwell 的 4 位浮点，逐块缩放因子 |
| 校准数据集（Calibration dataset） | “校准数据” | 用于选择量化参数的输入文本，必须匹配领域 |
| KV 缓存量化（KV cache quantization） | “KV INT8” | 与权重量化独立，影响注意力准确性 |

## 延伸阅读(Lea más)

- [VRLA Tech：2026 年 LLM 量化](https://vrlatech.com/llm-quantization-explained-int4-int8-fp8-awq-and-gptq-in-2026/): comparar con el nivel de la base
- [Jarvis Labs：vLLM 量化完整指南](https://jarvislabs.ai/blog/vllm-quantization-complete-guide-benchmarks): según el formato de la división de la cantidad de volumen de la producción.
- [PremAI：2026 年 GGUF、AWQ、GPTQ 与 bitsandbytes 对比](https://blog.premai.io/llm-quantization-guide-gguf-vs-awq-vs-gptq-vs-bitsandbytes-compared-2026/):逐格式选型──
- [vLLM 文档：量化](https://docs.vllm.ai/en/latest/features/quantization/index.html):支持格式和参数──
- [AWQ 论文（arXiv:2306.00978）](https://arxiv.org/abs/2306.00978): original AWQ  formalizada descripción。
- [GPTQ 论文（arXiv:2210.17323）](https://arxiv.org/abs/2210.17323):原始 GPTQ 形式化描述──
