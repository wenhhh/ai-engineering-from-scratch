---
id: edge-inference
title: 边缘端推理目标平台
code: EI
subtitle: 选择边缘端目标与量化格式。涵盖带宽上限、量化格式、导出步骤与端侧实测。
hue: 262
sources: phases/17-infrastructure-and-production/12-edge-inference, phases/04-computer-vision/15-real-time-edge, phases/10-llms-from-scratch/11-quantization
source_hash: 111ba8a97e77fc49
---

## 四类边缘目标横向对比
type: comparison
span: 2
from: phases/17-infrastructure-and-production/12-edge-inference/docs/en.md, phases/17-infrastructure-and-production/12-edge-inference/code/main.py

| 维度 | Apple ANE | Qualcomm Hexagon | WebGPU / WebLLM | NVIDIA Jetson |
|---|---|---|---|---|
| 峰值算力 | 38 TOPS，M4 / A18 | 45 TOPS，X Elite / 8 Gen 4 | 浏览器 GPU，免安装 | Orin Nano Super、AGX Orin、Thor |
| 内存架构 | 统一内存，零拷贝 | 独立内存域 | 浏览器损耗约 25% | Nano 受限于内存带宽 |
| 接入方式 | Core ML 或 MPS | QNN SDK、AI Hub | WebGPU 计算着色器 | vLLM、TensorRT Edge-LLM |
| 量化格式 | INT4 权重 + FP16 激活 | QNN INT8 / INT4 | Q4 MLC (`q4f16_1`) | Q4 GGUF、TRT-LLM INT4、NVFP4 |
| 实测速度 | 估算 8 tok/s，A18 8B Q4 | 7 tok/s，8 Gen 3 8B Q4 | 约 41 tok/s，M3 Max 8B Q4 | 约 40 tok/s，AGX Orin gpt-oss-20b |
| 主要限制 | 原生 ANE 必须使用 Core ML | 需从 PyTorch 或 ONNX 转换 | 移动端覆盖率约 70-75% | Nano 仅适合 3B 级别模型 |

## 各平台适用场景
type: concepts
from: phases/17-infrastructure-and-production/12-edge-inference/docs/en.md, phases/10-llms-from-scratch/11-quantization/docs/en.md

- **Apple ANE**: iOS 应用。使用 Core ML 转换，采用 INT4 权重加 FP16 激活。
- **Qualcomm Hexagon**: 骁龙手机与 Windows ARM 笔记本。通过 QNN 或 AI Hub 转换。
- **WebGPU / WebLLM**: 免安装的浏览器应用。保留兼容 OpenAI API 的服务端兜底路径。
- **Jetson Orin Nano Super**: 在 8GB 显存上运行 Llama 3.2 3B 或 Phi-3。
- **Jetson AGX / Thor**: 运行更大模型，采用 NVFP4 加 FP8 KV 与 EAGLE-3。
- **GGUF Q4_K_M**: 适用于 CPU 与 Apple Silicon 笔记本。
- **GPTQ 或 AWQ INT4**: 适用于 CUDA 或 ROCm 的 GPU 推理。

## 解码速度上限
type: annotated-code
lang: python
from: phases/17-infrastructure-and-production/12-edge-inference/code/main.py

```python
def ceiling(target: Target, model_gb: float) -> float:
    seconds_per_token = model_gb / target.bandwidth_gb_s  # 每个 token 读取全部权重
    return 1 / seconds_per_token  # tok/s 理论上界
model_gb = 4.7  # Llama 3.1 8B Q4
Target("Apple A18 (iPhone 16)",   60,   8,  "phone with ANE")  # GB/s，实测 tok/s
Target("Snapdragon 8 Gen 3",      77,   7,  "mid/high Android")
Target("WebGPU on M3 Max",       400,  41,  "browser penalty ~25%")
Target("Jetson AGX Orin",        205,  45,  "edge-datacenter bridge")
```

## 带宽计算规律
type: concepts
from: phases/17-infrastructure-and-production/12-edge-inference/docs/en.md

- **核心规律**: 解码阶段每生成一个 Token 都要读取完整模型权重。
- **7B Q4 模型**: 约 3.5 GB。在 50 GB/s 下每 Token 耗时 70 ms，约 14 tok/s。
- **高端移动设备**: 90 GB/s 带宽约可达 25 tok/s。
- **3 TB/s 的 HBM3**: 每 Token 仅 1.2 ms，理论上界 830 tok/s。
- **带宽差距**: 数据中心与移动端 DRAM 相差 30-50 倍。
- **长上下文限制**: 8 GB 手机上 4 GB 模型加 2 GB 的 32K KV 缓存会直接 OOM。
- **边缘端上下文**: 若不启用 Q4 KV 缓存，建议控制在 4K-8K。

## 量化格式对比（Llama 3 70B）
type: comparison
from: phases/10-llms-from-scratch/11-quantization/docs/en.md

| 维度 | FP16 | FP8 | AWQ INT4 | GGUF Q4_K_M |
|---|---|---|---|---|
| 体积 | 140GB | 70GB | 35GB | 40GB |
| 困惑度 | 3.12 | 3.14 | 4.18 | 4.25 |
| MMLU | 79.5% | 79.3% | 78.1% | 77.9% |
| 吞吐量 | 38（A100） | 55（A100） | 75（A100） | 28（CPU） |
| 最适合 | 基准对照 | H100 部署 | GPU 推理 | CPU、Metal |

## 量化与反量化
type: annotated-code
lang: python
from: phases/10-llms-from-scratch/11-quantization/docs/en.md

```python
scale = max(abs(tensor)) / 127  # 对称 INT8 量化
quantized = clamp(round(tensor / scale), -128, 127)
reconstructed = quantized * scale  # 最大误差不超过 scale / 2
quantized = round(tensor / scale) + zero_point  # 非对称量化，适用于 ReLU 输出
```

## 常用任务
type: task-table
span: 2
from: phases/17-infrastructure-and-production/12-edge-inference/docs/en.md, phases/04-computer-vision/15-real-time-edge/docs/en.md, phases/04-computer-vision/15-real-time-edge/code/main.py, phases/10-llms-from-scratch/11-quantization/docs/en.md

| 任务 | 代码 |
|---|---|
| 边缘解码上限（第 12 课） | `code/main.py` |
| 设备端实测 p50/p95/p99 | `measure_latency(model, input_shape, device="cpu", warmup=10, iters=50)` |
| 准确计时 GPU 执行耗时 | 在计时块前后调用 `torch.cuda.synchronize()` |
| 静态 INT8 PTQ 配置 | `model.qconfig = tq.get_default_qconfig(backend)` |
| 导出为 ONNX | `torch.onnx.export(model, sample_input, path, opset_version=17)` |
| GPTQ INT4 量化 | `GPTQConfig(bits=4, group_size=128)` |
| GGUF Q4_K_M 量化 | `llama.cpp/build/bin/llama-quantize llama-8b-f16.gguf llama-8b-q4km.gguf Q4_K_M` |
| 转换 WebLLM 权重 | `mlc_llm convert_weight` 并配合编译好的 `.wasm` |

## 视觉模型部署路径
type: flow
from: phases/04-computer-vision/15-real-time-edge/docs/en.md

1. **选骨干网**: 3M 参数以下选 MobileNetV3-Small，3-10M 选 EfficientNet-Lite-B0。
2. **测基准**: 预热 5-10 次前向，固定为生产环境的输入分辨率。
3. **做量化**: 执行训练后静态 INT8 量化，核验精度损失低于 1%。
4. **导模型**: PyTorch 导出至 ONNX，用 `dynamic_axes` 支持任意批大小。
5. **选运行时**: Jetson 用 TensorRT，iOS 用 Core ML，Android 用 TFLite。
6. **做决策**: 基于设备端实测的模型、延迟、内存与精度表拍板选型。

## 故障排查
type: troubleshooting
from: phases/17-infrastructure-and-production/12-edge-inference/docs/en.md, phases/04-computer-vision/15-real-time-edge/docs/en.md, phases/10-llms-from-scratch/11-quantization/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| iPhone 16 Pro 上 8B Q4 仅 3 tok/s | 移动端内存带宽受限 | 换用更小模型或更低比特量化 |
| 手机端长上下文出现 OOM | 32K 的 KV 缓存占 2 GB | 将上下文限制在 4K-8K 或用 Q4 KV |
| WebLLM 拒绝加载 GGUF 文件 | 不支持 GGUF 格式 | 转换为 Q4 MLC (`q4f16_1`) |
| iOS 上 llama.cpp 未走 ANE | Metal 后端运行在 MPS 上 | 改用 Core ML 转换模型 |
| 旧版 Android 浏览器无 WebGPU | 需要 Chrome v121 及以上 | 降级回退到服务端 API |
| 首次推理延迟虚高 | 缓存未热且存在 JIT 编译 | 先空跑 5-10 次伪输入预热 |
| 朴素 INT4 输出乱码 | 舍入误差累积放大 | 使用带校准数据的 GPTQ 或 AWQ |
| 困惑度增量超过 2.0 | 量化配置有误 | 重新核查，优秀量化应低于 0.5 |

## 格式术语表
type: glossary
from: phases/10-llms-from-scratch/11-quantization/docs/en.md

- **BF16**: 8 位指数与 7 位尾数，数值范围与 FP32 一致。
- **FP8 E4M3**: 用于推理阶段的权重与激活表示。
- **FP8 E5M2**: 用于训练阶段的梯度，动态范围更大。
- **INT8**: -128 到 127 共 256 个离散值，需搭配缩放因子。
- **INT4**: 16 个离散级别，需用 GPTQ 或 AWQ 保障质量。
- **GGUF**: llama.cpp 使用的混合精度分层权重文件格式。
- **PTQ**: 训练后量化，通常使用 128-1024 条校准样本。
- **QAT**: 训练中引入伪量化，INT4 与 INT2 下效果更佳。

## 问答
type: qa
from: phases/17-infrastructure-and-production/12-edge-inference/docs/en.md, phases/04-computer-vision/15-real-time-edge/docs/en.md, phases/10-llms-from-scratch/11-quantization/docs/en.md

- **为什么边缘端算力反而是次要矛盾？** 解码阶段受限于内存带宽，带宽直接决定速度上限。
- **WebLLM 比原生运行慢多少？** 在同一硬件后端下约为原生速度的 70-80%。
- **选型看 FLOPs 还是看延迟？** 架构搜索看 FLOPs，真正部署必须看端侧实测延迟。
- **视觉模型用 PTQ 还是 QAT？** 静态 PTQ 只需 5% 的投入即可获得 95% 的收益。
- **FP8 量化安全吗？** 在 H100 上很安全，提速 30-50% 且质量损失不到 0.1%。
