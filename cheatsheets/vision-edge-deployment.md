---
id: vision-edge-deployment
title: 视觉流水线与边缘端部署
code: VP
subtitle: 实测延迟、量化压缩、导出 ONNX 并部署视觉推理服务；按显存带宽评估边缘端 LLM 解码上限。
hue: 25
sources: phases/04-computer-vision/15-real-time-edge, phases/04-computer-vision/16-vision-pipeline-capstone, phases/17-infrastructure-and-production/12-edge-inference
source_hash: 2cdc42571799239e
---

## 视觉服务流水线阶段
type: architecture
from: phases/04-computer-vision/16-vision-pipeline-capstone/docs/en.md

```arch
node | req | 1,1 | HTTP 请求 | 图像字节流 | client
node | load | 2,1 | 解码 | 预处理 | process
node | det | 3,1 | 检测器 | YOLO/Mask R-CNN | gpu
node | crop | 4,1 | 裁剪缩放 | 逐个检测框 | process
node | cls | 4,2 | 分类器 | ConvNeXt-Tiny | gpu
node | agg | 3,2 | 聚合 | 检测框与类别 | process
node | schema | 2,2 | Pydantic | 格式校验 | process
node | resp | 1,2 | JSON 响应 | | client
edge | req | load |
edge | load | det |
edge | det | crop |
edge | crop | cls |
edge | cls | agg |
edge | agg | schema |
edge | schema | resp |
```

## 代码中的任务函数
type: task-table
from: phases/04-computer-vision/15-real-time-edge/docs/en.md, phases/04-computer-vision/15-real-time-edge/code/main.py, phases/04-computer-vision/16-vision-pipeline-capstone/code/main.py

| 任务 | 代码 |
|---|---|
| 测算延迟分位数 | `measure_latency(model, input_shape)` |
| 统计模型参数总量 | `parameter_count(model)` |
| 估算模型 FLOPs 计算量 | `flops_estimate(model, input_shape)` |
| INT8 静态训练后量化 | `quantise_ptq(model, calibration_loader)` |
| 导出 ONNX 计算图 | `export_onnx(model, sample_input)` |
| 横向对比 4 种骨干网络 | `compare_backbones(resolution=160)` |
| 运行端到端视觉流水线 | `pipe.run(img, image_id="demo")` |
| 逐阶段耗时基准测试 | `benchmark(pipe, num_runs=10)` |

## 正确测量延迟
type: annotated-code
lang: python
from: phases/04-computer-vision/15-real-time-edge/code/main.py, phases/04-computer-vision/15-real-time-edge/docs/en.md

```python
model = model.to(device).eval()
with torch.no_grad():
    for _ in range(warmup):                 # 代码中用 5 次，文档中推荐 10 次
        model(x)
    torch.cuda.synchronize()                # 仅在 CUDA 上计时前后各同步一次
    t0 = time.perf_counter()
    model(x)
    times.append((time.perf_counter() - t0) * 1000)  # 换算为毫秒
times.sort()
p50 = times[len(times) // 2]
p95 = times[int(len(times) * 0.95)]         # 务必汇报分位数，切勿只看平均值
```

## 量化与导出 ONNX
type: annotated-code
lang: python
from: phases/04-computer-vision/15-real-time-edge/docs/en.md

```python
import torch.ao.quantization as tq
model.qconfig = tq.get_default_qconfig(backend)  # 例如 backend="x86"
tq.prepare(model, inplace=True)                  # 插入激活统计观测器
for x, _ in calibration_loader:
    model(x)                                     # 使用真实代表性数据校准
tq.convert(model, inplace=True)                  # 融合算子并转换为量化权重
torch.onnx.export(model, sample_input, path,
    input_names=["input"], output_names=["output"],
    dynamic_axes={"input": {0: "batch"}, "output": {0: "batch"}},  # 支持任意批大小
    opset_version=17)                            # 2026 年稳妥的默认算子集版本
```

## 部署与运行命令
type: command-table
from: phases/04-computer-vision/16-vision-pipeline-capstone/docs/en.md, phases/04-computer-vision/15-real-time-edge/docs/en.md, phases/04-computer-vision/15-real-time-edge/code/main.rs, phases/17-infrastructure-and-production/12-edge-inference/docs/en.md

| 命令或工具 | 作用 |
|---|---|
| `uvicorn main:app --host 0.0.0.0 --port 8000` | 启动 FastAPI 视觉服务 |
| `curl -F 'file=@dog.jpg' http://localhost:8000/detect` | 上传单张图片调用检测接口 |
| `rustc --edition 2021 -O code/main.rs` | 编译 Rust 边缘端基准测试程序 |
| `code/main.py`（第 17.12 课） | 打印各边缘硬件平台的解码速度上限 |
| `trtexec` | 独立运行 TensorRT CLI 测算吞吐与延迟 |
| `benchmark_app` | 独立运行 OpenVINO CLI 测算性能指标 |

## 性能测量纪律
type: flow
from: phases/04-computer-vision/15-real-time-edge/docs/en.md

1. **Warm up**: 先跑 5–10 次空转预热前向，结果全部丢弃不计。
2. **Synchronise**: 在计时块前后分别调用 `torch.cuda.synchronize()`。
3. **Fix input size**: 严格固定为生产分辨率；`224×224` 不能代表 `512×512`。
4. **Time**: 每次前向使用高精度 `time.perf_counter()` 计时。
5. **Report**: 汇报 p50、p95 与 p99；平均值会掩盖长尾抖动。
6. **Decide**: 架构搜索看 FLOPs，最终上线决策只看目标设备实测延迟。

## 默认值与关键数字
type: defaults
from: phases/04-computer-vision/15-real-time-edge/docs/en.md, phases/04-computer-vision/15-real-time-edge/code/main.py, phases/04-computer-vision/16-vision-pipeline-capstone/docs/en.md, phases/04-computer-vision/16-vision-pipeline-capstone/code/main.py

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `opset_version` | 17 | ONNX 导出默认算子集版本 |
| 延迟测算循环 | `warmup=10, iters=50` | 文档推荐值；演示代码用 5 与 20 |
| `min_crop` | 32 | 文档值（代码用 16）；更小框跳过分类器 |
| 裁剪缩放尺寸 | 224 | 文档值（代码用 64） |
| `backend` | x86 | PTQ 量化配置后端 |
| 微批处理时间窗 | 20 毫秒 | 攒够短窗口内的请求再合并推理 |
| INT8 精度损失 | 0.1-1 | 静态 PTQ 通常损失 0.1–1 个百分点 |
| CPU 各阶段耗时 | 300-500 毫秒 | 检测占主力，预处理仅约 3 ms |

## 边缘硬件与部署格式
type: concepts
from: phases/17-infrastructure-and-production/12-edge-inference/docs/en.md

- **Apple ANE**: 38 TOPS 算力、统一内存；经 Core ML 部署 INT4 权重 + FP16 激活。
- **Qualcomm Hexagon**: 45 TOPS 算力；通过 AI Hub 转换器部署 QNN INT8 / INT4。
- **WebGPU / WebLLM**: 用 `mlc_llm convert_weight` 导出 Q4 MLC（`q4f16_1`）；不支持 GGUF。
- **Jetson Orin Nano**: 支持 Q4 GGUF 或 TRT-LLM INT4，主要受内存带宽限制。
- **Jetson AGX / Thor**: 在 Edge-LLM 路径上支持 NVFP4 权重 + FP8 KV 缓存。
- **视觉运行时**: PyTorch 先导出 ONNX，再按平台选 ONNX Runtime、TensorRT、Core ML 或 TFLite。

## 内存带宽决定解码上限
type: concepts
from: phases/17-infrastructure-and-production/12-edge-inference/docs/en.md, phases/17-infrastructure-and-production/12-edge-inference/code/main.py, phases/04-computer-vision/15-real-time-edge/docs/en.md

- **理论上限**: $\text{tok/s} = \frac{\text{bandwidth (GB/s)}}{\text{model size (GB)}}$，每生成一词元都需读一遍全部权重。
- **手机端**: 3.5 GB 权重在 50 GB/s 带宽下耗时 70 ms，上限约 14 tok/s。
- **数据中心**: HBM3 3 TB/s 带宽仅需 1.2 ms 扫过 3.5 GB，上限达 830 tok/s。
- **带宽鸿沟**: 数据中心与边缘端内存带宽相差 30–50 倍。
- **手机上下文限制**: 8 GB 内存下 4 GB 模型加 32K 上下文的 2 GB KV 会 OOM，应限在 4K–8K。
- **卷积 FLOPs**: 单个卷积层为 $2 \, c_{in} \, c_{out} \, k_h \, k_w \, h \, w$。
- **INT8 收益**: 模型体积与内存带宽降至 1/4，计算量降至 1/2 至 1/4。

## 故障排查
type: troubleshooting
from: phases/04-computer-vision/15-real-time-edge/docs/en.md, phases/04-computer-vision/16-vision-pipeline-capstone/docs/en.md, phases/17-infrastructure-and-production/12-edge-inference/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 前几次计时异常偏慢 | 缓存冷启动与 JIT 即时编译 | 先空跑 5–10 次预热循环 |
| GPU 延迟数字小得离谱 | 仅测到了内核异步派发耗时 | 计时块前后加入设备同步调用 |
| 裁剪出来的子图全为空 | 检测框格式为 `(cx, cy, w, h)` | 用 Pydantic 校验并转为 `(x1, y1, x2, y2)` |
| 图像边缘目标裁剪报错 | 预测坐标越出图像边界 | 裁剪前先将坐标钳位到图像宽高内 |
| 上传损坏图片直接报 500 | 缺少图片解码异常捕获 | 捕获错误并返回带具名错误码的 400 |
| 服务上线后首个请求失败 | 模型采用懒加载到首请求才加载 | 改为在服务启动阶段完成模型预加载 |
| 长上下文导致手机端 OOM | 32K 词元 KV 缓存撑爆内存 | 将端侧上下文长度限制在 4K–8K |
| PTQ 量化后掉点过大 | 静态校准无法覆盖量化敏感层 | 改用带标注数据的量化感知训练（QAT） |

## 术语缩写
type: glossary
from: phases/04-computer-vision/15-real-time-edge/docs/en.md, phases/17-infrastructure-and-production/12-edge-inference/docs/en.md

- **PTQ**: 训练后量化（Post-Training Quantisation），无需重新训练直接量化模型。
- **QAT**: 量化感知训练（Quantisation-Aware Training），精度最高但需要标注数据微调。
- **ONNX**: 开放神经网络交换格式，几乎所有主流推理运行时均可直接读取。
- **FLOPs**: 单次前向传播的浮点运算次数，仅作计算量粗略参考指标。
- **ANE**: 苹果神经网络引擎（Apple Neural Engine），共享统一内存的端侧 NPU。
- **QNN**: 高通神经网络 SDK（Qualcomm Neural Network），用于调用 Hexagon NPU。
- **统一内存（Unified memory）**: CPU 与 NPU 共享同一物理内存，零拷贝开销。

## 常见问答
type: qa
from: phases/04-computer-vision/15-real-time-edge/docs/en.md, phases/04-computer-vision/16-vision-pipeline-capstone/docs/en.md, phases/17-infrastructure-and-production/12-edge-inference/docs/en.md

- **3M 参数以内选哪个视觉骨干？** 选 `MobileNetV3-Small`，几乎在所有端侧编译器都能顺畅导出。
- **10–20M 参数选哪个模型？** 选 `ConvNeXt-Tiny`，在 CPU 上同样非常友好。
- **为什么有时候 FLOPs 更多的模型反而跑得更快？** 常规大通道或特定核更容易打满硬件向量单元，而零碎深度可分离卷积或 7x7 大核可能受限。
- **视觉流水线的耗时主要花在哪里？** CPU 端花在图像预处理；GPU 端检测器占去 70%–90% 时间。
- **为什么端侧大模型解码总是很慢？** 解码受限于内存带宽，算力反而是次要矛盾。

## 实践提示
type: tips
from: phases/04-computer-vision/15-real-time-edge/docs/en.md, phases/04-computer-vision/16-vision-pipeline-capstone/docs/en.md

- 除非有明确理由，所有边缘端视觉模型一律默认做 INT8 量化。
- 性能表格里的每一格都必须在目标真实设备上实测，切勿用工作站代替。
- 在每次接口响应中记录模型名称与权重哈希。
- 为每个请求分配 Trace ID，并完整记录各个流水线阶段的耗时。
- 当分类器超时时，降级直接返回检测框结果而不返回分类标签。
