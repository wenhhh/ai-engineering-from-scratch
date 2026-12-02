# 群聊与发言者选择(Đối thoại nhóm và lựa chọn diễn giả)

> 共享对话编排把 N 个智能体放进一场对话,由选择函数 (LLM、轮询或自定义) quyết định ai tiếp tục nói chuyện. Đây là mô hình chính của cuộc hội thoại đa智能体:智能体不知道自己在静态图中的角色,只能对共享池作出反应. AutoGen GroupChat 和 AG2 GroupChat là tham chiếu để thực hiện:AG2 分支保留了 AutoGen v0.2 GroupChat 语义, AutoGen v0.4 则重写为事件驱动行为模型 (演员模型) ⋅ Microsoft chuyển đổi AutoGen vào tháng 2 năm 2026 维护模式,并并与 Semantic Kernel 合并将 Microsoft 和 RC 2 năm 2026 语义) ⋅GroupChat 原始于 AG2 Microsoft 框架中作为续航机器,一次续航机器,一次续航机器,一个续航机器.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~60 分钟

## 问题(vấn đề)

工作流已知时,静态图片(LangGraph) rất thích hợp. Nhưng cuộc hội thoại thực sự không phải là静态: biên tập viên đôi khi hỏi thẩm phán, đôi khi hỏi nghiên cứu viên, đôi khi hỏi viết tác giả.

Đó chính là tác dụng của AutoGen GroupChat.

## 概念(Concept)

### 结构(Tình hình)

```
              ┌─── 共享消息池 ─────┐
              │   m1  m2  m3  ...  │
              └─────────┬──────────┘
                        │（所有人读取全部消息）
      ┌─────────┬───────┼─────────┬─────────┐
      ▼         ▼       ▼         ▼         ▼
   智能体 A  智能体 B 智能体 C  智能体 D  选择器
                                             │
                                             ▼
                                     “下一发言者 = C”
```

Mỗi người thông minh nhìn thấy tất cả các thông tin.

### 三种选择器 ((Thứ hương vị chọn lọc))

**轮询（Round-robin）。**固定循环、确定性──随 N 线性扩展, nhưng bỏ qua trên 下文: ngay cả khi thảo luận về thẩm định pháp lý, cũng sẽ quay lại biên tập viên──

**LLM 选择（LLM-selected）。**调用 LLM 读取近期消息池, trả lại thích hợp nhất của người phát biểu 下一位··感知上下文但慢,每轮多次 LLM 调用──这是AutoGen's默认方式──

**自定义（Custom）。**按需编写 Python 函数──常见做法是 LLM 选择加底规则,如编码者后总让验证者发言──

### ConversableAgent API (ConversableAgent API)

```
agent = ConversableAgent(
    name="coder",
    system_message="You write Python.",
    llm_config={...},
)
chat = GroupChat(agents=[coder, reviewer, tester], messages=[])
manager = GroupChatManager(groupchat=chat, llm_config={...})
```

`GroupChatManager`持有选择器──智能体完成一轮后, quản lý viên调用选择器返回下一个智能体,循环直至终止条件成立──

### 终止(Termination)

三种常见模式:

- **最大轮数。**总轮数硬上限──
- **“TERMINATE”词元。**智能体可发哨兵消息, quản lý xem sau dừng lại.
- **目标达成检查。**Mỗi vòng vận hành, kết thúc cuộc trò chuyện.

### 谱系:分支与合并(Lín: các sợi và hợp nhất)

Đầu năm 2025, Microsoft bắt đầu viết lại mô hình người hành động động động động AutoGen một cách lớn.

Vào tháng 2 năm 2026, Microsoft công bố AutoGen chuyển vào mô hình bảo vệ, mô hình hành vi động sự kiện**Microsoft Agent Framework**(RTC, hiện có với Kernel ngữ nghĩa 合并) ――GroupChat 概念在两条路线都保留,但实现细节不同──兼容 v0.2 的代码应优先选 AG2 为上游──

### GroupChat 何时适合(Khi GroupChat phù hợp)

- **涌现式对话。**Không muốn trước tiên kết nối tất cả những người có thể nói tiếp.
- **角色混合任务。**编码者问研究员,研究员问档案员,档案员再问编码者,流程不是有向无环图(DAG) 
- **探索式解题。**类似头脑风暴会议,而不是装配线──

### 何時失败 (Khi thất bại)

- **严格确定性。**LLM 选择器可能不一致,相同提示词在不同运行中选出不同发言人──
- **迎合级联（Sycophancy cascade）。**智能体服服最自信的发言人,需要用提示词明确对抗──
- **上下文膨胀（Context bloat）。**Mỗi bộ máy thông minh đọc tất cả các tin, 10 轮后上下文庞大──用投影(Projection,第15 课) hạn chế视图──
- **热点发言者（Hot speakers）。**选择器偏爱某智能体专长, dẫn đến cuộc đối thoại chủ đạo của nó.

### 群聊与监督者(Cố nhóm với người giám sát)

Đồng nghĩa với tiếng gốc, cài đặt khác nhau:

- 监督者:一个智能体规划,其他执行――选择器就是一个智能体规划者应做什么──
- 群聊: tất cả các bộ phận thông minh đối với các thứ khác, các bộ chọn là tác dụng của các hàm của nhóm chia sẻ.

两者都使用第04 课的四原语──群聊默认 LLM 选择式编排和完整消息池共享状态──

```figure
swarm-speaker
```

## 动手实现(Construit It)

`code/main.py`Sử dụng các tiêu chuẩn từ zero thực hiện GroupChat.`TERMINATE`词元终止──

演示印两种变体的对话记录和选择器决策轨迹──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用( Sử dụng nó)

`outputs/skill-groupchat-selector.md`Để xác định nhiệm vụ định vị GroupChat 选择器:轮询、LLM 选择或自定义,以及使用哪些输入(近期消息、智能体专长、发言轮数)

## 交付成果(Ship It)

检查清单:

- **最大轮数上限。**始终设置, nhiệm vụ điển hình là 10-20 vòng.
- **发言均衡指标。**追踪 số lượng vòng của mỗi cơ thể thông minh, không cân bằng vượt quá giá trị
- **终止词元。** `TERMINATE`Hoặc chuyên môn kiểm tra
- **投影或限域记忆。**Sau khi có tin tức, hãy chỉ xem xét các hình ảnh giới hạn trong lĩnh vực thông minh, ngăn chặn sự lây lan trên và dưới.
- **选择器日志。**LLM  chọn式变体同时 ghi nhập và chọn, nếu không không thể调试。

## 练习(Các bài tập)

1. 运行 `code/main.py`, so sánh các câu hỏi và các cuộc đối thoại của LLM  chọn.
2. Trong các lựa chọn, bạn hãy tham gia vào quy tắc số lần nói lớn nhất của mỗi người thông minh, để quan sát ảnh hưởng của bản ghi cuộc trò chuyện.
3. 实现目标达成终止:评审员返回批准时停止―― nó thường xuyên xảy ra ở giới hạn số lượt?
4. 阅读 AutoGen 稳定版 GroupChat 文档(https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/design-patterns/group-chat.html），指出 `GroupChatManager`默认选择器──
5. 阅读 AG2 仓库(https://github.com/ag2ai/ag2），比较V0.2 GroupChat 和 v0.4 事件驱动版──v0.4 增加了哪种具体性质(吞吐量、容错、可组合性?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 群聊（GroupChat） | “智能体同处聊天室” | 共享消息池 + 选择函数，AutoGen / AG2 原语。 |
| 发言者选择（Speaker selection） | “谁接着说” | 选择下个智能体的函数，轮询、LLM 选择或自定义。 |
| GroupChatManager | “会议主持人” | 持有选择器并循环轮次的 AutoGen 组件。 |
| ConversableAgent | “基础智能体” | AutoGen 基类，可发送和接收消息的智能体。 |
| 终止词元（Termination token） | “‘停止’词” | 结束聊天的哨兵字符串，通常为 `TERMINATE`。 |
| 热点发言者（Hot speaker） | “一个智能体主导” | 选择器反复选择同一智能体的故障模式。 |
| 上下文膨胀（Context bloat） | “池无限增长” | 每个智能体读取所有历史消息，上下文随轮次增长。 |
| 投影（Projection） | “限域视图” | 共享池面向特定角色的视图，防止上下文膨胀。 |

## 延伸阅读(Vì tiếp tục đọc)

- [AutoGen 群聊文档（group chat docs）](https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/design-patterns/group-chat.html): để thực hiện
- [AG2 仓库（AG2 repo）](https://github.com/ag2ai/ag2): cộng đồng kéo dài của AutoGen v0.2
- [Microsoft Agent Framework 文档（docs）](https://learn.microsoft.com/en-us/agent-framework/):合并后的继任者,2026 年 2 月 RC
- [AutoGen v0.4 发布说明（release notes）](https://microsoft.github.io/autogen/stable/): sự kiện thúc đẩy người hành động mô hình viết lại细节
