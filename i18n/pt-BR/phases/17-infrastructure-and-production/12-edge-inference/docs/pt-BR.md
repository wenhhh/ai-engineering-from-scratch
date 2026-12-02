# 边缘推理(Edge Inference):Apple Neural Engine、Qualcomm Hexagon、WebGPU/WebLLM、Jetson

> 边缘的核心约束是内存带宽,而非计算. DRAM móvel é de 50-90 GB/s, data center HBM3 超过 2-3 TB/s,相差 30-50 倍. 解码受内存带宽限制,因此差距具有决定性. 2026年格局分为四类:Apple M4/A18 Neural Engine 峰值 38 TOPS,统一内存免于CPUNPU 拷贝; Qualcomm Snapdragon Xunder Elite / 8 Gen 4 Hexagon 达到 45 TOLL; WebGPU + WebB块M em M3 Max opera em Llama 3.1 8B Q4 约41 tok/s, para o nativo tem 70-80%, 17.6k GitHub 星标 约75% 兼容 API 约75% 移动 AG; SuperOVIDOX NV NV NV NV NV NV NV NV NV NV NV NV NV NV NV NV NV NV NV NV NV NV NV NV NV NV NV  NV NV  NV  NV  NV   NV  NV   NV   NV     NV                                                                     

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化带宽受限解码模拟器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 17 · 09（生产量化，Production Quantization）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 解释移动 LLM 推理为何受内存带宽限制,计算能力为何其次──
- 列出四类边缘目标:Apple ANE、Qualcomm Hexagon、WebGPU/WebLLM、NVIDIA Jetson,匹配各自用例──
- nota 2026 ano WebGPU cover gap: Firefox Android still in chasing, bem como Safari iOS 26 已落地──
- Para cada objetivo selecionar formato:ANE do Core ML INT4 + FP16 √ Hexagon do QNN INT8/INT4 √ Browser WebGPU Q4 √ Jetson Thor do NVFP4 √

## 问题背景 (O problema)

客户要一个端侧聊天机器人:语音优先、默认保护隐私、支持离线── em MacBook Pro M3 Max 上,Llama 3.1 8B Q4 约55 tok/s, aceitável; iPhone 16 Pro 上同模型仅3 tok/s,无法接受;Snapdragon 8 Gen 3 中端 Android 上为7 tok/s;Chrome Android v121+ 网络GPU 浏览器中,依设备为4-8 tok/s──

A diferença de tomada não é um problema de transferência, mas sim de largura, de formato e de espaço de usuário.

## 核心概念 (O conceito)

### 带宽才是真正上限 (Bandwidth é o teto real)

解码每生成一个词元,都读取完整权重──7B Q4 模型为3.5 GB,以50 GB/s 读取需要70 ms,理论上限约14 tok/s;高端移动DRAM 90 GB/s 时,上限约25 tok/s──在这个限制下,增加计算能力也无济于──

Data center HBM3 以 3 TB/s 读取 同样 3.5 GB 需 1.2 ms,上限 830 tok/s──模型与权重相同,内存子系统不同──

### Apple Neural Engine (M4 / A18)

- Máximo 38 TOPS,统一内存(Memória unificada) Deixe a CPU com a ANE em conjunto, sem cópia de distribuição.
- 通過Core ML與編譯后的 `.mlmodel`模型访问,或通过 PyTorch 使用金属性能 Shaders(MPS)。
- llama.cpp Metal 后端 utiliza MPS, em vez de usar diretamente ANE;原生 ANE 需要 Core ML 转换。
- 2026 anos iOS  aplicativo  melhor prática                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   

### Qualcomm Hexagon ((Snapdragon X Elite / 8 Gen 4)

- O máximo de 45 TOPS, integrado com CPU e GPU no SoC, mas independente do domínio de memória.
- QNN(Qualcomm Neural Network)SDK e AI Hub 提供 PyTorch/ONNX 转换──
- O AI Hub vai fornecer o primeiro tipo de entrega.

### Intel / AMD NPU(Lunar Lake、Ryzen AI 300)

- 40-50 TOPS── software atrasado em Apple/Qualcomm, OpenVINO está em melhoria, mas ainda é pequeno.
- O melhor adaptado para Windows ARM assistente de aplicação, também pode ser fornecido em AMD / Intel  desktop original experiência local prioridade.

### WebGPU + WebLLM

-  através de WebGPU  calcular os coloradores em navegador
- M3 Max 上 Llama 3.1 8B Q4 约41 tok/s,约为相同后端原生性能的 70-80%──
- WebLLM tem 17,6k GitHub 星标, fornece OpenAI 兼容 JS API, adoção Apache 2.0
- 2026 ano de cobertura:Chrome Android v121+、 oficial disponível Safari iOS 26, Firefox Android  ainda em busca;

### NVIDIA Jetson família

- Orin Nano Super 8GB 可容纳 Llama 3.2 3B、Phi-3,词元速度良好──
- AGX Orin 通過 vLLM 运行 gpt-oss-20b,約40 tok/s──
- Thor / T4000(JetPack 7.1) desempenho para AGX Orin duplo, suporte EAGLE-3 e NVFP4。
- TensorRT Edge-LLM(2026) apoiar EAGLE-3 推测解码、NVFP4 权重、分块预填充,将数据中心优化移至边缘──

### Cada objetivo de quantização de escolha

| 目标 | 格式 | 说明 |
|--------|--------|-------|
| Apple ANE | INT4 权重 + FP16 激活 | Core ML 转换路径 |
| Qualcomm Hexagon | QNN INT8 / INT4 | AI Hub 转换器 |
| WebGPU / WebLLM | Q4 MLC (q4f16_1) | 使用 `mlc_llm convert_weight` 加编译后的 `.wasm`，不支持 GGUF |
| Jetson Orin Nano | Q4 GGUF 或 TRT-LLM INT4 | 受内存带宽限制 |
| Jetson AGX / Thor | NVFP4 + FP8 KV | Edge-LLM 路径 |

### 边缘长上下文陷(A armadilha de longo contexto na borda)

O Llama 3.1 de 128K é um centro de dados com 8 GB de RAM no aparelho, 4 GB de modelo, 32 GB de KV em termos de armazenamento, sistema operacional de distribuição, em excesso, em falta de armazenamento.

### 语音是最具吸引力的应用 (A voz é o aplicativo assassino)

语音智能体对延迟敏感,首词元要求 < 500 ms。本地推理完全消除网络延迟,结结合语音转文字,例如能在边缘运行的Whisper Turbo 变体,就形成生产质量的语音循环──

### 应记住的数值 (números que você deve lembrar)

- Apple M4 / A18 ANE:38 TOPS
- Qualcomm Hexagon SD X Elite:45 TOPS
- WebLLM M3 Max:Llama 3.1 8B Q4 约 41 tok/s──
- AGX Orin: através do VLLM 运行 gpt-oss-20b 约40 tok/s
- Data center e marginal de banda larga diferença de 30-50 vezes.
- WebGPU 移动覆盖约70-75%,Firefox Android 落后──

```figure
edge-bandwidth-pipe
```

## 实际应用(Use It)

`code/main.py`De acordo com a fórmula de limite de largura calculada em relação à limite de transmissão de dados, a teoria de solução de um limite de transmissão de dados é de grande importância.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-edge-target-picker.md` De acordo com a plataforma (iOS/Android/Browser/Jetson)  modelo及延迟和内存预算, seleccionar quantificação de formato e conversão ⋅

## 练习(Exercícios)

1. 运行 `code/main.py` Snapdragon 8 Gen 3 带宽约77 GB/s,计算 7B Q4 解码上限,与实测 6-8 tok/s比较,运行时效率如何?
2. Android WebGPU  requer Chrome v121+。 para o antigo navegador design de regresso, usando o mesmo OpenAI 兼容 API  de serviço端。
3. Aplicações iOS precisam de 4K. Qual modelo/conjunto de formato pode fazer com que o iPhone 16 tenha memória ativa inferior a 4 GB?
4. Jetson AGX Orin 运行 gpt-oss-20b 为40 tok/s, Jetson Nano apenas pode colocar 3B──产品同时支持两者,如何统一推理?
5. 论证WebLLM  2026 是否生产就绪,引用覆盖率、性能与Firefox Android 缺口──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [2026 年端侧 LLM 现状](https://v-chandra.github.io/on-device-llms/)- "Direcção de um projecto de investigação"
- [NVIDIA Jetson 边缘 AI](https://developer.nvidia.com/blog/getting-started-with-edge-ai-on-nvidia-jetson-llms-vlms-and-foundation-models-for-robotics/)Orin / AGX / Thor。
- [NVIDIA TensorRT Edge-LLM 介绍](https://developer.nvidia.com/blog/accelerating-llm-and-vlm-inference-for-automotive-and-robotics-with-nvidia-tensorrt-edge-llm/):2026 边缘移植公告──
- [WebLLM 论文（arXiv:2412.15803）](https://arxiv.org/html/2412.15803v2): design与基准──
- [Apple Core ML 文档](https://developer.apple.com/documentation/coreml)A vida original se transforma.
- [Qualcomm AI Hub 模型平台](https://aihub.qualcomm.com/):为六角形 预转换的模型──
