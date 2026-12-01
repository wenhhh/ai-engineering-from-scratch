# Evidence: cheatsheets/edge-inference.md

缩写: E12 = phases/17-infrastructure-and-production/12-edge-inference. CV15 = phases/04-computer-vision/15-real-time-edge. Q11 = phases/10-llms-from-scratch/11-quantization.

## 四类边缘目标横向对比 (comparison)
- 峰值算力：ANE 38 TOPS、Hexagon 45 TOPS、WebGPU 免安装、Jetson 系列: E12/docs/en.md:33, 39-40, 51, 58-60
- 内存架构：统一内存零拷贝、独立内存域、浏览器损耗约 25%、Nano 受限于带宽: E12/docs/en.md:33, 40, E12/code/main.py:29, E12/docs/en.md:70
- 接入方式：Core ML 或 MPS、QNN SDK 与 AI Hub、WebGPU 计算着色器、vLLM 与 TensorRT Edge-LLM: E12/docs/en.md:34, 41, 51, 59, 61
- 量化格式：INT4 + FP16、QNN INT8/INT4、Q4 MLC q4f16_1、Q4 GGUF / TRT-LLM INT4 / NVFP4: E12/docs/en.md:67-71
- 实测速度：A18 8、8 Gen 3 7、WebGPU M3 Max 41、AGX Orin ~40 gpt-oss-20b: E12/code/main.py:26, 27, 29, E12/docs/en.md:59
- 主要限制：原生 ANE 需 Core ML、从 PyTorch/ONNX 转换、覆盖率 ~70-75%、Nano 适配 3B: E12/docs/en.md:35, 41, 54, 58

## 各平台适用场景 (concepts)
- iOS 使用 Core ML INT4 + FP16: E12/docs/en.md:36
- Hexagon 使用 QNN / AI Hub 与 Windows ARM 笔记本: E12/docs/en.md:41, E12/code/main.py:28
- WebGPU 免安装，服务端兜底兼容 OpenAI API: E12/docs/en.md:51, 105
- Orin Nano Super 8GB 运行 Llama 3.2 3B 与 Phi-3: E12/docs/en.md:58
- AGX / Thor 使用 NVFP4 + FP8 KV 与 EAGLE-3: E12/docs/en.md:60, 71
- GGUF Q4_K_M 适用于 CPU 与 Apple Silicon: Q11/docs/en.md:163, 181
- GPTQ/AWQ 适用于 CUDA/ROCm GPU 推理: Q11/docs/en.md:175-180

## 解码速度上限 (annotated-code)
- ceiling 函数: E12/code/main.py:34-36
- model_gb 4.7 对应 Llama 3.1 8B Q4: E12/code/main.py:46-47
- Target 行涵盖 A18、8 Gen 3、WebGPU M3 Max、AGX Orin: E12/code/main.py:26, 27, 29, 23

## 带宽计算规律 (concepts)
- 解码阶段每个 Token 读取全量权重: E12/docs/en.md:27
- 3.5 GB 在 50 GB/s 下 70 ms 即 ~14 tok/s: E12/docs/en.md:27
- 90 GB/s 约 ~25 tok/s: E12/docs/en.md:27
- HBM3 3 TB/s 耗时 1.2 ms，上限 830 tok/s: E12/docs/en.md:29
- 30-50 倍带宽差距: E12/docs/en.md:3, 87
- 8 GB 手机运行 4 GB 模型加 32K 2 GB KV 会 OOM: E12/docs/en.md:75
- 未用 Q4 KV 时保持 4K-8K: E12/docs/en.md:75

## 量化格式对比（Llama 3 70B） (comparison)
- 体积行 140GB、70GB、35GB、40GB: Q11/docs/en.md:202-206
- 困惑度行 3.12、3.14、4.18、4.25: Q11/docs/en.md:202-206
- MMLU 行 79.5、79.3、78.1、77.9: Q11/docs/en.md:202-206
- 吞吐量行 A100 上 38、55、75，CPU 上 28: Q11/docs/en.md:202-206
- 适用场景：FP8 用于 H100 Q11/docs/en.md:71, 212. AWQ/GPTQ 用于 GPU Q11/docs/en.md:179-180. GGUF 用于 CPU 与 Metal Q11/docs/en.md:171, 181

## 量化与反量化 (annotated-code)
- scale / 127 与 clamp round -128 127: Q11/docs/en.md:100-101
- reconstructed = quantized * scale，误差不超 scale / 2: Q11/docs/en.md:95, 104
- zero_point 非对称量化用于 ReLU: Q11/docs/en.md:108

## 常用任务 (task-table)
- code/main.py 解码上限: E12/docs/en.md:96
- measure_latency(model, input_shape, device="cpu", warmup=10, iters=50): CV15/docs/en.md:117
- 前后调用 torch.cuda.synchronize(): CV15/docs/en.md:55
- model.qconfig = tq.get_default_qconfig(backend): CV15/docs/en.md:186
- torch.onnx.export 与 opset_version=17: CV15/docs/en.md:202, 209, 214
- GPTQConfig(bits=4, group_size=128): Q11/docs/en.md:783
- llama-quantize Q4_K_M: Q11/docs/en.md:829
- mlc_llm convert_weight 加编译好的 .wasm: E12/docs/en.md:69

## 视觉模型部署路径 (flow)
- 3M 以下选 MobileNetV3-Small，3-10M 选 EfficientNet-Lite-B0: CV15/docs/en.md:97-98
- 预热 5-10 次，固定输入尺寸: CV15/docs/en.md:54, 56
- 静态 INT8 PTQ 精度损失 < 1%: CV15/docs/en.md:13, 74
- ONNX 导出用 dynamic_axes 支持任意批大小: CV15/docs/en.md:91, 214
- Jetson 用 TensorRT、iOS 用 Core ML、Android 用 TFLite: CV15/docs/en.md:238-239
- 依据实测数据表做部署决策: CV15/docs/en.md:48

## 故障排查 (troubleshooting)
- iPhone 16 Pro 3 tok/s 源于带宽差距: E12/docs/en.md:19, 21
- 32K 下 2 GB KV 导致 OOM，保留 4K-8K 或 Q4 KV: E12/docs/en.md:75
- WebLLM 不支持 GGUF，改用 q4f16_1: E12/docs/en.md:69
- llama.cpp Metal 走 MPS 而非 ANE: E12/docs/en.md:35
- Android 需 Chrome v121+，否则回退服务端: E12/docs/en.md:54, 105
- 冷缓存与 JIT 影响首测，先预热 5-10 次: CV15/docs/en.md:54
- 朴素 INT4 舍入误差累积，改用带校准的 GPTQ/AWQ: Q11/docs/en.md:144
- 困惑度增量 > 2.0 异常，优秀值 < 0.5: Q11/docs/en.md:192

## 格式术语表 (glossary)
- BF16 8 位指数 7 位尾数，FP32 范围: Q11/docs/en.md:49, 865
- FP8 E4M3 用于推理: Q11/docs/en.md:51
- FP8 E5M2 用于训练: Q11/docs/en.md:51
- INT8 含 -128 到 127 共 256 个值及缩放因子: Q11/docs/en.md:53
- INT4 16 级量化，需 GPTQ/AWQ: Q11/docs/en.md:55, 868
- GGUF 为 llama.cpp 混合精度格式: Q11/docs/en.md:163
- PTQ 使用 128-1024 条校准样本: Q11/docs/en.md:154
- QAT 伪量化更适合 INT4/INT2: Q11/docs/en.md:146

## 问答 (qa)
- 边缘解码受内存带宽限制: E12/docs/en.md:3, 62 (E12/code/main.py:62)
- WebLLM 约为原生的 70-80%: E12/docs/en.md:52
- 搜索用 FLOPs，部署看实测延迟: CV15/docs/en.md:62
- 静态 PTQ 5% 投入换取 95% 收益: CV15/docs/en.md:74
- H100 上 FP8 提速 30-50%，损失 < 0.1%: Q11/docs/en.md:212
