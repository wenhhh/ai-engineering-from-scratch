# 记忆块与休眠时计算(Tài khúc nhớ và tính toán thời gian ngủ)

> Để phân chia trí nhớ thành các phương tiện hữu ích, có thể được chỉnh sửa trực tiếp bởi mô hình khối trí nhớ; trong khi chủ yếu có trí tuệ không có; trong khi ngủ, trí nhớ được tích hợp khác nhau.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 07（MemGPT）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói ra Letta's三个记忆层级:核心 (Core) 记忆 (Remember) 归档 (Archival) ),以及各自作用──
- 解释记忆块模式: User块(Human block) 、角色设定块(Persona block) và user self definition block là cùng một loại đối tượng.
- 描述什么是休眠时计算 (Huyền ngủ) ⋅ Tại sao nó nằm ngoài đường chính, và tại sao nó có thể sử dụng mô hình mạnh hơn cơ thể thông minh chính.
- Thực hiện bản văn hóa hai vòng lặp trí tuệ, chính trí tuệ trong ứng dụng, ngủ trong giấc ngủ trí tuệ trong vòng tích hợp các khối trí nhớ.

## 问题(Vấn đề)

MemGPT (第 07 课) đã giải quyết dòng kiểm soát trong bộ nhớ ảo, nhưng trong quá trình sản xuất có ba vấn đề:

1. **延迟（Latency）。**Mỗi bộ nhớ hoạt động trên các đường dẫn quan trọng. Nếu người dùng chờ đợi thì cơ thể thông minh cũng cần cắt, kết luận hoặc phối hợp xung đột, cuối độ trễ (Tay latency) sẽ tăng.
2. **记忆腐化（Memory rot）。**写入不断积累, được phản đối thực tế vẫn còn giữ lại,检索被过时内容淹没──
3. **结构丢失（Structure loss）。**平面归档存储无法表达用户块始终在提示词中;角色设定块始终在提示词中;任务块按会话变换──

Letta(letta.com) là dự án MemGPT  gốc được sử dụng vào năm 2024 tên gọi của nền tảng, mô hình trong bài viết vẫn được gọi là MemGPT; Letta V1 năm 2026 重写则是后独立的一步──记忆块使结构显式化,休眠时计算将整合移动出关键路径──

## 概念(The Concept)

### 三层级 (Tri tầng)

| 层级 | 范围 | 存放位置 | 写入者 |
|------|-------|----------------|------------|
| 核心（Core） | 始终可见 | 主提示词内部 | 智能体工具调用 + 休眠时重写 |
| 回忆（Recall） | 对话历史 | 可检索 | 自动记录轮次 |
| 归档（Archival） | 任意事实 | 向量 + KV + 图 | 智能体工具调用 + 休眠时摄入 |

Lớp cốt lõi đối phó với ký ức cốt lõi của MemGPT, Lớp cốt lõi là vùng缓冲 đối thoại và phần cuối của người bị trục xuất, Lớp归档 là lưu trữ bên ngoài.

### 记忆块(Block bộ nhớ)

块 là một phần trong tầng cốt lõi của khối, có thể được chỉnh sửa.

- **用户块（Human block）**: Về thực tế người dùng, chẳng hạn như tên, vai trò, sở thích, mục tiêu.
- **角色设定块（Persona block）**: khái niệm bản thân của một thể thông minh, như danh tính, ngữ气,约束.

Letta sẽ quảng bá cho bất kỳ người dùng tự xác định khối:保存当前目标的 `Task`块、保存代码库事实 `Project`块、保存硬约束的 `Safety`Mỗi khối có`id``label``value``limit`(字符上限)`description`(让模型知道何时编辑它)

块可通过工具接口编辑:

- `block_append(label, text)`
- `block_replace(label, old, new)`
- `block_read(label)`
- `block_summarize(label)`: nén gần giới hạn trên của khối

### 休眠时计算 (Hạ toán thời gian ngủ)

Letta vào năm 2025 đã tăng cường khả năng này: chạy một bộ thông minh thứ hai ngoài đường chính ở nền tảng, trong thời gian nghỉ ngơi.`learned_context`写入共享块,并整合归档记录或使其失效──

Các tính chất gây ra bao gồm:

- **没有延迟代价（No latency cost）。**主响应无需等待记忆操作.
- **允许使用更强模型（Stronger model allowed）。**Trong thời gian nghỉ ngơi, cơ thể thông minh có thể sử dụng mô hình đắt hơn, chậm hơn, vì nó không bị ràng buộc bởi sự chậm trễ.
- **自然的整合时机（Natural consolidation window）。**Người dùng không chờ đợi, thực hiện để tái tạo, kết luận,并使 được phản đối thực tế thất bại.

Phương pháp làm việc giống như người: làm nhiệm vụ trước, ngủ, nhớ dài trong đêm dần dần được củng cố.

### 原生推理(Tầm nghĩ bản địa)

Letta V1`letta_v1_agent`,2026) bỏ qua `send_message`/ tâm nhảy và trong `Thought:`词元,转向原生推理――Responses API(OpenAI) 和带扩展思考的消息 API(Anthropic) trong một hệ thống độc lập, và không phải là một phần của cấu trúc, chứ không phải là một phần của văn bản trong dạng lời khuyên.

### Đây là một mô hình sẽ xuất hiện sai lầm ở đâu

- **块膨胀（Block bloat）。**无限调用 `block_append`n sớm sẽ đạt được giới hạn trên n sẽ dẫn đến việc viết quá giới hạn n trước khi kết nối với block abstract 
- **静默偏移（Silent drift）。**Trong khi ngủ, người thông minh viết khối, người thông minh chủ yếu không bao giờ chú ý.
- **整合投毒（Poisoned consolidation）。**休眠時智能体将攻击者可触及内容处理后写入核心层――第 27 课也适用于休眠时处理范围――

```figure
memory-blocks
```

## 动手实现(Construit It)

`code/main.py`实现:

- `Block`:id、label、value、limit、description──
- `BlockStore`:增删改查(CRUD) với `near_limit(label)`辅助方法――
- Hai bộ máy thông minh:`PrimaryAgent`处理轮次,`SleepTimeAgent`Trong vòng giữa các sự kết hợp.
- 轨迹展示三轮对话及块写入,再展示一次休眠时处理,对块进行总结并使一个过时事实失效──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

记录 cho thấy phân chia trách nhiệm: chủ轮次快速响应并产生原始写入,休眠时处理负责压缩和清理──

## 实际应用( Sử dụng nó)

- **Letta**(letta.com) cung cấp các thông tin để thực hiện, có thể tự quản lý hoặc sử dụng quản lý.
- **Claude Agent SDK 技能（Skills）**可视为块状知识:技能是命名,有版本,可检索的指令块,智能体按需加载,
- **自定义构建（Custom builds）**适合希望掌控后端存储的团队――采用Letta API 契约,方便后迁――

## 交付成果(Ship It)

`outputs/skill-memory-blocks.md`Letta 式块系统, bao gồm các quy tắc an toàn và liên kết dẫn.

## 练习(Các bài tập)

1. 添加 `block_summarize`工具, trong `near_limit`Khi trở lại đúng, sử dụng mô hình tạo ra trích dẫn thay thế giá trị khối.
2. Đối với các tập tin để thực hiện thời gian ngủ để tải về: văn bản từ từ từ chồng lên >90% của hai ghi chép kết hợp thành một bài.
3. 为块添加版本. Mỗi lần ghi lại giá trị cũ và khác biệt.`block_history(label)`, để vận chuyển nhân viên có thể điều tra  thông minh vì sao quên X──
4. Để được xem là người viết không thể tin tưởng, họ chạm vào vai trò đặt khối hoặc khối an toàn, nộp trước yêu cầu đánh giá thứ hai của một nhóm người viết.
5. 将 ví dụ chuyển để sử dụng Letta API(`letta_v1_agent`(■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 记忆块（Memory block） | “可编辑提示词章节” | 核心记忆中带类型、持久、可由 LLM 编辑的片段 |
| 用户块（Human block） | “用户记忆” | 关于用户的事实，固定在核心层 |
| 角色设定块（Persona block） | “智能体身份” | 自我概念、语气、约束，固定在核心层 |
| 休眠时计算（Sleep-time compute） | “异步记忆工作” | 第二个智能体在关键路径之外进行整合 |
| 核心 / 回忆 / 归档（Core / Recall / Archival） | “层级” | 三层记忆划分：始终可见 / 对话 / 外部 |
| 块上限（Block limit） | “容量上限” | 每块的字符限制，会强制触发总结 |
| 原生推理（Native reasoning） | “思考通道” | 提供商级推理输出，不是提示词级 `Thought:` |
| 已学习上下文（Learned context） | “休眠输出” | 休眠时智能体写入共享块的事实 |

## 延伸阅读(Vì tiếp tục đọc)

- [Letta，记忆块博客（Memory Blocks）](https://www.letta.com/blog/memory-blocks):块模式――
- [Letta，休眠时计算博客（Sleep-time Compute）](https://www.letta.com/blog/sleep-time-compute):异步整合──
- [Letta，重新设计智能体循环（Rearchitecting the Agent Loop）](https://www.letta.com/blog/letta-v1-agent):原生推理重写──
- [Packer 等人，MemGPT（arXiv:2310.08560）](https://arxiv.org/abs/2310.08560): nguồn gốc:
