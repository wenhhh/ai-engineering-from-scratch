# 生产运行时:队列、事件与定时任务(Lời chạy sản xuất: Lịch, Sự kiện, Cron)

> 生产智能体运行在六种形式:请求响应,流式,持久执行,队列式后台,事件驱动,定时运行,先选形态,再选框架, 转选框架, 转选框架, 转选框架, 转选框架, 转选模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运模式, 转运行等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 13（LangGraph），第 14 阶段 · 22（语音）
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 列出六种生产运行时形态,并为每种匹配框架或产品模式.
- 解释持久执行 (Langgraph) Tại sao đối với nhiệm vụ chu kỳ dài là quan trọng.
- 描述事件驱动运行时及 Claude Managed Agents 的适用场景──
- Giải thích tại sao khả quan là cơ sở không thể thiếu của cơ thể thông minh nhiều bước.

## 问题(Vấn đề)

生产智能体会遇到 Jupyter 笔记本难以暴露故障:第37步网络超时"",用户在语音通话中途挂"",定时任务因机器重启而终止"",后台工作者内存耗尽"",运行时形态决定哪些失败可以恢复"",

## 概念(The Concept)

###                                                                                                                                                                                                                                                               

- Đồng thời HTTP, người dùng chờ kết thúc.
- Chỉ phù hợp cho nhiệm vụ ngắn, <30 giây.
- 技术:Agno(Python + FastAPI)、Mastra(TypeScript + Express/Hono/Fastify/Koa)。
- 可观测性: tiêu chuẩn HTTP 访问日志与 OTel 跨度。

### 流式(Streaming)

- 通过SSE hoặc WebSocket 逐步输出──
- LiveKit sẽ mở rộng nó cho WebRTC của tiếng và video (第 22 课) 👇
- 技术: bất cứ hỗ trợ dòng chảy như kết quả của khung,加上能处理 SSE/WS 的前端.
- 可观测性: từng khối计时、首词元延迟、尾延迟。

### 持久执行(Việc thực hiện bền vững)

- Mỗi bước sau đó, lập điểm kiểm tra cho trạng thái, tự động phục hồi sau thất bại.
- AutoGen v0.4  mô hình người tham gia sẽ thất bại tách biệt thành một đơn vị thông minh (第 14 课)
- Khả năng phân biệt nhân tạo cốt lõi của LangGraph (第 13 课)
- Số bước không biết và khôi phục chi phí cao thời gian không thể thiếu.

### 队列式 / 后台(Lễ dựa trên hàng / nền)

- 作业进入队列,工作者领取, thông qua Webhook hoặc đăng tải kết quả tham gia trở lại.
- Đối với các cơ thể thông minh chu kỳ dài không thể thiếu; theo thông báo sử dụng máy tính nhân tạo, mỗi nhiệm vụ có thể có hàng chục đến hàng trăm bước.
- 技术:Celery(Python)、BullMQ(Node)、SQS + Lambda(AWS)、自定义实现。
- 可观测性: hàng ngũ độ sâu, từng công việc, phân bố chậm, phân phối chết, hàng ngũ

### 事件驱动(Tạo hành sự kiện)

- 智能体订阅触发条件: 新邮件、PR 创建、定时任务触发。
- Claude quản lý đại lý 开箱即用地覆盖此场景 ((第 17 课) 〕
- Chuyển động của nhóm người lao động (CrewAI Flows)
- 可观测性:触发来源、事件到启动的延迟、智能体延迟──

### 定时运行(Định hành)

- 周期运行的 Cron 式智能体──
- Với sự kết hợp lâu dài, để thất bại của đêm hoạt động tiếp tục trong tiếp theo tác động.
- 技术:Kubernetes CronJob + 持久框架;托管服务如Render cron、Vercel cron。

### 2026 年部署模式(2026 mô hình triển khai)

- **CrewAI Flows**: được sử dụng để thúc đẩy sản xuất
- **Agno**:以无状态 FastAPI 服务 Python 微服务。
- **Mastra**: Thông qua Express、Hono、Fastify、Koa 服务器适配器嵌入──
- **Pipecat Cloud / LiveKit Cloud**:托管语音(第 22 课) 』
- **Claude Managed Agents**:托管长时间异步工作。

### 可观测性是必要基础 (Để quan sát là chịu tải)

Không có OpenTelemetry GenAI 跨度(第 23 课) cũng như Langfuse/Phoenix/Opik 后端(第 24 课),就无法调试在第 40 步失败的多步骤智能体── trong sản xuất đây không phải là một lựa chọn── nó quyết định bạn là 快速调试,还是增加日志后从头重放──

### 生产运行时的失效点 (nơi thời gian chạy sản xuất không hiệu quả)

- **形态选择错误（Wrong shape choice）。**Để 5 phút chọn nhiệm vụ yêu cầu đáp ứng. Người dùng sẽ cắt kết nối, người lao động tiếp tục tích lũy, cố gắng thêm tải trọng.
- **没有死信队列（No DLQ）。**队列工作者没有死信机,失败作业就消失──
- **不透明的后台工作（Opaque background work）。**后台智能体运行却不引出追踪, cho đến khi người dùng báo cáo才知道失败──
- **跳过持久状态（Skipping durable state）。**Bất cứ điều gì vượt quá 30 giây và không thể chịu được chi phí khởi động lại, đều cần phải được thực hiện lâu dài.

```figure
wb-runtime-shapes
```

## 动手实现(Construit It)

`code/main.py`                                                                                                                                                                                                                                                              

- Xin hãy đáp ứng, sử dụng hàm thông thường.
- 流式处理器, sử dụng máy tạo
- 带死信队列的队列式工作者──
- 事件触发器注册表──
- Cục điều chỉnh Cron 式调度器──

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

输出:五条追踪展示不同形态处理相同任务的行为──同样智能体逻辑,不同外──第六种形态持久执行,特意放在第13课 LangGraph 检查点讲解──

## 实际应用( Sử dụng nó)

- **请求响应（Request-response）**: Chatting式用户体验──
- **流式（Streaming）**: từng bước đáp ứng:
- **持久执行（Durable）**:长周期任务。
- **队列（Queue）**: lượng, bước đi, thời gian chạy
- **事件（Event）**:智能体响应外部事件──
- **定时任务（Cron）**:维护工作,如记忆整合,评估,成本报告.

## 交付成果(Ship It)

`outputs/skill-runtime-shape.md`Để chọn các nhiệm vụ, chọn các hoạt động, và kết nối các hoạt động cần thiết.

## 练习(Các bài tập)

1. Trong công nghệ của riêng mình, sẽ có 1 课 ReAct vòng chuyển sang tất cả 6 hình thức.
2. Để biểu diễn hàng loạt tăng hàng loạt người chết.
3. 编写定时触发的评估智能体, mỗi đêm đánh giá ngày quan trọng nhất 20 条追踪
4. 实现带背压(backpressure) 流式输出: khách hàng缓慢时暂停智能体.
5. 阅读 Claude quản lý đại lý 文档.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 请求响应（Request-response） | “同步” | 用户等待，仅用于短任务 |
| 流式（Streaming） | “SSE / WS” | 逐步输出，改善体验，可按块观测延迟 |
| 持久执行（Durable execution） | “失败后恢复” | 对状态建立检查点，从最后一步重启 |
| 队列式（Queue-based） | “后台作业” | 生产者 / 工作者池 / 死信队列 |
| 事件驱动（Event-driven） | “基于触发器” | 智能体响应外部事件 |
| DLQ | “死信队列（Dead-letter queue）” | 暂存失败作业的位置 |
| Claude Managed Agents | “托管执行框架（Harness）” | Anthropic 托管的长时间异步工作，带缓存与压缩 |

## 延伸阅读(Vì tiếp tục đọc)

- [LangGraph 概览](https://docs.langchain.com/oss/python/langgraph/overview):持久执行细节
- [Claude Managed Agents 概览](https://platform.claude.com/docs/en/managed-agents/overview):托管长时间异步
- [Anthropic《引入计算机使用能力》（Introducing computer use）](https://www.anthropic.com/news/3-5-models-and-computer-use)Mỗi nhiệm vụ từ 10 đến 100 bước
- [AutoGen v0.4（Microsoft Research）](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/): participants模型故障隔离
