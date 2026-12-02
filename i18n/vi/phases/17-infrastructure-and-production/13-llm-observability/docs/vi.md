# LLM 可观测性技术选型(LLM Việc chọn xếp hạng quan sát)

> 2026 năm可观测性(Observability) thị trường chia thành hai loại. Làn nền LangSmith、Langfuse、Comet Opik sẽ giám sát và đánh giá、提示词管理、会话回放打包;网关/埋点工具 Helicone、SigNoz、OpenLLMetry、Phoenix 专注遥测。 Làn nền 核心采用 MIT 许可,开源平衡好,云端每月免费 50K 事件。Phoenix 原生支持OpenTelemetry,He uses Elastic License 2.0,可适用漂移/RAG视,不是持久化后端生产──Arize AX 通过零拷贝 Iceberg/Parks 集成,分称比宜一体化测量生产追踪 100 倍──L.Smith/Czech Czech Czech 网关费,基于软件的用户格式,可供应的用户格式,可供应的用户格式,可供应的用户格式,可供应的用户格式,可供应的用户格式,可供应的用户格式,可供应的用户格式,可供应的用户格式,可供应量,可供应量,可供应量,可供应量,可供应性等级,可供应性等级等级等级等级等级等级等级等级等级等级等级等级等级等级等级等级等级等级等级等级等级等级.

**Type:** Learn
**Languages:** Python (标准库，简化追踪采样模拟器)
**Prerequisites:** 阶段 17 · 08（推理指标，Inference Metrics）、阶段 14（智能体工程，Agent Engineering）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 区分捆绑评估、提示词、会话的开发平台, với chỉ cung cấp các công cụ theo dõi và chỉ số.
- Để phân tích các công cụ chính của mình, bạn có thể xem xét các công cụ chính của mình.
- 解释 làm thế nào để sử dụng OpenTelemetry  kết nối các công cụ kết nối với nền tảng đánh giá độc lập.
- 指出 2026 năm chi phí khác biệt:Arize AX 零拷贝与一体化数据摄取, khoảng cách khoảng 100 倍──

## 问题背景 (vấn đề)

Bạn đã giao dịch các chức năng của LLM, nhưng không nhìn đến lời khuyên từ thất bại, vòng lặp công cụ, chậm trễ giảm, tăng giá hoặc lời khuyên từ giảm tỷ lệ tồn tại.

它们解决并不是相同的问题──LangSmith 回答 这次 LangGraph 运行为什么失败,Phoenix 回答RAG 流水线是否漂移,Helicone 回答哪个应用在大量消耗词元,Langfuse 回答否全部自托管──工具和受众各不相同──

选型看四个维度:技术(LangChain、原始 SDK、多服务商) 许可接受范围(仅 MIT、接受弹性、商业也可以) 预算(免费、$100/月、$1000/月), cũng như yêu cầu tự quản lý

## 核心概念 (Phái niệm)

### 两类工具(Hai loại)

**开发平台（Development platforms）**Để phân tích các bài viết trên, bạn có thể thử nghiệm, xem những bài viết có hiệu quả, sử dụng dữ liệu để so sánh các bài viết mới với những người chiến thắng trong quá khứ, bao gồm LangSmith, Langfuse, Comet Opik.

**网关/遥测工具（Gateway/telemetry tools）**Để đưa ra các tính năng của các trang web, các trang web, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các website, các trang web, các trang web, các trang web, các trang web, các trang web, các trang web, các trang web, các trang web, các trang web, các trang web, các trang web, và các trang web, các trang web, các trang web, và các trang web, các trang web, và các trang web, các trang web, các trang web, và các trang web, các trang web, và các trang web, các trang web, và các trang web, các trang web, và các trang khác khác khác khác khác nhau,

### Langfuse:开源平衡(Langfuse  OSS cân bằng)

- 核心采用Apache / MIT 许可,可通过Docker自托管──
- 云端免费档 每月50K事件,团队付费档 29/月.
- 提供评估、提示词管理、追踪、数据集, đối với bốn nền tảng phát triển khả năng bao phủ hợp lý.
- 优势场景: cần chức năng cấp LangSmith, nhưng phải tự quản lý hoặc giữ giấy phép mở nguồn.

### Phoenix(Arize):遥测优先、OpenTelemetry 原生(Phoenix (Arize)  telemetry-first, OpenTelemetry-native)

- Elastic License 2.0,自托管简单――
- 擅长 RAG 和漂移可视化,嵌入空间散点图 là một chức năng tương đương.
- Không được thiết kế cho thời gian dài sản xuất, chủ yếu được sử dụng để phát triển thời gian quan sát.
- 优势场景:RAG 流水线开发、漂移调试,生产时搭配独立网关──

### Arize AX:规模化方案 ((Arize AX  chơi quy mô)

- 商业产品, qua Iceberg/Parquet 零拷贝集成数据湖──
- 声称大规模下降比 Datadog 级一体化可观测性便宜约100倍──原理是追踪存入自己S3 上的Parquet,Arize 直接读取──
- 优势场景: mỗi ngày > 10M 追踪, đã có dữ liệu, cần LLM 专业仪表盘但不想支付 Datadog 价格──

### LangSmith:LangChain/LangGraph 优先(LangSmith  LangChain/LangGraph trước)

- 商业产品, $39/用户/月, chỉ có doanh nghiệp 能自托管──
- Trong LangChain và LangGraph  thuộc loại tương tự tốt nhất; không cần hai loại khi hấp dẫn thấp hơn.
- 优势场景: Đội đã xác định sử dụng LangChain,且愿意付费──

### Helicone: dựa trên các ứng viên của tối thiểu có thể thực hiện方案

- sẽ`OPENAI_API_BASE`改为 Helicone 代理,15-30 分钟完成配置──
- MIT  giấy phép, miễn phí mỗi tháng 100K Xin vui lòng, trả phí $20/ tháng lên
- 包含故障转移、缓存、速率限制, cũng充当网关──
- 智能体和多步骤 theo dõi độ sâu hơn.
- 优势场景:快速起步、单一技术应用, cần kết nối với sự kết hợp có thể quan sát được.

### Opik(Comet): Open Source Development Platform (Opik (Comet)  OSS phát triển nền tảng)

- Apache 2.0, nguồn mở hoàn toàn.
- 功能类似 Langfuse,延续 Comet 体系。
- 优势场景: đã sử dụng ML 团队 của Comet, mong muốn đạt được LLM 可观测性在同一界面中.

### SigNoz:OpenTelemetry 优先的完整 APM(SigNoz  OpenTelemetry-first full APM)

- Apache 2.0, thông qua OpenTelemetry đồng thời xử lý các ứng dụng quản lý hiệu suất chung (APM) và LLM.
- 优势场景:统一服务与 LLM 调用可观测性──

### 连接层:OpenTelemetry 与 GenAI 语义约定(Lím: OpenTelemetry + GenAI các quy ước ngữ nghĩa)

OpenTelemetry được công bố vào cuối năm 2025 GenAI 语义约定, bao gồm:`gen_ai.system``gen_ai.request.model``gen_ai.usage.input_tokens` tiêu thụ các công cụ của OTel có thể tương tác, mô hình sản xuất đang hình thành là:

1. Mỗi lần LLM 调用发发发符合 GenAI 约定 OTel.
2. 路由到 Helicone / Portkey 网关, hỗ trợ công việc hàng ngày.
3. Đồng thời gửi đến Phoenix / Langfuse  đánh giá nền tảng, kiểm tra trở lại.
4. 归档到冰山 数据湖, dùng Arize AX hoặc DuckDB 长期分析。

### 陷:在错误层埋点(Tạm: dùng dụng cụ ở lớp sai)

Trong khuôn khổ của một hệ thống thông minh, ví dụ: thêm LangSmith  theo dõi, sẽ được kết hợp với khuôn khổ này.

### 采样:不能保留全部内容(Mặt mẫu  bạn không thể giữ tất cả)

Mỗi ngày > 1M Khi yêu cầu, toàn bộ lượng theo dõi lưu giữ chi phí vượt quá LLM 调用 bản thân.

### 应记住的数值(Các con số bạn nên nhớ)

- Langfuse 免费云档:50K 事件/月。
- LangSmith: 39 đô la / người dùng / tháng.
- Helicone 免费档:100K 请求/月。
- Arize AX tuyên bố: quy mô hơn quy mô hơn 100 lần.
- OpenTelemetry GenAI 约定于 2025 年发布,2026 年广泛采用──

```figure
i4-otel-glue
```

## 实际应用( Sử dụng nó)

`code/main.py`模拟每天1M 追踪 trong toàn bộ lượng hấp thụ, lấy mẫu, lấy mẫu và sai sót trong chiến lược lưu giữ, báo cáo chi phí lưu trữ và thông tin bị mất riêng lẻ.

## 交付成果(Ship It)

本课产 出 `outputs/skill-observability-stack.md` Tùy thuộc vào kỹ thuật 、 quy mô 、 ngân sách và phép lựa chọn chiến lược

## 练习(Các bài tập)

1. Sử dụng LangChain nhóm cần phải mở nguồn quản lý có thể quan sát được, trong Langfuse và Opik chọn并论证.
2. Mỗi ngày 5M  theo dõi,Datadog 报价 $ 150K/月,计算Arizé AX 亏平衡点──
3. 设计组织规范中每次 LLM 调用必须包含的OpenTelemetry GenAI 属性集──
4. Phê-ni-x chỉ dùng để sản xuất có đủ hay không?
5. Helicone  Trợ lý bán hàng 20ms, P99 TTFT 300ms  Thời gian chấp nhận được?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| OpenLLMetry | “LLM 的 OTel” | LLM 的开源 OpenTelemetry 埋点 |
| GenAI 语义约定（GenAI conventions） | “OTel 属性” | LLM 调用的标准 OTel 属性名 |
| LangSmith | “LangChain 可观测性” | 与 LangChain 生态整合的商业平台 |
| Langfuse | “开源 LangSmith” | MIT 开源，功能相似 |
| Phoenix | “Arize 开发工具” | OpenTelemetry 原生开发/评估平台 |
| Arize AX | “规模化可观测性” | 商业零拷贝 Iceberg/Parquet 可观测性 |
| Helicone | “代理可观测性” | 收集 LLM 遥测的 HTTP 代理，附带网关能力 |
| Opik | “Comet 的 LLM 工具” | Comet 的 Apache 2.0 开源开发平台 |
| 会话回放（Session replay） | “重新运行追踪” | 回放包含工具调用的完整智能体会话 |
| 评估（Eval） | “离线测试” | 在标注数据集运行候选模型或提示词 |

## 延伸阅读(Vì tiếp tục đọc)

- [SigNoz：2026 年主要 LLM 可观测性工具](https://signoz.io/comparisons/llm-observability-tools/)
- [Langfuse：Arize AX 替代方案分析](https://langfuse.com/faq/all/best-phoenix-arize-alternatives)
- [PremAI：配置 Langfuse、LangSmith、Helicone、Phoenix](https://blog.premai.io/llm-observability-setting-up-langfuse-langsmith-helicone-phoenix/)
- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- [Arize Phoenix 文档](https://docs.arize.com/phoenix)
- [Helicone 文档](https://docs.helicone.ai/)
