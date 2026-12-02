# 综合项目第 28 课: sử dụng OTel GenAI 跨度与 Prometheus 指标实现可观测性(Capstone Lesson 28: Quan sát bằng OTel GenAI Spans và Prometheus Metrics)

> Không có khả năng quan sát được) của một khung vận hành của một hệ thống thông minh, một hộp đen liên tục chi tiền.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 第 19 阶段第 25 课（验证关卡）、第 26 课（沙箱）、第 27 课（评估框架），第 13 阶段第 20 课（OpenTelemetry GenAI），第 14 阶段第 23 课（OTel GenAI 约定）
**Time:** 约 90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 构建符合OpenTelemetry GenAI 语义约定的跨度数据类──
- 实现 JSON Lines(JSONL)导出器, mỗi行写入一个自包含跨度──
- 构建带标签的计计器与直方图,并以普罗密斯 文本形式暴露──
- Użu跨度上下文管理器 (Context Manager) gói bất kỳ đối tượng có thể điều chỉnh, ghi lại thời gian, trạng thái và bất thường.
- 验证输出跨度可经 `json.loads`往返解析,并符合规范结构──

## 问题(Vấn đề)

Trong sinh sản có thể tạo ra ba loại hồ sơ: mô hình sử dụng, dụng cụ thực hiện, kiểm tra và quyết định. Không có cấu trúc, không có cấu trúc.

Một trong những mô hình thất bại là thiếu theo dõi. Một trong những vấn đề xuất hiện, tài liệu duy nhất là 500 bài viết. Không có tài liệu nào được sử dụng trong quá khứ.

Thứ hai là không thể phân tích được. Các khung viết跨度, nhưng sử dụng tự tạo các字段name, Grafana, Honeycomb, Jaeger và các công cụ lệnh địa phương đều không thể đọc được. Vì跨度 không có tiêu chuẩn, các công cụ hiện có trong nhóm kỹ thuật không được sử dụng trên sân.

Thứ ba là không có dấu chỉ tập hợp. Trong truy cập có thể thấy một lần缓慢工具调调, nhưng không thể trả lời trong quá khứ một giờ đọc_file 调用的第95 百分位 ((p95) 延迟是多少, vì chỉ có truy cập, không có dấu chỉ.

OpenTelemetry GenAI 语义约定正是为此而存在. Nó xác định một小组 tiêu chuẩn thuộc tính, được sử dụng chung bởi các mô hình ngôn ngữ lớn.

## 概念(The Concept)

```mermaid
flowchart TD
  Call[工具调用 / 模型调用 / 关卡决策] --> Span["SpanBuilder.span()<br/>上下文管理器"]
  Span --> GenAI[GenAISpan<br/>trace_id / span_id / name<br/>attributes:<br/>gen_ai.system<br/>gen_ai.request.*<br/>gen_ai.usage.*<br/>start, end, status]
  GenAI --> Writer[JSONLWriter]
  GenAI --> Metrics[MetricsRegistry]
  Writer --> Traces[traces.jsonl]
  Metrics --> Prom[/metrics 文本/]
```

Mỗi hoạt động trong framework đều có thể tạo ra một bước trong quá trình thực hiện của các hoạt động trong framework.`gen_ai.chat``gen_ai.tool.execution`(■) phù hợp với các thuộc tính được quy định bởi GenAI ∞ bắt đầu và kết thúc thời gian, cũng như trạng thái

GenAI đã chuẩn hóa các tính năng này:`gen_ai.system`(ví dụ:`anthropic``openai`)`gen_ai.request.model`(模型标识)`gen_ai.request.max_tokens``gen_ai.usage.input_tokens``gen_ai.usage.output_tokens``gen_ai.response.model``gen_ai.response.id``gen_ai.operation.name`, cũng như các công cụ đặc biệt`gen_ai.tool.name``gen_ai.tool.call.id`

导出器 viết JSONL, mỗi dòng một đối tượng JSON. Đây là công cụ dưới đây có thể xử lý流式、grep 搜索和导入的最简单格式.

Chỉ số và theo dõi lưu trữ.`tools_called_total{tool="read_file"}`直方图记录观察到的延迟:`tool_latency_ms{tool="read_file"}`                                                                                                                                                                                                                                                              

```figure
trace-spans
```

## 架构(Kiến trúc)

```mermaid
flowchart LR
  Harness[AgentHarness<br/>第 25–27 课] --> Span[SpanBuilder<br/>上下文管理器 / 属性 / 状态]
  Span --> Exporter[JSONLExporter<br/>traces.jsonl]
  Span --> Metrics[MetricsRegistry<br/>计数器 / 直方图]
  Metrics --> Prom[Prometheus 文本<br/>暴露格式]
```

跨度构建器 là một loại nhỏ,`span(name, attrs)`方法返回上下文管理器──上下文管理器进入时记录开始时间,退出时记录结束时间; nếu xảy ra bất thường则附加异常信息,再将完成跨度送给导出器──

Chỉ số đăng ký được tạo thành từ hai chữ cái.`{(name, frozen_labels): int}`; hình ảnh trực tiếp sẽ giữ nguyên mẫu trong danh sách, được sắp xếp cho Prometheus hình ảnh trực tiếp bucket)

## 构建内容(Những gì bạn sẽ xây dựng)

`main.py`提供:

1. `GenAISpan`数据类:trace_id、span_id、parent_span_id、name、attribut、start_unix_nano、end_unix_nano、status、status_message、events。
2. `SpanBuilder`类, cung cấp `span(name, attrs, parent=None)`上下文管理器.
3. `JSONLExporter`类,其 `export(span)`方法追加一行.
4. `Counter``Histogram`类及 `MetricsRegistry`
5. 生成文本格式输出 `prometheus_exposition(registry)`
6. `wrap_tool_call(name)`装饰器(Dekorator),输出跨度并更新标标──
7. 演示:合成完整的智能体调用(gen_ai.chat 跨度包围工具跨度),写入 traces.jsonl,打印 Prometheus 暴露文本,以退出码零结束。

追踪标识是16 字节值(32 位十六进制字符),跨度标识是8 字节值(16 位十六进制字符),两者均截取自随机 `uuid4`十六进制串, phù hợp với OTel sử dụng của W3C Trace Context 长度规范──导出器从不抛出异常;输入输出错误会被报告,但框架继续运行──

直方图使用固定的毫秒级延迟桶边界(5、10、25、50、100、250、500、1000、2500、5000、10000、+Inf), đây là phiên bản ngắn gọn của OTel SDK 默认边界(

## Tại sao không sử dụng opentelemetry-sdk (tại sao được quét bằng tay thay vì opentelemetry-sdk)

OTel Python 软件开发工具包 (SDK) là một phần mềm phát triển phần mềm thực tế, cũng có nghĩa là hàng ngàn dòng mã  OTLP 导出器的后台导出线程,以及超出本课预算的运行开销――手工实现用于讲清传输格式――生产环境将相同属性连接到正式SDK,就能直接获得OTLP 导出器、批处理和资源检测能力――

GenAI 语义约定在规范中仍标记为开发中,且过去也曾重命名过属性, ví dụ:`gen_ai.usage.prompt_tokens`已更名为 `gen_ai.usage.input_tokens`❖ Hãy cố định phiên bản của bạn và nâng cấp SDK ⋅ đồng bộ

## 与路线 A 的其他部分组合(Làm thế nào điều này kết hợp với phần còn lại của Đường A)

Chương 25  Khóa xây dựng chuỗi kết nối, Chương 26  Khóa xây dựng, Chương 27  Khóa xây dựng khung đánh giá, Chương 28  Khóa làm cho người ta có thể quan sát, Chương 29  Khóa sử dụng các bước của biểu diễn từ đầu đến cuối, và cuối cùng in Prometheus 文本, Chương 29  Khóa làm cho người ta có thể quan sát được

## 运行(Để chạy nó)

```bash
cd phases/19-capstone-projects/28-observability-otel-traces
python3 code/main.py
npx tsx code/main.ts
python3 -m pytest code/tests/ -v
```

演示在本课工作目录生成 `traces.jsonl`(结束时清理), sau đó in 3 mẫu băng, tái in bộ máy tính toán và hình ảnh trực tiếp Prometheus 暴露文本――测试证 băng trình tự hóa ngược lại, tiêu chuẩn GenAI 属性存在、 bộ máy tính toán chính xác gia tăng, cũng như kết quả trực tiếp 暴露 chứa dự kiến số lượng桶――
