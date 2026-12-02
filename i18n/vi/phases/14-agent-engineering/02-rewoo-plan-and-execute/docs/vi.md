# ReWOO 与先规划后执行:解规划(ReWOO và Kế hoạch và thực hiện: Kế hoạch tách rời)

> ReAct trong cùng một dòng chuyển đổi để suy nghĩ và hành động。ReWOO sẽ phân chia hai: trước tiên lập kế hoạch hoàn chỉnh, tái thực hiện。 từ từ lượng giảm xuống còn 1/5, HotpotQA 准确率提高 4 个百分点, còn có thể biến các lập trình viên蒸到 7B 模型中。 trước tiên lập kế hoạch và thực hiện sau đó thực hiện.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释为什么 ReWOO 的规划器(Planner) / 执行器(Worker) / 求解器(Solver)划分比 ReAct 的交替循环更省词元、更稳健──
- Chỉ sử dụng các quy tắc thực hiện kế hoạch có hướng không vòng图 (DAG) ∞ theo thứ tự hoạt động của các trình thực hiện, cũng như các trình giải pháp xuất ra của các trình thực hiện hợp nhất.
- 借助 2026 年的五种工作流模式(Anthropic) framework, phán quyết nhiệm vụ nên được áp dụng trước khi lập kế hoạch sau khi thực hiện, hoặc chuyển đổi theo ReAct。
- 识别长时程网页或移动任务何时需要计划和行动的合成计划数据(Dữ liệu kế hoạch tổng hợp) ⋅

## 问题(Vấn đề)

ReAct thay đổi để tiến hành suy nghĩ, hành động, và lưu ý vòng lặp đơn giản và linh hoạt, nhưng mỗi lần công cụ được sử dụng đều phải mang theo toàn bộ trước trên sau, bao gồm cả mỗi lần suy nghĩ trước đó.

ReWOO(Xu 等人,arXiv:2305.18323,2023 年 5 月) lưu ý đến điều này,并尝试另一条路:一开始规划全部工作,并行获证,最后组合答案──调用一次 LLM 进行规划,调用 N 次工具获证(可并行),再调用一次 LLM 求解──代价是灵活性降低,因为计划是静态的;收益则更高的词效率和更清的故障模式──

## 概念(The Concept)

### 三个角色(Bảy vai)

```
规划者（Planner）：user_question -> [plan_dag]
工作者（Workers）：[plan_dag] -> [evidence]（工具调用，可并行）
求解者（Solver）：user_question, plan_dag, evidence -> final_answer
```

规划器生成 DAG──每个节点指定工具名称、参数,以及它依赖于哪些早期节点,使用 `#E1``#E2`之类的引用──执行器按拓顺序(Topological order)执行节点,求解器将所有结果拼合起来──

### Tại sao sử dụng số lượng giảm xuống còn 1/5 (( Tại sao số tiền mã thông báo ít hơn 5 lần)

ReAct của lời khuyên từ độ dài theo từng bước số lượng tăng trưởng tuyến tính. Đến bước 10, lời khuyên từ chứa suy nghĩ 1 行动 1 观察 1,再加上思考 2 行动 2 观察 2,依此类推── mỗi bước trung gian cũng sẽ tái chứa lời khuyên gốc.

ReWOO chỉ cần một quy trình quy hoạch lớn hơn N 个较小的执行器提示词( mỗi chỉ có công cụ调用, không có chuỗi đầy đủ), cũng như một lời giải trình提示词―― bài luận trên HotpotQA 测得词元使用量约为原始的1/5, đồng thời tỷ lệ xác thực đã tăng lên 4 个百分点――

### Tại sao nó ổn hơn?

Trong ReAct, nếu bộ điều hành 3  thất bại, vòng lặp phải trong thời gian để suy nghĩ về cách thoát khỏi lỗi. Trong ReWOO, bộ điều hành 3  quay lại sai lầm字符串; tìm giải pháp kết hợp với kế hoạch ban đầu xem sai lầm đó, có thể bình ổn giảm cấp độ.

### 规划器蒸(Planner chưng cất)

Kết quả thứ hai của bài luận là: Vì lập trình viên nhìn không có kết quả quan sát, bạn có thể sử dụng lập trình viên mô hình 175B để đưa ra một mô hình 7B. Mô hình nhỏ chịu trách nhiệm lập trình, không cần mô hình lớn khi đưa ra ý kiến.

### 先规划后执行(Kế hoạch và thực hiện,2023)

Trong bài viết tháng 8 năm 2023, nhóm LangChain sẽ quảng bá ReWOO  quảng bá dưới tên là Phương pháp Kế hoạch và Thực hiện: Dự kiến lập kế hoạch xuất phát danh sách các bước, thực hiện các bước, có thể chọn kế hoạch tái lập kế hoạch (Replanner) trong dự kiến kết quả sau khi sửa đổi kế hoạch. Nó gần hơn ReWOO hơn ReAct, vì kế hoạch tái lập kế hoạch sẽ xem xét kết quả lại trong quá trình lập kế hoạch, nhưng vẫn giữ lại lợi thế của tiết kiệm từ.

### Trước tiên, dự án và hành động,Erdogan 等人,arXiv:2503.09572,ICML 2025)

Plan-and-Act sẽ mở rộng mô hình này đến các trang web và thiết bị thông minh di động dài hạn. Đó là một đóng góp quan trọng của dữ liệu kế hoạch tổng hợp: các máy tạo quỹ đạo của thẻ sẽ tạo ra dữ liệu đào tạo có chứa các kế hoạch rõ ràng.

### 何時選擇哪一种 (Khi nào chọn)

| 模式（Pattern） | 适用情况 |
|---------|------|
| ReAct | 短任务、未知环境、需要即时响应的异常处理 |
| ReWOO | 工具已知的结构化任务、对词元用量敏感、证据获取可并行 |
| 先规划后执行（Plan-and-Execute） | 类似 ReWOO，但在部分执行后重新规划 |
| 先规划后行动（Plan-and-Act） | 长时程（>30 步）的网页、移动或计算机使用任务 |
| 思维树（Tree of Thoughts） | 值得为搜索付出成本时（第 04 课） |

Anthropic trong tháng 12 năm 2024 đề nghị là: bắt đầu từ các quy trình đơn giản nhất. Nếu nhiệm vụ chỉ là một công cụ để sử dụng thêm một đoạn trích, hãy không xây dựng ReWOO. Nếu nhiệm vụ là 40 bước nghiên cứu, đừng chỉ dựa vào ReAct.

```figure
rewoo-plan
```

## 动手实现(Construit It)

`code/main.py`实现一个玩具 ReWOO:

- `Planner`: 脚本化策略,根据提示词输出计划 DAG。
- `Worker`Thông qua đăng ký phân chia các phần của các công cụ调用.
- `Solver`: Thông qua biên bản kết hợp đọc chứng cứ và tạo ra câu trả lời cuối cùng.
-  tùy phân giải `#E1`之类的引用替换为较早执行器的输出──

演示回答法国首都的人口是多少,按百万取整?这个问题,采用两步计划: 1) Tìm kiếm thủ đô, 2) Tìm kiếm dân số,然后求解――

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹 trước tiên hiển thị kế hoạch hoàn chỉnh, tái hiển thị kết quả của trình thực, cuối cùng hiển thị quá trình kết hợp của trình giải quyết.

## 实际应用( Sử dụng nó)

LangGraph 提供 Kế hoạch và thực hiện 实现范例:ReAct 使用 `create_react_agent`, trước lập kế hoạch sau khi thực hiện sử dụng tự định hình.

## 交付成果(Ship It)

`outputs/skill-rewoo-planner.md`根据给定工具目录和用户请求生成 ReWOO 计划 DAG──交给执行器之前,它会验证计划无环──每引用都可解析──每工具都存在──

## 练习(Các bài tập)

1. Và thực hiện các công việc của các nút lập trình độc lập. Trong một ngày có 6 nút, 2 nhóm lập trình, điều này có thể mang lại lợi ích gì?
2. Thêm thêm các thiết bị lập kế hoạch, miễn là bất kỳ trình thực hiện nào trả về lỗi thì kích hoạt nó. Để biến ReWOO thành kế hoạch và thực hiện, tối thiểu thay đổi là gì?
3. 用小模型(7B 级别) thay thế `Planner`,并让 `Solver`继续使用前沿模型──比较端到端质量: kiểu phân chia này sẽ thất bại ở những nơi nào?
4. 阅读 ReWOO 论文第4节的规划器蒸内容──从概念上复现 175B -> 7B 结果:需要什么训练数据?如何给计划质量评分?
5. Để thực hiện việc chuyển đổi đồ chơi thành kế hoạch và hành động: kế hoạch là chuỗi chứ không phải DAG.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| ReWOO | “无观察推理（Reasoning without observations）” | 先规划、再并行获取证据、最后求解；规划提示词中没有观察结果 |
| 先规划后执行（Plan-and-Execute） | “LangChain 的规划执行模式” | 在执行后增加可选重规划器节点的 ReWOO |
| 先规划后行动（Plan-and-Act） | “扩展版规划执行” | 显式划分规划器与执行器，并用合成计划训练数据支持长时程任务 |
| 证据引用（Evidence reference） | “#E1、#E2、……” | 计划节点的占位符，分派时替换为先前执行器输出 |
| 规划器蒸馏（Planner distillation） | “小规划器、大执行器” | 用大型教师模型的规划轨迹微调小模型 |
| 词元效率（Token efficiency） | “更少往返” | 论文中，在 HotpotQA 上的词元用量为 ReAct 的 1/5 |
| DAG 执行器（DAG executor） | “拓扑分派器” | 按依赖顺序运行计划节点，每一层可并行执行 |

## 延伸阅读(Vì tiếp tục đọc)

- [Xu 等人，ReWOO：将推理与观察解耦（Decoupling Reasoning from Observations，arXiv:2305.18323）](https://arxiv.org/abs/2305.18323): bài viết cổ điển
- [Erdogan 等人，先规划后行动（Plan-and-Act，arXiv:2503.09572）](https://arxiv.org/abs/2503.09572):借助合成计划扩展规划器和执行器──
- [LangGraph 先规划后执行教程（Plan-and-Execute tutorial）](https://docs.langchain.com/oss/python/langgraph/overview): framework để thực hiện范例。
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents): chọn đơn giản nhất của các phương thức có thể đi.
