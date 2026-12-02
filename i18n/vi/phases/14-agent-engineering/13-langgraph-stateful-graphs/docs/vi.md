# Có trạng thái图编排:持久执行与检查点(Stateful Graph Orchestration  Đường dài thực hiện và kiểm soát)

> 智能体是状态机 (?? 机),节点是函数,边是转移, mỗi节点 sau đó đều lưu trạng thái kiểm tra điểm。 bất kỳ thất bại nào đều được phục hồi từ điểm kiểm tra thành công gần đây。 LongGraph là sự thực hiện tham khảo của mô hình sắp xếp trạng thái dưới cùng này năm 2026。

**Type:** Learn + Build
**Languages:** Python (stdlib)
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 12（工作流模式，Workflow Patterns）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Mô hình cốt lõi của LangGraph:带类型状态、函数节点、条件边和节点后检查点的状态机――
- Nói出文档强调的四项能力:持久执行(Sự thực hiện bền vững) 流式输出(Streaming) 、人回路(Hàm nhân trong vòng lặp) 、全面记忆(Comprehensive memory) ‖
- 解释 LangGraph 支持的三种编排拓:监督者 (监督者) 点对点群体 (Peer-to-peer / Swarm) 分层 (分层) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层 (级) 层) 层 (级) 层 (级) 层 (级) 层)
- Sử dụng các tiêu chuẩn để thực hiện với trạng thái kiểu, điều kiện và kiểm tra điểm lưu trữ, phục hồi vòng quay trạng thái.

## 问题(Vấn đề)

智能体和工作流 có một vấn đề chung: 40 bước运行 trong 38 bước thất bại, bạn muốn phục hồi từ 38 bước, thay vì tái khởi đầu. Không đặt trạng thái vào vị trí cốt lõi của mô hình, buộc các nhà vận hành xung quanh giả thuyết mỗi lần là thư viện toàn bộ các bước mới,拼重试逻辑.

Phản ứng thiết kế của LangGraph là: trạng thái là một đối tượng kiểu dáng giống nhau, sự thay đổi xảy ra rõ ràng, mỗi node sau đó đều có một điểm kiểm tra lâu dài.`load_state(session_id)`调用。

## 概念(The Concept)

### 图(Tình đồ)

图由以下内容定义:

- **状态类型（State type）。**带类型字典或 Pydantic 模型, mỗi节点都读取并修改它──
- **节点（Nodes）。**纯函数 `(state) -> state_update` quay lại sau, sẽ được cập nhật hợp并 đến trạng thái
- **边（Edges）。**Điều kiện chuyển đổi giữa các điểm hoặc chuyển đổi trực tiếp.
- **入口与出口（Entry and exit）。** `START`和 `END`哨兵节点标记边界──

Ví dụ, một cái thông minh chứa`classify``refund``bug``sales``done`节点,即以图表示的路由工作流──

### 持久执行(Việc thực hiện bền vững)

Mỗi node quay lại sau, vận hành trong trạng thái chuỗi hóa,并写入检查点储存器(Checkpointer), có thể sử dụng SQLite、Postgres、Redis hoặc tự xác định thực hiện.`resume(session_id)`, trong trạng thái chính xác từ第 N+1 步继续──

LangGraph  tài liệu đặc biệt chỉ ra tầm quan trọng của khả năng này đối với Klarna, Uber, JP Morgan và các người dùng sản xuất.

### 流式输出(Streaming)

Mỗi nút có thể được sản xuất phần xuất.

### 人在回路 (Con người trong vòng lặp)

Trong các nút kiểm tra, sửa đổi trạng thái. Cách thực hiện là: trong các nút quan trọng trước tạm dừng, hướng đến trạng thái hiển thị nhân tạo, chấp nhận sửa đổi, phục hồi lại.

### 记忆(khúc nhớ)

短期记忆位于单次运行内,即状态中的对话历史;长期记忆跨运行,通过检查点存储器和独立长期存储持久化――长图 通过工具集成外部记忆系统,如Mem0或自定义系统――

### 三种拓(Ba topology)

1. **监督者（Supervisor）。**Trung tâm đường dẫn LLM phân phát cho chuyên viên trí tuệ.`langgraph-supervisor`của `create_supervisor()`, mặc dù LangChain  nhóm trong năm 2026 đề nghị trực tiếp thông qua công cụ调用实现, để kiểm soát tốt hơn trên.
2. **群体 / 点对点（Swarm / peer-to-peer）。**智能体 thông qua chia sẻ công cụ giao tiếp trực tiếp giao tiếp, không có bộ chuyển tiếp trung ương.
3. **分层（Hierarchical）。**监督者管理子监督者, thông qua嵌套子图实现──

### Đây là một mô hình sẽ xuất hiện sai lầm ở đâu

- **检查点太小（Checkpoints too small）。**Chỉ lưu lại các vòng trò chuyện, sẽ khiến trạng thái công cụ và ghi nhớ không thể phục hồi được.
- **非确定性节点（Non-deterministic nodes）。**恢复假设节点输入产生相同状态更新──随机种子、墙上时钟和外部 API 必须记录──
- **过度使用条件边（Over-use of conditional edges）。**Mỗi đường là một biểu đồ bên cạnh điều kiện, là khó để xác định trạng thái cơ chế.

```figure
langgraph-state
```

## 动手实现(Construit It)

`code/main.py`实现标准库有状态图:

- `State`:带类型字典,包含 `messages``step``route``output``human_approval`
- `Node`: accept status、返回更新字典的可调用对象──
- `StateGraph`:节点 + 边 + 条件边 + 运行 + 恢复。
- `SQLiteCheckpointer`(内存模拟实现): từng node sau trạng thái chuỗi hóa,`load(session_id)`Để phục hồi.
- 演示图:分类 -> 分支(退款 / 缺陷 / 销售) -> 人工门禁 -> 发送──

运行:

```
python3 code/main.py
```

轨迹 hiển thị lần đầu tiên vận hành trong vòng cấm nhân tạo thất bại, kéo dài, sau đó khôi phục và tạo ra kết quả cuối cùng.

## 实际应用( Sử dụng nó)

- **LangGraph**: có thể sử dụng để sản xuất`create_react_agent``create_supervisor`Hoặc xây dựng hình ảnh của riêng mình.
- **AutoGen v0.4**(第 14 课):面向高并发场景的参与者模型 (Phương pháp người chơi) thay thế方案──
- **Claude Agent SDK**(第 17 课):带内置会话存储的托管执行框架 (Tạm dịch:
- **自定义（Custom）**: cần phải kiểm soát chính xác cấu trúc trạng thái hoặc kiểm tra điểm sau cuối thời gian.

## 交付成果(Ship It)

`outputs/skill-state-graph.md`Để mục tiêu vận hành bất kỳ khi tạo LangGraph 式 trạng thái biểu đồ, tiếp nhận kiểm tra điểm lưu và phục hồi.

## 练习(Các bài tập)

1. 添加从 `classify`Đến`end`Trong các điều kiện, trong phân loại tín ngưỡng thấp hơn giá trị khi chọn nó.`route`后恢复运行──
2. 将类 SQLite 模拟实现转换为真实SQLite 检查点存储器,测量每步序列化开销
3. 实现并行边: hai nút并发运行, bởi tự định nghĩa归约器(Reducer) 合并── ở đây, trạng thái không thể thay đổi có giá trị gì?
4. 阅读 `langgraph-supervisor`参考文档――将玩具实现迁移到 `create_supervisor`, so sánh hình dạng đường mòn:
5. 添加流式输出: mỗi节运行时产出部分状态,在增量到达时打印──

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 状态图（State graph） | “智能体即状态机” | 带类型状态 + 节点 + 边 + 归约器 |
| 检查点存储器（Checkpointer） | “持久化后端” | 每个节点后序列化状态，支持恢复 |
| 归约器（Reducer） | “状态合并器” | 将当前状态与节点更新组合起来的函数 |
| 条件边（Conditional edge） | “分支” | 由状态函数选择的边 |
| 子图（Subgraph） | “嵌套图” | 在另一个图中充当节点的图 |
| 持久执行（Durable execution） | “从失败中恢复” | 以精确状态从最近成功节点重新开始 |
| 监督者（Supervisor） | “路由 LLM” | 专门子智能体的中央分派器 |
| 群体（Swarm） | “点对点智能体” | 通过共享工具交接，没有中央路由器 |

## 延伸阅读(Vì tiếp tục đọc)

- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview): Reference archives。
- [langgraph-supervisor 参考文档（Reference）](https://reference.langchain.com/python/langgraph/supervisor/):监督者模式 API。
- [AutoGen v0.4，Microsoft Research](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/): participants模型替代方案──
- [Claude Agent SDK 概览（Overview）](https://platform.claude.com/docs/en/agent-sdk/overview): 会话存储与子智能体──
