# Sử dụng HTN và tiến hóa tìm kiếm để lập kế hoạch (Phân phối với HTN và Tìm kiếm tiến hóa)

> 符号规划(Symbolic planning) xử lý cần chứng minh kế hoạch chính xác trường hợp。进化代码搜索(Evolutions code search) xử lý ứng dụng độ hàm có thể được kiểm tra bởi máy tính。ChatHTN(2025) và AlphaEvolve(2025) đã cho thấy hai kết hợp LLM 后各自能实现什么──

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 02（ReWOO 与先规划后执行，ReWOO and Plan-and-Execute）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释分层任务网络(Tác vụ mạng hàng bậc,HTN): nhiệm vụ、方法、算子、前置条件、效果。
- 描述 ChatHTN's混合循环:符号搜索结合 LLM 后备分解──
- Giải thích vòng lặp tiến hóa của AlphaEvolve, và tại sao nó phải có một bộ đánh giá quy trình để làm việc.
- Sử dụng tiêu chuẩn để thực hiện đồ chơi HTN 规划器和玩具进化搜索──

## 问题(Vấn đề)

ReWOO (第 02 课) 、先规划后执行 (先规划后执行)  Kế hoạch và thực hiện (Plan-and-Execute) và ReAct 覆盖大多数智能体规划──它们不擅长处理两种情况:

1. **可证明正确的计划（Plans with provable correctness）。**调度,飞行路径规划,合规工作流等要求计划在构建时就保证可靠性.
2. **具有机器可检查适应度函数的优化（Optimizations with a machine-checkable fitness function）。**矩阵乘法、调度启发式、编译器优化阶段等, mục tiêu không phải là正确计划, mà là最佳计划──

HTN 规划和 AlphaEvolve phân biệt giải quyết hai vấn đề khác nhau này.

## 概念(The Concept)

### 分层任务网络(Các mạng nhiệm vụ hàng bậc)

HTN 包含:

- **任务（Tasks）**: Complex task are waiting to be broken down, nguyên thủy task có thể được thực hiện trực tiếp.
- **方法（Methods）**:将复合任务分解为子任务的方式,带前置条件――
- **算子（Operators）**:带前置条件和效果的原始行动──
- **状态（State）**Một nhóm các sự kiện.

规划就是: cho các nhiệm vụ và trạng thái ban đầu, tìm ra sự phân hủy của các thành phần của các toán tử ban đầu, để các điều kiện đặt trước của chúng được đáp ứng theo thứ tự.

HTN sớm vào LLM, vẫn là phương pháp tham khảo của chứng minh đúng kế hoạch.

### ChatHTN(Gopalakrishnan 等人,2025)

ChatHTN(arXiv:2505.11814)交替使用符号 HTN 与 LLM 查询:

1. 尝试用已有方法分解当前复合任务──
2. Nếu không có phương pháp thích hợp, hãy hỏi LLM:`s`Sao anh có thể giải quyết được?`task`?
3. 将 LLM 响应转为候选子任务.
4. Đối với kiểm toán cấu trúc của cấu trúc định nghĩa (Schema) thực hiện kiểm tra, từ chối vô hiệu lực phân giải.
5. 递归处理――

Chủ đề cốt lõi của bài luận là: Mỗi kế hoạch được tạo ra đều có thể chứng minh là đáng tin cậy, vì LLM  đề nghị chỉ là một ứng cử viên phân chia vào hệ thống, không trực tiếp biên tập kế hoạch.

Trong khi đó, các nhà nghiên cứu đã có nhiều nghiên cứu về các phương pháp học tập trực tuyến.`gwYEDY9j2x`,2025 năm sau) tăng máy học, thông qua tái phổ biến LLM sinh thành phân hủy, làm cho LLM  tần suất truy vấn giảm tối đa 75%:

### AlphaEvolve(Novikov 等人,2025)

AlphaEvolve(arXiv:2506.13131,DeepMind,2025 年 6 月) sử dụng các phương pháp khác nhau: bởi Gemini 2.0 Flash/Pro 集成模型编排进化代码搜索。

Chuyện như sau:

1. Từ chương trình phân giống và phần tử đáp ứng trở lại bắt đầu.
2. LLM 集成提出变异(Mutation)
3. 通过评估器运行变异版本──
4. Bảo trì người tốt nhất, một lần nữa biến đổi.

Kết quả đã được công bố bao gồm:

- 56 năm qua lần đầu tiên cải tiến 4x4 乘法矩阵, cần 48 lần 乘法量量.
- 通过 Borg 调度启发式回收 Google 0.7% của tài nguyên tính toán.
- Trong một tải trọng công việc, sẽ FlashAttention tăng tốc 32%

硬约束是: hàm độ thích ứng phải được kiểm tra bởi máy.

### 何时使用哪一种(Khi nào sử dụng)

| 问题类别 | 使用方案 | 原因 |
|---------------|-----|-----|
| 带硬约束的调度 | HTN + ChatHTN | 可证明可靠性（Provable soundness） |
| 编译器优化 | AlphaEvolve | 机器可检查的适应度 |
| 多步任务执行 | ReAct / ReWOO | LLM 在循环中，没有形式化保证 |
| 带测试的代码改进 | AlphaEvolve | 测试就是评估器 |
| 受策略约束的自动化 | HTN | 前置条件编码策略 |

### Đây là một mô hình sẽ xuất hiện sai lầm ở đâu

- **没有算子的 HTN（HTN without operators）。**Không có định nghĩa cấu trúc của các điều kiện và hiệu quả trước đó, quy trình, chủ đề đáng tin cậy không tồn tại.
- **没有真实评估器的 AlphaEvolve（AlphaEvolve without a real evaluator）。** hỏi LLM 代码 có tốt hơn không không là hàm độ thích ứng ;
- **过度工程（Over-engineering）。**大多数智能体任务不需要二者──先考虑 ReAct 或 ReWOO──

```figure
htn-tree-expand
```

## 动手实现(Construit It)

`code/main.py`实现 hai ví dụ đồ chơi:

- 标准库 HTN 规划器, chứa các toán tử, phương pháp, điều kiện đặt trước, hiệu quả, cũng như các tác dụng tham gia khi không có phương pháp phù hợp với nhiệm vụ phức tạp`LLMFallback`LLM là trình phân tích văn bản, do đó lập trình viên có thể hoạt động trên mạng.
- Đối với các chương trình toán học thực hiện tìm kiếm tiến bộ các tiêu chuẩn: từng bước tạo ra biểu hiện, tạo ra các tập hợp thử nghiệm`|f(x) - target|`Máy đánh giá là xác định.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示 HTN 规划器分解复合任务,中途使用 LLM 后备方案,以及进化循环收到目标表达式的过程──

## 实际应用( Sử dụng nó)

- **HTN 规划器（HTN planners）**- Có thể là:`pyhop``SHOP3`, hoặc để thực hiện chiến lược chuyên môn trong lĩnh vực tự xây dựng.
- **ChatHTN**:研究代码;符号方法 + LLM 后备的模式可直接迁移到任意HTN 规划器──
- **AlphaEvolve**:DeepMind 论文;集成模型 + 评估器的模式可复现──OpenEvolve 和类似开源分支正在出现──
- **智能体框架（Agent frameworks）**Hiện chưa có khung cung cấp một loại HTN hoặc AlphaEvolve  hỗ trợ.

## 交付成果(Ship It)

`outputs/skill-hybrid-planner.md`生成混合规划器骨架, có thể là HTN hoặc tiến hóa式,并明确限定 LLM's role range.

## 练习(Các bài tập)

1. Vì HTN 规划器扩展回溯: các điều kiện đặt sau của các tính toán trong quá trình chạy thất bại, quay lại và thử phương pháp tiếp theo:
2. Vì vậy, bạn có thể tìm hiểu thêm về các phương pháp của LLM.`P`下分解任务 `T`时保存结果──下次调用先重新检查方法库──
3. Để phát triển search assessment apparatus được chuyển thành thực tế test kit.
4. 阅读 AlphaEvolve's assessment apparatus design说明──                                                                                                                                                                                                                                                        
5. 组合两者: sử dụng HTN để phân chia nhiệm vụ phức tạp thành nhiệm vụ phụ, tái sử dụng các tính toán nguyên bản của mỗi nhiệm vụ phụ sử dụng tìm kiếm tiến bộ.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 分层任务网络（HTN） | “分层规划器” | 带算子、前置条件、效果的任务分解 |
| 方法（Method） | “分解规则” | 将复合任务拆为子任务的方式 |
| 算子（Operator） | “原始行动” | 带前置条件和效果的具体步骤 |
| ChatHTN | “LLM + HTN” | 没有匹配方法时，符号规划器询问 LLM |
| AlphaEvolve | “进化代码搜索” | LLM 集成对代码进行变异，确定性评估器进行选择 |
| 适应度函数（Fitness function） | “评估器” | 对输出进行确定、机器可检查的评分 |
| 在线方法学习（Online method learning） | “缓存 LLM 分解” | 保存并泛化 LLM 计划，以减少查询成本 |

## 延伸阅读(Vì tiếp tục đọc)

- [Gopalakrishnan 等人，ChatHTN（arXiv:2505.11814）](https://arxiv.org/abs/2505.11814):符号方法 + LLM 混合规划器。
- [Novikov 等人，AlphaEvolve（arXiv:2506.13131）](https://arxiv.org/abs/2506.13131): sử dụng LLM 变异的进化代码搜索──
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)Khi nào chọn lập trình, khi nào sử dụng đơn giản vòng.
