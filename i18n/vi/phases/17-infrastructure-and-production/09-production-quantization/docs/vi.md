# 生产量化(Quantization sản xuất):AWQ、GPTQ、GGUF K-quants、FP8、MXFP4/NVFP4

>  định dạng không có câu trả lời chung, phụ thuộc vào phần cứng, động cơ dịch vụ và tải trọng làm việc. GGUF Q4_K_M hoặc Q5_K_M  thông qua llama.cpp 和 Ollama 主导 CPU và cạnh triển khai.  Trong vLLM cần cùng một mô hình cơ bản để mang theo nhiều LoRA , GPTQ chiếm ưu thế. AWQ phối hợp với Marlin-AWQ 内核, đạt khoảng 741 tok/s trên mô hình cấp 7B, và INT4 Pass@1 最好, là lựa chọn cố định của trung tâm dữ liệu năm 2026 FP8 trong Hopper, Ada, Blackwell vẫn là một phần mềm trung bình, gần như không bị tổn thất. NVFP4 và MXFP4 là Blackwell 微缩Microscaling) , so với các mô hình của các tập đoàn, cần phải kiểm tra thường xuyên VVQ: Chap dung dữ liệu: K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K2K3K3K3K3K3K3K3K3K3

**Type:** Learn
**Languages:** Python, TypeScript (标准库，不同格式的显存与吞吐量简化比较)
**Prerequisites:** 阶段 10 · 13（量化基础，Quantization foundations）、阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói về 6 hình thức sản xuất lượng hóa và các tình huống ưu thế năm 2026:
- 根据硬件(CPU/GPU、Hopper/Blackwell) 、引擎(vLLM、TRT-LLM、llama.cpp) 和负载(常规聊天、推理过程、多 LoRA) chọn格式──
- 计算选式节省权重显存,以及未影响的KV缓存──
- Nói ra dẫn đến các dòng chảy trên lĩnh vực quy mô mô mô hóa bị suy giảm tập dữ liệu chuẩn bị.

## 问题背景 (vấn đề)

量化(Quantization) giảm lưu trữ lớn với HBM 带宽消耗, đúng để đáp ứng nhu cầu giải mã.  70B củaFP16 模型权重为140 GB,量化到INT4(AWQ hoặc GPTQ) sau đó là 35 GB,能装入单块H100并留出KV 缓存空间.

Nhưng định lượng không phải là miễn phí. Khối lượng hóa tăng cường sẽ làm tổn hại đến chất lượng, đặc biệt là các nhiệm vụ phức tạp trong quá trình suy luận.

## 核心概念 (Phái niệm)

### 六种格式 (The six formats)

| 格式 | 位数 | 优势场景 | 引擎 |
|--------|------|-----------|---------|
| GGUF Q4_K_M / Q5_K_M | 4-5 | CPU、边缘设备、笔记本 | llama.cpp, Ollama |
| GPTQ | 4-8 | vLLM 上的多 LoRA | vLLM, TGI |
| AWQ | 4 | 数据中心 GPU 生产服务 | vLLM (Marlin-AWQ), TGI |
| FP8 | 8 | Hopper/Ada/Blackwell 数据中心 | vLLM, TRT-LLM, SGLang |
| MXFP4 | 4 | Blackwell 多用户服务 | TRT-LLM |
| NVFP4 | 4 | Blackwell 多用户服务 | TRT-LLM |

### GGUF:CPU 与边缘默认选择(GGUF  CPU / Edge mặc định)

GGUF tự thân là định dạng tập tin, thay vì quy mô, sẽ K-quan  biến thể Q2_K、Q3_K_M、Q4_K_M、Q5_K_M、Q6_K、Q8_0  đóng gói trong cùng một dung lượng.

Trong vLLM có dung lượng: 7B khoảng 93 tok/s, vì định dạng không nhắm đến GPU trong hạt nhân tối ưu hóa.

### GPTQ:vLLM 上的多 LoRA(GPTQ  multi-LoRA trong vLLM)

GPTQ là một thuật toán định lượng sau khi đào tạo trong quá trình chuẩn bị.

Ưu điểm đặc biệt là GPTQ-Int4 trong vLLM  hỗ trợ LoRA 适配器──如果基础模型上服务 10-50 个微调变体,每个作为 LoRA,GPTQ就是合适路径──截至2026年初,NVFP4 尚不支持 LoRA──

### AWQ: dữ liệu trung tâm GPU 默认选择(AWQ  dữ liệu trung tâm GPU mặc định)

激活感知权重化(Activation-aware Weight Quantization) trong quá trình định lượng bảo vệ khoảng 1% tối đa trọng lượng.

 新 GPU 服务应选 AWQ, trừ khi cần nhiều LoRA(GPTQ), hoặc激进 Blackwell FP4(NVFP4)。

### FP8: có thể sử dụng các phương pháp trung gian đáng tin cậy

8 điểm浮点, gần không bị tổn thất và hỗ trợ rộng rãi. Húp Tăng Core nguyên sinh tăng tốc FP8, Blackwell 继承 this ability.

### MXFP4 / NVFP4:激进的 Blackwell 格式(MXFP4 / NVFP4  Blackwell hăng hái)

微缩 FP4 为每块权重设置独立缩缩因子──虽然激进,但有Blackwell Tensor Core 硬件加速──相比FP8,每词元字节数减半,即阶段 17 · 07 的经济性收益──

chú ý:
- 2026 年初尚无 LoRA 支持──
- 推理过程密集负载会出现可见质量下降──
- 必须逐模型在自己的评估集验证.

### 校准陷(Thạm độ chuẩn bị)

AWQ và GPTQ 需要校准数据集(Calibration dataset), thường là C4 hoặc WikiText──代码、医疗、法律等领域模型若用通用网络文本校准,算法会错误决定保护哪些权重,HumanEval 的 Pass@1可能下降几百分点──

Phân tích là cách chuẩn bị dữ liệu trong lĩnh vực sử dụng, thường có hàng trăm lĩnh vực mẫu đã đủ.

### KV 缓存陷(KV cache trap)

AWQ sẽ giảm trọng lượng lên 4位, nhưng KV 缓存独立, vẫn còn là FP16/FP8―70B AWQ 模型的预算:

- 权重: khoảng 35 GB, từ 140 GB 量化为INT4──
- 128 并发 × 2k 上下文的 KV 缓存: khoảng 20 GB。
- 激活: khoảng 5 GB.
- Tổng số: khoảng 60 GB, có thể lắp vào H100 80 GB.

 Sau khi mô hình được định lượng chỉ có 4 GB  phương pháp đơn giản này đã bỏ qua thêm 30-50 GB──HBM  ngân sách phải được cân nhắc toàn bộ──

Ngoài ra, KV 缓存量化(FP8 KV hoặc INT8 KV) là lựa chọn độc lập, có trọng lượng riêng, ảnh hưởng trực tiếp đến sự chú ý chính xác,并非无代价收益.

### AWQ INT4 đối với quá trình tư vấn có风险 ((AWQ INT4 là nguy hiểm cho lý luận)

Các hệ thống phân tích và phân tích của các mã hóa có thể được sử dụng để tạo ra các mã hóa.

### 2026 年选型指南(2026 hướng dẫn chọn)

- CPU/边缘服务:GGUF Q4_K_M, trực tiếp chọn nó
- GPU 服务、常规聊天、无 LoRA:AWQ。
- GPU 服务 多 LoRA:GPTQ 搭配 Marlin。
- 推理过程负载:FP8──
- Blackwell Data Center và chất lượng đã được chứng minh: NVFP4 + FP8 KV
- Không xác định: mỗi kiểu ứng cử viên vận hành 1.000 mẫu đánh giá.

```figure
gpu-memory-breakdown
```

## 实际应用( Sử dụng nó)

`code/main.py`Đối với các quy mô mô mô hình khác nhau, tính toán 6 dạng chiếm lượng lưu trữ hiển thị (~ trọng lượng + KV +  kích hoạt) và dung lượng tương đối, cho thấy khi nào KV 缓存 chủ đạo, khi nào trọng lượng nén kế hoạch, và khi nào FP8 là lựa chọn an toàn.

[Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?dtype=fp8&users=64)Ví dụ giao tiếp cho thấy biểu hiện FP8 trên NVIDIA L4 权重 từ 15.28 GB 降至 8.81 GB,KV 池 từ 24,094 增至 142,369 词元,64 并发用户下实测输出吞吐量 từ 250.85 提升至 735.91 词元/秒──

## 交付成果(Ship It)

本课产 出 `outputs/skill-quantization-picker.md` Tùy thuộc vào phần cứng, quy mô mô mô hình, loại tải và dung lượng chất lượng, chọn các hình thức và thiết lập một kế hoạch chuẩn bị/thiết lập.

## 练习(Các bài tập)

1. 运行 `code/main.py`△70B 模型在 128并发、2k 上下文下, các hình thức tổng HBM là bao nhiêu?
2. Bạn có một mô hình mã 7B, chọn định dạng và luận chứng. Nếu sai định độ dung nạp chất lượng, đường phục hồi là gì?
3. 计算医疗领域模型 AWQ 校准所需数据集大小―― Tại sao dữ liệu không tốt hơn?
4. 阅读 Marlin-AWQ 内核论文或发行说明,用三句话解释为何 7B 上 AWQ 达到 741 tok/s,而原始 GPTQ 约 712。
5. 权重与FP8 KV 缓存,何时应组合 AWQ 权重与FP8 KV,何时保留BF16 KV?

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [VRLA Tech：2026 年 LLM 量化](https://vrlatech.com/llm-quantization-explained-int4-int8-fp8-awq-and-gptq-in-2026/):Bí dụ:
- [Jarvis Labs：vLLM 量化完整指南](https://jarvislabs.ai/blog/vllm-quantization-complete-guide-benchmarks): theo hình thức phân chia của số lượng dung lượng.
- [PremAI：2026 年 GGUF、AWQ、GPTQ 与 bitsandbytes 对比](https://blog.premai.io/llm-quantization-guide-gguf-vs-awq-vs-gptq-vs-bitsandbytes-compared-2026/):逐格式选型──
- [vLLM 文档：量化](https://docs.vllm.ai/en/latest/features/quantization/index.html):支持格式和参数──
- [AWQ 论文（arXiv:2306.00978）](https://arxiv.org/abs/2306.00978):原始 AWQ 形式化描述。
- [GPTQ 论文（arXiv:2210.17323）](https://arxiv.org/abs/2210.17323):原始 GPTQ 形式化描述。
