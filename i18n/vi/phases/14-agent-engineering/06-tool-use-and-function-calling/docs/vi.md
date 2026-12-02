# 工具使用与函数调用(Tương cụ Sử dụng và Chức năng gọi)

> Toolformer(Schick 等人,2023) đã mở自监督工具标注(Tự giám sát công cụ ghi chú)。Berkeley Function Calling Leaderboard V4(Patil 等人,2025) đã thiết lập tiêu chuẩn năm 2026:40% 智能体式(Agentic)、30% 多轮(Multi-turn)、10% 真实请求(Live)、10% 合成请求(Non-live)、10% 幻觉(Hallucination)。 đơn轮调已经解决,但记忆、动决策和长程工具尚未链解决──

**Type:** Build
**Languages:** Python (stdlib)
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 13 · 01（深入函数调用，Function Calling Deep Dive）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释 工具former 的自监督训练信号: Chỉ sau khi thực hiện các công cụ giảm mất các từ sau,才保留工具标注.
- Nói ra 5 loại đánh giá của BFCL V4, cũng như các loại đo lường riêng của họ.
- Sử dụng tiêu chuẩn thư mục thực hiện công cụ đăng ký, hỗ trợ cấu trúc xác định(Schema) xác nhận, tham số bắt buộc chuyển đổi và thanh hộp trong thực hiện.
- 诊断 2026 năm 3 vấn đề chưa được giải quyết:长时程工具链、动态决策和记忆──

## 问题(Vấn đề)

早期工具使用问题是:模型能预测正确函数调用吗?Modern工具使用问题是:模型能否在40步中串联工具、运用记忆、应对部分可观测环境、从工具故障恢复,并且不虚构不存在的工具?

Toolformer  đã xây dựng基线: mô hình có thể thông qua tự giám sát để học cách sử dụng các công cụ. BFCL V4 đã xác định mục tiêu đánh giá năm 2026:

## 概念(The Concept)

### Trình diễn viên công cụ ((Schick 等人, NeurIPS 2023)

Cứu cách: để mô hình sử dụng API ứng cử viên trên các bài tập trước của mình, thực hiện mỗi bài tập, chỉ khi kết quả kết quả của công cụ kết nối giảm, mới giữ lại các bài đăng này.

Các công cụ bao gồm máy tính, hệ thống câu trả lời, công cụ tìm kiếm, dịch giả và lịch sử.

Kết quả về quy mô là: việc sử dụng công cụ ngày càng tăng quy mô. Các mô hình nhỏ hơn sẽ bị ảnh hưởng tiêu cực bởi các nhãn công cụ, trong khi các mô hình lớn hơn sẽ được hưởng lợi. Điều này giải thích tại sao mô hình phía trước năm 2026 đã được tích hợp khả năng sử dụng công cụ mạnh mẽ, trong khi hầu hết các mô hình 7B cần các công cụ rõ ràng sử dụng năng lực nhỏ và đáng tin cậy.

### Berkeley Function Calling Leaderboard V4 ((Patil 等人, ICML 2025)

BFCL là tiêu chuẩn đánh giá thực tế năm 2026:

- **智能体式（Agentic，40%）**: toàn bộ bộ bộ phận trí tuệ, bao gồm ký ức, giao tiếp và quyết định động.
- **多轮（Multi-Turn，30%）**:包含工具链的交互式对话──
- **真实请求（Live，10%）**: user提交的真实提示词, phân phối hơn khó.
- **合成请求（Non-Live，10%）**: sintet测试用例。
- **幻觉（Hallucination，10%）**:检测何时不应调用工具──

V3 giới thiệu đánh giá dựa trên trạng thái: sau khi một loạt các công cụ được sử dụng, kiểm tra trạng thái thực tế của API, ví dụ:  file đã tạo?, thay vì các cụm từ trừu tượng được sử dụng để sử dụng các công cụ được sử dụng.

Sự phát hiện quan trọng của năm 2026 là: đơn vòng hàm调用已接近解决──失败集中在记忆(跨轮次携带上下文)、动态决策(根据先前结果选择工具)、长时程链条(20+ 步后发生偏移) 和幻觉检测(没有适用工具时拒绝调用)──

### 工具结构定义(Schema công cụ)

Mỗi nhà cung cấp có cấu trúc riêng của mình được định nghĩa (Schema) ∙ Details khác nhau, nhưng toàn bộ cấu trúc là giống nhau:

```
name: string
description: string（它做什么，何时使用）
input_schema: JSON Schema (properties, required, types, enums)
```

Nhân văn 直接使用 `input_schema`,OpenAI sử dụng `function.parameters`◊两者都接受 JSON 结构定义(JSON Schema) ◊描述至关重要: mô hình thông qua đọc mô tả chọn đúng công cụ。糟糕的工具描述是选错工具故障的首要根因──

### 参数验证(Tính xác bằng chứng của tài liệu)

Đừng tin vào bất kỳ công cụ nào.

1. **类型强制转换（Type coercion）。**结构定义要求整数时,模型可能返回字符串5──无歧义时转换,有歧义时拒绝──
2. **枚举验证（Enum validation）。**Nếu cấu trúc xác định yêu cầu`status in {"open", "closed"}`, và mô hình xuất khẩu`"in_progress"`,应返回说明原因的错误并拒绝──
3. **必填字段（Required fields）。**缺少必填字段 -> 立即向模型反错误观察结果, chứ không phải là sự sụp đổ.
4. **格式验证（Format validation）。**日期、电子邮件、URL 应使用具体解析器验证, chứ không phải là biểu hiện chính thức.

Mỗi lần thử nghiệm thất bại đều phải trả lại kết quả quan sát cấu trúc, để mô hình có thể thử lại cấu trúc chính xác.

### 并行工具调用(Câu lạc bộ công cụ song song)

现代提供商支持在一个助手轮次内并行调用工具──循环如下:

1. 模型输出 3 个工具调用, mỗi loại có khác nhau `tool_use_id`
2. 运行时执行它们,若彼此独立则并行执行──
3. Mỗi kết quả như vậy`tool_result`块返回,并通过 `tool_use_id`关联:

Quy tắc kỹ thuật: phải xem các liên kết là các yếu tố quan trọng.

### 沙箱隔离(Sandboxing)

工具执行就是沙箱边界──详见第13阶段 · 26 课──简而言之, mỗi công cụ đều nên tuyên bố đọc写范围、网络访问、超时和内存上限──通用`run_shell(cmd)`là tín hiệu nguy hiểm; cụ thể `git_status()`Thêm an toàn hơn.

```figure
tool-routing
```

## 动手实现(Construit It)

`code/main.py`实现具有生产系统形态的工具注册表:

- 仅使用标准库、支持 JSON 结构定义(JSON Schema) 子集的验证器。
- 注册工具时包含描述、输入结构定义(Schema)、超时和执行器──
- 参数强制转换与枚举验证──
- 带关联标识的并行工具分派──
- 将错误观察结果表示为结构化字符串──

运行:

```
python3 code/main.py
```

轨迹 cho thấy một bộ máy thông minh nhỏ trong cùng một vòng sử dụng ba công cụ, trong đó một trong số đó sử dụng một định dạng sai lầm cố ý, do đó bị từ chối,并 nhận mô hình có thể dựa trên hành động này có thể được mô tả sai lầm.

## 实际应用( Sử dụng nó)

Anthropic、OpenAI、Gemini、Bedrock Mỗi công cụ có cấu trúc cấu trúc riêng của mình được định nghĩa (Schema)  cần hỗ trợ nhiều nhà cung cấp, sử dụng các lớp chuyển đổi, chẳng hạn như OpenAI Agents SDK、Vercel AI SDK、LangChain 工具适配器。BFCL là cơ sở chuẩn thử nghiệm; Nếu công cụ sử dụng là lõi sản phẩm, giao hàng trước nên thử nghiệm nó với các bộ phận thông minh。

## 交付成果(Ship It)

`outputs/skill-tool-registry.md`Để xác định nhiệm vụ trong lĩnh vực tạo danh mục công cụ, cấu trúc định nghĩa, và bảng đăng ký, chứa mô tả kiểm tra chất lượng: mô tả của mỗi công cụ có nói với mô hình khi nào sử dụng nó không?

## 练习(Các bài tập)

1. 添加无操作(No-op) tool,让模型能够显然拒绝使用其他工具──在类似BFCL的幻觉测试中测量表现──
2. Thực hiện chuyển đổi bắt buộc các tham số của các chữ số dạng chữ cái và các điểm trên. Từ đâu bắt đầu, chuyển đổi bắt buộc sẽ che giấu sai lầm thực sự?
3. 添加每工具超时和断断器(Circuit breaker): tiếp tục 3 lần thất bại, 60 giây từ chối sử dụng công cụ này.
4. 阅读 BFCL V4 说明── chọn một loại, ví dụ:多轮, sẽ 10 ví dụ提示词交给智能体运行, báo cáo thông qua率──
5. Để chuyển trình kiểm tra tiêu chuẩn sang Pydantic hoặc Zod.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 函数调用（Function calling） | “工具使用” | 以结构化输出发起工具调用，并验证其是否符合结构定义（Schema） |
| Toolformer | “自监督工具标注” | Schick 于 2023 年提出，保留结果能够降低下一词元损失的工具调用 |
| BFCL | “Berkeley Function Calling Leaderboard” | 2026 年基准：40% 智能体式、30% 多轮、10% 真实请求、10% 合成请求、10% 幻觉 |
| 工具结构定义（Tool schema） | “面向模型的函数签名” | name、description 和参数的 JSON 结构定义（JSON Schema） |
| tool_use_id | “关联标识（Correlation ID）” | 将工具调用与其结果绑定，对并行分派必不可少 |
| 幻觉检测（Hallucination detection） | “知道何时不调用” | V4 类别：没有适用工具时拒绝调用 |
| 参数强制转换（Argument coercion） | “字符串转整数修复” | 针对可预见的不符合结构定义（Schema）的输入进行有限修复，有歧义则拒绝 |
| 沙箱隔离（Sandboxing） | “工具执行边界” | 每工具的读写范围、网络、超时和内存上限 |

## 延伸阅读(Vì tiếp tục đọc)

- [Schick 等人，Toolformer（arXiv:2302.04761）](https://arxiv.org/abs/2302.04761):自监督工具标注。
- [Berkeley 函数调用排行榜（Berkeley Function Calling Leaderboard，V4）](https://gorilla.cs.berkeley.edu/leaderboard.html):2026 年评估基准──
- [Anthropic，工具使用文档（Tool use documentation）](https://platform.claude.com/docs/en/agent-sdk/overview):Claude Agent SDK 生产环境中的工具结构定义 (Sự hình)
- [OpenAI Agents SDK 文档（Docs）](https://openai.github.io/openai-agents-python/): hàm công cụ và hệ thống bảo vệ
