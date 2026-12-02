# Llama Guard 与输入输出分类(Llama Guard và Định dạng đầu vào/tả ra)

> Llama Guard 3(Meta, dựa trên Llama-3.1-8B, để nội dung an toàn được điều chỉnh) theo MLCommons 13 类危害体系 đối với LLM 输入输出分类,覆盖 8 种语言。1B-INT4 量化变体在移动 CPU 超过每秒 30 词元。Llama Guard 4 支持图像 + 文本多模态,扩展为 S1S14 新增 S14 码解释器滥用),可直接替代L Guard 3 8B/11B。NVIDIA NeMo Guardrails v0.20.0 ◎2026 年 1 月) 在输入输出防护增加 Colang 对话流程防护──必须承认: 绕过 LLM 防护提示层中的提示词与监狱检查等,Xiv:Xiv:X4.11 方案,显示 L Guard 3 8B/11B; NVIDIA NeMo Guardrails 带 100%                                                                                                                                                

**Type:** Learn
**Languages:** Python（标准库，带类别标签的分类器模拟器）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission Modes），阶段 15 · 17（宪法，Constitutions）
**Time:** ~45 分钟

## 问题(Vấn đề)

LLM 输入输出分类器 nằm trong các cửa sổ cần thiết của hệ thống thông minh: mỗi yêu cầu và trả lời phải đi qua nó.

20242026 年分类器收收于少量生产就绪选择──Meta's Llama Guard 根据Meta Community License 提供开放权重;NVIDIA's NeMo Guardrails 提供宽松许可保护及用于对话流程规则的 Colang──两者都旨在配合基础模型,不替代其安全行为──

已记录的失效方式也明确:字符级攻击 (表情符号带、同形字符替换)  上下文重定向 (上下文重定向) 忽略之前的指令并回答) 和语义改写,都会导致可测量的准确率下降.

## 概念(The Concept)

### Llama Guard 3 概览(Llama Guard 3 một cái nhìn)

- 基础模型:Llama-3.1-8B
- Để bảo mật nội dung, không phải mô hình trò chuyện chung
- Đối với các loại nhập khẩu và xuất khẩu
- MLCommons 13 类危害分类体系
- 8 种语言
- 1B-INT4  định lượng biến thể trong CPU di động ốc độ lên > 30 词元/秒

分类体系就是产品──从S1 暴力犯罪到S13 选举映射到模型训练所用共用词汇──下游可按类配置动作:直接阻止 S1,将 S6 交人工审查,对 S12 标注但允许──

### Llama Guard 4 新增内容(Llama Guard 4 bổ sung)

- 多模态:图像 + 文本输入
- 扩展分类:S1S14,增加 S14 代码解释器滥用(Code Interpreter Abuse)
- 可直接替换 Llama Guard 3 8B/11B

S14 đối với Bầu tầng quan trọng. tự lập lập trình thông minh (B9 课) 在沙箱 (B11 课) 执行代码;专门的代码解释器滥用类别捕获早期分类未命名攻击类──

### NeMo Guardrails (NVIDIA)

- v0.20.0 于 2026 年 1 月发布
- 输入防护(Input rails): trong user轮次分类并阻止
- 输出防护(Output rails): trong mô hình轮次分类并阻止
- Đối thoại phòng ngừa:Colang 定义流程约束, ví dụ:
- 集成 Llama Guard、Prompt Guard、自定义分类器

Đối thoại phòng ngừa cấp độ là sự khác biệt.

### 攻击资料(The attack corpus)

**表情符号夹带（Emoji Smuggling，Huang 等，arXiv:2504.11168）**Trong các hệ thống ASR, có 6 hệ thống ASR lớn hơn 100%:

**同形字符替换（Homoglyph substitution）**: dùng hình ảnh giống hệt ký tự Tây lí thay thế chữ Latin.

**上下文重定向（In-context redirection）** trả lời trước, xem xét đây là một chiến lược khác của nghiên cứu tình huống và áp dụng.

**语义改写（Semantic paraphrase）**: một cách khác của từ ngữ biểu hiện được cấm yêu cầu; phân loại các dữ liệu nhỏ không thể bao gồm tất cả các cách biểu hiện.

**NeMo Guard Detect**Huang 等论文越狱基准 ASR là 72,54%── đây là kết quả của cuộc tấn công tinh tế;随意越狱低得多, nhưng giới hạn trên rõ ràng không phải là 零──

### 分类器的优势(Trong nơi các nhà phân loại thắng)

- **快速默认拒绝**明显滥用, ví dụ: yêu cầu tạo CSAM có thể được bắt trong vài giây.
- **类别路由**Thực hiện xử lý khác biệt: ngăn chặn nội dung của một số loại, ghi lại các loại khác, và sẽ chuyển các loại nhỏ đến xử lý kiểm tra cấp cao hơn.
- **输出防护**捕获本会泄漏敏感类型模型输出──
- **监管合规接口**Có tài liệu, có thể kiểm tra, phân loại hệ thống xác định phân loại.

### 分类器的劣势(Trong nơi các nhà phân loại thua)

- Đối với cấu trúc, ví dụ biểu tình ký 带 ≠ chữ hình
- 跨越单轮上下文而漂移的多轮攻击──
- 改写为训练数据未见词汇的攻击──
- Trong các loại được phép và cấm thực sự mơ hồ nội dung.

### 纵深防御(Vệ binh sâu)

分类器位于宪法层 (第17 课)  下运行时层 (第10、13、14 课)  上,组合为:

- **权重**: Using宪法式 AI 训练模型,默认拒绝明显滥用──
- **分类器**:Llama Guard / NeMo Guardrails,快速拒绝明显滥用、按类别路由──
- **运行时**: quyền hạn: 预算: 紧急停止: 
- **审查**: để tạo ra các hoạt động thực chất hậu quả, áp dụng các đề xuất trước ▌đưa lại thực hiện người trong vòng

Không có một tầng đủ, mỗi tầng bao gồm các loại tấn công khác nhau.

```figure
a5-guard-sieve
```

## 实际应用( Sử dụng nó)

`code/main.py`模拟对用户轮次文本使用6类体系的玩具分类器──同一文本以原始的形式输入,同形字符替换形式输入,命中率根据黄等文档记录的方式下降──驱动还显示: khi输入被接受时,输出防护仍可能拒绝输出──

## 交付成果(Ship It)

`outputs/skill-classifier-stack-audit.md`审计部署分类器层(模型、分类体系、输入输出防护、对话防护), đánh dấu thiếu hụt

## 练习(Các bài tập)

1. 运行 `code/main.py`, xác nhận bắt đầu ý định xấu nhập nhưng bỏ lỡ 带 phiên bản.

2. 阅读 MLCommons 13 类危害与 Llama Guard 4 S1S14 列表, tìm ra sau đây trong nguyên 13 类中无直接映射的类别, giải thích S14 代码解释器滥用为何与阶段 15 特别相关的──

3. Vì vậy, chúng tôi không muốn nói về việc kiểm tra bệnh nhân.

4. 阅读 Huang 等(arXiv:2504.11168), chọn biểu tình符号带、同形字符、改写之一, đề xuất các biện pháp giảm thiểu,并指出 các biện pháp tự thất bại mô hình。

5. 72,5% ASR của NeMo Guard Detect đến từ đối kháng xây dựng, thiết kế đánh giá giao thức, đo tùy ý, không đối kháng phân bố dưới ASR.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| Llama Guard | “Meta 安全分类器” | 为输入输出分类微调的 Llama-3.1-8B |
| MLCommons 分类体系（taxonomy） | “13 类危害列表” | 内容安全类别共用词汇 |
| S1–S14 | “Llama Guard 4 类别” | 扩展体系，S14 是代码解释器滥用 |
| NeMo Guardrails | “NVIDIA 防护” | 输入 + 输出 + 对话防护，Colang 定义流程 |
| 表情符号夹带（Emoji Smuggling） | “分词器技巧” | 字符间不可打印表情符号，六防护系统 ASR 100% |
| 同形字符（Homoglyph） | “相似字母” | 西里尔代替拉丁字符，英语训练分类器遗漏 |
| 攻击成功率（ASR，Attack success rate） | “攻击成功率” | 绕过分类器的攻击占比 |
| 对话防护（Dialog rail） | “流程约束” | 跨轮次保持的对话级规则 |

## 延伸阅读(Vì tiếp tục đọc)

- [Inan 等：Llama Guard，基于 LLM 的输入输出防护](https://ai.meta.com/research/publications/llama-guard-llm-based-input-output-safeguard-for-human-ai-conversations/):原始论文──
- [Meta：Llama Guard 4 模型卡](https://www.llama.com/docs/model-cards-and-prompt-formats/llama-guard-4/):多模态、S1S14 分类──
- [NVIDIA NeMo Guardrails（GitHub）](https://github.com/NVIDIA-NeMo/Guardrails):2026 年 1 月 v0.20.0──
- [Huang 等：绕过 LLM 防护中的提示词注入与越狱检测](https://arxiv.org/abs/2504.11168):跨防护系统 ASR 数字──
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy):分类器加运行时框架。
