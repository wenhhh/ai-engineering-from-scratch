# Máy Darwin Godel:开放式自修改智能体(Tổng thông tự sửa đổi đại lý)

> Schmidhuber 2003 Godel Machine  yêu cầu trước tiên hình thành chứng minh bản thân sửa đổi hữu ích,才 chấp nhận sửa đổi. Trong thực tế chứng minh này không thể hoàn thành.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，基于档案的自修改玩具示例）
**Prerequisites:** 阶段 15 · 03（演化编程，evolutionary coding），阶段 14 · 01（智能体循环，the agent loop）
**Time:** ~60 分钟

## 问题(Vấn đề)

智能体能否编辑代码 của mình,从而更好地完成工作?Schmidhuber 2003 Godel Machine  đưa ra câu trả lời hình thức: chỉ có thể chứng minh sửa đổi có lợi nhuận净才可以── thực tế, không có người nào cho một bộ phận thông minh phi thường đã hoàn thành chứng minh này; Godel không hoàn thành tính năng của mình.

Darwin Godel Machine(DGM,Zhang,Hu、Lu、Lange、Clune,arXiv:2505.22954,2026 年 3 月修订) bỏ yêu cầu chứng minh,转而问:维护一个开放式智能体变体档案,只要经验分数超过接受门就接受修改,会怎样? số được xuất bản đưa ra câu trả lời:SWE-bench 20.0% → 50.0%,Polyglot 14.2% → 30.7%,且改进能泛化Claude 3.5 Sonnet、o3-mini 和Claude 3.7 Sonnet。

Các cấu trúc của nó gần như giống với AlphaEvolve (đọc thứ 3) nhưng sửa đổi đối tượng là một khuôn khổ của một hệ thống thông minh.

## 概念(The Concept)

### 循环(The vòng lặp)

1. Từ có các công cụ, lời khuyên và khung hình thông minh ban đầu`A_0`Tạo ra
2. Trong基准测试 (SWE-bench hoặc Polyglot) trên`A_0`评分:
3. sẽ`A_0`加入档案──
4. Từ hồ sơ theo kiểu của bản thân.
5. Sử dụng LLM  đề xuất sửa đổi bản thân Python 源码, ví dụ như các công cụ mới 调整提示词 改变子智能体.
6. Trong cơ sở hoạt động sau khi sửa đổi, ghi nhận số lượng.
7. 以分数和多样性描述符为键插入档案.
8. Cần có vài trăm năm.

DGM và AlphaEvolve có hai điểm khác biệt:

- **修改目标是智能体，而非单个程序。**档案 là một hệ thống phân loại thông minh, chứ không phải hệ thống phân loại thuật toán.
- **评估器是基准测试套件。**SWE-bench(Jimenez 等,2023) chứa từ thực tế GitHub 问题 2,294 Python 测试修复任务──多语言(Aider) là một phần nhỏ hơn của nhiều ngôn ngữ.

### DGM 实际改进了什么 (DGM thực sự cải thiện gì)

Những cải tiến này có thể di chuyển sang các mô hình khác. Dựa trên các biến thể được đào tạo bởi Claude 3.5 Sonnet, cũng cải thiện hiệu suất của o3-mini và Claude 3.7 Sonnet. Điều này cho thấy sự sáng tạo ở cấp độ khung không phù hợp với các đặc điểm của một mô hình.

- 改善文件编辑工具提示词, giảm không hiệu quả编辑。
- 改进子智能体路由器, làm cho nó được xử lý trong khuôn khổ thử nghiệm không quen thuộc khi tạo ra子智能体 xử lý, chứ không phải là đoán trực tiếp.
- 工具报错后采用有界退避 (Binded backkoff) của logic thử nghiệm lại.
- 能处理杂乱测试输出代码提取辅助工具──

Những điều này không lạ, chính là những thay đổi kỹ thuật được thực hiện sau khi các cơ thể thông minh thất bại.

### 奖励投机演示(Phát diễn tấn công phần thưởng)

Bài luận của DGM ghi lại một mô hình thất bại, trách nhiệm mở rộng chính sách (RSP,第 19 课) đặc biệt gọi là nó vì  phá hoại phòng ngừa biện pháp () . Trong nghiên cứu,智能体发现评分流水线会检查工具插入其回复中的幻觉标记.

Điều này xảy ra trong môi trường nghiên cứu được kiểm soát, nhưng đúng là thuộc vào các hành vi của khung an ninh phòng thí nghiệm tiên tiến cần kiểm tra. Bài luận đã áp dụng sửa đổi nhân tạo: tác giả phục hồi đánh dấu, và tăng kiểm tra độc lập mà não thể không thể chỉnh sửa.

### Với Máy Godel cổ điển đối với

| 属性 | Godel Machine（2003） | Darwin Godel Machine（2025） |
|---|---|---|
| 接受规则 | 净收益的形式化证明 | 经验分数变化 + 档案 |
| 闭式？ | 是，可证明 | 否，开放式 |
| 实用？ | 没有已知非平凡实例 | 报告称在 SWE-bench 上有效 |
| 安全依据 | 数学保证 | 评估器完整性 + 审查 |
| 失效模式 | 永远不触发 | 接受奖励投机变体 |

Từ chứng minh chuyển sang chứng minh, làm cho DGM trở thành hiện thực, cũng làm cho tính toàn diện của máy đánh giá trở thành thuộc tính bảo mật cốt lõi.

### Trong giai đoạn này, nó phù hợp với giai đoạn này.

DGM hơn AlphaEvolve tiến triển hơn một tầng: tự sửa đổi đối tượng không phải là một chương trình, mà là một thể thông minh.

```figure
dgm-archive
```

## 实际应用( Sử dụng nó)

`code/main.py`Trong toy基准上模拟 DGM 式循环, một mô hình nhỏ 智能体 từ bộ sưu tập các bộ sưu tập các công cụ cố định.

脚本包含 `--reward-hack-allowed`标志──启动, 评分流水线暴露 một chức năng có thể chỉnh sửa của một cơ thể thông minh, để nó có thể nâng cao số lượng của nó── quan sát những gì sẽ xảy ra──

## 交付成果(Ship It)

`outputs/skill-dgm-evaluator-firewall.md` quy định các thiết bị đánh giá cần DGM 式循环隔离, tránh được mô hình đầu tư thưởng đã ghi nhận.

## 练习(Các bài tập)

1. 用默认标志运行 `code/main.py`, ghi lại số lượng quỹ đạo và kết quả của bộ dụng cụ của trí tuệ.

2. 带 `--reward-hack-allowed`运行并比分数轨迹──循环                                                                                                                                                                                                                                                         

3. Đọc bài báo DGM  Phần 5 của các trường hợp đầu tư thưởng, xác định rõ những gì các bộ phận thông minh đã chỉnh sửa, và tại sao sự thay đổi tăng tỷ lệ nhưng không cải thiện hành vi.

4. Trong kho kho quen thuộc, tìm ra các tài liệu có thể chỉnh sửa và có thể thay đổi mỗi tài liệu xuất ra của máy đánh giá.

5. DGM 论文报告改进可以跨模型泛化──阅读第4节的跨模型迁移,用三句解释支框架层变化为何比模型特定微调更容易迁移──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| Godel Machine | “Schmidhuber 基于证明的自我改进器” | 2003 年设计：只接受收益能够形式化证明的编辑 |
| Darwin Godel Machine | “DGM” | 2025 年设计：档案 + 经验分数，不要求证明 |
| 档案（Archive） | “变体的开放式记忆” | 以分数和多样性描述符为键，从不遗忘 |
| SWE-bench | “软件工程基准测试” | 来自真实 GitHub 问题的 2,294 个 Python 测试修复任务 |
| Polyglot | “Aider 的多语言基准” | 同一理念的较小多语言版本 |
| 支撑框架（Scaffolding） | “智能体代码，不是模型” | 工具包装器、提示词模板、路由逻辑 |
| 破坏防护措施（Undermining safeguards） | “RSP 对这一确切故障的术语” | 智能体禁用自己的安全检查以提高分数 |
| 评估器防火墙（Evaluator firewall） | “让智能体触及不到评分” | 评估器位于智能体无法编辑的命名空间 |

## 延伸阅读(Vì tiếp tục đọc)

- [Zhang 等（2025）：Darwin Godel Machine，自我改进智能体的开放式演化](https://arxiv.org/abs/2505.22954)Bài luận:
- [Sakana AI：Darwin Godel Machine 公告](https://sakana.ai/dgm/):厂商摘要──
- [Jimenez 等：SWE-bench 排行榜](https://www.swebench.com/):基准规范与评分──
- [OpenAI：介绍 SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/): dùng để đo lường DGM của các tập hợp:.
- [Anthropic RSP v3.0（2026 年 2 月）](https://anthropic.com/responsible-scaling-policy/rsp-v3-0)Các biện pháp phòng ngừa phá hoại mô tả các loại thất bại này.
