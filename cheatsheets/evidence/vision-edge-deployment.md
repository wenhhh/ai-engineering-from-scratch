# Evidence: cheatsheets/vision-edge-deployment.md

缩写: L15 = phases/04-computer-vision/15-real-time-edge, L16 = phases/04-computer-vision/16-vision-pipeline-capstone, L1712 = phases/17-infrastructure-and-production/12-edge-inference. d = docs/en.md, c = code/main.py, r = code/main.rs.

## 视觉服务流水线阶段 (architecture, 8 nodes, 7 edges)
- HTTP 请求与图像字节: L16/d:31
- 解码与预处理: L16/d:31
- 检测器（YOLO / Mask R-CNN）: L16/d:32
- 逐个检测框裁剪与缩放: L16/d:33
- 分类器（ConvNeXt-Tiny）: L16/d:34
- 聚合检测框与类别: L16/d:35
- Pydantic 校验: L16/d:36
- JSON 响应: L16/d:37
- 七阶段顺序执行: L16/d:31-37, 46

## 代码中的任务函数 (task-table, 8 rows)
- measure_latency(model, input_shape, ...): L15/c:6, L15/d:117
- parameter_count(model): L15/c:32
- flops_estimate(model, input_shape): L15/c:36
- quantise_ptq(model, calibration_loader, backend="x86"): L15/d:183
- export_onnx(model, sample_input, path="model.onnx"): L15/d:200
- compare_backbones(resolution=160) 对比四个候选网络: L15/c:64-73, 95
- pipe.run(img, image_id="demo"): L16/c:200
- benchmark(pipe, num_runs=10): L16/c:206

## 正确测量延迟 (annotated-code, 11 lines)
- model.to(device).eval(): L15/c:7
- torch.no_grad 与预热循环: L15/c:9-11
- 代码中 warmup=5，文档中 warmup=10: L15/c:6, L15/d:117
- CUDA 上同步 torch.cuda.synchronize: L15/c:12-21
- time.perf_counter 转毫秒: L15/c:18-22
- times.sort 算 p50 与 p95: L15/c:23-26
- 汇报分位数而非仅平均值: L15/d:143

## 量化与导出 ONNX (annotated-code, 11 lines)
- import torch.ao.quantization as tq: L15/d:184
- model.qconfig = tq.get_default_qconfig(backend) 且 backend="x86": L15/d:183, 186
- tq.prepare(model, inplace=True) 插入观测器: L15/d:187, 195
- 真实数据校准循环: L15/d:188-190, L15/d:195
- tq.convert(model, inplace=True) 融合并量化: L15/d:191, 195
- torch.onnx.export 的 input_names、output_names、dynamic_axes: L15/d:202-208
- dynamic_axes 支持任意批大小: L15/d:214
- opset_version=17 为 2026 年稳妥默认值: L15/d:209, 214

## 部署与运行命令 (command-table, 6 rows)
- uvicorn main:app --host 0.0.0.0 --port 8000: L16/d:268
- curl -F 'file=@dog.jpg' http://localhost:8000/detect: L16/d:268
- rustc --edition 2021 -O code/main.rs: L15/r:9
- code/main.py 计算各目标设备解码上限: L1712/d:96
- trtexec（TensorRT）独立 CLI 测试: L15/d:241
- benchmark_app（OpenVINO）独立 CLI 测试: L15/d:241

## 性能测量纪律 (flow, 6 steps)
1. 预热 5–10 次空转前向: L15/d:54
2. 前后调用 torch.cuda.synchronize(): L15/d:55
3. 固定输入尺寸（224x224 非 512x512）: L15/d:56
4. 使用 time.perf_counter(): L15/d:143
5. 报 p50、p95、p99，均值掩盖长尾: L15/d:44, 143
6. FLOPs 用于搜索，实测延迟用于部署决策: L15/d:62

## 默认值与关键数字 (defaults, 8 rows)
- opset_version 17: L15/d:209, 214
- 文档 warmup=10, iters=50，代码 5 与 20: L15/d:117, L15/c:6
- 文档 min_crop 32，代码 16，跳过小框: L16/d:139, L16/c:71, L16/d:84
- 文档裁剪缩放 224，代码 64: L16/d:192, L16/c:128
- backend x86: L15/d:183
- 微批窗口 20ms: L16/d:92
- INT8 精度损失 0.1–1 个百分点: L15/d:66
- CPU 检测 300–500 ms，预处理 ~3 ms: L16/d:309

## 边缘硬件与部署格式 (concepts, 6 bullets)
- Apple ANE 38 TOPS、统一内存、INT4+FP16、Core ML: L1712/d:33, 36, 67
- Qualcomm Hexagon 45 TOPS、QNN INT8/INT4、AI Hub: L1712/d:40, 68
- WebGPU / WebLLM Q4 MLC（q4f16_1）、mlc_llm convert_weight、不支持 GGUF: L1712/d:69
- Jetson Orin Nano Q4 GGUF 或 TRT-LLM INT4 内存受限: L1712/d:70
- Jetson AGX / Thor NVFP4 + FP8 KV Edge-LLM: L1712/d:71
- PyTorch 转 ONNX 再选运行时: L15/d:91, 237-239

## 内存带宽决定解码上限 (concepts, 7 bullets)
- 上限 = 带宽 / 模型大小，每词元读全部权重: L1712/d:27, L1712/c:34-36
- 3.5 GB @ 50 GB/s 耗时 70 ms，约 14 tok/s: L1712/d:27
- HBM3 3 TB/s 仅 1.2 ms，830 tok/s: L1712/d:29
- 30–50 倍带宽鸿沟: L1712/d:87
- 8 GB 内存跑 4 GB 模型 + 32K 上下文 2 GB KV 会 OOM，限 4K–8K: L1712/d:75
- 卷积 FLOPs 2 * c_in * c_out * kh * kw * h * w: L15/d:160
- INT8 体积带宽降 4x，算力降 2–4x: L15/d:66

## 故障排查 (troubleshooting, 8 rows)
- 冷缓存与 JIT，预热 5–10 次: L15/d:54
- 未同步只测到内核派发: L15/d:55
- (cx, cy, w, h) 在边界处校验失败导致空裁剪: L16/d:68
- 越界检测框须钳位: L16/d:83
- 损坏上传返回带错误码的 400 而非 500: L16/d:85
- 启动时加载模型，否则首请求失败: L16/d:86
- 手机长上下文 OOM，保持 4K–8K: L1712/d:75
- PTQ 掉点过大改用带标注数据 QAT: L15/d:72, 74

## 术语缩写 (glossary, 7 bullets)
- PTQ 词条: L15/d:263
- QAT 词条: L15/d:264
- ONNX 词条: L15/d:265
- FLOPs 词条: L15/d:261
- ANE 词条: L1712/d:114
- QNN 词条: L1712/d:123
- 统一内存词条: L1712/d:120

## 常见问答 (qa, 5 bullets)
- < 3M 参数选 MobileNetV3-Small 全平台可编译: L15/d:97
- 10–20M 选 ConvNeXt-Tiny 对 CPU 友好: L15/d:99
- 更多 FLOPs 可能更快（深度卷积 vs 7x7）: L15/d:60
- 预处理与占 GPU 70%–90% 的检测器是耗时主力: L16/d:74-75
- 解码受限于内存带宽，算力次要: L1712/d:12, 3

## 实践提示 (tips, 5 bullets)
- 无特殊理由一律量化至 INT8: L15/d:103
- 表中每格必须在目标设备实测: L15/d:48
- 响应中记录模型名与权重哈希: L16/d:315
- 每请求 Trace ID 记录各阶段耗时: L16/d:316
- 分类器超时降级返回无分类检测结果: L16/d:317
