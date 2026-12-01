# 边缘推理(Edge Inference):Apple Neural Engine、Qualcomm Hexagon、WebGPU/WebLLM、Jetson

> 边缘的核心约束是内存带宽,而非计算. DRAM móvil es de 50-90 GB/s, data center HBM3 超过 2-3 TB/s,相差是 30-50 倍. 解码受内存带宽限制,因此差是决定性的. 2026年格局分为四类:Apple M4/A18 Neural Engine 峰值 38 TOPS,统一内存免于CPUNPU 拷贝; Qualcomm Snapdragon Xunder Elite / 8 Gen 4 Hexagon 达到 45 TOLL; WebGPU + WebB块M en M3 Max 运行 Llama 3.1 8B Q4 约41 tok/s,为原生有70-80%,为 17.6k GitHub 标签 约7 兼容 API 约75% 移动 AG; SuperOVIDOX NV NV NV NV NV NV NV NV NV NV NV NV NV NV NV NV NV NV  NV NV  NV  NV  NV   NV   NV                                                                                                    

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化带宽受限解码模拟器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 17 · 09（生产量化，Production Quantization）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释移动 LLM 推理为何受内存带宽限制,计算能力为何其次──
- 列出四类边缘目标:Apple ANE、Qualcomm Hexagon、WebGPU/WebLLM、NVIDIA Jetson, adaptado a sus respectivos casos de uso。
- nota 2026 años WebGPU cover gap: Firefox Android still in chasing, así como Safari iOS 26 已落地──
- Para cada objetivo seleccionar formato:ANE del núcleo ML INT4 + FP16 ≈ QNN del hexágono INT8/INT4 ≈ navegador WebGPU Q4 ≈ Jetson Thor NVFP4 ≈

## 问题背景 (El problema)

客户要一个端侧聊天机器人:语音优先、默认保护隐私、支持离线── en el MacBook Pro M3 Max 上, Llama 3.1 8B Q4 约55 tok/s, puede ser aceptado; iPhone 16 Pro 上同模型只有3 tok/s,无法接受;Snapdragon 8 Gen 3 中端 Android 上为7 tok/s; Chrome Android v121+ en el navegador WebGPU, según el dispositivo, por 4-8 tok/s──

La diferencia de volumen de desglose no es un problema de transferencia, sino de la brevedad de diferencia, el formato de quantificación y el espacio de usuario El papel común de la NPU                                                                                                                                                                                                                                        

## 核心概念 (El concepto)

### 带宽才是真正上限 (la ancho de banda es el verdadero techo)

解码每生成一个词元,都读取完整权重──7B Q4 模型为3.5 GB,以50 GB/s 读取需要70 ms,理论上限约14 tok/s;高端移动DRAM 90 GB/s 时,上限约25 tok/s──在这个限制下,增加计算能力也无济于事──

Centro de datos HBM3 以 3 TB/s 读取同样 3.5 GB sólo necesita 1.2 ms, límite superior 830 tok/s──模型与权重相同,内存子系统不同──

### El motor neuronal de Apple (M4 / A18)

- ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria unificada! ¡Memoria!
- 通过Core ML与编译后的 `.mlmodel`模型访问, o a través de PyTorch utiliza Shaders de rendimiento metálico(MPS)。
- llama.cpp Metal 后端 utiliza MPS, en lugar de usar directamente ANE;原生 ANE 需要 Core ML 转换。
- 2026 años iOS  aplicación mejor práctica ruta:Core ML,INT4 权重 + FP16 激活──

### Qualcomm Hexagon (Snapdragon X Elite / 8 Gen 4)

- máxima 45 TOPS, en el SoC con CPU 、 GPU                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                
- QNN(Red Neural de Qualcomm) SDK y AI Hub 提供 PyTorch/ONNX 转换──
- AI Hub se encargará de la entrega de la primera clase.

### Intel / AMD NPU(Lunar Lake、Ryzen AI 300)

- 40-50 TOPS── software queda atrás en Apple/Qualcomm, OpenVINO está mejorando, pero todavía hay poca gente―
- La aplicación de asistencia para Windows ARM también puede ser utilizada en AMD/Intel.

### WebGPU + WebLLM

-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- M3 Max 上 Llama 3.1 8B Q4 约41 tok/s,约为相同后端原生性能的70-80%──
- WebLLM tiene 17.6k GitHub 星标, ofrece OpenAI 兼容 JS API, adopta Apache 2.0
- 2026 覆盖:Chrome Android v121+ 官方可用Safari iOS 26,Firefox Android 仍在追赶;总体移动覆盖约70-75%──

### NVIDIA Jetson Familia

- Orin Nano Super 8GB 可容纳 Llama 3.2 3B、Phi-3,词元速度良好──
- AGX Orin                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          
- Thor / T4000(JetPack 7.1) prestaciones para AGX Orin dos veces, soporte EAGLE-3 y NVFP4──
- TensorRT Edge-LLM(2026) apoya EAGLE-3 推测解码、NVFP4 权重、分块预填充,将数据中心优化移至边缘──

### Cada objetivo de la selección de la cantidad de cada objetivo)

| 目标 | 格式 | 说明 |
|--------|--------|-------|
| Apple ANE | INT4 权重 + FP16 激活 | Core ML 转换路径 |
| Qualcomm Hexagon | QNN INT8 / INT4 | AI Hub 转换器 |
| WebGPU / WebLLM | Q4 MLC (q4f16_1) | 使用 `mlc_llm convert_weight` 加编译后的 `.wasm`，不支持 GGUF |
| Jetson Orin Nano | Q4 GGUF 或 TRT-LLM INT4 | 受内存带宽限制 |
| Jetson AGX / Thor | NVFP4 + FP8 KV | Edge-LLM 路径 |

### 边缘长上下文陷(La trampa de largo contexto en el borde)

La 128K de Llama 3.1 es el siguiente: 8 GB de RAM en el teléfono, 4 GB de modelo, 32 GB de KV en el armazenamiento, sistema operativo de distribución y almacenamiento en el sistema operativo.

### 语音是最具吸引力的应用(La voz es la aplicación asesina)

语音智能体对延迟敏感,首词元要求 < 500 ms。本地推理完全消除网络延迟,结合语音转文字,例如能在边缘运行的Whisper Turbo 变体,就形成生产质量的语音循环。

### 应记住的数值 (Números que debes recordar)

- Apple M4 / A18 ANE:38 TOPS
- Qualcomm Hexagon SD X Elite: 45 horas y más.
- WebLLM M3 Max:Llama 3.1 8B Q4 约 41 tok/s──
- AGX Orin: a través de VLLM 运行 gpt-oss-20b 约40 tok/s
- Centro de datos y margen de la distancia de 30-50 veces.
- WebGPU 移动覆盖约70-75%,Firefox Android 落后──

```figure
edge-bandwidth-pipe
```

## 实际应用(Use It)

`code/main.py`Según la fórmula de limitación de la amplitud calculada en la teoría de los objetivos de los bordes, la solución de la capacidad de producción de la capacidad de producción, en comparación con la prueba de la base, señala dónde se encuentra la amplitud y no la estructura de la calculación.

## 交付成果(Envío)

本课产 出  `outputs/skill-edge-target-picker.md` Según la plataforma (iOS/Android/Browser/Jetson)  modelo及延迟和内存预算, seleccionar el formato y el flujo de agua de la transferencia.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Snapdragon 8 Gen 3 带宽约77 GB/s,计算 7B Q4 解码上限,与实测 6-8 tok/s比较,运行时效率如何?
2. Android WebGPU  Requiere Chrome v121+。 para el diseño de nuevo programa de navegador antiguo, utilizando el mismo OpenAI 兼容 API de los servidores─
3. ¿Qué tipo de modelo/conjunto de formato puede hacer que el iPhone 16 tenga memoria activa inferior a 4 GB?
4. Jetson AGX Orin 运行 gpt-oss-20b 为40 tok/s, Jetson Nano sólo puede poner 3B──产品同时支持两者,如何统一推理?
5. 论证WebLLM en 2026 ¿se produce ya ready?, cita la cobertura, el rendimiento y Firefox Android 缺口

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| ANE | “Apple 神经网络引擎” | M 系列、A 系列端侧 NPU，统一内存 |
| Hexagon | “Qualcomm NPU” | Snapdragon NPU，通过 QNN SDK 访问 |
| WebGPU | “浏览器 GPU” | W3C 标准化浏览器 GPU API，2026 年 Chrome/Safari 支持 |
| WebLLM | “浏览器 LLM 运行时” | MLC-LLM 项目，Apache 2.0，OpenAI 兼容 JS |
| Jetson | “NVIDIA 边缘平台” | Orin Nano / AGX / Thor / T4000 家族 |
| TRT Edge-LLM | “边缘 TensorRT” | 2026 年 TensorRT-LLM 边缘移植，EAGLE-3 + NVFP4 |
| 统一内存（Unified memory） | “共享池” | CPU 与 NPU 看到同一 RAM，没有拷贝开销 |
| 带宽受限（Bandwidth-bound） | “内存限制” | 解码受权重读取字节/秒限制 |
| Core ML | “Apple 转换框架” | Apple 的 ANE 原生模型框架 |
| QNN | “Qualcomm 技术栈” | Qualcomm Neural Network SDK |

## 延伸阅读(Lea más)

- [2026 年端侧 LLM 现状](https://v-chandra.github.io/on-device-llms/)La estructura y la base de los trabajos
- [NVIDIA Jetson 边缘 AI](https://developer.nvidia.com/blog/getting-started-with-edge-ai-on-nvidia-jetson-llms-vlms-and-foundation-models-for-robotics/):Orin / AGX / Thor。
- [NVIDIA TensorRT Edge-LLM 介绍](https://developer.nvidia.com/blog/accelerating-llm-and-vlm-inference-for-automotive-and-robotics-with-nvidia-tensorrt-edge-llm/):2026 边缘移植公告──
- [WebLLM 论文（arXiv:2412.15803）](https://arxiv.org/html/2412.15803v2): diseño y base
- [Apple Core ML 文档](https://developer.apple.com/documentation/coreml):ANE Original vida traslado
- [Qualcomm AI Hub 模型平台](https://aihub.qualcomm.com/):为六角形 预转换的模型──
