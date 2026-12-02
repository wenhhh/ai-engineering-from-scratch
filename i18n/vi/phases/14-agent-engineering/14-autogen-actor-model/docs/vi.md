# 智能体的参与者模型:异步消息与带类型运行时(The Actor Model for Agents  Async Messages and Typed Runtimes)

> 将智能体视为参与者(Actor):异步消息交换、事件驱动处理器、故障隔离和自然并发──AutoGen v0.4(Microsoft Research,2025 年 1 月) xoay quanh mô hình này tái thiết kế 编排智能体; framework hiện đang ở trong mô hình bảo trì, Microsoft Agent Framework(2025 年 10 月公开预览) là người kế nhiệm sản xuất của nó──

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 12（工作流模式，Workflow Patterns）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Mô hình người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia: Nhóm người tham gia:
- Nói ra ba tầng API của AutoGen v0.4: Core, AgentChat, và các tiện ích riêng rẽ.
- 解释 tại sao sẽ thông báo truyền tải và hiểu được, có thể cung cấp sự tách biệt và tự nhiên并发.
- Khi sử dụng Python  tiêu chuẩn để thực hiện người tham gia hoạt động, nó sẽ chuyển quá trình đánh giá mã thông minh hai bên lên nó.

## 问题(Vấn đề)

Phần lớn các khuôn khổ của các cơ thể thông minh là đồng bộ: một cơ thể thông minh sản xuất, một cơ thể tiêu thụ, đều đang được sử dụng.

Câu trả lời của AutoGen v0.4 là mô hình người tham gia. Mỗi cơ thể thông minh đều có người tham gia hộp thư nhận riêng. Thông tin là phương thức giao tiếp duy nhất, khi chạy sẽ được chuyển giao và hiểu.

## 概念(The Concept)

### 参与者(Các diễn viên)

参与者拥有:

- Tình trạng riêng, bên ngoài không thể truy cập trực tiếp.
- 收件箱(Inbox),即消息队列。
-  xử lý:`receive(message) -> effects`, hiệu quả có thể là 回复发送给其他参与者创建新参与者更新状态停止自身──

Hai người tham gia không thể chia sẻ bộ nhớ, chỉ có thể gửi tin nhắn.

### 三个 API 层(Ba lớp API)

AutoGen v0.4 sẽ chia các giao diện thành ba tầng:

1. **Core。**底层参与者框架,包含 `AgentRuntime``Agent``Message``Topic`异步消息交换,事件驱动
2. **AgentChat。**任务驱动的高层 API, thay thế v0.2 của ConversableAgent.`AssistantAgent``UserProxyAgent``RoundRobinGroupChat``SelectorGroupChat`
3. **Extensions。**集成层, bao gồm OpenAI、Anthropic、Azure、工具和记忆──

### Tại sao giải thích quan trọng (Why decoupling matters)

Trong v0.2 模型中,调用 `agent_a.chat(agent_b)`会同步阻塞代理_a, cho đến khi agent_b 返回.`send(agent_b, msg)`Để gửi thông điệp vào hộp thư của đại lý_b sẽ quay lại ngay sau khi gửi, vận hành sẽ được gửi sau đó.

- **故障隔离（Fault isolation）。**智能体 B 崩 sẽ không làm cho智能体 A 崩; vận hành khi bắt b 处理器 thất bại, quyết định lại cách xử lý, ví dụ như ghi chép、重试、送入死信队列。
- **自然并发（Natural concurrency）。**Đồng thời có nhiều tin tức trên đường, các thành viên khác nhau đã xử lý hộp thư riêng của họ.
- **适合分布式（Distribution-ready）。**Dù người tham gia trong cùng một quá trình hay trên máy chủ khác, hộp nhận + 传输 đều là cùng một chi tiết.

### 拓(Topologies)

- **RoundRobinGroupChat。**智能体按固定顺序轮流执行──
- **SelectorGroupChat。**选择器智能体根据对话上下文决定下一位执行者──
- **Magentic-One。**面向网页浏览、代码执行、文件处理参考多智能体团队,建立在 AgentChat 之上──

### 可观测性(Sự quan sát)

内置 OpenTelemetry 支持──每条消息输出一个跨度(Spanish),工具调用按照2026年 OTel GenAI 语义约定(第 23 课)携带 `gen_ai.*`属性.

### 状态:维护模式(Statu: chế độ bảo trì)

Đầu năm 2026, AutoGen v0.7.x đã được ổn định, có thể sử dụng trong nghiên cứu và nguyên mẫu. Microsoft đã phát triển tập trung chuyển hướng hướng sản xuất các sản phẩm tiếp theo của Microsoft Agent Framework.

```figure
actor-mailbox
```

## 动手实现(Construit It)

`code/main.py`实现标准库参与者运行时:

- `Message`:带类载荷,包含 `sender``recipient``topic``body`
- `Actor`:带 `receive(message, runtime)`                                                                                                                                                                                                                                                              
- `Runtime`: bao gồm các chuỗi chia sẻ, chuyển tiếp, vòng lặp các sự kiện bị tách biệt.
- 双参与者演示:`ReviewerAgent`评审代码,`ChecklistAgent`运行检查清单; hai bên trao đổi thông tin cho đến khi đạt được sự đồng ý.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹 trình bày thông tin được đưa ra, một người tham gia xảy ra tình trạng cố tình và người khác không sụp đổ, cũng như cả hai bên nhận được kết luận chung.

## 实际应用( Sử dụng nó)

- **AutoGen v0.4/v0.7**(维护中): hỗ trợ ổn định nghiên cứu, nguyên mẫu và nhiều mô hình thông minh.
- **Microsoft Agent Framework**:生产继任者,2025 年 10 月公开预览; trong API được cập nhật sử dụng cùng một mô hình người tham gia tư tưởng。
- **LangGraph 群体拓扑（Swarm topology）**(第 13 课): Thông qua chia sẻ công cụ giao tiếp để thực hiện mô hình tương tự.
- **自定义参与者运行时（Custom actor runtime）**: cần truyền tải cụ thể, ví dụ như NATS、RabbitMQ、gRPC。

## 交付成果(Ship It)

`outputs/skill-actor-runtime.md`Để xác định nhiệm vụ nhiều cơ thể thông minh tạo ra ít nhất người tham gia hoạt động khi và mô hình đội, có thể chọn RoundRobin hoặc Selector.

## 练习(Các bài tập)

1. 添加死信队列(Dead-letter queue,DLQ): xử lý bị bỏ ra bất thường, sẽ thất bại消息暂存,供人工检查.
2. 实现 `SelectorGroupChat`: chọn器 tham gia theo trạng thái cuộc hội thoại chọn người xử lý 下一条消息。
3. 添加分布式传输: sử dụng JSON-over-HTTP 服务器 thay thế trình trong hàng, cho phép người tham gia hoạt động trong các trình khác nhau.
4. Để mỗi thông tin kết nối với OTel 跨度, hoặc không có hoạt động thay thế thực hiện.`gen_ai.agent.name``gen_ai.operation.name`
5. 阅读 AutoGen v0.4 架构文章──将玩具实现迁移到真实 `autogen_core`API... Bạn bỏ qua những nội dung quan trọng cho sản xuất?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 参与者（Actor） | “智能体” | 私有状态 + 收件箱 + 处理器，没有共享内存 |
| 消息（Message） | “事件” | 带类型载荷，是参与者唯一交互方式 |
| 收件箱（Inbox） | “邮箱” | 每参与者的待处理消息队列 |
| 运行时（Runtime） | “智能体宿主” | 路由消息并隔离故障的事件循环 |
| 主题（Topic） | “通道” | 参与者间命名的发布订阅路由 |
| 故障隔离（Fault isolation） | “让它崩溃” | 单个参与者失败不会使其他参与者崩溃 |
| RoundRobinGroupChat | “固定轮转团队” | 智能体按顺序轮流执行 |
| SelectorGroupChat | “上下文路由团队” | 选择器决定下一位执行者 |
| Magentic-One | “参考团队” | 面向网页、代码、文件的多智能体团队 |

## 延伸阅读(Vì tiếp tục đọc)

- [AutoGen v0.4，Microsoft Research](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/): tái thiết kế bài viết:
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview): hình thức thay thế方案
- [OpenTelemetry GenAI 语义约定（Semantic conventions）](https://opentelemetry.io/docs/specs/semconv/gen-ai/):AutoGen 默认输出跨度──
