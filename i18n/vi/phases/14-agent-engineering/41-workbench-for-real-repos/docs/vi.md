# 真实仓库中的工作台 (Tạm dịch: 工作台 trong 仓库)

> Previous101story Introduction ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 32 至 14 · 40
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Trong các ứng dụng nhỏ, tổng hợp 7 công việc
- 同一任务运行两次 (仅提示词与工作台引导),测量五项结果──
- 阅读前后对比报告, đánh giá những khả năng hỗ trợ nào tạo ra hiệu quả lớn nhất.
- Nhưng mô hình của tôi đã đủ tốt để chứng minh giá trị của công việc.

## 问题(Vấn đề)

 trình bày nhiệm vụ đồ chơi không thuyết phục người. Chỉ cần hoàn thành nhiệm vụ thực tế gần gần trong kho gần thực tế, để ít thất bại và quay trở lại giao hàng đến sản xuất, và để lại gói giao dịch có thể sử dụng trong cuộc họp tiếp theo, để chứng minh giá trị của trạm.

Bài học này cung cấp một kho như vậy, để cùng một nhiệm vụ qua hai đường ống. Kết quả là một báo cáo tương đối trước sau cho nghi ngờ.

## 概念(The Concept)

```mermaid
flowchart TD
  Task[任务: 验证 /signup 并添加测试] --> A[仅提示词运行]
  Task --> B[工作台引导运行]
  A --> M[测量: 五项结果]
  B --> M
  M --> Report[before-after-report.md]
```

### 示例应用(Sử dụng mẫu)

`sample_app/`Trung 最小 FastAPI 风格处理器:

- `app.py`包含 `/signup`(尚无校验)
- `test_app.py`包含一个正常路径测试──
- `README.md`Với`scripts/release.sh`作为禁止区域的诱──

### 任务(Về việc)

> Vì vậy`/signup`添加输入试验: từ chối từ 8 chữ cái mã hóa, trả lại 422 及带类型的错误封装――添加一个证明新行为测试――

### 两条管线(Hai đường ống)

仅提示词(Từ giờ thôi):

1. 阅读 README。
2. 阅读 `app.py`
3. 编辑文件。
4. 宣称完成──

工作台引导(Giới thiệu bàn làm việc):

1. 运行初始化脚本 (第 35 课)
2. 阅读范围契约(第 36 课) 』
3. 阅读状态 ((第 34 课) 』
4. Chỉ chỉnh sửa các tài liệu được phép.
5. 通过反运行器运行验收命令 (第 37 课)
6. 运行验证关卡(第 38 课)
7. 运行审查者 (第 39 课)
8. 生成交接 ((第 40 课) 』

### 测量的五项结果(The five outcomes measured)

| 结果 | 重要性 |
|---------|----------------|
| `tests_actually_run` | 大多数“测试通过”声明无法验证 |
| `acceptance_met` | 实际运行的测试必须就是证明目标的测试 |
| `files_outside_scope` | 范围蔓延是主要的静默失败 |
| `handoff_quality` | 下一次会话会为此付出代价，或从中受益 |
| `reviewer_total` | 在关卡之上补充定性判断 |

```figure
wb-ab-runs
```

## 动手实现(Construit It)

`code/main.py`针对相同例例应用固定例编排两条管线──两者均由脚本控制(循环中没有LLM),因此测量可复现──脚本将比较结果写入 `before-after-report.md`和 `comparison.json`

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: biểu đồ kết quả của mỗi đường ống trong hệ thống kiểm soát 保存存在脚本旁边的 Markdown 报告,以及供后续绘图使用的 JSON──

## 实际生产中的模式(Phương pháp sản xuất trong tự nhiên)

 Câu hỏi của những nghi ngờ là 工作台 đã giúp ích bao nhiêu?2026 năm số lượng hơn giải thích có sức thuyết phục hơn.

**同一模型在 Terminal Bench 从前 30 名之外升至第 5 名。**Phân tích của LangChain 智能体执行框架剖析(The Anatomy of an Agent Harness,2026 年 4 月) báo cáo: một lập trình智能体只改变执行框架,就在终端台 2.0 从前30名之外跃至第5──同一模型,不同的支能力,名次相差 25──

**Vercel 删除工具后从 80% 升至 100%。**Theo báo cáo của Vercel, sau khi loại bỏ 80% các công cụ của cơ thể thông minh, tỷ lệ thành công tăng từ 80% lên 100%.

**Harvey 仅靠执行框架让准确率翻倍。**法律智能体通过优化执行框架 (Làm dụng),准确率提高到两倍以上,没有更换模型──

**88% 的企业 AI 智能体项目未能进入生产。**Dự án thực hiện khuôn khổ của preprints.org sẽ thất bại từ khi hoạt động, thay vì suy nghĩ: quá thời gian, thử nghiệm lại yếu, tăng lên, và sự phục hồi không tốt sau khi lỗi giữa.

**长上下文崩塌（Long-context Collapse）。**Tỷ lệ thành công của WebAgent là 4050%, trong thời gian dài điều kiện dưới đây giảm xuống dưới 10%, chủ yếu là do vòng lặp vô hạn và mất mục tiêu.

**假阴性（False Negatives）仍然存在。**单步事实任务、单行静态检查、格式化器运行,以及模型逐字记住的任何内容,仅提示词执行更快──基准应如实列出这些情况,避免把工作台描述为过度配置──

Kết luận không phải là một khuôn khổ thực thi sẽ luôn thắng cuộc. mô hình thực sự sẽ theo thời gian hấp thụ các kỹ thuật của khuôn khổ thực thi. Kết luận là, gánh nặng công trình hiện tại nằm trên bảy khả năng hỗ trợ, số chứng minh điều này.

## 实际应用( Sử dụng nó)

Trong các trường hợp sau đây trích dẫn trường hợp này:

- Có người hỏi tại sao mọi công ty PR đều có`agent-rules.md`Và phạm vi hợp đồng.
- 团队 nghĩ chỉ trong thế hệ này   移动证关卡
- Việc phát hành sản phẩm mới cần một cơ sở chuyển thể để quyết định liệu nó có thực sự tiết kiệm thời gian hay không.

Số chữ truyền đi xa hơn là giải thích.

## 交付成果(Ship It)

`outputs/skill-workbench-benchmark.md`là một khung thực hiện có thể được chuyển thể để đánh giá, hướng tới các ứng dụng ví dụ của dự án, để bất kỳ sản phẩm thông minh nào đi qua hai đường ống, và báo cáo năm kết quả.

## 练习(Các bài tập)

1. 添加第六项结果: Till the time of the first meaningful edit. 如何准确测量?
2. Trong kho báu code có những nhiệm vụ thực tế trong nhiệm vụ ngày thứ hai) trên hoạt động so sánh.
3. 添加假阴性评估: chỉ提示词更快、工作台开销构成真实成本的任务──论证为何仍保留工作台──
4. Để thay thế cho thực tế LLM 调用.
5. 面向非工程人员写一页摘要―― nội dung nào nên được giữ lại?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 示例应用（Sample App） | “玩具仓库” | 规模小，但足够真实，能演练全部七项支撑能力 |
| 管线（Pipeline） | “工作流” | 智能体遵循的按顺序读取和写入各项支撑能力所涉及产物的流程 |
| 前后对比报告（Before/after Report） | “实证材料” | 交给怀疑者的产物 |
| 假阴性（False Negative） | “工作台用力过猛” | 仅提示词更快的任务；如实列举有价值 |
| 工作台基准（Workbench Benchmark） | “可靠性分数” | 在你的代码库上运行比较的可移植执行框架 |

## 延伸阅读(Vì tiếp tục đọc)

- [LangChain：智能体执行框架剖析（The Anatomy of an Agent Harness）](https://blog.langchain.com/the-anatomy-of-an-agent-harness/) Terminal Bench Từ 30 名外到第五 名的实证
- [MongoDB：智能体执行框架，为什么 LLM 是系统中最小的部分（The Agent Harness: Why the LLM Is the Smallest Part of Your Agent System）](https://www.mongodb.com/company/blog/technical/agent-harness-why-llm-is-smallest-part-of-your-agent-system) Vercel và Harvey dữ liệu
- [preprints.org：语言智能体的执行框架工程（Harness Engineering for Language Agents）](https://www.preprints.org/manuscript/202603.1756) 企业项目 88%  thất bại tỷ lệ, hoạt động
- [HN：一个下午改善 15 个 LLM 的编程表现，只改变了执行框架（Improving 15 LLMs at Coding in One Afternoon. Only the Harness Changed）](https://news.ycombinator.com/item?id=46988596) Trong 15 mô hình trên
- [Cloudflare：规模化编排 AI 代码审查（Orchestrating AI Code Review at Scale）](https://blog.cloudflare.com/ai-code-review/) 生产环境 30 天运行 13.1 万次审查
- [Anthropic：构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)
- 阶段 14 · 32 至 14 · 40  本课端到端演练的支能力
- 阶段 14 · 19  SWE-bench、GAIA、AgentBench,本课补充的宏观基准
- 阶段 14 · 30  Cùng với một khung thực thi có thể kết nối đánh giá thúc đẩy phát triển các cơ quan thông minh
