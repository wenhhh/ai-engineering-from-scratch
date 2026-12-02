# Bản đồ bản thân lập trình của Smartphone

> SWE-bench Verified trong vòng ba năm từ 4% lên đến 80,9%。 cùng Claude Sonnet 4.5 trên SWE-agent v1 lên tới 43,2%, trong Cline tự chủ模式下 đạt 59,8%: mô hình xung quanh支框架 như hiện nay cũng quan trọng như mô hình chính nó。OpenHands(原 OpenDevin) là nền tảng 许可 MIT hoạt động nhất, có CodeAct 循环 trực tiếp trong hộp thực hiện Python động, thay vì JSON 工具调用。 rõ ràng số liệu ẩn phương pháp câu hỏi: trong 500 bài viết của SWE-bench Verified, 161 bài viết chỉ cần thay đổi 12 bài; tương tự mô hình tiền tuyến trong SWE-bench Pro10 bài viết trên bài viết) chỉ có 2359%。

**Type:** Learn
**Languages:** Python, TypeScript（标准库，CodeAct 与 JSON 工具调用对比）
**Prerequisites:** 阶段 14 · 07（工具使用，Tool use），阶段 15 · 01（长时程智能体，Long-horizon agents）
**Time:** ~45 分钟

## 问题(Vấn đề)

                                                                                                                                                                                                                                                              

Từ năm 2022 đến năm 2026, ngành công nghiệp nhận ra rằng khung hình hỗ trợ (Scaffolding) rất quan trọng, bao gồm cả kiểm tra tầng, lập trình viên, hộp thư, biên tập chứng minh vòng lặp, phản hình thức. Claude Sonnet 4.5 配 SWE-agent v1, trên ghế SWE-Bench Verified đạt 43,2%; cùng mô hình đưa vào khung tự chủ Cline, đạt 59,8%.

Một vấn đề khác là, điểm chuẩn kết quả gần 和后, có thể che giấu khả năng thực tế của sự trở lại. SWE-bench Verified 已接近 和,难度分布中偏简单任务(500 bài học 161 bài học chỉ cần sửa đổi ≤2 行) Lấy cao kết quả của hệ thống dẫn đầu.

## 概念(The Concept)

### 一段话 hiểu SWE-bench(SWE-bench, một đoạn)

SWE-bench(Jimenez 等) sử dụng带真实修复补丁的 GitHub 问题, yêu cầu các bộ máy thông minh tạo ra các bộ máy thử nghiệm thông qua sửa chữa。SWE-bench Verified(OpenAI,2024) là bộ máy 500 bài được chọn nhân tạo, loại bỏ các nhiệm vụ mơ hồ và có vấn đề。SWE-bench Pro là khó khăn hơn sau đó, yêu cầu 10 行以上 sửa đổi, điểm số của các bộ máy thông minh trên bờ vực hiện tại là 2359%。

### 2022 → 2026 曲线实际展示了什么(Điều gì đường cong 2022 → 2026 thực sự cho thấy)

- **2022**:研究模型在原始 SWE-bench 上约 ~4%──
- **2024**: GPT-4 + Devin 式框架 khoảng ~14%;SWE-agent khoảng ~12%。
- **2025**:Aider 和 SWE-agent 中的Claude 3.5/3.7 Sonnet 推进到4055%──
- **2026**:Claude Sonnet 4.5 及前沿竞争者在SWE-bench Verified 达到7080%+──Epoch AI 排行榜实时跟踪──

斜率 xuất phát từ ba nguồn tích lũy lẫn nhau: mô hình cơ bản tốt hơn, khung hình tốt hơn, vòng lặp của bộ xử lý, phản ánh, kiểm chứng, và các cơ sở tốt hơn.

### CodeAct và JSON 工具调用(CodeAct vs JSON tool calls)

OpenHands(All-Hands-AI,arXiv:2407.16741,原 OpenDevin) đưa ra một cấu trúc cụ thể:模型不输出由宿主解码执行的 JSON工具调用,而输出Python代码,由Jupyter 风格内核在沙箱运行──智能体能在一个动作中遍历文件、串联工具、捕获自身异常──

权衡如下:

- **JSON 工具调用（JSON tool calls）**Mỗi động tác một vòng; dễ kiểm toán; khả năng tập hợp hạn chế; an toàn默认, vì mỗi lần调用 đều qua các máy kiểm tra rõ ràng.
- **CodeAct**Một động tác có thể là một chương trình hoàn chỉnh; có thể được kết hợp; cần phải được cố định trong hộp;

两种架构都投入生产;;CodeAct 在开放平台(OpenHands、smolagents) chiếm chủ đạo; JSON 工具调用仍主导执行器受服务商控制的托管服务;;Anthropic Managed Agents、OpenAI Assistants)

### 2026 年版图中的框架(Scaffolds trong cảnh quan 2026)

| 框架 | 许可证 | 执行模型 | 显著特点 |
|---|---|---|---|
| OpenHands（OpenDevin） | MIT | Docker 中的 CodeAct | 最活跃开放平台；事件流可重放 |
| SWE-agent | MIT | 智能体计算机接口（Agent-Computer Interface，ACI） | 首个端到端 SWE-bench 框架 |
| Aider | Apache-2 | 通过差异补丁编辑本地仓库 | 框架精简，较少出现能力退步 |
| Cline | Apache-2 | 带工具策略的 VS Code 智能体 | Sonnet 4.5 上得分最高的开放框架 |
| Devin（Cognition） | 专有 | 托管虚拟机 + 规划器 | 首个“AI 软件工程师”产品类别 |
| Claude Code | 专有 | 权限模式 + 例行任务 | 第 10 课详述其智能体循环 |

### 支框架为何起主导作用 (Tại sao sàn nhà thống trị)

编程运行是长时程轨迹 (第 1 课), độ tin cậy跨步骤累积.

1. **检索（Retrieval）**Tìm thấy các tài liệu cần đọc, một cái dễ bị bỏ qua dễ dàng.
2. **验证器循环（Verifier loop）**:运行测试、读取堆跟踪(Stack trace)并重试, trên ghế SWE 上能带来 10 个以上百分点的差异──
3. **故障遏制（Failure containment）**: xuất hiện trong hộp rác để ngăn ngừa thiệt hại tích lũy.

### 基准和与真实分布(Tạm mãn tiêu chuẩn và phân phối thực tế)

OpenHands tác giả và Epoch AI đều chỉ ra,SWE-bench Verified có một nhiệm vụ đơn giản cuối phần: 500 bài học 161 bài học chỉ cần 12 行修改。高分部分由此驱动。SWE-bench Pro 限定 10 行以上修改, ngay cả trước bờ hệ cũng chỉ nhận được 2359%。 phân bố sản xuất của bạn gần như chắc chắn gần hơn với Pro, chứ không phải Verified。

Theo việc chọn một cơ thể thông minh, nên chọn một nhóm khó khăn từ danh sách chờ sửa lỗi của mình để thử nghiệm nhiệm vụ tương tự như Pro.

```figure
a5-scaffold-delta
```

## 实际应用( Sử dụng nó)

`code/main.py`Trong phân bố nhiệm vụ nhỏ cố định đối với hai khung đồ chơi:

1. Mỗi vòng thực hiện một động tác**JSON 工具调用**框架。
2. Mỗi động tác có thể phát ra một đoạn Python **CodeAct**框架。

两者都使用模型(确定性规则),从而将框架差异与模型质量分离──输出展示,CodeAct dùng ít hơn lượt giải quyết nhiều nhiệm vụ,代价是单动作影响范围(Blast radius) 更多──

## 交付成果(Ship It)

`outputs/skill-scaffold-audit.md` giúp áp dụng khung kiểm toán trước: kiểm tra chất lượng  có chứng minh  phân vùng  chuẩn và sự phù hợp phân bố 

## 练习(Các bài tập)

1. 运行 `code/main.py` Trong cùng một nhiệm vụ, mỗi khung sử dụng bao nhiêu vòng?

2. 阅读 OpenHands 论文(arXiv:2407.16741)。论文认为 CodeAct 在复杂任务上优于JSON 工具调用。指出论文承认一种失效模式,用一句话说明它何时会主导生产故障──

3. Từ thiếu sót积压 chọn một cần phải trải qua hai file sửa đổi 10 行以上 của nhiệm vụ.

4. SWE-bench Verified có 161 đơn tài liệu  1 2 行 nhiệm vụ  cấu trúc loại trừ số lượng của chúng, xếp hạng làm thế nào để xếp hạng lại?

5. 阅读 OpenAI介绍 SWE-bench Verified, giải thích cách cụ thể của việc di chuyển模糊 nhiệm vụ,并指出选会遗漏的一类任务──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| SWE-bench | “编程基准” | 带真实补丁和测试套件的真实 GitHub 问题 |
| SWE-bench Verified | “清洗后的子集” | 500 个人工筛选任务，仍含简单任务尾部 |
| SWE-bench Pro | “更难子集” | 10 行以上修改；前沿模型为 23–59% |
| CodeAct | “代码即动作（Code-as-action）” | 智能体输出 Python，Jupyter 风格内核在沙箱执行 |
| JSON 工具调用（JSON tool call） | “函数调用（Function calling）” | 每个动作是执行前校验的结构化 JSON 载荷 |
| 支撑框架（Scaffold） | “智能体框架” | 基础模型周围的检索 + 规划器 + 执行器 + 验证器循环 |
| 智能体计算机接口（ACI，Agent-Computer Interface） | “SWE-agent 的格式” | 为 LLM 易用性而非人类 shell 设计的命令集 |
| 验证器循环（Verifier loop） | “测试并重试” | 运行测试、读输出、修订补丁；模型之外最大的可靠性增益 |

## 延伸阅读(Vì tiếp tục đọc)

- [Jimenez 等：SWE-bench](https://www.swebench.com/):原始基准与方法──
- [OpenAI：介绍 SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/): 选子集如何构建──
- [Wang 等：OpenHands，面向 AI 软件开发者的开放平台](https://arxiv.org/abs/2407.16741): CodeAct 架构与事件流设计──
- [Epoch AI：SWE-bench 排行榜](https://epoch.ai/benchmarks): thực时跟踪分数:
- [Anthropic：衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy):长时程编程智能体可靠性框架──
