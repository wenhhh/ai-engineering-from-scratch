# 边缘推理(Edge Inference):Apple Neural Engine、Qualcomm Hexagon、WebGPU/WebLLM、Jetson

> 边缘的核心约束是内存带宽,而非计算. 移动DRAM为 50-90 GB/s,数据中心HBM3 超过2-3 TB/s,相差 30-50倍. 解码受内存带宽限制,因此差距具有决定性. 2026年格局分为四类:Apple M4/A18 Neural Engine 峰值 38 TOPS,统一内存免于CPUNPU 拷贝;Qualcomm Snapdragon Xunder Elite / 8 Gen 4 Hexagon 达到 45 TOLL;WebGPU + Web块M chạy trên M3 Max Llama 3.1 8B Q4 约 41 tok/s,为原生有70-80%,为 17.6k GitHub 标签 约 70-75% 移动覆盖 AG;OVIDOVNX 超级JetX  3G  3G  3G                                                                                                                                                         

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化带宽受限解码模拟器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 17 · 09（生产量化，Production Quantization）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释移动 LLM 推理为何受内存带宽限制,计算能力为何其次──
- 列出四类边缘目标:Apple ANE、Qualcomm Hexagon、WebGPU/WebLLM、NVIDIA Jetson, phù hợp với từng trường hợp sử dụng riêng rẽ。
- 指出 2026 năm WebGPU 覆盖缺口:Firefox Android 仍在追赶, cũng như Safari iOS 26 已落地──
- Đối với các mục tiêu chọn định dạng:Nue ML INT4 + FP16 của AANE,QNN INT8/INT4 của Hexagon, trình duyệt WebGPU Q4 của Jetson Thor, NVFP4 của AANE.

## 问题背景 (vấn đề)

客户需要一个端侧聊天机器人:语音优先、默认保护隐私、支持离线。 trên MacBook Pro M3 Max 上,Llama 3.1 8B Q4 约 55 tok/s,可接受;iPhone 16 Pro 上同模型仅3 tok/s,无法接受;Snapdragon 8 Gen 3 中端 Android 上为7 tok/s;Chrome Android v121+ trên WebGPU 浏览器, tùy thuộc vào thiết bị,为4-8 tok/s──

Sự khác biệt dung lượng không phải là vấn đề chuyển giao, mà là vấn đề về khoảng cách rộng, định lượng hình dạng và không gian người dùng không thể truy cập NPU 共同作用.

## 核心概念 (Phái niệm)

### 带宽才是真正上限 (Bandwidth là trần)

解码每生成一个词元,都读取完整权重──7B Q4 模型为3.5 GB,以50 GB/s 读取需要70 ms,理论上限约14 tok/s;高端移动DRAM 90 GB/s 时,上限约25 tok/s──在这个限制下,增加计算能力也无济于事──

Data center HBM3 以 3 TB/s 读取同样 3.5 GB chỉ cần 1,2 ms, tối đa 830 tok/s──模型与权重相同,内存子系统不同──

### Apple Neural Engine (M4 / A18)

- 最高 38 TOPS,统一内存(Unified memory) để CPU và ANE cùng sử dụng, không có bản sao
- 通过Core ML 与编译后的 `.mlmodel`模型访问, hoặc thông qua PyTorch sử dụng Metal Performance Shaders(MPS)。
- llama.cpp Metal 后端 sử dụng MPS,而非直接使用 ANE;原生 ANE 需要 Core ML 转换。
- 2026 年 iOS 应用最佳实践路径:Core ML,INT4 权重 + FP16 激活──

### Qualcomm Hexagon(Snapdragon X Elite / 8 Gen 4)

- Tối đa 45 TOPS, được tích hợp trong SoC với CPU, GPU, nhưng trong bộ nhớ độc lập.
- QNN(Qualcomm Neural Network)SDK và AI Hub 提供 PyTorch/ONNX 转换。
- AI Hub sẽ chat 模板 Llama 3.2 Phi 3 như một thứ hàng đầu cung cấp.

### Intel / AMD NPU(Lunar Lake、Ryzen AI 300)

- 40-50 TOPS── phần mềm bị Apple/Qualcomm, OpenVINO đang cải tiến, nhưng vẫn còn rất nhiều người──
- Ứng dụng trợ lý hỗ trợ Windows ARM  tối ưu nhất, cũng có thể được sử dụng trên máy tính để làm việc của AMD/Intel

### WebGPU + WebLLM

- Thông qua WebGPU  tính toán 色器在浏览器运行模型,无需安装──
- M3 Max 上 Llama 3.1 8B Q4 约 41 tok/s,约为相同后端原生性能的 70-80%──
- WebLLM có 17.6k GitHub 星标, cung cấp OpenAI 兼容 JS API, áp dụng Apache 2.0
- 2026 năm phủ sóng:Chrome Android v121+、 Safari có sẵn chính thức iOS 26, Firefox Android  vẫn đang theo đuổi; tổng phủ di động khoảng 70-75%。

### NVIDIA Jetson gia đình

- Orin Nano Super 8GB 可容纳 Llama 3.2 3B、Phi-3,词元速度良好──
- AGX Orin 通过 vLLM 运行 gpt-oss-20b, khoảng 40 tok/s
- Thor / T4000(JetPack 7.1) hiệu suất là hai lần của AGX Orin, hỗ trợ EAGLE-3 và NVFP4。
- TensorRT Edge-LLM(2026) hỗ trợ EAGLE-3 推测解码、NVFP4 权重、分块预填充,将数据中心优化移至边缘──

### 各目标的量化选择 (Phác chọn số lượng cho mỗi mục tiêu)

| 目标 | 格式 | 说明 |
|--------|--------|-------|
| Apple ANE | INT4 权重 + FP16 激活 | Core ML 转换路径 |
| Qualcomm Hexagon | QNN INT8 / INT4 | AI Hub 转换器 |
| WebGPU / WebLLM | Q4 MLC (q4f16_1) | 使用 `mlc_llm convert_weight` 加编译后的 `.wasm`，不支持 GGUF |
| Jetson Orin Nano | Q4 GGUF 或 TRT-LLM INT4 | 受内存带宽限制 |
| Jetson AGX / Thor | NVFP4 + FP8 KV | Edge-LLM 路径 |

### 边缘长上下文陷(Thạm bẫy ngữ cảnh dài ở cạnh)

Llama 3.1 trên 128K trên đây là chức năng trung tâm dữ liệu. 8 GB RAM trên máy tính, 4 GB mô hình, 32K từ của 2 GB KV 缓存, hệ điều hành mở bán thêm vào trong một số lượng trong đó là thiếu nhớ.

### 语音是最具吸引力的应用 (Lời nói là ứng dụng sát thủ)

语音智能体对延迟敏感,首词元要求 <500 ms。本地推理完全消除网络延迟,结合语音转文字,例如能在边缘运行的语 Turbo 变体,就形成生产质量的语音循环。

### 应记住的数值(Các con số bạn nên nhớ)

- Apple M4 / A18 ANE:38 TOPS
- Qualcomm Hexagon SD X Elite:45 TOPS
- WebLLM M3 Max:Llama 3.1 8B Q4 约 41 tok/s
- AGX Orin: Thông qua vLLM 运行 gpt-oss-20b 约 40 tok/s
- Data center và marginal带宽 khoảng cách 30-50 lần.
- WebGPU 移动覆盖约 70-75%,Firefox Android 落后──

```figure
edge-bandwidth-pipe
```

## 实际应用( Sử dụng nó)

`code/main.py`Theo phương thức giới hạn lãi suất tính toán các mục tiêu về các bên, các phương pháp giải mã về giới hạn dung lượng trên, so sánh với thực nghiệm cơ sở, chỉ ra rằng đó là lãi suất chứ không phải là một khối lượng cấu tạo tính toán.

## 交付成果(Ship It)

本课产 出 `outputs/skill-edge-target-picker.md` Theo nền tảng ((iOS/Android/browser/Jetson) 模型及延迟和内存预算, chọn định lượng định dạng và chuyển đổi流水线。

## 练习(Các bài tập)

1. 运行 `code/main.py` Snapdragon 8 Gen 3 带宽约77 GB/s,计算 7B Q4 解码上限,与实测 6-8 tok/s比较,运行时效率如何?
2. Android WebGPU  yêu cầu Chrome v121+。 cho thiết kế trình duyệt cũ trở lại, sử dụng cùng một OpenAI 兼容 API của các thiết bị dịch vụ。
3.  iOS ứng dụng cần 4K 上下文流式响应── loại mô hình/quản bộ nào có thể làm cho iPhone 16 có bộ nhớ hoạt động dưới 4 GB?
4. Jetson AGX Orin 运行 gpt-oss-20b 为40 tok/s,Jetson Nano chỉ có thể bỏ 3B──产品同时支持两者,如何统一推理?
5. 论证WebLLM trong năm 2026 có sản xuất sẵn sàng, trích dẫn tỷ lệ phủ sóng, hiệu suất và Firefox Android 缺口

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [2026 年端侧 LLM 现状](https://v-chandra.github.io/on-device-llms/):格局与基准──
- [NVIDIA Jetson 边缘 AI](https://developer.nvidia.com/blog/getting-started-with-edge-ai-on-nvidia-jetson-llms-vlms-and-foundation-models-for-robotics/):Orin / AGX / Thor。
- [NVIDIA TensorRT Edge-LLM 介绍](https://developer.nvidia.com/blog/accelerating-llm-and-vlm-inference-for-automotive-and-robotics-with-nvidia-tensorrt-edge-llm/):2026 年边缘移植公告──
- [WebLLM 论文（arXiv:2412.15803）](https://arxiv.org/html/2412.15803v2): thiết kế và cơ sở:
- [Apple Core ML 文档](https://developer.apple.com/documentation/coreml):ANE 原生转换──
- [Qualcomm AI Hub 模型平台](https://aihub.qualcomm.com/):为 Hexagon 预转换的模型──
