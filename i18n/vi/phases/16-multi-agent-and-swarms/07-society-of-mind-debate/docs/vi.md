# 心智社会与多智能体辩论 (Phái đoàn tâm trí và tranh luận đa nhân viên)

> Minsky năm 1986 đề xuất: trí thông minh là một xã hội thành viên chuyên nghiệp. Thuyết này được phát hiện lại hàng thập kỷ. Năm 2023, Du 等人 sẽ biến nó thành một thuật toán cụ thể: nhiều trường hợp LLM đề xuất câu trả lời, đọc câu trả lời lẫn nhau, phê bình và cập nhật.**多个智能体**和**多轮交互**Các đóng góp độc lập thu được.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~60 分钟

## 问题(vấn đề)

自一致性 (自一致性) là một cách bổ sung có giá rẻ nhất để cải tiến một mô hình nhiều lần, nhưng nó có hiệu quả, nhưng nhanh chóng có thể không còn mang lại sự nâng cao có ý nghĩa nữa.

辩论(Vì luận)打破和── không phải là từ cùng một mô hình có được N 个独立样本, mà là để N 个智能体 đọc lẫn nhau suy nghĩ và sửa đổi câu trả lời── liên quan giữa các mô hình giảm đi(它们不再独立同分布,i.i.d.);独立同分布投票自信地答错时,收点的辩论却常正确──

## 概念(Concept)

### Du 等人 2023 年算法 (Du et al. 2023 thuật toán)

Từ arXiv:2305.14325 ((ICML 2024):

1. N 个智能体各自给出问题的初始答案──
2. Trong r = 2..R: cho mỗi bộ trí thông minh trình bày các câu trả lời của phần r-1 của bộ trí thông minh còn lại, yêu cầu cân nhắc những câu trả lời này, đưa ra câu trả lời sau đó.
3. R 轮后, bỏ phiếu đa số cho câu trả lời cuối cùng.

论文在 MMLU、GSM8K、传记、MATH 和事实性基准上测试──辩论持续胜过思维链(CoT) 和自我反思(Self-Reflection)──

### 两个独立调节维度 (Hai nút độc lập)

同一论文的消融实验(Ablation):

- **只增加智能体数量**(1 vòng, đối với N 个答案多数投票) trong hầu hết các nhiệm vụ thắng hơn một người thông minh, nhưng sẽ vào giai đoạn nền tảng.
- **只增加轮数**(1 个智能体查看自己的先前推理) gần như vô ích, đây là điểm yếu được biết đến của phản chiếu.
- **两者结合**才产生显著提升.

### Tại sao nó hoạt động)

Hai cơ chế:

1. **接触分歧。**Khi một người thông minh nhìn thấy một bài khác và đưa ra kết luận khác nhau, phải giải thích câu trả lời của mình hoặc cập nhật nó.
2. **降低相关错误（Correlated error）。**Từ sự phù hợp tất cả các mẫu đều đến từ cùng một mô hình, do đó sai liên quan, trung bình sau vẫn nhận được sự tự tin của sai câu trả lời.

### 异构辩论 (Họa tranh luận khác nhau)

A-HMAD 及相关后续工作为不同智能体使用*不同基础模型*──Llama + Claude + GPT 辩论可减少单一模型生态塌(Monoculture collapse,第 26 课), vì các lỗi liên quan đến một nhóm mô hình sẽ không được chia sẻ bởi các mô hình khác。

缺点: tham gia vào cuộc tranh luận mô hình yếu có thể kéo sự đồng ý kéo theo câu trả lời sai lầm của mình

### NLSOM:129 智能体扩展 (tăng cường 129)

Zhuge 等人(自然语言心智社会中的思维风暴,arXiv:2305.17066) sẽ mở rộng ý tưởng này đến 129 thành viên của xã hội. Kết quả: chuyên môn hóa và tự tổ chức phát triển và nổi lên theo quy mô, hệ thống trong các nhiệm vụ như hình ảnh câu hỏi và câu trả lời vượt qua một thể thông minh.

### 故障模式 (Phương thức thất bại)

- **迎合级联（Sycophancy cascade）。**Tất cả các thể trí thông minh đều tuân theo nghe thấy là những thể trí thông minh tự tin nhất.
- **话题漂移（Topic drift）。**Nhiều vòng tranh luận rời khỏi vấn đề ban đầu.
- **计算量激增。**N 个智能体 × R 轮 = N·R 次 LLM 调用, mỗi lần trên 下文 cũng sẽ tăng lên.

```figure
multi-agent-debate
```

## 动手实现(Construit It)

`code/main.py`Đối với một câu hỏi toán học chạy 3 智能体 × 3 vòng tranh luận, mỗi智能体 bắt đầu từ các câu trả lời khác nhau, có thể sai lầm.

演示展示 hai quan trọng hiệu ứng:

- Chuyện giao tiếp đơn giúp cho cơ thể thông minh gần hơn với câu trả lời chính xác.
- n quá 2 vòng, lợi nhuận tăng thêm lần lượt giảm

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用( Sử dụng nó)

`outputs/skill-debate-configurator.md`Đối với một nhiệm vụ mới, việc phân phối các vai trò cũng được tính toán trước khi vận hành.

## 交付成果(Ship It)

交付辩论系统时:

- **轮数上限设为 3。**Du 等人 cho thấy 3 vòng nhận được phần lớn lợi nhuận.
- **智能体上限设为 5。**超过 5 后,上下文膨胀和成本占主导地位.
- **默认异构。**池中至少有两种不同的基础模型──
- **对抗席位。**通过提示词要求一个智能体无论如何都持异议,以打破迎合──
- **记录每轮。**Hệ thống tranh luận trong vòng giữa không thể điều tra hoặc kiểm tra.

## 练习(Các bài tập)

1. 运行 `code/main.py`, sẽ số vòng được đặt là 5, để quan sát thu nhập giảm.
2. 增加第四反角色智能体,始终反对当前多数――这会破坏还是改善收?
3. 绘制(打印) Per round concordance, tức là sử dụng tỷ lệ IQ của đa số các câu trả lời.
4. 阅读 Du 等人 第4节消融实验, sử dụng本代码复现 chỉ số các cơ thể thông minh chỉ số vòng kết hợp的结果──
5. 阅读 Should we adopt MAD ?(arXiv:2311.17371), list out rotation of two kinds of debate variants, such as referee 主导、辩论链、对抗式──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 心智社会（Society of Mind） | “Minsky 的思想” | 智能来自交互的专职成员；1986 年框架如今通过 LLM 辩论实现。 |
| 多智能体辩论（Multi-agent debate） | “智能体争论” | N 个智能体提案、互相批评、经 R 轮修改，最后多数投票。 |
| 共识（Consensus） | “它们同意了” | 不是认识论上的真，只是采用多数答案的比例，可能自信地错误。 |
| 轮次（Rounds） | “交流步骤” | 一轮即每个智能体阅读其他答案并更新一次。 |
| 异构辩论（Heterogeneous debate） | “混合模型族” | 使用不同基础模型降低错误相关性。 |
| 迎合级联（Sycophancy cascade） | “都同意声音最大的” | 智能体不顾正确性，顺从最自信智能体的辩论故障。 |
| 自然语言心智社会（Natural-language society of mind，NLSOM） | “129 智能体社会” | Zhuge 等人的规模化版本。 |
| 相关错误（Correlated error） | “同模型，同缺陷” | 自一致性饱和的原因；跨视角辩论可降低相关性。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Du 等：通过多智能体辩论改善语言模型的事实性与推理（Improving Factuality and Reasoning in Language Models through Multiagent Debate）](https://arxiv.org/abs/2305.14325): Reference论文, ICML 2024
- [Zhuge 等：自然语言心智社会中的思维风暴（Mindstorms in Natural Language-Based Societies of Mind）](https://arxiv.org/abs/2305.17066):129 智能体 NLSOM
- [我们应该采用 MAD 吗？LLM 多智能体辩论策略考察（Should we be going MAD? A Look at Multi-Agent Debate Strategies for LLMs）](https://arxiv.org/abs/2311.17371):辩论变体基准测试
- [辩论项目页面（Debate project page）](https://composable-models.github.io/llm_debate/): Du 等人的代码、演示及消融细节
