# 并行 / 群体 / 网络化架构(Tương đồng / Swarm / Networked Architectures)

> Đối với người giám sát, đây không có người quyết định trung tâm. Trong khi đó, người quản lý có thể xem xét các thông tin liên kết của các dòng phân phối, loại bỏ các dòng tập tin.

**Type:** Learn + Build
**Languages:** Python (stdlib, `threading`, `queue`), TypeScript
**Prerequisites:** Phase 16 · 05 监督者模式（Supervisor Pattern）, Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## 问题(vấn đề)

Người giám sát có thể mở rộng đến vài người làm việc, đó là vài trăm người? Người giám sát tự mình sẽ trở thành một chai: ai làm những gì mỗi quyết định đều qua một cơ thể thông minh.

群体架构反转设计── không còn do các nhà hoạch định trung tâm phát hành, mà là những người làm việc từ các nhóm chia sẻ nhiệm vụ──协调内置于事件总线语义──没有编排者, hệ thống có thể tiếp tục mở rộng cho đến khi các nhóm đạt đến giới hạn──

## 概念(Concept)

### 结构(Tình hình)

```
                ┌──── 共享队列 ───────┐
                │                      │
       ┌────────┼────────┐  ◄──────┬───┘
       ▼        ▼        ▼         │
     工作者   工作者   工作者   工作者
      A        B        C        D
       │        │        │         │
       └────────┴────────┴─────────┘
                 │
                 ▼
               结果池
```

Không có người tổ chức. Mỗi người làm việc lặp lại:拉取任务、处理、写结果,并可将后续任务进入队伍.

### 群体何时适合 (Khi đám đông phù hợp)

- **大量独立任务。**抓取、转换、分类, nhiệm vụ không phụ thuộc vào nhau.
- **耗时不同的工作。**Nếu một số nhiệm vụ mất 100ms, một số khác 10s, nhóm tự động cân bằng tải, người lao động nhanh chóng có thể lấy một nhiệm vụ tiếp theo; người giám sát phải dự đoán thời gian.
- **吞吐量优先于确定性。**关注总完成时间,而非严格顺序――

### 群体何时失败 (Khi đám đông thất bại)

- **有序工作流。**Bước 3 cần bước 2 khi xuất, nhóm có thể hoàn thành bước 2 trước khi bắt đầu bước 3.
- **需要全局计划的任务。**Các vấn đề nghiên cứu phức tạp được lợi ích bởi các nhà hoạch định.
- **调试。**Không có trung tâm日志, cũng có những công việc khác nhau, có những thiếu hụt có giá cao.

### Matrix ((arXiv:2511.21686)

Matrix là một bài luận năm 2025 đưa ra ý tưởng nhóm đến kết thúc tự nhiên: dòng kiểm soát và dòng dữ liệu là các thông tin sắp xếp trong hàng rào phân tán. Không có bộ điều phối trung tâm, sự kéo dài của thông tin mang lại sự dung dung sai.

贡献 là một mô hình lập trình:多智能体协调变成这个智能体订阅什么消息主题?, thay vì 监督者接着选选哪个智能体?──系统因此像发布/订阅(Pub/sub)事件网格──

### 图框架中的群体(Thống trong khung đồ thị)

LangGraph 2025 文档明确将群体架构列为多智能体模式之一:智能体是节点,边构有环有图,任何节点都可从池中激活──工作者根据条件选择可用工作,而不是由监督者分配──

### 故障模式: đói và nóng tập trung

Nếu tất cả các nhân viên đều nhận được nhiệm vụ nhanh nhất có thể, nhiệm vụ dài sẽ luôn được nhận bởi bất cứ ai, cho đến khi chỉ còn lại chúng.

缓解措施:
- 带显式老化 (老化)                                                                                                                                                                                                                                                          
- 工作者专门化: Một số người làm việc chỉ nhận nhiệm vụ dài.
- 背压(Back-pressure): giới hạn số lượng nhiệm vụ ngắn vào hàng.

### Với liên kết dựa trên nội dung (The content-based routing link)

群体天然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由: 群体自然适合基于内容的路由, 第 22 课) ⋅ không chỉ sử dụng các dòng dòng thông tin chung, mà cho mỗi loại dòng thông tin,专职工作者 chỉ đăng ký các loại riêng của mình.

```figure
sw-work-stealing
```

## 动手实现(Construit It)

`code/main.py`实现从共享 `queue.Queue`拉取任务的4 工作者线程群群── nhiệm vụ mất thời gian khác nhau, có tốc độ có chậm──演示对比:

- **串行基线：**Một người làm việc đang xử lý tất cả các nhiệm vụ.
- **固定分配：**Mỗi nhiệm vụ được phân bổ trước cho một công nhân cụ thể, giống như mô hình giám sát viên.
- **群体：**工作者 từ chia sẻ đội ngũ 拉取任务.

Nhóm tự động cân bằng tải trọng; phân phối cố định trong phân phối nhiệm vụ chậm hơn, sẽ làm cho người lao động nhanh chóng 置.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出显示各工作者任务数(群体分配不均但优优) 和墙钟时间──

## 实际应用( Sử dụng nó)

`outputs/skill-swarm-fit.md`评估 nhiệm vụ nên sử dụng nhóm hay giám sát viên.

## 交付成果(Ship It)

检查清单:

- **带老化的优先队列。**防止长任务 đói.
- **工作者幂等性（Idempotency）。**工作者中途崩时, nhiệm vụ có thể được kéo nhiều lần.
- **持久队列（Durable queue）。**生产中使用 Kafka、Redis Streams 或数据库队列──`queue.Queue`Chỉ trong lưu trữ.
- **按任务观测。**Mỗi nhiệm vụ đều có thẻ truy cập, mỗi nhân viên sử dụng nó để ghi lại.
- **背压。**Lớp đội tăng nhanh hơn lao động tiêu thụ, giảm nhà sản xuất.

## 练习(Các bài tập)

1. 运行 `code/main.py`Trong thời gian thay đổi tải trọng công việc, nhóm hơn chuỗi?
2. 增加优先队列变体(用 `queue.PriorityQueue`()                                                                                                                                                                                                                                                              
3. 实现热点检测器:任一工作者处理任务超过最慢工作者 3 倍时记录日志.
4. 阅读 Matrix 论文 ((arXiv:2511.21686) 摘要和第 3 节, chỉ ra một lợi ích cụ thể (扩展性) với một sự hy sinh (可追溯性、确定性) 
5. 把演示改为包含 (task_type, payload) 元组的 `queue.Queue`, người lao động chỉ đăng ký loại hình cụ thể.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 群体架构（Swarm architecture） | “去中心化智能体” | 工作者从共享队列拉取任务，无中心编排者。 |
| 事件总线（Event bus） | “智能体订阅主题” | 按类型或内容向工作者路由任务的消息代理。 |
| 饥饿（Starvation） | “任务从不运行” | 高优先级工作持续到达，使低优先级任务一直无人领取。 |
| 热点集中（Hot-spotting） | “一个工作者被淹没” | 大部分任务落到一个工作者的负载不均。 |
| 背压（Back-pressure） | “减慢生产者” | 队列满时通知上游停止生产的机制。 |
| 幂等工作者（Idempotent worker） | “可安全重跑” | 同一任务处理两次产生相同结果；工作者可能中途崩溃，因此必须如此。 |
| 持久队列（Durable queue） | “崩溃后仍存活” | 磁盘或复制存储支持的队列，工作者崩溃不会丢任务。 |
| Matrix 框架（Matrix framework） | “完全消息传递的群体” | 数据流和控制流都是分布式队列上的序列化消息。 |

## 延伸阅读(Vì tiếp tục đọc)

- [LangGraph 工作流与智能体：群体架构（Swarm Architecture）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): sự ủng hộ của nhóm
- [Matrix：多智能体系统去中心化框架（A Decentralized Framework for Multi-Agent Systems）](https://arxiv.org/abs/2511.21686):完全消息传递群体
- [Anthropic 工程：Research 为何选监督者而非群体（why supervisor not swarm in Research）](https://www.anthropic.com/engineering/multi-agent-research-system): hệ thống sản xuất cụ thể tại sao rõ ràng đã đưa ra quyết định này
- [AutoGen v0.4 行为者模型文档（actor-model docs）](https://microsoft.github.io/autogen/stable/): sự kiện thúc đẩy người hành động viết lại, hơn v0.2 của GroupChat gần hơn với nhóm
