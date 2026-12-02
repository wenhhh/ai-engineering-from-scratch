# 生产扩展:队列、检查点与持久性(Scalization of Production  Quay, Checkpoint, Durability)

> Có thể mở rộng nhiều hệ thống thông minh lên hàng ngàn hệ thống và hoạt động, cần**持久化执行（durable execution）**: Đường xếp thêm điểm kiểm tra, để bất kỳ quá trình làm việc nào có thể phục hồi bất kỳ hoạt động nào sau bất kỳ sự sụp đổ nào, giả định có xử lý thuê bao,  như các tác dụng phụ và xác định tái đặt.`thread_id`写入检查点(默认使用 Postgres); 工作进程崩会释租约,由另一个工作进程恢复──智能体可以无限休息,等待人工输入──**MegaAgent**(arXiv:2408.09955) Đối với mỗi nhóm người quản lý và quản lý của các nhà sản xuất và người tiêu dùng, có 3 trạng thái:**纤程 / 异步（Fiber/async）**优于每任务一线程:线程 99% 的时间空等待代币,纤程在I/O 时协作式让出执行权──相反观点:Ashpreet Bedi'sScaling Agentic Software主张,在载证明需要更多组件前,只用**FastAPI + Postgres，不加其他东西**; Simple architecture can go farther than anticipated. 本课构建持久化检查点日志, có trạng thái chuyển đổi từng nhóm làm việc của một người thông minh, khác biệt với các đường dẫn so với mô tả, và thực hiện từ các nguyên tắc thực tế của Simple Begin.

**Type:** Learn + Build
**Languages:** Python (stdlib, `asyncio`, `sqlite3`), TypeScript
**Prerequisites:** Phase 16 · 09 并行群体网络（Parallel Swarm Networks）, Phase 16 · 13 共享记忆（Shared Memory）
**Time:** ~75 分钟

## 问题(vấn đề)

Nhiều loại cơ thể thông minh hoạt động trên một sổ cái, ba loại cơ thể thông minh sử dụng chung các biến cố trong ký ức.

- 智能体有时运行数小时(长期研究、人在回路中等) ⋅
- 工作进程会崩, khởi động lại trạng thái bị mất.
- Lượng tải trọng đỉnh là 10 lần so với giá trị trung bình, cần phải mở rộng cấp độ.
- Người dùng theo thông minh vận hành thanh toán, phí cần phải đúng một lần ngữ义。

Trong khi đó, các nhà nghiên cứu đã cho thấy rằng các vấn đề về sự cố trong quá trình lưu trữ không thể giải quyết được.

1. 带检查点工作流引擎(Temporal、LangGraph 运行时)
2. 带状态存储的消息队列(Postgres + SQS/RabbitMQ)
3. 行动者模型框架(MegaAgent cho mỗi cơ thể thông minh đặt nhà sản xuất và người tiêu dùng)
4. 自行搭建 FastAPI + Postgres(Bedi 的主张)

Bài học này xây dựng phiên bản nhỏ của mỗi chương trình.

## 概念(Concept)

### 持久化执行模式(Việc thực hiện bền vững, mô hình)

持久化执行引擎在每步(LangGraph 称为超步) sau持久化完整程序状态──崩时:

```
工作进程在步骤中途崩溃
  -> 租约超时
  -> 另一个工作进程接手 thread_id
  -> 从最后的检查点恢复
  -> 不产生重复副作用
```

成立条件:

- **可序列化状态（Serializable state）。**Tất cả các trạng thái của cơ thể thông minh đều phải được duy trì.
- **确定性恢复（Deterministic resume）。**给定相同的状态和输入,智能体产生相同的行动 (或将LLM 调用交给外部确定性预言机)
- **幂等副作用（Idempotent side effects）。**Ngoại Bộ调用 () 等, hoặc sử dụng để重键.

LangGraph 在每个超步后写检查点;Temporal 在每个活动后写入;Restate 使用事件追溯日志──三者实现相同模式──

### Mỗi bước kiểm tra điểm vận hành thời gian (một điểm kiểm tra từng bước chạy thời gian)

以 LangGraph 运行时为例: Mỗi cơ thể thông minh có một `thread_id`; trạng thái là một loại từ điển; mỗi bước tiến đến điểm kiểm tra viết một dòng.`interrupt()`chờ nhập nhân tạo; vận hành trong trạng thái ổn định và giải phóng quá trình công việc.

Đây là một thiết kế sản xuất tham khảo cho tháng 4 năm 2026.

### Đội ngũ cá nhân của MegaAgent (MegaAgent's queue per agent)

ArXiv:2408.09955  mô tả một thí nghiệm quy mô: đơn lẻ tập thể trong hàng ngàn并发智能体── cấu trúc như sau:

```
智能体 i：
  state ∈ {Idle, Processing, Response}
  in_queue   <- 发给智能体 i 的消息
  out_queue  -> 回复 + 副作用

协调者：
  组内聊天（同组智能体）
  组间管理员聊天（高层路由）
```

两层协调使组内对话保持密集,组间对话保持稀疏, đây là mô hình duy trì chi phí tuyến tính dưới quy mô của hàng ngàn cơ thể thông minh.

### 异步与每任务一线程(Async vs thread-per-job)

LLM 调用受 I/O 限制──等下一个代币线程 99% thời gian là空── mỗi线程 chiếm khoảng 1MB 内存; 10.000 个并发调用, chỉ cần 10GB──

纤程(Python `asyncio`、Go goroutines、Rust `tokio`(với các công nghệ khác nhau, các công nghệ khác nhau cũng được sử dụng để tạo ra các công nghệ khác nhau.

Ví dụ: bị CPU 限制后处理(嵌入、分词器技巧) vẫn cần đường dẫn hoặc quy trình──将 I/O 层与 CPU 层分离──

### Bedi 的相反观点(Bedi's counterpoint)

Scaling Agentic Software(Ashpreet Bedi,2026) cho rằng, hầu hết các nhóm đang có quá nhiều thiết kế:

- FastAPI + Postgres.
- Mỗi lần vận hành của một cơ thể thông minh đối với một dòng; sử dụng 乐观并发原地更新状态.
-  Thông qua `pg_notify`Hoặc đơn giản của Celery 工作进程执行后台任务──
- Trong ứng dụng mã hóa thực hiện lại thử chiến lược.

Khi hoạt động của một thiết bị thông minh trên máy tính không đủ 100 lần, quy mô nhiệm vụ có thể kiểm soát được, thường là tất cả những gì cần thiết.

Nguyên tắc: Khi gặp vấn đề cụ thể mà cấu trúc đơn giản không thể giải quyết, chỉ áp dụng khung thực hiện lâu dài.

### 恰好一次语义(Tương đương một lần ngữ nghĩa)

Đối với thanh toán vận hành, cần phải có hiệu quả và đúng một lần

- **每次运行一个去重键（Dedup key per run）。**Trong mỗi tác dụng phụ điều chỉnh mang nó.
- **发件箱模式（Outbox pattern）。**副作用 trước được viết vào bảng, sau đó được thực hiện bởi quá trình độc lập.
- **补偿事务（Compensating transactions）。**副作用 thành công, nhưng ghi chép theo dõi viết thành công, sắp xếp đền bù.

Những thứ này là mô hình kỹ thuật cơ sở dữ liệu, không phải là LLM đặc biệt.

### 彩虹部署 (Rainbow deployment)

Hệ thống nghiên cứu đa năng của Anthropic sử dụng 彩虹部署:多个智能体运行时版本并发行,避免每次代码部署都终止长时智能体──让一部分流量金丝雀试用新版本;后旧版本中的智能体完成,再退役旧版本──

Đây là một thực tiễn tiêu chuẩn của hệ thống có trạng thái dài; điểm thích hợp năm 2026 là, hệ thống thông minh bền vững trong một số giờ, vì vậy chu kỳ triển khai phải phù hợp với điều này.

### 典型生产检查清单(Dân hiệu sản xuất kiểm tra)

- 持久化状态(检查点、快照,或发件箱 + 可重放日志)
-  Các tác dụng phụ khác
- Vì LLM 调用提供异步 I/O层──
- Ít nhất một lần gửi đi và đi lại.
-                                                                                                                                                                                                                                                               
- 可观测性: từng cơ thể thông minh轨迹, siêu步审计,重试计计器.

```figure
sw-checkpoint-replay
```

## 动手构建(Xây dựng nó)

`code/main.py`实现:

- `CheckpointStore`: E SQLite 为后端、以线程 ID 为关键的检查点日志──每个超步添加一行──
- `run_with_checkpoint(agent, thread_id)`:模拟运行中崩, do quá trình làm việc thứ hai từ điểm kiểm tra cuối cùng phục hồi.
- `AgentQueue`:逐智能体的无力 / Processing / Response 状态机,带小型工作队列──
- `demo_async_vs_threads()`: phân biệt thông qua không đồng bộ và các đường dây vận hành 500 个并发模拟LLM 调用, báo cáo thực tế tiêu thụ thời gian và ước tính của đỉnh giá trị内存

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:模拟崩后从检查点恢复成功;异步版本在 < 1秒内处理 500 发调;线程版本需要几秒,且每个发单元使用内存高出若干数级.

## 实际使用(Tận dụng nó)

`outputs/skill-scaling-advisor.md`Để duy trì các chương trình thực hiện cung cấp các khuyến nghị:FastAPI + Postgres、LangGraph 运行时、Temporary或自定义──根据负载、状态保留需求和部署频率校准──

## 交付上线(Ship It)

典型生产加固:

- **从简单开始（Start simple，Bedi 原则）。**Sử dụng FastAPI + Postgres, cho đến khi đo chứng minh nó không hiệu quả.
- **优化前先全面埋点（Instrument everything before optimizing）。**逐次运行延迟直方图、每步耗时、重试次数、失败分类──
- **副作用采用发件箱模式（Outbox pattern for side effects）。**Đặc biệt là thanh toán và API bên ngoài
- **彩虹部署（Rainbow deploys）。**Trong thời gian triển khai, không ngừng hoạt động của các hệ thống thông minh.
- **遇到以下具体问题时，采用持久化执行引擎（Adopt durable-execution engines，Temporal / LangGraph / Restate）：**长达一小时的人在回路等待、跨区域协调、复杂重试 / 补偿策略──
- **I/O 层采用异步（Async for the I/O layer）。**Các đường dây chỉ được sử dụng để xử lý sau khi bị hạn chế bởi CPU.

## 练习(Các bài tập)

1. 运行 `code/main.py`❖ xác nhận điểm kiểm tra phục hồi hiệu quả; đo sự khác biệt trong các bước và đường dây.
2. 实现**发件箱（outbox）**表: mỗi lần dùng công cụ trước viết vào hộp gửi, sau đó được thực hiện bởi một thói quen độc lập / nhiệm vụ.
3. 模拟**彩虹部署（rainbow deploy）**: hai phiên bản đang chạy; mỗi đường dẫn một nửa thread_ids mới; xác nhận các thread đang được tiến hành trên phiên bản cũ không bị gián đoạn.
4. Trong phiên bản FastAPI + Postgres tự xây dựng, trong phiên bản chạy, các chức năng nào tốn nhiều thời gian nhất?
5. 阅读 MegaAgent(arXiv:2408.09955) 第 3 节──其两层协调(组内 + 组间管理员聊天) là rõ ràng── vẽ ra cách sẽ được chiếu vào các dòng dòng dòng dòng dòng dòng dòng dòng dòng dòng dòng dòng dòng dòng dòng dòng dòng.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 持久化执行（Durable execution） | “持久化程序状态” | 引擎在每个超步后写入状态；崩溃恢复具有确定性。 |
| 超步（Super-step） | “事务边界” | 检查点之间的工作单元。LangGraph 术语。 |
| thread_id | “智能体运行标识符” | 绑定检查点与恢复逻辑的键。 |
| 幂等性（Idempotency） | “可安全重试” | 重复副作用产生的结果与执行一次相同。 |
| 发件箱模式（Outbox pattern） | “解耦副作用” | 将意图写入表；由独立执行器执行并标记完成。 |
| 至少一次投递（At-least-once delivery） | “可能重复” | 消息队列语义；去重键使消费者实现有效一次。 |
| 彩虹部署（Rainbow deploy） | “版本重叠” | 长时工作负载期间，多个运行时版本并发存在。 |
| 异步纤程（Async fiber） | “协作式让出” | 用户态并发；对于受 I/O 限制的负载，比线程便宜。 |
| 检查点（Checkpoint） | “状态快照” | 超步边界处的序列化状态，是恢复的关键。 |

## 延伸阅读(Vì tiếp tục đọc)

- [LangChain：生产级深度智能体背后的运行时（The runtime behind production deep agents）](https://www.langchain.com/conceptual-guides/runtime-behind-production-deep-agents):LangGraph 运行时设计。
- [MegaAgent](https://arxiv.org/abs/2408.09955): từng nhà sản xuất và tiêu dùng hàng ngũ; hàng ngàn并发智能体的两层协调──
- [Matrix](https://arxiv.org/abs/2511.21686): để có thể làm cho các nhóm tin tức như một cơ sở phối hợp của khung phân tâm hóa.
- [Temporal 文档（docs）](https://docs.temporal.io/):: định kỳ thực hiện của tham khảo công việc dòng động cơ
- [Anthropic：多智能体研究系统（Multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system):包含彩虹部署在内的生产经验──
