# 硬件专用推理编译(Hardware-Specialized Inference Compilation):Blackwell 上的 FP8 与 NVFP4

> 硬件专用推理编译以可移植性换吞吐量──仅支持NVIDIA──针对Blackwell 调优的TensorRT-LLM, là ví dụ rõ ràng về việc cân nhắc đạt được lợi nhuận──2026 Q1-Q2,SemiAnalysis InferenceX 在 Dynamo 编排的 GB200 NVL72 上测得:120B 模型每百万词元成本为$0.012，而 H100 + vLLM 为 $0.09/M, sự khác biệt về kinh tế 7 lần. Kỹ thuật sẽ có hai kiểu hình dạng浮点 với hai loại kỹ thuật dịch vụ:FP8 vẫn là chìa khóa của KV 缓存 và tập trung nội tâm, vì chúng cần phạm vi động lực của nó;NVFP4(4 bit microenhancement,Microscaling) xử lý trọng lượng và kích hoạt; nhiều từ dự đoán (Multi-token prediction,MTP) và dự kiến sạc/bẻ mã phân chia mang lại 2-3 ngày lợi ích.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化 FP8/NVFP4 显存与成本计算器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 10 · 13（量化，Quantization）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释 tại sao quyền trọng lượng sử dụng NVFP4 时,FP8 đối với KV 缓存 và chú ý vẫn quan trọng.
- 计算前沿模型在BF16、FP8、NVFP4 下的HBM占用,分析节省来自哪里──
- Nói ra TRT-LLM sử dụng của Blackwell 专属功能:首日 FP4、MTP、分离式服务、全互连通信原语──
- Thử đánh giá giá trị chấp nhận NVIDIA Lockdown của TRT-LLM để đạt được khoảng cách chi phí 7 lần so với Hopper trên vLLM.

## 问题背景 (vấn đề)

2026 năm suy nghĩ về vấn đề tiền tuyến kinh tế là  mỗi USD có thể tạo ra bao nhiêu từ──答案取决于四层选择:硬件代际(Hopper H100/H200 hoặc Blackwell B200/GB200) 精度(BF16 → FP8 → NVFP4) 服务引擎(vLLM、SGLang、TRT-LLM),以及编排方式(普通、分离式、Dynamo) 

Hopper 加 vLLM 上,120B 混合专家(Mích hợp các chuyên gia,MoE)模型 per百万词元约 $0.09；Blackwell 加 TRT-LLM + Dynamo 上，同一模型约 $0.012,便宜 7倍──差距部分来自硬件:Blackwell 单 GPU LLM 吞吐量为Hopper的11-15倍;部分来自技术:FP4 权重、MTP 草稿、预填充/解码分离,以及用于MoE 专家通信的NVLink 5 全互联通信(All-to-all)

Trong NVIDIA 技术 không thể sao chép được những lợi ích này, đó là cân bằng về tính chuyển thể và đổi kinh tế.

## 核心概念 (Phái niệm)

### Tại sao FP8  vẫn là KV 缓存的最低精度( Tại sao FP8 vẫn là sàn cho KV cache)

2026 năm thường thấy sai lầm là nghĩ NVFP4  áp dụng cho tất cả mọi nơi, thực tế không phải vậy. KV 缓存 cần FP8, tức là 8 điểm浮点 số, vì phạm vi động thái của chú ý và giá trị là rộng.

NVFP4 (NVFP42025-2026) được áp dụng cho trọng lượng và kích hoạt.

典型 Blackwell 配置:

- 权重:NVFP4,4 位微缩放
- 激活:NVFP4──
- KV 缓存:FP8。
- 注意力累加器:FP32, đảm bảo độ mềm tối đa 稳定性。

### TRT-LLM 使用的 Blackwell 专属原语(Các nguyên thủy cụ thể của Blackwell sử dụng TRT-LLM)

- **首日 FP4 权重（Day-0 FP4 weights）**: mô hình dịch vụ商 trực tiếp phát hành FP4 权重,TRT-LLM 无需训练后转换即可载;FP4 不需要 AWQ / GPTQ 步骤。
- **多词元预测（MTP）**: cùng với EAGLE (阶段 17 · 05) cùng một ý tưởng, nhưng tích hợp vào TRT-LLM 构建──
- **分离式服务（Disaggregated serving）**: Prefill and settlement located in an independent GPU 池, via NVLink hoặc InfiniBand 传输 KV 缓存, với Dynamo 阶段 17 · 20)理念相同──
- **全互连通信原语（All-to-all communication primitives）**NVLink 5 sẽ chuyển đổi điện thoại thông minh 专家通信延迟降至Hopper's三分之一,TRT-LLM's MoE 内核为此调优.
- **NVFP4 + MXFP8 微缩放（Microscaling）**: Blackwell Tensor Core sử dụng phần cứng tăng tốc để xử lý các yếu tố.

### 应记住的数值 (Những con số mà bạn nên ghi nhớ)

- HGX B200 通过 TRT-LLM 运行 GPT-OSS-120B: $0.02/M 词元。
- GB200 NVL72 通过 Dynamo 编排 TRT-LLM: $0.012/M 词元。
- 可比负载下 H100 + vLLM: khoảng $0.09/M 词元。
- TRT-LLM mới của năm 2026 mang lại 2,8 lần lượng dung lượng.
- Blackwell  đơn GPU LLM 吞吐量为Hopper 的 11-15 倍──
- MLPerf Inference v6.0(2026 年 4 月): Blackwell 在每项提交任务中占优──

### FP4 实际付出的质量代价(Quá trình chất lượng của FP4 thực sự chi phí gì)

NVFP4 rất tích cực. Trong quá trình suy luận tải trọng làm việc dày đặc, chẳng hạn như suy nghĩ chuỗi, toán học, dài trên văn bản dưới đây tạo ra mã,FP4  trọng lượng sẽ dẫn đến sự suy giảm có thể thấy.

Quy tắc là: cam kết sử dụng NVFP4 权重前, phải xác minh chất lượng nhiệm vụ trên tập hợp đánh giá của riêng mình.

### Tại sao đây là quyết định khóa của NVIDIA?

TRT-LLM là C++ + CUDA + 闭源内核, mô hình cần được nhắm đến các GPU cụ thể SKU 编译―― không hỗ trợ AMD、Intel hoặc ARM。 Nếu chiến lược cơ sở hạ tầng yêu cầu nhiều nhà cung cấp, TRT-LLM 服务层就不可行; bạn vẫn có thể sử dụng vLLM 服务 trên các phần cứng hỗn hợp― nếu chỉ sử dụng NVIDIA,7 lần chênh lệch đủ để bù đắp giá khóa.

### 2026 年实践方案 (phác thức thực tế năm 2026)

Khi kế hoạch kế toán hàng năm đạt 100 triệu đô la, tiếp tục sử dụng Hopper + vLLM 会错失 7-10 倍收益.

### 分离部署的额外收益 (Lợi nhuận phân bổ)

阶段 17 · 20 深入介绍 TRT-LLM's分离式服务,即独立预填池与解码池──Blackwell 上收益叠加:FP4 权重 × MTP 加速 × 分离式放置 × 缓存感知路由──7 倍数值假设使用这套完整技术──

```figure
pipeline-parallel
```

## 实际应用( Sử dụng nó)

`code/main.py`计算模型在三套技术上 HBM 占用、内存带宽限时的解码吞吐量和每百万词元美元成本:H100 + BF16 + vLLM、H100 + FP8 + vLLM、B200 + NVFP4/FP8 + TRT-LLM──运行它, xem ảnh hưởng và mỗi biến đổi đóng góp vào khoảng cách──

## 交付成果(Ship It)

本课产 出 `outputs/skill-trtllm-blackwell-advisor.md` Theo tải trọng, quy mô mô và lượng từ hàng năm, đánh giá Blackwell + TRT-LLM có đáng để chấp nhận NVIDIA 锁定──

## 练习(Các bài tập)

1. 运行 `code/main.py` Đối với hoạt động tham số chiếm 30% của 120B MoE, tính H100 BF16、H100 FP8、B200 NVFP4/FP8 trong bộ nhớ
2. 客户每年在H100+vLLM上花$2M──假设经济性相差7倍,为12个月内摊销TRT-LLM 迁移成本,需要购买多少块Blackwell GPU才能达到亏平衡?
3. NVFP4  trọng lượng chuyển đổi sau đó, tỷ lệ xác định giảm 3 个百分点―― đưa ra hai đường phục hồi: chất lượng ưu tiên duy trì FP8  trọng lượng, chi phí ưu tiên trong lĩnh vực dữ liệu chuẩn bị――
4. 阅读 MLPerf v6.0 推理结果── Blackwell của nhiệm vụ tương đối với Hopper 差距最小, vì sao?
5. 计算 405B 模型在 NVFP4 权重、FP8 KV 缓存、128k 上下文下需要的HBM──单个 GB200 NVL72 节点能否容纳?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| FP8 | “八位浮点” | 8 位浮点，因动态范围用于 KV 缓存和注意力 |
| NVFP4 | “四位微缩放” | NVIDIA 的 4 位微缩放浮点格式，用于 Blackwell 权重和激活 |
| MXFP8 | “MX 八位” | 微缩放 FP8 变体，由 Blackwell Tensor Core 硬件加速 |
| 首日 FP4（Day-0 FP4） | “直接交付 FP4 权重” | 模型服务商发布的权重已是 FP4，无训练后转换 |
| 多词元预测（MTP） | “一次预测多个词元” | TRT-LLM 集成的推测解码草稿（阶段 17 · 05） |
| 分离式服务（Disaggregated serving） | “拆开预填充与解码” | 两者使用独立 GPU 池，通过 NVLink/IB 传输 KV |
| 全互连通信（All-to-all） | “MoE 专家通信” | 将词元路由到专家 GPU 的通信模式，NVLink 5 延迟降至三分之一 |
| InferenceX | “SemiAnalysis 推理基准” | 2026 年行业认可的单词元成本基准 |

## 延伸阅读(Vì tiếp tục đọc)

- [NVIDIA：Blackwell Ultra MLPerf Inference v6.0](https://developer.nvidia.com/blog/nvidia-blackwell-ultra-sets-new-inference-records-in-mlperf-debut/):2026 年 4 月 MLPerf 结果──
- [NVIDIA：Blackwell 上的 MoE 推理](https://developer.nvidia.com/blog/delivering-massive-performance-leaps-for-mixture-of-experts-inference-on-nvidia-blackwell/)NVLink 5 toàn kết nối giao tiếp với Bộ Nội vụ
- [TensorRT-LLM 概览](https://nvidia.github.io/TensorRT-LLM/overview.html): 官方引擎文档──
- [NVIDIA：Dynamo 简介](https://developer.nvidia.com/blog/introducing-nvidia-dynamo-a-low-latency-distributed-inference-framework-for-scaling-reasoning-ai-models/):TRT-LLM Ưu độ phân chia
- [MLPerf 推理基准](https://mlcommons.org/benchmarks/inference-datacenter/): phát hành các bộ cơ sở của Blackwell số giá trị
