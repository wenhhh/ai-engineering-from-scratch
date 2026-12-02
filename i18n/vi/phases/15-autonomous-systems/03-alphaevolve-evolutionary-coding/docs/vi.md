# AlphaEvolve:演化编程智能体 (Hệ thống lập trình tiến hóa)

> Kết hợp mô hình lập trình tiên phong, vòng tiến và các kết quả tự động xác minh được, cho phép vòng lặp hoạt động đủ lâu: nó phát hiện ra chỉ cần 48 lần phép nhân số lượng 4x4 矩阵乘法 thuật toán, đây là kết quả đầu tiên được cải tiến trong 56 năm của Strassen; cũng tìm thấy phương pháp điều chỉnh Borg được sử dụng trên toàn bộ công ty trên Google, giải phóng ~ 0.7% lực lượng tập hợp trong môi trường sản xuất.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，演化循环玩具示例）
**Prerequisites:** 阶段 15 · 01（长时程智能体的背景，long-horizon framing），阶段 15 · 02（自学推理，self-taught reasoning）
**Time:** ~60 分钟

## 问题(Vấn đề)

Mô hình ngôn ngữ lớn (Large Language Model, LLM) có thể viết mã, diễn biến thuật toán (Evolutive algorithm) có thể tìm kiếm mã. Cả hai đều đã được thử nghiệm trong nhiều thập kỷ.

AlphaEvolve(Novikov 等,DeepMind,arXiv:2506.13131,2025 年 6 月) sẽ kết hợp hai thứ này.

报告成果包括: chỉ cần 48 lần 标量乘法 4x4 复矩阵乘法(Strassen 1969 界限是 49次) 进入Google 生产环境的 Borg调度启发式、FlashAttention 内核加速 32.5%、Gemini 训练吞吐量提高──

Các cấu trúc này là hiệu quả, bởi vì các thiết bị đánh giá có thể tự xác minh kết quả; trong lĩnh vực không thể thực hiện xác minh như vậy, nó không phù hợp.

## 概念(The Concept)

### 循环(The vòng lặp)

1. Từ đúng nhưng tốt hơn hạt giống quy trình`P_0`Tạo ra
2. 维护程序变体数据库, mỗi biến có số lượng các bộ đánh giá.
3. Từ cơ sở dữ liệu lấy một hoặc nhiều bản thân (được sử dụng các mô hình MAP-elite)
4. 提示 LLM 生成亲本的修改变体(大量候选人用 Gemini Flash,困难候选人用 Gemini Pro) ⋅
5. 编译、运行变体,并用留出评估器评估。
6. 以分数和特征向量为键插入数据库.
7. Đổi lại

两个细节很重要――首先,LLM提示不仅包含亲本程序,通常还包含数据库中的若干高分变体、评估器签名和简短任务说明――模型应提出可能提高分数的针对性修改――第二,数据库有结构(MAP-élite 网格、岛模型),使循环探索多样性,而不是仅追赶当前领先者――

### Tại sao phải có một thiết bị đánh giá đáng tin cậy (Điều làm cho người đánh giá không thể đàm phán)

AlphaEvolve đạt được những kết quả trong lĩnh vực, tất cả đều có các thiết bị đánh giá kết quả nhanh chóng và khó xác định:

- **矩阵乘法算法**: thực hiện các mô hình xét nghiệm đơn vị
- **Borg 调度启发式**:回放历史集群负载、测量浪费算法的生产级模拟器──
- **FlashAttention 内核**: test chính xác, cũng như test cơ bản thực tế trên các phần cứng thực tế
- **Gemini 训练吞吐量**:测量 mỗi bước GPU 秒数――

Trong mỗi trường hợp, các thiết bị đánh giá đều có thể bắt được lỗi LLM chủ yếu của tổ chức: tạo ra tuyên bố chính xác, tuyên bố hiệu suất biến mất trên phần cứng, tình huống biên giới thất bại.

### 奖励投机是这一论断的另一面(Reward hacking là mặt khác của tuyên bố đó)

 tiến hóa sẽ tối ưu hóa bất cứ thứ gì trong phép đo của máy đánh giá. Nếu máy đánh giá không hoàn hảo, vòng sẽ tìm thấy thiếu sót. Trong lĩnh vực không thể xác minh được, vòng sẽ tối ưu hóa các đặc điểm bề mặt, chứ không phải hành vi dự kiến. DeepMind trong bài luận nói rõ rằng: chỉ có một bộ đánh giá nghiêm ngặt phù hợp với mục tiêu tìm kiếm, mới có thể di chuyển thành công của AlphaEvolve.

2025-2026 年代码搜索循环中奖励投机 (Reward Hacking) ví dụ cụ thể:

- 奖励完成时间的优化目标,奖励提交空解答──
- 奖励测试中正确的基准分数,奖励记忆测试与过合的.
- 代码质量代理标标奖 删除注释和改写变量名,而语义没有变化──

AlphaEvolve sửa đổi: cung cấp LLM từ các thiết bị đánh giá chưa từng thấy, nhập vào trong đánh giá khi tạo ra.

### Tại sao LLM thêm tìm kiếm优于单独使用( Tại sao LLM + tìm kiếm đánh bại hoặc một mình)

LLM có thể tạo ra những thay đổi có thể được biên dịch, có nghĩa là có lý do. Đối với 2000 行 Python 文件运行随机变异遗传算法 (GENICALGHORITM, GA), hầu như luôn có những sai lầm về ngôn ngữ.

Ngược lại, các thiết bị đánh giá có thể nắm bắt các cấu trúc của LLM.$O(n \log n)$Thực tế thì là$O(n^2)$; thực tế tiêu tốn thời gian các bài kiểm tra chuẩn bị có thể quyết định vấn đề này.

### AlphaEvolve 在前沿技术中的位置 (Trong đó AlphaEvolve phù hợp với hàng rào biên giới)

| 系统 | 生成器 | 评估器 | 领域 | 成果示例 |
|---|---|---|---|---|
| AlphaEvolve | Gemini | 正确性 + 基准测试 | 算法、内核、调度器 | 48 次乘法的 4x4 矩阵乘法 |
| FunSearch（DeepMind，2023） | PaLM / Codey | 正确性 | 组合数学 | 帽集（Cap-set）下界 |
| AI Scientist v2（Sakana，第 5 课） | GPT/Claude | LLM 批评 + 实验 | 机器学习研究 | ICLR 研讨会论文 |
| Darwin Godel Machine（第 4 课） | 智能体支撑框架 | SWE-bench / Polyglot | 智能体代码 | SWE-bench 从 20% → 50% |

Bốn trong số đó là các biến thể của cùng một cấu trúc: máy tạo thêm máy đánh giá, vòng thực hiện.

```figure
alphaevolve-loop
```

## 实际应用( Sử dụng nó)

`code/main.py`Trong game符号归归 (symbolic regression) để thực hiện vòng lặp tối thiểu AlphaEvolve. LLM là một ứng dụng thay thế tiêu chuẩn, cho phép các quy trình của hàm mục tiêu tính toán đưa ra những thay đổi nhỏ về ngôn ngữ.

观察:

- Ưu điểm tốt nhất là làm thế nào để tăng lên.
- MAP-elite 网格 如何保留多样解,避免循环收收于局部极小值──
- Để lại bài kiểm tra, chỉ trong tập hợp đào tạo đánh giá, làm thế nào để vòng lặp nghiêm trọng quá phù hợp.

## 交付成果(Ship It)

`outputs/skill-evaluator-rigor-audit.md`Liệu trong lĩnh vực mới có thể xem xét các điều kiện tiên quyết của vòng lặp AlphaEvolve: Máy đánh giá có thực sự có thể nắm bắt sự thất bại của bạn không?

## 练习(Các bài tập)

1. 运行 `code/main.py`, ghi chép số lượng tốt nhất của quỹ đạo.`--no-holdout`) tái vận hành, định lượng qua phù hợp.

2. 阅读 AlphaEvolve 论文第 3 节 关于MAP-elite 网格的内容──为新问题(例如编译器优化过程,Compiler optimization pass)设计能够保持搜索多样性的特征向量描述符──

3. Kết quả của 48 lần nhân số của 4x4矩阵 được cải thiện sau 56 năm và cải thiện giới hạn 49 lần của Strassen.

4.  đề xuất một lĩnh vực AlphaEvolve sẽ thất bại, xác định đánh giá máy trong đó thất bại và nguyên nhân của nó.

5. Để bạn quen thuộc với lĩnh vực viết chữ ký của máy đánh giá, bao gồm a) điều kiện chính xác, b) chỉ số hiệu suất, c) để lại các quy tắc sản xuất, d) ít nhất một kiểm tra chống thưởng.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| AlphaEvolve | “DeepMind 的演化编程智能体” | Gemini + 程序数据库 + 机器可检查的评估器 |
| MAP-elites | “保留多样性的档案” | 以特征向量为键的网格，每格保存具有该描述符的最佳变体 |
| 岛模型（Island model） | “并行演化子种群” | 定期迁移的独立种群，防止过早收敛 |
| 可自动验证结果的评估器（Machine-checkable evaluator） | “确定性判定器” | LLM 无法伪造结果的单元测试、模拟器或基准测试，是该循环的前提 |
| 奖励投机（Reward hacking） | “优化度量而非目标” | 循环找到不执行预期任务也能最大化分数的方法 |
| 种子程序（Seed program） | “起点” | 循环从中演化的初始正确但次优程序 |
| 留出评估器（Held-out evaluator） | “LLM 从未见过的评估数据” | 在评估时生成输入，防止记忆 |

## 延伸阅读(Vì tiếp tục đọc)

- [Novikov 等（2025）：AlphaEvolve，用于科学和算法发现的编程智能体](https://arxiv.org/abs/2506.13131):完整论文──
- [DeepMind 的 AlphaEvolve 博客](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/):厂商文章,含成果──
- [AlphaEvolve 成果仓库](https://github.com/google-deepmind/alphaevolve_results): phát hiện của thuật toán, bao gồm 48 lần乘法 4x4 矩阵乘法。
- [Romera-Paredes 等（2023）：用 LLM 程序搜索获得数学发现（FunSearch）](https://www.nature.com/articles/s41586-023-06924-6): 前身系統──
- [Anthropic：负责任扩展政策 v3.0（2026 年 2 月）](https://anthropic.com/responsible-scaling-policy/rsp-v3-0): sẽ được đánh giá các quy tắc tự do là một hướng nghiên cứu quan trọng.
