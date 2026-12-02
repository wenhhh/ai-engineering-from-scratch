# 失效模式:智能体为什么出错(Phục bại Mode: Tại sao các đại lý phá vỡ)

> MASFT(Berkeley,2025) sẽ phân loại 14 loại mô hình thất bại đa năng trong 3 loại. Hệ thống phân loại của Microsoft ghi lại cách AI thất bại hiện có được mở rộng trong tình huống cơ thể thông minh.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 05（自我改进（Self-Refine）与 CRITIC），第 14 阶段 · 24（可观测性）
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 列出 MASFT 3 loại thất bại, và trong mỗi loại ít nhất 4 mô hình cụ thể được liệt kê.
- Giải thích tại sao sự thất bại của cơ thể thông minh sẽ làm tăng các mô hình thất bại của AI hiện có, chẳng hạn như thiên vị và ảo giác.
- Mô tả 5 mô hình xuất hiện lặp lại trong ngành và các biện pháp giảm bớt.
- Sử dụng tiêu chuẩn thực hiện kiểm tra, để theo dõi các thông minh.

## 问题(Vấn đề)

Theo theo dõi hoạt động, các bộ phận thông minh của nhóm có thể có 90% hoạt động bình thường. Phần còn lại của 10% thất bại không phải là tiếng ồn ngẫu nhiên, mà nằm trong một số ít các loại lặp lại.

## 概念(The Concept)

### - Tôi không biết.

多智能体系统失败分类体系 (多智能体系统失败分类体系)  14 种失效模式聚聚为 3 类.

Chủ đề cốt lõi: thất bại là do những thiếu sót thiết kế cơ bản của hệ thống đa năng thông minh, chứ không phải là những hạn chế của mô hình cơ bản tốt hơn có thể giải quyết bằng cách giải quyết LLM.

### Microsoft 智能体 AI 系统失效模式分类(Microsoft Taxonomy of Failure Mode in Agentic AI Systems)

-  Sự thất bại của AI hiện có, như sự thiên vị, ảo giác và rò rỉ dữ liệu, được tăng cường trong tình hình của các cơ thể thông minh.
- Tự chủ có thể mang lại những thất bại mới: động tác không mong đợi quy mô lớn, sử dụng sai dụng công cụ, chuyển giao nhiệm vụ.
- The whitepaper là bảng ghi danh sản phẩm thông minh.

### 智能体 AI 故障特征(Chác định các lỗi trong AI đại lý,arXiv:2603.06847)

- 失败来自编排, nội bộ, tình trạng phát triển và môi trường giao tiếp.
- Không chỉ là một mô hình xấu xuất hiện.

### LLM 智能体幻觉综述(LLM Agent Hallucinations Survey,arXiv:2509.18970)

两种主要表现:

1. **指令遵循偏离（Instruction-following Deviation）**:智能体不遵循系统提示词──
2. **长距离上下文误用（Long-range Contextual Misuse）**: Nhất trí nhớ hoặc sử dụng sai lầm trong các phiên đầu tiên trên:

子意图错误(Sự cố ý sai lầm):遗漏(Lá bỏ,漏掉步骤)、冗余(Lá thải,重复步骤)、乱序(Bất ổn,步骤顺序错误)。

### 行业反复出现的五种模式 (Lên trí liên tục trong ngành)

Arize, Galileo, NimbleBrain trong phân tích thực địa năm 2024-2026 cùng lưu ý:

1. **幻觉动作（Hallucinated actions）。**智能体调用 không có công cụ hoặc giả mạo các tham số.
2. **范围蔓延（Scope creep）。**智能体将任务扩展到用户要求之外, ví dụ: tạo thêm PR 发送额外邮件
3. **级联错误（Cascading errors）。**Một lỗi调用引发下游影响──虚构 SKU 的幻觉触发四次 API调用,演变为多系统事故──
4. **上下文丢失（Context loss）。**长周期任务忘记早期轮次的约束──
5. **工具误用（Tool misuse）。**Sử dụng các yếu tố sai lầm để điều chỉnh công cụ chính xác, hoặc hoàn toàn điều chỉnh công cụ sai lầm.

级联最破坏性──智能体无法区分我失败与任务不可能完成,常在收到400 错误时编制成功消息,以结束循环──

### 缓解措施:每步设置门禁(Mối giải pháp: cổng ở mỗi bước)

Trong mỗi bước của chuỗi khuyến cáo, thiết lập tự động kiểm tra, kiểm tra tình trạng môi trường dựa trên thực tế, cụ thể bao gồm:

- 逐步步安全分类器 (第 21 课)
- 工具调用参数校验 ((第 06 课)
- Để kiểm tra nội dung của việc kiểm tra với các thực tế đã biết được, hãy kiểm tra các thực tế đã biết được.
- 重新探测状态,检测成功幻觉, ví dụ: tài liệu có thực sự được tạo ra không.

### 失败监控的错区 (nơi việc giám sát thất bại không tốt)

- **只标注崩溃（Tagging only crashes）。**Hầu hết các hệ thống thông minh thất bại sẽ tạo ra xuất hiện có vẻ hiệu quả, cần kiểm tra cấp độ nội dung.
- **没有基线（No baseline）。**漂移检测 cần phiên bản bình thường cuối cùng; nếu không không có thể phán đoán tình hình đang thay đổi.
- **过度告警（Over-alerting）。**Mỗi lần thất bại đều gọi nhân viên đáng giá.

```figure
failure-cascade
```

## 动手实现(Construit It)

`code/main.py`Sử dụng tiêu chuẩn để thực hiện thất bại Mode Tagger:

- 覆盖五种模式的合成追踪数据集──
- Mỗi mô hình của các chức năng kiểm tra, trong công cụ调用,输出 và lặp lại hoạt động phù hợp đặc điểm.
- Để mỗi bài theo dõi các dấu hiệu và báo cáo các kiểu phân phối các dấu hiệu.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: theo dõi theo dõi 标签 và phân phối汇总, để trả lại chi phí thấp Phoenix  theo dõi tập hợp tiết lộ nội dung.

## 实际应用( Sử dụng nó)

- **Phoenix**: dùng để sản xuất漂移聚类 ((第 24 课)
- **Langfuse**: dùng để nói chuyện với người dùng
- **自定义实现（Custom）**:检测可观测性平台无法识别领域特定特征──

## 交付成果(Ship It)

`outputs/skill-failure-detector.md`Sinh ra cho các lĩnh vực của mình không hiệu quả mô hình kiểm tra, và kết nối theo dõi lưu trữ.

## 练习(Các bài tập)

1. 添加成功幻觉检测器:智能体 trở lại thành công, nhưng mục tiêu không thay đổi.
2. 标签 tự phát triển sản phẩm 100 条 thực sự theo dõi.
3. 实现级联半径标志:第N 步失败 ảnh hưởng đến bao nhiêu bước xuống?
4. 阅读 MASFT's 14 种失效模式, chọn 3 种适合产品的模式, biên soạn kiểm tra器──
5. Đưa một máy kiểm tra vào CI: Nếu >=5% theo dõi đánh dấu một kiểu dáng, thì xây dựng thất bại.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MASFT | “多智能体失败分类体系” | Berkeley 的 14 模式分类 |
| 级联错误（Cascading error） | “连锁失败” | 一个早期错误传播到 N 个步骤 |
| 上下文丢失（Context loss） | “忘了约束” | 长周期轮次丢失早期事实 |
| 工具误用（Tool misuse） | “工具错 / 参数错” | 调用形式有效，实际使用错误 |
| 成功幻觉（Success hallucination） | “伪造完成” | 收到 400 时声称成功，但状态未变 |
| 范围蔓延（Scope creep） | “越界” | 智能体做得比要求更多 |
| 指令遵循偏离（Instruction-following deviation） | “不服从” | 忽略系统提示词或用户约束 |
| 子意图错误（Sub-intention errors） | “计划缺陷” | 执行计划时遗漏、冗余或乱序 |

## 延伸阅读(Vì tiếp tục đọc)

- [Cemri 等，MASFT（arXiv:2503.13657）](https://arxiv.org/abs/2503.13657)14 种模式, 3 个类别
- [Microsoft《智能体 AI 系统失效模式分类》（Taxonomy of Failure Mode in Agentic AI Systems）](https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/final/en-us/microsoft-brand/documents/Taxonomy-of-Failure-Mode-in-Agentic-AI-Systems-Whitepaper.pdf): 风险登记表
- [Arize Phoenix](https://docs.arize.com/phoenix):漂移聚类实践
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)Khi nào có thể sử dụng mô hình đơn giản hơn hoàn toàn tránh mô hình thất bại
