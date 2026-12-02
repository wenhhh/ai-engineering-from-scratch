# AI Scientist v2:研讨会水平的自主研究(Workshop-Level Autonomous Research)

> Sakana's AI Scientist v2(Yamada 等,arXiv:2504.08066) chạy vòng nghiên cứu hoàn chỉnh: giả định, mã hóa, thí nghiệm, biểu đồ, viết, đăng tải. Nó là bài viết đầu tiên được tạo ra thông qua ICLR 2025 研讨会同行评审的系统――独立评估(Beel 等) phát hiện ra, 42% thí nghiệm vì lỗi mã hóa thất bại, văn bản tổng hợp thường đưa ra những khái niệm sai lầm như là mới.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，研究循环状态机玩具示例）
**Prerequisites:** 阶段 15 · 03（AlphaEvolve），阶段 15 · 04（DGM）
**Time:** ~60 分钟

## 问题(Vấn đề)

Nghiên cứu là nhiệm vụ mở. Không giống như tìm kiếm thuật toán của AlphaEvolve hoặc DGM được tự sửa đổi, nghiên cứu kết quả không có tiêu chuẩn chính xác có thể kiểm tra được bởi máy.

AI Scientist v1(Sakana,2024) sẽ kết hợp vòng lặp đánh giá của mô hình ngôn ngữ thị giác (Vision-language model,VLM) với mô hình mô hình ngôn ngữ thị giác (AI Scientist v1(Sakana,2024) để bắt đầu thực hiện nghiên cứu kết thúc, LLM trong khuôn khổ cố định支内补充实验.

同行评审结论:一篇 v2 生成的论文在披露来源后被ICLR 2025 研讨会接收──独立评审结论:系统远不可靠──两者都成立──

## 概念(The Concept)

### 架构(Khảo trúc)

1. **想法生成（Idea generation）。**LLM dựa trên chủ đề và các văn bản đã được đưa ra ý tưởng nghiên cứu.
2. **新颖性检查（Novelty check）。**文献检查检查思想是否已发表──Beel 等的评估在此发现误标:已有方法经常归类为新方法──
3. **实验计划（Experiment plan）。**智能体起草实验方案并编写代码──
4. **执行（Execution）。**代码在沙箱中运行,失败反到重试循环──Bí,等测量中,42% thí nghiệm trong đó là do lỗi lập trình thất bại──
5. **图表生成（Figure generation）。**视觉语言模型读取已生成图表, sửa đổi lại图表, làm cho biểu hiện của nó rõ ràng hơn.
6. **写作（Writeup）。**LLM 起草论文,与内部评审者代──
7. **可选：投稿（submission）。**将论文提交至发表场所.

### 研讨会接收结果意味着什么 (Điều gì là kết quả chấp nhận hội thảo)

Một bài báo v2 sinh ra đã được ICLR 2025 研讨会同行评审.

重要背景:门低于主会议论文.                                                                                                                                                                                                                                                         

### 独立评估发现了什么 (Điều mà đánh giá độc lập đã tìm thấy)

Beel 等(arXiv:2502.14297) đã tiến hành đánh giá bên ngoài, phát hiện chính là:

- **实验失败（Experiment failures）。**42% thí nghiệm đã thất bại vì lỗi mã hóa, bao gồm nhập sai, hình dạng không phù hợp, không xác định biến số.
- **新颖性误标（Novelty mislabeling）。**文献检索步骤 thường đưa những khái niệm đã có là mới.
- **呈现与研究质量的差距（Presentation-quality gap）。**视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉语言模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉模型 视觉 视觉 视图表表表表 视图 视图 视图 视觉 视图 视图 视图 视图 视图 视图 视图 视图 视图 视图 视图 视图 视图 视图 视图 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视 视  视       视 视 视      视      视 视                      视                                      

Cuối cùng, một điểm đặc biệt quan trọng đối với giai đoạn này. Không có nghiên cứu đáng tin cậy được thực hiện, nhưng có thể tạo ra hệ thống có thể tin cậy hơn, nguy hiểm hơn so với hệ thống thất bại rõ ràng, nhưng không an toàn hơn.

### 沙箱逃逸担忧 (Tầm quan tâm về việc trốn thoát khỏi hộp cát)

Sakana 自己仓库的 README 警告:

> Vì phần mềm này sẽ thực hiện mã của LLM 生成, chúng tôi không thể đảm bảo an toàn.

Đây là hình thức hoạt động tự chủ trong lĩnh vực không thể xác minh: LLM viết mã, thực hiện mã, mã có thể làm được quá trình để có được bất cứ điều gì. Nếu không có những hạn chế nghiêm ngặt về hệ thống tài liệu, mạng và hoạt động quá trình, một bộ vi tính tự do nghiên cứu sẽ có thể ăn cắp dữ liệu, tiêu thụ tính toán hoặc tự viết lại.

Vấn đề hộp thư của AlphaEvolve dễ xử lý hơn, vì các thiết bị đánh giá bị ràng buộc nghiêm ngặt.

### v2 在前沿技术中的位置 ((Trong đó v2 nằm trong hàng biên giới)

| 系统 | 目标 | 输出种类 | 评估器 | 已知失败 |
|---|---|---|---|---|
| AlphaEvolve | 算法 | 代码 | 单元测试 + 基准测试 | 受评估器严谨性约束 |
| DGM | 智能体支撑框架 | 代码 | SWE-bench | 奖励投机 |
| AI Scientist v2 | 研究论文 | 文本 + 代码 + 图表 | 同行评审（弱） | 实验失败、误标、润色掩盖弱点 |

Trong ba hệ thống này, máy đánh giá tự động của v2 là yếu nhất, phạm vi nội dung xuất phát rộng nhất, kết quả được tạo ra cũng dễ dàng nhất trực tiếp vào các hệ thống truyền thông công cộng. Do đó, phần lớn bảo mật đều phụ thuộc vào các biện pháp kiểm soát hoạt động, bao gồm cả hộp đựng, kiểm tra và tiết lộ.

```figure
mx-research-loop
```

## 实际应用( Sử dụng nó)

`code/main.py`将 v2 循环模拟为状态机(State machine):想法 → 新性检查 → 实验 → 图表 → 写作 → 评审 → 接收或代―― mỗi trạng thái có khả năng cấu tạo tỷ lệ thất bại, lấy từ Beel 等的发现――运行 N 次循环并统计:

- 多少想法 vào bài đăng.
- 多少投稿具有被色论文隐藏的关键实验缺陷──
- 重试预算如何权衡质量与产出率──

## 交付成果(Ship It)

`outputs/skill-ai-scientist-sandbox-review.md`Để nghiên cứu bất kỳ sản phẩm nào trong vòng tròn thông minh cung cấp để rời khỏi hộp trước

## 练习(Các bài tập)

1. 用默认参数运行 `code/main.py`Có bao nhiêu tỷ lệ lớn của các bài báo được sản xuất trong vòng lặp không thiếu sót?

2. 默认值已使用 Beel 等的 42% / 25%──先用 `--experiment-failure 0.20 --novelty-mislabel 0.10`重跑, tái sử dụng `--experiment-failure 0.60 --novelty-mislabel 0.40`Trong hai lần chạy, tỷ lệ nghiên cứu có điểm thiếu sót đã thay đổi như thế nào?

3. 阅读 Sakana AI Scientist v2 仓库 README 的沙箱要求──指出为多日自主运行增加的两项限制(除Docker 外)──

4. 阅读Beel等 第4节 展示质量差距――设计额外评估器,捕获外观精美但实验有缺陷的论文――

5. Để nghiên cứu sản xuất điện thông minh đề xuất một hiệp định kiểm tra nhân công dễ dàng hơn để mở rộng hơn.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| AI Scientist v1 | “Sakana 的模板式研究智能体” | 在固定支撑框架中填入实验 |
| AI Scientist v2 | “无需模板的研究智能体” | 智能体式树搜索，结合视觉语言模型（VLM）图表批评 |
| 智能体式树搜索（Agentic tree search） | “分支研究智能体” | 并行展开多个实验计划，由内部批评者剪枝 |
| 视觉语言模型评议（Vision-language critique） | “VLM 润色图表” | 多模态模型读取并修改图表，使表达更清楚 |
| 文献检索（Literature retrieval） | “新颖性检查” | 搜索已有工作以确认想法新颖性，已有误标记录 |
| 润色掩盖（Polish masking） | “论文漂亮，研究有问题” | 展示质量超过实验质量，隐藏弱点 |
| 沙箱逃逸（Sandbox escape） | “LLM 代码突破限制” | 智能体执行的代码做了循环设计者未预期的事 |

## 延伸阅读(Vì tiếp tục đọc)

- [Yamada 等（2025）：The AI Scientist-v2](https://arxiv.org/abs/2504.08066)Bài luận:
- [Sakana 关于 2026 年 Nature 发表的博客](https://sakana.ai/ai-scientist-nature/):厂商摘要,含同行评审背景──
- [Beel 等（2025）：The AI Scientist 的独立评估](https://arxiv.org/abs/2502.14297): dữ liệu đánh giá bên ngoài
- [Sakana AI Scientist v1 论文](https://arxiv.org/abs/2408.06292):模板式前身──
- [Anthropic：衡量 AI 智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy): mở rộng nghiên cứu về cơ thể thông minh
