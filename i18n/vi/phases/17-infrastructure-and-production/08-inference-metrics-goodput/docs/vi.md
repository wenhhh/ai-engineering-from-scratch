# 推理指标(Inference Metrics):TTFT、TPOT、ITL、有效吞吐量与P99

> 五项指标决定推理部署是否有效.TTFT là dự填,排队与网络耗时之和.TPOT( thường được báo cáo cho ITL, mặc dù các công cụ khác nhau cho ITL là không tính vào từ đầu có sự phân歧) là trong bộ nhớ带宽 hạn chế từ từ một phần để giải mã chi phí.Từ cuối đến cuối trì hoãn cho TTFT cộng với TPOT 乘输出长度.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化百分位计算器与有效吞吐量报告器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 精确定义 TTFT、TPOT、ITL、E2E、吞吐量和有效吞吐量, chỉ định thành phần của các phép đo riêng lẻ.
- 解释为何平均值不适合 LLM 服务,以及如何解读 P50/P90/P99──
- 构建多约束 SLO, ví dụ TTFT<500 ms 且TPOT<15 ms 且E2E<2 s,并计算有效吞吐量──
- Nói ra hai loại thiết bị cơ sở không phù hợp trong một lần vận hành TPOT,并 giải thích lý do:

## 问题背景 (vấn đề)

 Số lượng dung lượng của chúng tôi là 15.000 từ mỗi giây. 那又怎么样? Nếu 40% yêu cầu chậm hơn 2 giây, người dùng đã từ bỏ cuộc họp.

推理有多个延迟维度,各自故障模式不同──预填受计算限制,随提示词长度变化;解码受内存带宽限制,随批次大小变化;排队延迟是运维问题;网络是物理距离问题──你需要分别测量这些指标、计算百分位,还需要一个回答用户是否得到预期结果的综合指标,即有效吞吐量──

## 核心概念 (Phái niệm)

### 首词元延迟(TTFT  thời gian để token đầu tiên)

`TTFT = queue_time + network_request + prefill_time`

长提示词时预填占主导──H100 上 Llama-3.3-70B FP8 的 32k提示词, chỉ预填需要约800 ms──排队时间反映负载下的调度行为,网络请求时间是包含 TLS 的传输时间──TTFT 是用户看到任何流式内容前的等待时间──

### 逐输出词元耗时与词元间延迟 (TPOT / ITL  latency giữa các token)

Một lượng có nhiều tên:`TPOT`(các输出词元耗时)`ITL`(词元间延迟)`decode latency per token`Đồng chỉ số tương tự, tức là khoảng thời gian của các từ từ bên cạnh sau các từ từ.

`TPOT = (decode_forward_time + scheduler_overhead) / tokens_produced`

Đồng Llama-3.3-70B H100  bật chia khối trước khi lấp đầy, trung bình TPOT khoảng 7 ms。不分块时, nếu các chuỗi lề đang dài trước khi lấp đầy, TPOT có thể冲冲 lên 50 ms。应观察 P99, thay vì giá trị trung bình。

### 端到端延迟(E2E latency)

`E2E = TTFT + TPOT * output_tokens + network_response`

长输出(>500 词元) của E2E bởi TPOT 主导;长提示词配短输出则由 TTFT 主导──应按输出长度分组报告 E2E──

### 吞吐量(Throughput)

`throughput = total_output_tokens / elapsed_time`

Đây là chỉ số tổng thể, chỉ ra hiệu quả tập đoàn, không chỉ ra tình trạng sức khỏe đơn.

### 有效吞吐量: thực sự quan tâm của chỉ số ((Goodput  métric bạn thực sự quan tâm đến)

`goodput = fraction of requests meeting (TTFT <= a) AND (TPOT <= b) AND (E2E <= c)`

SLO 包含多项约束──只有全部满足,请求才算合格;有效吞吐量是合格比例──也有论文和仪表盘将其报告为速度:每秒满足全部SLO 请求数;用合格比例乘以请求速度即可换计算──高吞吐量配额60% 有效吞吐量是失败,低吞吐量配额99% 有效吞吐量才是目标──

Năm 2026, MLPerf Inference v6.0  đệ trình kết quả và AI 平台服务商内部 SLA 跟踪都采用有效吞吐量──

### 为什么平均值不合适 ((Tại sao trung bình là số liệu thống kê sai)

LLM 延迟分布右偏──一个解码批次中若有长预充的相邻序列,可能500个词元 TPOT 约7 ms,20个词元 TPOT 60 ms──平均 TPOT là 9 ms,P99 TPOT là 65 ms──用户经常遇到P99,这就是他们离开的原因──

始终报告 P50、P90、P99 三元组──优化用户体验时,应关注 P99──

### 参考数值:2026 年 TRT-LLM 上的 Llama-3.1-8B-Instruct(Tài chỉ số  Llama-3.1-8B-Instruct on TRT-LLM, 2026)

- 平均 TTFT:162 ms。
- TPOT trung bình: 7,33 ms。
- 平均 E2E:1,093 ms⋅
- P99 TPOT:随分块预填配置变化,为10-25 ms。

Đây là điểm tham khảo của NVIDIA công khai, sẽ theo quy mô mô mô hình(70B sẽ hiển thị 3-5 lần) 、hardware(H100 và B200 khoảng 3 lần) và tải trọng thay đổi。

### 测量陷(Thạm độ đo lường)

Hai loại công cụ chuẩn bị phổ biến nhất năm 2026 khác với TPOT hoạt động cùng một lần:

- **NVIDIA GenAI-Perf**:ITL 计算排除 TTFT, từ thứ 2 个词元开始──
- **LLMPerf**: chứa TTFT, từ第 1 个词元开始──

 giả định một yêu cầu TTFT là 500 ms, 100 个输出词元的解码总耗时为 700 ms,GenAI-Perf 报告 `ITL = 700/99 = 7.07 ms`,LLMPerf  báo cáo `ITL = 1200/100 = 12.00 ms`❖ Công cụ chọn sẽ thay đổi số giá trị.

必须说明工具,必须公开定义──

### 构建 SLO(Xây dựng một SLO)

Mô hình 70B 聊天模型 của người tiêu dùng năm 2026 có thể sử dụng SLO hợp lý sau:

- TTFT P99 <= 800 ms。
- TPOT P99 <= 25 ms。
- Đối với <300 词元的输出,E2E P99 <= 3 s⋅
- Có hiệu quả tiêu thụ mục tiêu >= 99%

企业 SLO thường đóng chặt TTFT đến 200-400 ms, mở rộng E2E。重点是写清要求,测量三项指标,再使用有效吞吐量作为综合值跟踪。

### 如何测量(Làm thế nào để đo)

- Sử dụng lưu lượng thực tế hoặc lưu lượng tổng hợp thực tế, ví dụ LLMPerf  cấu hình `--mean-input-tokens 800 --stddev-input-tokens 300 --mean-output-tokens 150`
- 基准运行以峰值并发的2倍为目标.
- 运行 30-50 轮, đối với hợp并样本计算百分位──
- 发布时附工具名、版本、模型、硬件、并发和提示词分布──

```figure
throughput-latency
```

## 实际应用( Sử dụng nó)

`code/main.py`là đơn giản hóa hiệu quả dung lượng máy tính toán: tạo tổng hợp延迟分布, ứng dụng SLO, tính toán hiệu quả dung lượng; cũng cho thấy trên cùng một quỹ đạo GenAI-Perf với LLMPerf của TPOT 差异.

[Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?users=1)Ví dụ giao tiếp cho thấy NVIDIA L4 trên từng đầu ra và mất thời gian. Một lần giải mã bước sẽ đọc 16,41 GB trọng lượng, trong 300 GB / s 带宽 dưới ít nhất cần 54,7 ms, trong khi thực hiện một bước mất thời gian là 60,16 ms.

## 交付成果(Ship It)

本课产 出 `outputs/skill-slo-goodput-gate.md` Theo khối lượng công việc và SLO, thiết lập các quy trình cơ bản của CI/CD, để sử dụng dung lượng hiệu quả thay vì dung lượng như một việc triển khai.

## 练习(Các bài tập)

1. 运行 `code/main.py`, tạo ra với 1% 尾延迟尖峰的分布──将 P99 TPOT từ 30 ms 紧到 15 ms, hiệu quả dung lượng thay đổi như thế nào?
2. 服务商声称Llama 3.3 70B H100 上 15,000 tok/s──相信之前应问哪三个问题?
3. Tại sao phân tích dự phòng bảo vệ P99 TPOT, chứ không phải trung bình TPOT?
4. Vì vậy, người dùng có thể nhận ra các từ ngữ của họ.
5. 阅读 LLMPerf README 和 GenAI-Perf 文档, tìm ra hai công cụ khác nhau

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 首词元延迟（TTFT） | “第一个词元多久到” | 排队 + 网络 + 预填充，长提示词下由预填充主导 |
| 逐输出词元耗时（TPOT） | “每个输出词元耗时” | 首词元后，受内存带宽限制的逐词元解码成本 |
| 词元间延迟（ITL） | “词元间隔” | 多数工具中等同 TPOT，但并非全部，见 GenAI-Perf |
| 端到端延迟（E2E） | “从开始到结束” | TTFT + TPOT * output_len，再加响应侧网络耗时 |
| 吞吐量（Throughput） | “tok/s” | 集群效率，没有延迟百分位就没有意义 |
| 有效吞吐量（Goodput） | “SLO 达标率” | 同时满足每项 SLO 约束的请求比例 |
| 第 99 百分位（P99） | “尾部” | 每 100 次中 1 次的最差延迟水平，反映用户体验 |
| 多约束 SLO（SLO multi-constraint） | “联合约束” | 三个延迟界限取 AND，任一违反即失败 |
| GenAI-Perf 与 LLMPerf | “工具陷阱” | 两工具对 ITL 是否包含 TTFT 意见不同 |

## 延伸阅读(Vì tiếp tục đọc)

- [NVIDIA NIM：LLM 基准指标](https://docs.nvidia.com/nim/benchmarking/llm/latest/metrics.html):TTFT、ITL、TPOT 的标准定义──
- [Anyscale：LLM 服务基准指标](https://docs.anyscale.com/llm/serving/benchmarking/metrics): thay thế định nghĩa và phương pháp đo lường
- [BentoML：LLM 推理指标](https://bentoml.com/llm/inference-optimization/llm-inference-metrics): thực tế triển khai trong ứng dụng đo lường
- [LLMPerf 基准工具](https://github.com/ray-project/llmperf): dựa trên nguồn gốc mở của Ray
- [GenAI-Perf 基准工具](https://github.com/triton-inference-server/perf_analyzer/blob/main/genai-perf/README.md):NVIDIA's Kỹ thuật
- [MLPerf 推理基准](https://mlcommons.org/benchmarks/inference-datacenter/)Các công ty đã nhận ra rằng:
