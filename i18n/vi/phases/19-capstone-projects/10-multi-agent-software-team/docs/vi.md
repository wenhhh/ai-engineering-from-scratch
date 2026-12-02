# 综合实践 10:多智能体软件工程团队(Multi-Agent Software Engineering Team)

> Các mô hình của nhiều nhóm kỹ thuật thông minh trong năm 2026 đã xu hướng phù hợp: các nhà thiết kế lập kế hoạch, các lập trình viên trong cùng hành trình làm việc trên cây cối làm việc, các nhà đánh giá, các nhà kiểm tra xác nhận.

**Type:** Capstone
**Languages:** Python / TypeScript（智能体，task board scaffold）, Shell（工作树脚本）
**Prerequisites:** 阶段 11（大语言模型工程）、阶段 13（工具）、阶段 14（智能体）、阶段 15（自主系统）、阶段 16（多智能体）、阶段 17（基础设施）
**涉及阶段（Phases exercised）:**P11 · P13 · P14 · P15 · P16 · P17
**Time:** 40 小时

## 问题(vấn đề)

单智能体编码运行框架 (Hành động) trong các nhiệm vụ lớn sẽ gặp phải giới hạn trên. Lý do không phải là một số năng lực của một cái trí thông minh yếu, mà là 200.000 từ từ trên không thể cùng thời gian dung lượng kế hoạch cấu trúc, bốn bộ phận cùng hành trình code cục, đánh giá ý kiến và thử nghiệm xuất khẩu.

Vì vậy, các nhà xây dựng có thể tạo ra một nhóm người có thể làm việc trên 50 SWE-bench Pro  vấn đề, theo dõi mỗi lần kết nối và phát hành các vấn đề sau khi kết thúc.

## 概念(Concept)

角色是类型化智能体.**架构师（Architect）**(Claude Opus 4.7) Read取问题、编写计划,并拆成接口明确的子任务──**编码者（Coders）**(Claude Sonnet 4.7,N 个并行实例, mỗi sử dụng một `git worktree`+ Daytona 沙箱) độc lập thực hiện子任务.**评审者（Reviewer）**(GPT-5.4) 读取合并差异, phê duyệt hoặc đưa ra yêu cầu sửa đổi cụ thể.**测试者（Tester）**(Gemini 2.5 Pro) cách ly运行测试套件, báo cáo thông qua/失败并附交付物物──

通信通过共享任务看板(Task Board) tiến hành,以文件或 Redis 为后端. 各角色消费自己获准处理的任务.

词元放大(Token Amplification) là hidden性成本. Mỗi vai trò biên giới đều tăng 摘要提示词和交接上下文.

## 架构(Kiến trúc)

```
GitHub 问题 URL
      |
      v
架构师（Architect，Opus 4.7）
   读取问题，生成含子任务与接口的计划
      |
      v
任务看板（Task Board，文件 / Redis）
      |
   +-- 子任务 1 ---+-- 子任务 2 ---+-- 子任务 3 ---+-- 子任务 4 ---+
   v                v                v                v                v
编码者 A          编码者 B          编码者 C          编码者 D          （4 路并行）
 (Sonnet)         (Sonnet)         (Sonnet)         (Sonnet)
 工作树 A         工作树 B         工作树 C         工作树 D
 Daytona          Daytona          Daytona          Daytona
      |                |                |                |
      +--------+-------+-------+--------+
               v
           合并协调者（Merge Coordinator；三方合并 + 冲突解决）
               |
               v
           评审者（Reviewer，GPT-5.4）
               |
               v
           测试者（Tester，Gemini 2.5 Pro） -> 通过？ -> 创建 PR
                                           -> 失败？ -> 返回编码者
```

## 技术(Stack)

- 编排(Orchestration):LangGraph, chia sẻ trạng thái + 每智能体子图
- 消息:A2A 协议(Google 2025), hỗ trợ loại hình hóa thông minh
- 模型:Opus 4.7(架构师)  Sonnet 4.7(编码者)  GPT-5.4(评审者)  Gemini 2.5 Pro(测试者)
- 工作树隔离: mỗi编码者执行 `git worktree add`,并配 Daytona 沙箱
- 合并协调者:自定义三方合并(Three-Way Merge) + LLM 协助解决冲突
- 评估:SWE-bench Pro(50 个问题) SWE-AF 场景,HumanEval++ 用于单元测试
- 可观测性(Observability):Langfuse 跟踪区段(Spanish)带角色标签,逐智能体核算词元
- 部署:K8s 中每个角色对应独立部署,HPA 根据积压量扩容

```figure
ce-team-handoff
```

## 动手实现(Construit It)

1. **任务看板（Task Board）。**文件支持的 JSONL,包含类型化消息:`plan_request``subtask``diff_ready``review_needed``test_needed``approved``rejected``replan_needed`❖ Nhất trí theo tiêu đề ❖

2. **架构师（Architect）。**读取 GitHub 问题, dùng yêu cầu xác định nhiệm vụ giao diện của kế hoạch mô hình để chạy Opus 4.7, giao diện chứa các thay đổi tài liệu、 công chức và test ảnh hưởng──输出一条 `plan_request`,内含子任务有向无环图 (Directed Acyclic Graph, DAG)

3. **编码者（Coders）。**N 个同行工作者, mỗi người nhận được một nhiệm vụ từ bảng.`git worktree add`分支和 Daytona 沙箱, thực hiện nhiệm vụ,输出 `diff_ready`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

4. **合并协调者（Merge Coordinator）。**Sau khi tất cả các biên tập viên hoàn thành, sẽ có N 个分支 三方合并到暂存分支.

5. **评审者（Reviewer）。**GPT-5.4 读取合并后的差异, không thể phê duyệt bản thân biên soạn của sự khác biệt.`approved`(không làm额外操作), hoặc xuất khẩu`review_feedback`, sẽ thực hiện các sửa đổi cụ thể yêu cầu đường dẫn trở lại liên quan đến biên tập viên.

6. **测试者（Tester）。**Gemini 2.5 Pro trong hộp kiểm thử và nhận được giao hàng.`test_passed`, hoặc mang theo một số đường mòn `test_failed`❖ thất bại test trở lại chịu trách nhiệm đối phó với thất bại của nhiệm vụ ❖

7. **交接核算（Handoff Accounting）。**Mỗi条跨角色边界消息都在Langfuse建立跟踪区段,记录载荷大小与使用的模型──计算每子任务词元放大率(coder_tokens + review_tokens + tester_tokens + architect_share / coder_tokens) ⋅

8. **评估（Eval）。**Trong 50 SWE-bench Pro  vấn đề   sẽ chạy trên pass@1 và mỗi vấn đề đã được giải quyết chi phí đô la so với một nền tảng điện tử thông minh: một Sonnet 4.7, trong một cây làm việc ⋅

9. **事后复盘（Post-Mortem）。**Đối với mỗi vấn đề thất bại, nhận dạng thất bại liên hệ: kế hoạch quá模糊、合并冲突、评审错批准、测试偶发失败──生成交互失败直方图(Histogram)。

## 实际应用( Sử dụng nó)

```
$ team run --issue https://github.com/acme/widget/issues/842
[architect] plan: 4 subtasks (parser, cache, api, migration)
[board]     dispatched to 4 coders in parallel worktrees
[coder-A]   subtask parser  -> 42 lines, tests pass locally
[coder-B]   subtask cache   -> 88 lines, tests pass locally
[coder-C]   subtask api     -> 31 lines, tests pass locally
[coder-D]   subtask migration -> 19 lines, tests pass locally
[merge]     3-way merge: 0 conflicts
[reviewer]  comments on cache (thread pool sizing); routed to coder-B
[coder-B]   revision: 92 lines; submits
[reviewer]  approved
[tester]    all 412 tests pass
[pr]        opened #3382   4 coders, 1 revision, $4.90, 18m
```

## 交付成果(Ship It)

`outputs/skill-multi-agent-team.md`là giao hàng. Đưa ra các vấn đề URL và tỷ lệ kết hợp, nhóm tạo ra PR hợp tác,并附逐角色词元核算.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | SWE-bench Pro pass@1 | 匹配的 50 问题子集，pass@1 |
| 20 | 并行加速比（Parallel Speedup） | 相比单智能体基线的实际运行时间 |
| 20 | 评审质量 | 注入缺陷探测中的错误批准率（False-Approval Rate） |
| 20 | 词元效率 | 每个已解决问题的总词元数，与单智能体比较 |
| 15 | 协调工程 | 合并冲突解决、交接失败直方图 |
| **100** | | |

## 练习(Các bài tập)

1. 运行中向差异注入明显缺陷: trong chủ thể trước额外加入 `return None`◊ đo lường tỷ lệ phê duyệt sai, điều chỉnh ý kiến phê duyệt, cho đến khi tỷ lệ phê duyệt sai thấp hơn 5% ◊

2. 减至两个编码者 (架构师 + 两个编码者 + 评审员 + 测试员, mỗi编码者顺序执行两个子任务) ⋅ So sánh thời gian thực hành với tỷ lệ thông qua。

3. 用单作家约束 (单作家约束) thay thế hợp并协调者,使子任务改动互不相交的文件集――测量架构师的规划负担――

4. 将评审者 từ GPT-5.4 换为 Claude Opus 4.7──测量错误批准率与词元成本变化──

5. 增加第五个角色:文档编辑器(Documenter,Haiku 4.5)。

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 并行工作树（Parallel Worktree） | “隔离分支” | `git worktree add` 为每个编码者生成全新工作树 |
| 任务看板（Task Board） | “共享消息总线” | 保存智能体所订阅类型化消息的文件或 Redis 存储 |
| 交接（Handoff） | “角色边界” | 从一个角色上下文跨入另一个角色上下文的任何消息 |
| 词元放大（Token Amplification） | “多智能体开销” | 各角色总词元数 / 相同任务单智能体词元数 |
| 智能体间协议（Agent-to-Agent，A2A） | “智能体到智能体” | Google 2025 年发布的类型化智能体间消息规范 |
| 合并协调者（Merge Coordinator） | “集成者” | 执行三方合并并调解冲突的组件 |
| 错误批准（False Approval） | “评审者幻觉” | 评审者批准包含已知缺陷的差异 |

## 延伸阅读(Vì tiếp tục đọc)

- [SWE-AF 工厂架构](https://github.com/Agent-Field/SWE-AF):2026 多智能体工厂参考
- [MetaGPT](https://github.com/FoundationAgents/MetaGPT): dựa trên vai trò của nhiều cơ thể thông minh
- [AutoGen v0.4](https://github.com/microsoft/autogen)Microsoft: Microsoft's Classification Executor Framework
- [Cognition AI（Devin）](https://cognition.ai): Reference products
- [Factory Droids](https://www.factory.ai): Một sản phẩm khác
- [Google A2A 协议](https://a2a-protocol.org/latest/):智能体间消息规范
- [git worktree 文档](https://git-scm.com/docs/git-worktree): chia rẽ cơ sở
- [SWE-bench Pro](https://www.swebench.com): đánh giá mục tiêu
