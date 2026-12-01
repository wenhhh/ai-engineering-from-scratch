# 边缘推理(Edge Inference): moteur neuronal Apple、Qualcomm Hexagon、WebGPU/WebLLM、Jetson

> Le cadre de la mise en place de la plateforme est basé sur la capacité de bande passante de l'appareil, mais pas sur le calcul. Le DRAM mobile est de 50 à 90 Go/s, le centre de données HBM3 est de plus de 2-3 TB/s, la différence de 30 à 50 fois. La différence est donc déterminante.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化带宽受限解码模拟器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 17 · 09（生产量化，Production Quantization）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 解释移动 LLM 推理为何受内存带宽限制, calcul capacité为何其次──
- 列出四类边缘目标:Apple ANE、Qualcomm Hexagon、WebGPU/WebLLM、NVIDIA Jetson, correspondant à leur cas d'utilisation
- nota 2026 année WebGPU cover gap: Firefox Android still in pursuach, ainsi que Safari iOS 26 已落地──
- Pour chaque objectif sélectionné format:ANE du Core ML INT4 + FP16 √ QNN de l'hexagon INT8/INT4 √ Browser WebGPU Q4 √ Jetson Thor NVFP4 √

## 问题背景 (le problème)

客户要一个端侧聊天机器人:语音优先、默认保护隐私、支持离线──在MacBook Pro M3 Max 上,Llama 3.1 8B Q4 约55 tok/s,可接受;iPhone 16 Pro 上同模型仅3 tok/s,无法接受;Snapdragon 8 Gen 3 中端 Android 上为7 tok/s;Chrome Android v121+ 网络GPU浏览器中,根据设备为4-8 tok/s──

La différence de débit n'est pas un problème de transfert, mais de la largeur de la différence, du format quantifié et de l'espace utilisateur.

## 核心概念 (Le concept)

### La bande passante est le vrai plafond)

解码每生成一个词元,都读取完整权重──7B Q4 模型为3.5 GB,以50 GB/s 读取需要70 ms,理论上限约14 tok/s;高端移动DRAM 90 GB/s 时,上限约25 tok/s──在这个限制下,增加计算能力也无济于事──

Centre de données HBM3 以 3 TB/s 读取 同样 3.5 GB seulement besoin de 1,2 ms, limite supérieure 830 tok/s──模型与权重相同,内存子系统不同──

### Le moteur neural d'Apple (M4 / A18)

- La mémoire unifiée permet à la CPU et à l'ANE de collaborer avec la pile, sans copie ou distribution.
- 通过Core ML与编译后的 `.mlmodel`模型访问, ou via PyTorch Utiliser des Shaders de performance métallique(MPS)。
- Lamma.cpp Metal 后端 utiliser MPS, plutôt que directement utiliser ANE;原生 ANE 需要 Core ML 转换。
- 2026 应用最佳实践路径:Core ML,INT4 权重 + FP16 激活──

### Qualcomm Hexagon (Snapdragon X Elite / 8 Gen 4)

- Maximum 45 TOPS, intégré dans le SoC avec CPU, GPU, mais indépendant du domaine de mémoire.
- QNN(Qualcomm Neural Network)SDK et AI Hub 提供 PyTorch/ONNX 转换──
- Le centre d'intelligence artificielle va fournir des livraisons de première classe.

### Intel / AMD NPU(Lunar Lake、Ryzen AI 300)

- 40-50 TOPS── le logiciel est en retard chez Apple/Qualcomm, OpenVINO est en cours de mise à niveau, mais encore très peu de monde──
- Le plus adapté aux applications de Windows ARM, il est également possible de fournir une expérience prioritaire sur le bureau d' AMD/Intel.

### L'utilisation de l'appareil

- À travers WebGPU  calculée des couleurs dans le modèle de fonctionnement du navigateur, sans installation.
- M3 Max 上 Llama 3.1 8B Q4 约41 tok/s, soit environ 70-80% de la même puissance de l'arrière-plan.
- WebLLM a 17,6k GitHub 星标, fournit OpenAI 兼容 JS API, adopter Apache 2.0
- 2026: Chrome Android v121+ 、 officiellement disponible Safari iOS 26, Firefox Android  encore en cours de mise en œuvre;

### NVIDIA Jetson Famille

- Orin Nano Super 8GB 可容纳 Llama 3.2 3B、Phi-3,词元速度良好──
- AGX Orin 通过 vLLM 运行 gpt-oss-20b, environ 40 tok/s
- Thor / T4000(JetPack 7.1) est deux fois plus performant que l'Aggx Orin, avec EAGLE-3 et NVFP4[2].
- TensorRT Edge-LLM(2026) support EAGLE-3 推测解码、NVFP4 权重、分块预填充,将数据中心优化移至边缘──

### Chaque objectif est sélectionné quantitatively (en fonction de la quantité de l'objectif)

| 目标 | 格式 | 说明 |
|--------|--------|-------|
| Apple ANE | INT4 权重 + FP16 激活 | Core ML 转换路径 |
| Qualcomm Hexagon | QNN INT8 / INT4 | AI Hub 转换器 |
| WebGPU / WebLLM | Q4 MLC (q4f16_1) | 使用 `mlc_llm convert_weight` 加编译后的 `.wasm`，不支持 GGUF |
| Jetson Orin Nano | Q4 GGUF 或 TRT-LLM INT4 | 受内存带宽限制 |
| Jetson AGX / Thor | NVFP4 + FP8 KV | Edge-LLM 路径 |

### 边缘长上下文陷(Le piège du long contexte sur le bord)

La mise en service de l'opération est basée sur la fonction de centre de données de Llama 3.1 de 128K. La mise en service de l'opération est basée sur la fonction de centre de données de 8 GB de RAM sur le téléphone, de 4 GB de modèle, de 32K de mots, de 2 GB de KV de stockage et de système d'exploitation.

### 语音是最具吸引力的应用(La voix est l'application tueur)

语音智能体对延迟敏感,首词元要求 < 500 ms。本地推理完全消除网络延迟,结结合语音转文字,例如能在边缘运行的Whisper Turbo 变体,就形成生产质量的语音循环──

### 应记住的数值 (Les nombres que vous devez vous rappeler)

- Apple M4 / A18 ANE:38 TOPS
- Qualcomm Hexagon SD X Elite: 45 sur le dessus
- Le WebLLM M3 Max:Llama 3.1 8B Q4 约 41 tok/s
- AGX Orin: par le biais de la VLLM 运行 gpt-oss-20b 约 40 tok/s
- Différence entre le centre de données et le bord de bord: 30 à 50 fois.
- WebGPU 移动覆盖约70-75%,Firefox Android 落后──

```figure
edge-bandwidth-pipe
```

## 实际应用(Utilisez-le)

`code/main.py`Selon la formule de limite de largeur calculée par les objectifs de chaque côté, la théorie de la résolution de la capacité de débit supérieure, comparée à la base de données, indique où est la largeur et non la construction de la bouteille de calcul.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-edge-target-picker.md` Selon le modèle et le budget de stockage, le format et le flux de transfert sont sélectionnés.

## 练习(Les exercices)

1. 运行  référencement`code/main.py` Snapdragon 8 Gen 3 带宽约77GB/s,计算7B Q4 解码上限,与实测 6-8 tok/s比较,运行时效率如何?
2. Android WebGPU  nécessite Chrome v121+。 pour le vieux programme de retour de conception du navigateur, en utilisant le même service de l'API OpenAI 兼容。
3. Quelle sorte de modèle/configuration permet à l'iPhone 16 de garder une mémoire active inférieure à 4 Go ?
4. Jetson AGX Orin 运行 gpt-oss-20b 为40 tok/s,Jetson Nano seulement peut mettre 3B──产品同时支持两者,如何统一推理?
5. 论证WebLLM dans le 2026 année de production déjà disponible, citation couverture 性能与Firefox Android 缺口

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [2026 年端侧 LLM 现状](https://v-chandra.github.io/on-device-llms/)Le modèle et la base
- [NVIDIA Jetson 边缘 AI](https://developer.nvidia.com/blog/getting-started-with-edge-ai-on-nvidia-jetson-llms-vlms-and-foundation-models-for-robotics/):Orin / AGX / Thor。
- [NVIDIA TensorRT Edge-LLM 介绍](https://developer.nvidia.com/blog/accelerating-llm-and-vlm-inference-for-automotive-and-robotics-with-nvidia-tensorrt-edge-llm/):2026 annonce de transplantation de l'enfant
- [WebLLM 论文（arXiv:2412.15803）](https://arxiv.org/html/2412.15803v2): conception et mise en œuvre
- [Apple Core ML 文档](https://developer.apple.com/documentation/coreml)Une vie de transition.
- [Qualcomm AI Hub 模型平台](https://aihub.qualcomm.com/): pour modèle de transformation en hexagone
