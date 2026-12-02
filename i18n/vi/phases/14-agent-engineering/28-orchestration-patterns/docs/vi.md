# 编排模式:监督者、群体与层级式(Phần biểu diễn: Giám sát viên, nhóm, cấp bậc)

> Trong khuôn khổ năm 2026 có bốn mô hình sắp xếp lặp lại: giám sát viên và người làm việc, nhóm / điểm đối điểm, cấp độ và tranh luận.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 12（工作流模式），第 14 阶段 · 25（多智能体辩论）
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 列出四种复发的编排模式及各自适用条件.
- mô tả 2026 năm LangChain's recommendations: dựa trên công cụ调用监督, so sánh với监督者库
- 解释  cấu trúc thích hợp hệ thống  nguyên tắc, cũng như cách nó ràng buộc  chọn.
- Dựa trên cùng một văn bản LLM, sử dụng các tiêu chuẩn để thực hiện bốn mô hình.

## 问题(Vấn đề)

Nhóm thường không còn nhu cầu rõ ràng, trước tiên áp dụng nhiều cơ thể thông minh.

## 概念(The Concept)

### 监督者与工作者 (nước: giám sát viên)

- Trung tâm đường LLM sẽ phân bổ nhiệm vụ cho các chuyên gia trí tuệ.
- quyết định quay lại vòng lặp của mình, trao đổi với chuyên gia, hoặc kết thúc.
- 专家之间不直接交流, tất cả các đường đều qua giám sát viên.

Đối với khung: LongGraph `create_supervisor`、Anthropic 编排器与工作者、CrewAI 层级流程(Proses cấp bậc)

**2026 年 LangChain 建议：**通过直接工具调用实现监督, thay vì sử dụng `create_supervisor` Điều này cung cấp kiểm soát kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật kỹ thuật

### 群体 / 点对点(Swarm / peer-to-peer)

- 智能体通过共享工具接口直接交接──
- Không có bộ phận trung ương.
- Than giám sát viên chậm hơn, vì nhảy số ít hơn.
- Hơn khó phân tích, vì không có một điểm kiểm soát đơn lẻ.

Đối với hệ thống quản lý: LongGraph 群体拓,OpenAI Agents SDK 交接(当所有智能体都可交给所有其他智能体时)

### 层级式 (tầng bậc)

- 监督者管理子监督者,子监督者管理工作者。
- Trong LangGraph thực hiện cho các bản đồ được đặt, trong CrewAI thực hiện cho các nhóm được đặt.
- Có thể mở rộng đến một lượng lớn các cơ thể thông minh, giá cả là vận chuyển và phức tạp.

需要它的条件:单个监督者的上下文预算无法容纳所有专家的描述──

### 辩论(Vì thảo luận)

- Và đã đề nghị,加代交叉批评 ((第 25 课)
- 严格说更接近验证而不是编排, nhưng framework中会将其列为拓选择.

### Đội tự chủ và quy trình xác định (Autonomous crews vs deterministic flows)

CrewAI sẽ phân biệt chính thức hai kiểu triển khai:

- **Flow**: sự kiện xác định thúc đẩy tự động hóa, được khuyến cáo như là sản xuất khởi điểm
- **Crew**: dựa trên sự tự động cộng tác của vai trò

Nó có thể được phân tích theo các mô hình khác nhau, nhưng có thể được phân tích theo các mô hình: Flow thường sử dụng giám sát viên hoặc cấp độ; Crew thường sử dụng giám sát viên của LLM 路由器.

### Antropic 的建议(Giới thiệu của Antropic)

Thành công trong lĩnh vực LLM không phải là xây dựng các hệ thống phức tạp nhất mà là xây dựng các hệ thống phù hợp với nhu cầu của chính mình.

决策顺序:

1. 单个智能体 + 工作流模式 (第12 课), từ đây bắt đầu
2. 监督者与工作者: có 24 位专家时。
3. 群体:延迟比推理过程清晰度更重要时.
4. 层级式: chỉ có khi thiếu ngân sách trên giám sát viên
5. 辩论: tỷ lệ xác thực quan trọng hơn chi phí

### 模式的失效点 ((Khi mô hình này sai)

- **拓扑优先思维（Topology-first thinking）。**尚未明确多智能体要解决什么问题, hãy nói trước rằng chúng ta cần nhiều智能体.
- **群体中的往返交接（Bouncing handoffs in swarm）。**A -> B -> A -> B。应使用跳数计计器。
- **虚假层级（Fake hierarchy）。**Chỉ có hai đội ngũ thực sự, nhưng vì các doanh nghiệp cấp độ được thiết lập ba tầng.

```figure
orchestration-pattern
```

## 动手实现(Construit It)

`code/main.py`Dựa trên kịch bản LLM, sử dụng các tiêu chuẩn để thực hiện tất cả bốn mô hình:

- `Supervisor`:中央路由器。
- `Swarm`Thông qua giao tiếp trực tiếp thực hiện điểm đối với điểm cộng tác.
- `Hierarchical`:监督者监督者──
- `Debate`:并行提议者加批评──

Mỗi mô hình xử lý cùng một nhiệm vụ: hoàn trả, thiếu hụt, bán hàng, cấu trúc theo dõi khác nhau.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: từng mô hình theo dõi và vận hành số lượng.

## 实际应用( Sử dụng nó)

- **LangGraph**: dùng cho giám sát viên và cấp bậc式
- **OpenAI Agents SDK**: sẽ giao tiếp như một công cụ, sử dụng giám sát viên
- **CrewAI Flow**: được sử dụng trong quá trình xác định trong sản xuất
- **自定义实现（Custom）**: để tranh luận hoặc cần kiểm soát chính xác

## 交付成果(Ship It)

`outputs/skill-orchestration-picker.md`选择一种拓并实现它──

## 练习(Các bài tập)

1. 移除路由器,将监督者与工作者转换为群体──
2. 给群体添加跳数计器:交接 3次后拒绝. Nó có thể bắt được A->B->A 往返吗?
3. Vì vậy, trong 12 lĩnh vực chuyên gia xây dựng hệ thống hai cấp độ không sử dụng các nắp đặt, ngân sách trên dưới đây là nơi nào thất bại?
4. Trong quá trình sản xuất, phân tích bốn mô hình: mỗi mô hình có thể điều chỉnh được về độ chậm, chi phí, tỷ lệ xác thực, và thành công trong điều tra nào?
5. 阅读Anthropic构建有效智能体(Building Effective Agents)  sẽ mỗi dòng sản xuất được phân tích thành bốn mô hình.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 监督者与工作者（Supervisor-worker） | “路由器 + 专家” | 中央 LLM 分派给专家；专家互不交流 |
| 群体（Swarm） | “点对点” | 通过共享工具直接交接，没有中央路由器 |
| 层级式（Hierarchical） | “监督者的监督者” | 为大量智能体构建嵌套子图 |
| 辩论（Debate） | “提议者 + 批评” | 并行提议者、交叉批评（第 25 课） |
| 基于工具调用的监督（Tool-call-based supervision） | “不用库的监督者” | 通过直接工具调用实现监督者，控制上下文 |
| Crew | “自主团队” | CrewAI 基于角色的协作模式 |
| Flow | “确定性工作流” | CrewAI 事件驱动的生产模式 |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents): 5 mô hình, trí tuệ và dòng làm việc
- [LangGraph 概览](https://docs.langchain.com/oss/python/langgraph/overview): giám sát viên, nhóm, cấp độ
- [CrewAI 文档](https://docs.crewai.com/en/introduction)Đội ngũ và dòng chảy
- [Du 等，心智社会（Society of Minds，arXiv:2305.14325）](https://arxiv.org/abs/2305.14325):辩论模式
