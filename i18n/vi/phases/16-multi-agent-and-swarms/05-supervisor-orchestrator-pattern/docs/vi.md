# 监督者 / 编排者-工作者模式(Sản xuất / Phân phối viên-Người làm việc)

> Một nhóm lãnh đạo có thể có trách nhiệm lập kế hoạch và ủy nhiệm, chuyên nghiệp làm việc trên并行上下文中执行并汇报. Đây là mô hình đằng sau của Antropic Research 系统.

**Type:** Learn + Build
**Languages:** Python (stdlib, `threading`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## 问题(vấn đề)

Nghiên cứu là nhiệm vụ điển hình của hệ thống thông minh đơn thất bại. Bạn hỏi: trong năm 2023 đến 2026, hệ thống thông minh đa dạng đã thay đổi như thế nào?

监督者模式解决这个点:领队智能体规划搜索,把每个子问题委派给工作者,最后综合结果――每个工作者获得自己的200k词元窗口为一个狭窄的问题――领队从不看原始论文,只看工作者摘要――

Phân tích nghiên cứu sinh sản nhân loại, trong nghiên cứu nội bộ đánh giá trung bình tăng 90,2% so với đơn vị Opus 4 👍 cùng bài viết cho thấy,* chỉ sử dụng từ ngữ* trên có thể giải thích BrowseComp 方差 80% 👍 mỗi con người thông minh trên toàn bộ bộ là cơ chế chính👍

## 概念(Concept)

### 模式(Mô hình)

```
                 ┌──────────────┐
                 │   主智能体   │  规划、分解、
                 │  (Opus 4)    │  综合
                 └──┬────┬───┬──┘
                    │    │   │
            ┌───────┘    │   └───────┐
            ▼            ▼           ▼
      ┌─────────┐  ┌─────────┐  ┌─────────┐
      │ 工作者1 │  │ 工作者2 │  │ 工作者3 │
      │(Sonnet) │  │(Sonnet) │  │(Sonnet) │
      └─────────┘  └─────────┘  └─────────┘
         全新         全新         全新
         上下文       上下文       上下文
```

领队从不读原始材料――直到领队综合时,工作者也看不到彼此工作――每条箭头都是携带有限范围交付物品的交交接 (交)

### Tại sao nó thắng)

3 cơ chế:

1. **每个子智能体拥有全新上下文（Fresh context）。**Nghiên cứu FIPA-ACL 传承 工作者不携带领队规划时消耗40k 词元,而是为一个问题获得200k 窗口──
2. **通过提示词专门化。**领队提示词是分解与综合,不是研究──每个工作者提示词范围狭窄:找出 X 的变化──聚焦提示词产生聚焦输出──
3. **并行性（Parallelism）。**工作者并发运行──墙钟时间(Tờ tường) 大致为 `max(worker_times) + plan + synthesis`, chứ không phải `sum(worker_times)`

### 工程经验(Dạy kỹ thuật,Anthropic 2025)

Anthropic 文章 liệt kê một số kinh nghiệm sản xuất vẫn còn áp dụng cho đến năm 2026:

- **按查询复杂度调整投入（Scale effort）。**简单查询:一个智能体,3-10次工具调用──复杂查询:10 个以上智能体──必须由领队估算而不是调用者──
- **先广后窄。**Trước tiên phân chia thành vấn đề rộng rãi, nếu câu trả lời cần đào sâu, tái tạo thêm nhân viên cho mỗi vấn đề.
- **彩虹部署（Rainbow deployments）。**智能体长时间运行且有状态, truyền thống蓝绿部署不适用──Anthropic 使用彩虹部署: phiên bản cũ dần hoàn thành dự trữ工作, đồng thời dần đưa ra phiên bản mới──
- **词元使用量占主导。**Nhiều cơ thể thông minh tiêu thụ khoảng 15 lần từ một cơ thể thông minh. Chỉ có giá trị nhiệm vụ đủ để hỗ trợ chi phí khi vận hành.

### 图原生的转向 (Tạm dịch: Chuyển chuyển bản địa)

LangGraph đầu tiên cung cấp `langgraph-supervisor`库及 chức năng hỗ trợ cấp cao `create_supervisor`◊2025 年, LongChain 改为推直接通过工具调用实现监督者模式,因为工具调用能更好地控制*监督者看什么*,即上下文工程(Context engineering) ◊库仍然可用,但文档现在推工具调用形式──

### 故障模式 (Phương thức thất bại)

- **领队为计划产生幻觉。**Nếu các vấn đề nhỏ được tạo ra bởi nhóm không giải quyết được vấn đề thực tế, người làm việc sẽ nghiên cứu chính xác về mục tiêu sai lầm.
- **工作者过度探索。**Không có giới hạn rõ ràng, người lao động sẽ phân chia phân phối các vấn đề, 污染综合步骤.
- **综合冲突（Synthesis conflicts）。**两个工作者回归矛盾事实──领队必须重新询问(增加一轮),或明确指出分歧──静默选择一方是最糟糕的失败:用户根本不知道曾有分歧──

### 何时不适合监督者 (Khi giám sát viên sai)

- **串行任务。**Nếu bước thứ hai thực sự cần bước thứ nhất, không có lợi ích.
- **简单查询。**单智能体处理更快,更便宜. 创建工作者前,让领队先检查投入规模.
- **严格确定性。**监督者采用 LLM 选择式委派派──审计/重放比适应性更重要时,静态图更适应──

```figure
supervisor-hierarchy
```

## 动手实现(Construit It)

`code/main.py`Sử dụng `threading`实现管理三个并行工作者的监督者──领队把查询拆成子问题,工作者分别并发处理,再由领队综合──不使用真实LLM,工作者以脚本模拟获取资料并生成摘要──

关键结构:

- `Lead.plan(query)`Tôi sẽ chia câu hỏi thành 3 câu hỏi.
- `Worker.run(sub_q)`返回模拟摘要(生产中可替换为任意工具使用智能体)
- `Lead.run(query)`Trong quá trình khởi động người lao động, chờ kết thúc quá trình, kết quả tổng hợp lại.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出展示计划、含起止时间的并行工作者轨迹,以及最终综合结果──你可以看到墙钟时间收益:三个时间耗时0.3秒工作者完成在0.35秒内,而不是0.9秒.

## 实际应用( Sử dụng nó)

`outputs/skill-supervisor-designer.md`接收用户查询,生成监督者模式设计:领队系统提示词、工作者角色、子问题分解规则、综合模板──构建新的研究型智能体系统前使用它──

## 交付成果(Ship It)

部署监督者模式前的检查清单:

- **模型搭配（Model pairing）。**领队 sử dụng các mô hình cấp `o3`级),工作者使用更快、更便宜的模型(Sonnet、`o4-mini`(■)
- **工作者超时。**超过运行时间中位数 2 倍的工作人员会被终止;领队缩小范围重创,或缺少它也继续──
- **每个工作者的词元上限。**硬限制 (ví dụ: 10 lần dự kiến nhập khẩu tổng thể) có thể ngăn chặn người lao động mất kiểm soát tiêu tốn hết ngân sách.
- **可观测性（Observability）。**追踪 đội ngũ điều khiển kế hoạch, công cụ điều khiển và tổng thể của mỗi nhân viên, đây là cơ sở cho việc điều khiển sau.
- **彩虹发布（Rainbow rollout）。**长时间运行的有状态智能体需要逐步版本换,而不是热换──

## 练习(Các bài tập)

1. 运行 `code/main.py`, tái tạo đội ngũ lãnh đạo thành 5 nhân viên thay vì 3 nhân viên, quan sát thời gian. Trong buổi trình diễn này, số lượng nhân viên lên đến bao nhiêu, việc tạo ra doanh thu mở hơn việc tiết kiệm?
2. 实现工作者超时:终止超过0.5秒工作者,让领队综合剩余结果――需要如何可观测性才能知道某个工作者被终止?
3. Để làm cho nhóm lãnh đạo tổng thể tăng kiểm tra xung đột: Nếu hai người làm việc trả lại phản ứng đối lập, nhóm lãnh đạo chỉ ra sự phân biệt thay vì chọn một bên.
4. 阅读 Antropic Research 系统工程文章,列出这个简化演示要投入生产需要采用的三项实践――
5. So sánh LangGraph `create_supervisor`Tại sao Anthropic 明确 chỉ hướng tới các bước truyền tải tổng thể, chứ không phải người lao động nguyên thủy?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 监督者（Supervisor） | “领队智能体” | 负责规划、委派和综合的编排智能体，不亲自执行工作。 |
| 工作者（Worker） | “子智能体” | 由监督者调用、范围狭窄并拥有独立上下文窗口的聚焦智能体。 |
| 编排者-工作者（Orchestrator-worker） | “监督者模式” | 同一事物的不同名称，2026 年文献中两者都有使用。 |
| 全新上下文（Fresh context） | “干净窗口” | 工作者上下文从自身系统提示词和分配的问题开始，不含领队历史。 |
| 彩虹部署（Rainbow deployment） | “渐进发布” | 长时间运行的有状态智能体需要按版本排空存量再替换，而非蓝绿部署。 |
| 词元主导（Token dominance） | “上下文是变量” | 据 Anthropic，研究评估 80% 的方差来自总词元用量，而非模型选择。 |
| 调整投入（Scale effort） | “智能体数量匹配复杂度” | 领队估计查询难度，据此创建 1 个或 10 个以上工作者。 |
| 综合冲突（Synthesis conflict） | “工作者意见不一” | 两个工作者返回矛盾事实；领队必须呈现分歧，而非静默选一方。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic 工程：我们如何构建多智能体研究系统（How we built our multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system):监督者模式的生产参考
- [LangGraph 工作流与智能体（LangGraph workflows and agents）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): hiện đang đề xuất
- [LangGraph 监督者参考（LangGraph supervisor reference）](https://reference.langchain.com/python/langgraph-supervisor): Old phụ trợ库,2026 năm sản xuất vẫn đang sử dụng
- [OpenAI 示例指南：编排智能体，例程与交接（Orchestrating Agents: Routines and Handoffs）](https://developers.openai.com/cookbook/examples/orchestrating_agents): dựa trên giao tiếp của giám sát viên biến thể
