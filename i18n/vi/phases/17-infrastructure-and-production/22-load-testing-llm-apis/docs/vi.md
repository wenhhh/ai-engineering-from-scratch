# LLM API  tải test:为什么 k6 和   会误导你(Load Testing LLM API  Tại sao k6 và    

> 传统负载测试工具并不是为流式响应、可变输出长度、词元级指标或 GPU 和设计的──大多数团队会遇到两个陷──GIL 陷:Locust的词元级测量在Python GIL 下执行分词,高并发时与请求生成争;分词积压抬高报告的词元间延迟,瓶其实是客户端,不是服务端──提示词单一化陷:循环使用相同提示词,只测试词元分布中的一个点; thực tế dòng chảy  匹配情况不同──MPerf 用`--mean-input-tokens`+ `--stddev-input-tokens`解决这个问题──2026年的工具选择如下:LLM 专用工具 GenAI-Perf、LLMPerf、LLM-Locust、guidellm 适合准确测量词元级指标;**k6 v2026.1.0**+ **k6 Operator 1.0 GA（2025 年 9 月）**支持流式响应,通过 TestRun/PrivateLoadZone CRD 实现 Kubernetes 原生分布式测试,最适合CI/CD 门禁;Vegeta 是 Go 实现恒定速率和测试工具;Locust 2.43.3 只有搭配LLM-Locust 扩展才适合流式测试――载模式包括稳态、爬升、尖峰(测试自动扩缩) 和浸泡检测(内存泄漏)

**Type:** Build
**Languages:** Python, TypeScript（标准库，简化的真实提示词生成器与延迟采集器）
**Prerequisites:** 阶段 17 · 08（推理指标），阶段 17 · 03（GPU 自动扩缩）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释两种让通用负载工具误报 LLM API 性能的反模式:GIL 陷和提示词单一化陷──
- 按目标选择工具:LLMPerf dùng cho cơ sở运行,k6 加流式扩展 dùng cho CI 门禁,guidellm dùng cho quy mô lớn tổng hợp thử nghiệm,GenAI-Perf dùng cho NVIDIA 参考测试。
- Thiết kế bốn mô hình tải: ổn định, leo lên, đỉnh cao, lở, và chỉ ra mô hình thất bại của họ.
- Sử dụng trung bình của số lượng các từ nhập và sự khác biệt tiêu chuẩn, thay vì dài cố định, xây dựng thực tế提示词分布。

## 问题(Vấn đề)

Bạn sử dụng k6 trong 500 个并发用户下测试 LLM 端点,服务住了,于是发布了―― nhưng môi trường sản xuất chỉ có 200 个真实用户,服务就崩了:P99 TTFT 激增,GPU 满载――

Trước tiên, k6 đã gửi 500 từ cùng một cách, yêu cầu hợp并 và dự trữ trước để bạn trông giống như đã xử lý 500 từ và phát hành mã giải quyết, thực tế chỉ xử lý một.

LLM 负载测试 là một thực hành kỹ thuật độc lập.

## 概念(The Concept)

### GIL 陷(The GIL trap, Locust)

Locust sử dụng Python, trong khách hàng GIL 下分词──高并发时,分词器排在请求生成后──报告的词元间延迟包含客户端分词积压──你以为服务端慢,实际上慢的是测试框架──

修复方式: sử dụng LLM-Locust 扩展将分词移至独立进程, hoặc sử dụng编译型语言测试框架, ví dụ như k6, hoặc sử dụng LLMPerf của tokenizers.rs。

### 提示词单一化陷(Thạm bẫy đồng nhất nhanh)

Tất cả các công cụ thử nghiệm tải được biết đều cho phép định vị một từ gợi ý. Trong vòng thử nghiệm 10.000 lần, mỗi lần gửi hoàn toàn cùng một từ gợi ý.

修复方式: từ提示词分布抽样──LLMPerf 使用 `--mean-input-tokens 500 --stddev-input-tokens 150`, để độ dài và nội dung đều có nhiều tính khác nhau.

### 四种负载模式 (Trong bốn mô hình tải)

1. **稳态（steady-state）**:  RPS 运行 3060 分钟, phát hiện ra hiệu suất基准 bị giảm.
2. **爬升（ramp）**Trong 15 phút, RPS sẽ tăng từ 0 线性 lên mục tiêu, phát hiện dung lượng quay và dự kiến nhiệt bất thường.
3. **尖峰（spike）**RPS tăng đột ngột lên 310 lần, kéo dài 2 phút sau khi phục hồi, phát hiện ra tự động mở rộng chậm trễ, hàng rào và ảnh hưởng khởi động lạnh.
4. **浸泡（soak）**: ổn định hoạt động 48 小时, phát hiện ra dung tích rò rỉ, kết nối bể漂移 và có thể quan sát hệ thống tràn.

### 2026 年工具选型(2026 Tool mapping)

**LLMPerf**(Anyscale): sử dụng Python, nhưng分词由 Rust 支──支持提示词平均值与标准差、流式响应, là lựa chọn cố định tốt nhất của performance test──

**NVIDIA GenAI-Perf**NVIDIA 参考工具,使用Triton 客户端,指标覆盖全面──注意其ITL không bao gồm TTFT,而LLMPerf的包含──两个工具会为同一服务器报告不同 TPOT──

**LLM-Locust**(TrueFoundry):修复 GIL 陷的 虫 扩展, cung cấp quen thuộc 虫 DSL 和流式指标──

**guidellm**: được sử dụng để thử nghiệm cơ sở tổng hợp quy mô lớn.

**k6 v2026.1.0**+ **k6 Operator 1.0 GA（2025 年 9 月）**- Có thể là:
- K6 本身使用 Go,编译执行,没有GIL,并增加流式感知标标――
- k6 Operator 使用 TestRun / PrivateLoadZone CRD, cung cấp Kubernetes 原生分布式测试──
-                                                                                                                                                                                                                                                               

**Vegeta**Sử dụng Go,比 k6 更简单,执行恒定速率 HTTP 和测试──不感知 LLM 语义,但适合网关和限流测试──

**原版 Locust 2.43.3**: Đối với LLM 时存在GIL 陷, chỉ có thể kết hợp LLM-Locust 扩用

### CI 中的SLA 门禁(SLA cổng trong CI)

Trong PR 上运行 k6:

- Mỗi nhóm theo cơ sở RPS 运行 3050 次代。
- 门禁:P50/P95 TTFT、5xx <5%、TPOT 低于值。
- 违规时让构建失败──

### 真实提示词分布(Tân phối nhanh chóng thực tế)

Nếu có mẫu lưu lượng thực, hãy dựa trên phân bố xây dựng của nó; nếu không sử dụng phân bố công khai, ví dụ như chia sẻ với ShareGPT 提示词、代码 với HumanEval。 sẽ truyền đạt giá trị trung bình và tiêu chuẩn khác nhau cho LLMPerf。

### 应记住的数字(Các con số bạn nên nhớ)

- k6 Nhà điều hành 1.0 GA:2025 年 9 月。
- k6 v2026.1.0: hỗ trợ dòng cảm nhận chỉ số
- 典型 LLMPerf 运行:并发 X 下执行 1001000 个请求──
- 典型CI 门禁: mỗi PR 运行 3050 次代。
- 4 hình thức: ổn định, leo lên, đỉnh cao, lấp lánh.

```figure
load-pattern-waves
```

## 动手使用(Tận dụng nó)

`code/main.py`模拟使用真实提示词分布的负载测试,测量有效 TPOT,并展示单一提示词陷──

## 交付成果(Ship It)

本课产 出 `outputs/skill-load-test-plan.md` Nó dựa trên công việc tải và SLA  chọn công cụ, thiết kế bốn kiểu tải.

## 练习(Các bài tập)

1. 运行 `code/main.py`❖ So sánh phân bố đơn với phân bố thực tế, sự khác biệt ở đâu?
2. 编写用于 CI 门禁的 k6 脚本:100 并发下 TTFT P95 <800ms,运行 5 分钟──
3. 浸泡测试 cho thấy bộ nhớ tăng lên 50 MB mỗi giờ.
4. Từ 10 RPS  đỉnh lên đến 100 RPS── nếu đã được phân phối Karpenter + vLLM sản xuất-phép-phép (phase 17 · 03 + 18), dự kiến thời gian phục hồi là bao nhiêu?
5. Cùng trên máy chủ,GenAI-Perf  báo cáo TPOT=6ms,LLMPerf  báo cáo TPOT=11ms── giải thích nguyên nhân──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| LLMPerf | “LLM 测试框架” | Anyscale 基准工具，支持流式响应 |
| GenAI-Perf | “NVIDIA 工具” | NVIDIA 参考测试框架 |
| LLM-Locust | “LLM 版 Locust” | 修复 GIL 陷阱的 Locust 扩展 |
| guidellm | “合成基准” | 大规模合成测试工具 |
| k6 Operator | “K8s k6” | 基于 CRD 的分布式 k6 |
| GIL 陷阱（GIL trap） | “Python 客户端开销” | 分词积压抬高报告延迟 |
| 提示词单一化陷阱（Prompt-uniformity trap） | “单提示词假象” | 相同提示词循环命中缓存，抬高吞吐量 |
| 稳态（Steady-state） | “恒定负载” | 保持固定 RPS，运行 N 分钟 |
| 爬升（Ramp） | “线性增加” | 在指定时间内从 0 增加到目标 |
| 尖峰（Spike） | “突发测试” | 突然增加数倍，然后恢复 |
| 浸泡（Soak） | “长时间测试” | 运行数小时以检测泄漏 |

## 延伸阅读(Vì tiếp tục đọc)

- [TianPan：LLM 应用负载测试](https://tianpan.co/blog/2026-03-19-load-testing-llm-applications)
- [PremAI：2026 年 LLM 负载测试](https://blog.premai.io/load-testing-llms-tools-metrics-realistic-traffic-simulation-2026/)
- [NVIDIA NIM：LLM 推理基准测试简介](https://docs.nvidia.com/nim/large-language-models/1.0.0/benchmarking.html)
- [TrueFoundry：LLM-Locust](https://www.truefoundry.com/blog/llm-locust-a-tool-for-benchmarking-llm-performance)
- [LLMPerf 仓库](https://github.com/ray-project/llmperf)
- [k6 Operator 仓库](https://github.com/grafana/k6-operator)
