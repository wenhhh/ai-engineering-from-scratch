# 基准测试:SWE-bench、GAIA、AgentBench(Bênchmarks: SWE-bench, GAIA, AgentBench)

> 三基准构成 2026年智能体评估的支柱──SWE-bench 测试代码修补,GAIA 测试通用工具使用,AgentBench 测试多环境推理──你需要了解它们的构成,数据污染情况,以及它们不衡量什么──

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 06（工具使用）
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói ra khung thực hiện thử nghiệm của SWE-bench (SWE-bench)
- 解释 SWE-bench Verified ((OpenAI,500 个任务) vì sao tồn tại,以及它除了什么──
- Mô tả về thiết kế của GAIA: đối với con người đơn giản, đối với AI khó khăn; chia thành ba cấp độ khó khăn.
- 列出 AgentBench's八个环境及开源 LLM 面临的主要障碍
- 概述 SWE-bench+  về phát hiện và tác động của ô nhiễm dữ liệu

## 问题(Vấn đề)

排行榜 cho bạn biết mô hình nào thắng trên một nền tảng nào đó, nhưng không nói cho bạn biết:

- 基准 có bị ô nhiễm, ví dụ: giải答 vào training data、测试泄漏──
- 基准 có đo lường khả năng quan tâm của bạn, ví dụ như khả năng mã hóa, duyệt hoặc sử dụng
- 评估器 có ổn định, ví dụ như liệu có áp dụng các ngữ pháp trừu tượng 

Trước khi sử dụng số, bạn nên hiểu được ba cơ sở cốt lõi và mô hình thất bại của nó.

## 概念(The Concept)

### SWE-bench ((Jimenez 等, ICLR 2024 口头報告)

- Từ 12 热门 Python 仓库 2.294 个真实 GitHub 问题
- 智能体获得:修复前提交对应的代码库,以及自然语言问题描述──
- 智能体产出:补丁。
- 评估器: ứng dụng sửa chữa,运行仓库测试套件;; sửa chữa phải để FAIL_TO_PASS 测试 từ trước thất bại biến thành để qua, và không thể phá hủy PASS_TO_PASS 测试;;

SWE-agent ((Yang 等,2024) đạt 12,5% trong thời gian phát hành, tập trung vào tối ưu hóa giao tiếp giữa các cơ thể thông minh và máy tính, bao gồm lệnh chỉnh sửa tài liệu và mô hình hiểu được tìm kiếm ngôn ngữ.

### SWE-bench Verified ((SWE-bench Verified)

OpenAI được tung ra vào tháng 8 năm 2024, bao gồm 500 nhiệm vụ. Nó loại bỏ các vấn đề mơ hồ, kiểm tra không đáng tin cậy, cũng như sửa chữa các nhiệm vụ không rõ ràng. Đây là cơ sở chính để đo lường liệu một cơ thể thông minh có thể cung cấp các sửa chữa thực sự hay không.

### 数据污染 (Khôi nhiễm)

-  Hơn 94% của SWE-bench  vấn đề sớm hơn hầu hết các mô hình tập dữ liệu截止时间.
- **SWE-bench+**Kết quả cho thấy, 32,67% các phương pháp sửa chữa thành công đối phó với các vấn đề trong mô hình đã nhìn thấy cách sửa chữa trong mô tả; còn 31,08% vì sự phủ sóng của thử nghiệm yếu và đáng nghi ngờ.
- Được xác minh 更干净, nhưng并非 hoàn toàn không bị ô nhiễm.

实际影响: trên SWE-bench 上得分 50% 的模型, trên SWE-bench + 上可能只有 35%──如果宣称 SWE-bench 性能,应始终同时报告二者──

### GAIA(Mialon 等,2023 年 11 月)

- Có 466 câu hỏi; trong đó 300 được lưu lại cho huggingface.co/gaia-benchmark trên của riêng tư xếp hạng.
- 设计理念:概念上对人类简单(92%), nhưng đối với AI 困难(带插件的 GPT-4:15%) 
- 测试推理、多模态、网页和工具使用──
- 三个难度级别; III级需要跨模态的长工具链.

GAIA được sử dụng để đo lường khả năng chung, đừng kết hợp nó với các chuẩn mực của mã đặc biệt hướng tới.

### Cảnh sát nhân viên (Liu 等, ICLR 2024)

- 8 个环境,覆盖代码(Bash、DB、KG)、游戏(Alfworld、LTP)、网页(WebShop、Mind2Web) và mở式生成。
- Nhiều vòng giao dịch, mỗi phân chia dữ liệu có khoảng 4.000 đến 13.000 vòng.
- Phát hiện chính: Long term suy luận, quyết định và chỉ dẫn theo, là nguồn mở LLM  theo đuổi các chướng ngại của mô hình kinh doanh.

### Những gì mà chúng không đo)

- 现实运行成本, ví dụ từ元和实际耗时――
- đối với hành vi an toàn trong những điều kiện kháng cự.
- Bạn có thể sử dụng các bài đánh giá của mình.
- 尾部失败:基准关注平均值,而生产运维人员关心最差的1%──

### 基准测试的误区(Trong khi đánh giá so sánh sai)

- **执着于单个数字（Single-number fixation）。**SWE-bench 50%  thông tin cung cấp không giống như P50/P75/P95 成本加步数分布──
- **受污染的性能宣称（Contaminated claims）。**报告 SWE-bench 却不提 Verified hoặc SWE-bench+, sẽ có sự sai lầm.
- **把基准当作开发目标（Benchmark-as-development-target）。** đối với cơ sở tối ưu hóa sẽ bị chuyển hướng khỏi sản xuất thực tế.

```figure
ae-swebench-gate
```

## 动手实现(Construit It)

`code/main.py`实现一个类似SWE-bench的实验性评估执行框架 (Hành động):

- 合成的缺陷修复任务,共 3 个.
-  đề xuất sửa chữa văn bản hóa 智能体 ──
- 检查 FAIL_TO_PASS(缺陷已修复) với PASS_TO_PASS(没有破坏其他功能) của các máy vận chuyển thử nghiệm.
- 根据问题分解深度分类的 GAIA 式难度分类器──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出 cho thấy tỷ lệ giải quyết của mỗi nhiệm vụ và từng cấp độ khó khăn, làm cho các quy tắc đánh giá cụ thể.

## 实际应用( Sử dụng nó)

- **SWE-bench Verified**:面向代码智能体──始终报告 验证 分数──
- **GAIA**: Façãu hướng chung智能体.
- **AgentBench**: dùng trong nhiều môi trường so sánh
- **自定义评估（Custom evals）**(第 30 课): hình thức thực tế của sản phẩm đối với

## 交付成果(Ship It)

`outputs/skill-benchmark-harness.md`Để xây dựng bất kỳ thư viện mã và bộ phận nhiệm vụ xây dựng SWE-bench 式评估执行框架 (Sử dụng), sử dụng FAIL_TO_PASS / PASS_TO_PASS 门禁──

## 练习(Các bài tập)

1. 选择一个自己的真实仓库,将实验性评估执行框架 (short-term)移植过去――为已知缺陷编写3个 FAIL_TO_PASS 测试――
2. Thêm số bước chỉ số. Trong 3 nhiệm vụ này, mỗi lần giải quyết vấn đề cần bao nhiêu bước thông minh?
3. 阅读 SWE-bench+ 论文──实现解答泄漏检查,将问题文本与差异内容做模式匹配──
4. Từ GAIA 公开数据划分 下载一个问题――追踪 GPT-4 级智能体会如何处理――它需要什么工具?
5. 阅读 AgentBench 根据环境划分的结果――哪个环境与您的产品使用场景相近?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| SWE-bench | “代码智能体基准” | 2,294 个 GitHub 问题；补丁必须使 FAIL_TO_PASS 测试转为通过 |
| SWE-bench Verified | “干净的 SWE-bench” | OpenAI 人工筛选的 500 个任务 |
| FAIL_TO_PASS | “修复门禁” | 此前失败、补丁后必须通过的测试 |
| PASS_TO_PASS | “无回归门禁” | 此前通过、之后必须继续通过的测试 |
| GAIA | “通用能力基准” | 466 个对人类简单、对 AI 困难的多工具问题 |
| AgentBench | “多环境基准” | 8 个环境，长周期多轮交互 |
| 数据污染（Contamination） | “训练集泄漏” | 基准任务出现在模型训练中 |
| SWE-bench+ | “污染审计” | 在成功的 SWE-bench 补丁中发现 32.67% 存在解答泄漏 |

## 延伸阅读(Vì tiếp tục đọc)

- [Jimenez 等，SWE-bench（arXiv:2310.06770）](https://arxiv.org/abs/2310.06770): 原始基准
- [OpenAI，SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/): 选子集
- [Mialon 等，GAIA（arXiv:2311.12983）](https://arxiv.org/abs/2311.12983): Kỹ năng chung
- [Liu 等，AgentBench（arXiv:2308.03688）](https://arxiv.org/abs/2308.03688):多环境套件
