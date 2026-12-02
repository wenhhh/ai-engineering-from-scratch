# 智能体工作台工程:有能力的模型为什么仍然失败(Agent Workbench Engineering: Why Capable Models Still Fail)

> Chỉ có một mô hình có năng lực mạnh còn không đủ. Một mô hình có năng lực mạnh cũng không đủ.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 26（失效模式）
**Time:** 约 45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 区分模型能力与执行可靠性.
- 列出决定智能体能否交付的七项工作台支能力 (Tạm dịch: 列出决定智能体能否交付的七项工作台支能力)
- Trong nhiệm vụ kho nhỏ, đối với chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ chỉ
- 产出失效模式报告, sẽ mô tả khả năng hỗ trợ của mỗi thiếu hụt vào các triệu chứng gây ra nó.

## 问题(Vấn đề)

Bạn sẽ đặt mô hình tiền tuyến vào kho thực tế, yêu cầu tăng lượng nhập học. Nó mở bốn tệp, viết ra mã có vẻ hợp lý, tuyên bố thành công và dừng lại. Bạn chạy thử nghiệm, hai thất bại. Nó cũng chuyển một tệp không liên quan đến thử nghiệm. Không có ghi chép cho thấy các cơ thể thông minh đã làm gì giả định, trước đó đã thử gì, còn gì không hoàn thành.

模型 không hiểu Python, mà không hiểu công việc này. Nó không biết được kết thúc kế hoạch gì. Nó cho phép ghi vào trong đó.

Đây không phải là một lỗi mô hình, mà là một lỗi cơ sở công việc.

## 概念(The Concept)

工作台是模型执行任务时处的操作环境,具有七支能力:

| 支撑能力 | 承载内容 | 缺失时的失败 |
|---------|-----------------|----------------------|
| 指令（Instructions） | 启动规则、禁止动作、完成定义 | 智能体猜测交付意味着什么 |
| 状态（State） | 当前任务、改动文件、阻塞、下一步动作 | 每个会话从零开始 |
| 范围（Scope） | 允许文件、禁止文件、验收标准 | 修改蔓延到无关代码 |
| 反馈（Feedback） | 将真实命令输出送回循环 | 智能体收到 400 仍宣告成功 |
| 验证（Verification） | 测试、代码检查、冒烟运行、范围检查 | “看起来不错”就进入 main |
| 审查（Review） | 不同角色的第二轮检查 | 构建者自己评判工作是否合格 |
| 交接（Handoff） | 改了什么、为什么、还剩什么 | 下个会话重新发现一切 |

工作台独立于模型── bạn có thể thay đổi mô hình và giữ lại khả năng này, nhưng không thể tự động thay đổi khả năng này cũng giữ lại độ tin cậy──

```mermaid
flowchart LR
  Task[任务] --> Scope[范围契约]
  Scope --> State[仓库记忆]
  State --> Agent[智能体循环]
  Agent --> Feedback[运行时反馈]
  Feedback --> Verify[验证关卡]
  Verify --> Review[审查者]
  Review --> Handoff[交接]
  Handoff --> State
```

整个循环通过状态文件接,而不依赖聊天历史──聊天记录可能丢失,仓库才是权威记录系统 (系统记录) ⋅

### 工作台与提示词工程(Bên công việc so với kỹ thuật nhanh)

提示词告诉模型本轮要什么,工作台告诉模型如何跨轮次、跨会话做工作──大多数被称为提示词工程问题的智能体失败,实际是工作台失败──

### 工作台与框架 (chủ bàn làm việc so với khung)

框架提供运行时,如 LangGraph、AutoGen、Agents SDK──工作台在运行时给智能体提供工作场所──两者都需要──本小专题讨论后者──

### Từ cơ bản cấu thành推理,而非厂商分类(Tầm luận từ nguyên thủy, không phải từ phân loại nhà cung cấp)

当前关于执行框架工程 (Harness engineering) 的文章很多──Addy Osmani、OpenAI、Anthropic、LangChain、Martin Fowler、MongoDB、HumanLayer、Augment Code、Thoughtworks、walkinglabs 精选列表,以及持续出现的Medium 和 Hacker News 文章,都在讨论它──它们对执行框架的边界、范围和词汇都有看法──我们不必选择边缘──七支能力是用户体验层;每个工作台底下,都是支可靠后端的同一组分布式系统基本构构──

暂时删除智能体标签──智能体运行是跨时间、进程和机器的计算── để làm cho nó đáng tin cậy, cần các thành phần cơ bản của bất kỳ hệ thống sản xuất nào──

| 基本构件 | 它是什么 | 为智能体承载什么 |
|-----------|------------|------------------------------|
| 函数（Function） | 带类型的处理程序，尽可能保持纯函数，拥有自身输入与输出 | 工具调用、规则检查、验证步骤、模型调用 |
| 工作者（Worker） | 拥有一个或多个函数及生命周期的长期进程 | 构建者、审查者、验证者、MCP 服务器 |
| 触发器（Trigger） | 调用函数的事件源 | 智能体循环节拍、HTTP 请求、队列消息、定时任务、文件变化、钩子 |
| 运行时（Runtime） | 决定什么在哪里运行，以及超时和资源限制的边界 | Claude Code 进程、LangGraph 运行时、工作者容器 |
| HTTP / RPC | 调用方与工作者之间的通信线路 | 工具调用协议、MCP 请求、模型 API |
| 队列（Queue） | 触发器与工作者之间的持久缓冲，提供背压、重试、幂等性 | 任务板、反馈日志、审查收件箱 |
| 会话持久化（Session persistence） | 在崩溃、重启、模型切换后保留的状态 | `agent_state.json`、检查点、键值存储、仓库本身 |
| 授权策略（Authorization policy） | 谁能在何种范围内调用什么函数 | 允许/禁止文件、审批边界、MCP 能力列表 |

现在将七项工作台支能力(Bên làm việc)映射到这些基本构件──

- **指令**:策略与函数元数据──规则是检查函数──路由器(`AGENTS.md`(c) là một chiến lược khởi động liên quan đến hoạt động.
- **状态**Các tập tin, tài liệu, kho lưu trữ hoặc cơ sở dữ liệu đều có thể; quan trọng là các ngữ nghĩa, chứ không phải là cuối lưu trữ.
- **范围**: mỗi nhiệm vụ授权策略──允许/禁止的通配模式是访问控制列表(ACL), cần phê duyệt cấu trúc权限格(Permission lattice)
- **反馈**:写入队列调用日志──每次Shell调用都是持久、可重放的记录──
- **验证**Một hàm: một hàm. đối với nhập có tính xác định. nhiệm vụ đóng cửa khi bị kích hoạt. thất bại khi từ chối bỏ.
- **审查**: người làm việc độc lập, chỉ có quyền đọc sản phẩm của người xây dựng, chỉ có quyền viết bản báo cáo kiểm tra.
- **交接**: cuộc họp kết thúc cảm biến phát hành ghi chép lâu dài, Next cuộc họp khởi động cảm biến đọc nó.

Chuyện thông minh tự nó là người làm việc: tiêu dùng thông tin, kết quả, thời gian, các sự kiện, các chức năng, các công cụ được chọn trong mô hình, tình trạng đăng nhập và phản ghi chép, phát hành chứng chỉ, kiểm tra, giao tiếp và phát tín hiệu.

### 将流行模式译回基本构件(Các mẫu trong lưu thông, được dịch thành nguyên thủy)

Mỗi mô hình khung thực hiện phổ biến, đều có thể kết luận vào 8 cấu trúc cơ bản này:

| 厂商或社区模式 | 实际是什么 |
|------------------------------|--------------------|
| Ralph Loop（Claude Code、Codex、agentic_harness 书籍）：智能体尝试提前停止时，将原始意图重新注入新上下文窗口 | 将任务以干净上下文重新入队的触发器；会话持久化将目标向前传递 |
| 计划 / 执行 / 验证（PEV） | 三个工作者各担任一个角色，通过状态与阶段间队列通信 |
| 执行框架与计算分离（OpenAI Agents SDK，2026 年 4 月）：分离控制平面与执行平面 | 重述控制平面 / 数据平面；该概念比智能体标签早几十年 |
| Open Agent Passport（OAP，2026 年 3 月）：执行前按声明式策略签名并审计每次工具调用 | 动作前工作者执行授权策略，并附带签名审计队列 |
| 指引与传感器（Guides and Sensors，Birgitta Böckeler / Thoughtworks）：前馈规则与反馈可观测性 | 授权策略、验证函数、可观测性追踪 |
| 五阶段渐进压缩（Claude Code 逆向工程，2026 年 4 月） | 像定时任务一样作用于会话持久化的状态管理工作者，使其保持在预算内 |
| 钩子 / 中间件（LangChain、Claude Code）：拦截模型和工具调用 | 包裹运行时调用路径的触发器与函数 |
| 渐进披露的 Markdown 技能（Anthropic、Flue） | 函数注册表，函数元数据按需及时加载到上下文 |
| 沙箱智能体（Codex、Sandcastle、Vercel Sandbox） | 计算平面：文件系统、网络、生命周期隔离的运行时 |
| MCP 服务器 | 通过稳定 RPC 暴露函数的工作者，以能力列表作为授权 |

Trong đó, mỗi mục là một phần cơ bản của hệ thống phân tán đã được phát hiện nổi tiếng, được trao tên mới.

### 证据究竟说明什么 (Điều gì chính xác được ghi trên biên lai)

 thực hiện khung trọng tâm trên mô hình chủ đề hiện nay có hỗ trợ số. Đáng hiểu, vì đây cũng là lý do trung thực duy nhất mà mô hình thông minh hơn  đối lập.

- Terminal Bench 2.0: 同一个模型,仅改变执行框架,就使编码智能体从前30名之外升至第5名(LangChain,智能体执行框架剖析,Anatomy of an Agent Harness)
- Vercel: xóa thông minh 80% của các công cụ, tỷ lệ thành công từ 80%  tăng lên 100%
- Harvey: Chỉ có thể thực hiện được, luật trí tuệ xác định tỷ lệ tăng gấp đôi hơn.
- 88% doanh nghiệp AI 智能体项目未能进入生产──失败集中于运行时,而非推理(preprints.org,语言智能体执行框架工程,Harness Engineering for Language Agents,2026 年 3 月) ⋅
- Năm 2025 đối với ba khung nguồn mở nhiệt đới nghiên cứu cơ bản khoảng 50% tỷ lệ hoàn thành nhiệm vụ; Long trên các điều kiện sau: WebAgent từ 4050% giảm xuống còn 10% dưới đây, chủ yếu do vòng lặp không giới hạn và mục tiêu bị mất đi [1]

Kết luận không phải là một khuôn khổ thực thi mãi mãi. Mô hình thực sự sẽ theo thời gian hấp thụ các kỹ thuật khuôn khổ thực thi. Kết luận là, công trình hiện nay chịu trách nhiệm quan trọng của vai trò quan trọng là xung quanh mô hình, chứ không phải bên trong mô hình.

### 厂商文章止步于何处(Trong nơi các nhà cung cấp viết tắt dừng lại)

Phần này không cần phải là khách hàng.

- LangChain智能体执行框架剖析(Anatomy of an Agent Harness)  giải quyết các bộ phận khung thực thi cốt lõi:提示词、工具、子、沙箱、编排、记忆、技能、子智能体,以及运行时循环── nhưng không chỉ ra hàng ngũ"", như nhân viên đơn vị triển khai"",触发语义"", như một chiến lược duy trì hoặc ủy quyền của các điểm quan tâm độc lập. Nó sẽ xem khung thực thi như một đối tượng cấu hình, chứ không phải là một hệ thống được triển khai.
- Addy Osmani智能体执行框架工程(Agent Harness Engineering) 给出 `Agent = Model + Harness`Và mô hình tròn, nhưng không giải thích khung thực hiện được cấu thành bởi gì.
- Anthropic 和 OpenAI đã thảo luận sâu sắc nhất về khả năng hỗ trợ này, nhưng vẫn còn ở trong thời gian hoạt động của nó.
- Agent_harness 书籍将执行框架视为配置对象(Jaymin West智能体工程,Agentic Engineering,第 6 章), một câu mạnh nhất trong đó là执行框架是智能体系统的主要安全边界──这只是一种说法重述授权策略──
- Hacker News 讨论不断回到同一点──2026 年 4 月智能体执行框架应该在沙箱外(The agent harness belongs outside the sandbox) 主张,执行框架应更像置于一切之外、根据上下文和用户授权访问的虚拟机监控器──这仍然将授权策略作为独立平面──

Không cần phải phản đối bất kỳ bài viết nào, cũng có thể thấy những thiếu sót: chúng viết một mô tả trải nghiệm người dùng của một hệ thống đã có, chúng tôi đang xây dựng hệ thống.`AGENTS.md`Cũng không có đội tuyển thiếu sót.

Vì vậy, ở những nơi khác nghe nói rằng, cần phải dịch nó trở thành các thành phần cơ bản. Lời khuyên và quy tắc là chiến lược và chức năng, chữ viết là khi chạy,护 là phép và xác nhận,子 là bộ xúc tác, ký ức là cuộc họp kéo dài, Ralph Loop là tái nhập đội,子智能体 là người làm việc,沙箱 là tính toán plane.

```figure
wb-seven-surfaces
```

## 动手实现(Construit It)

`code/main.py`Đối với một nhiệm vụ kho nhỏ hoạt động hai lần: trước chỉ sử dụng lời chỉ dẫn, tiếp tục kết nối bảy hỗ trợ năng lực.

仓库任务刻意保持小规模:为单文件快API 式处理器添加输入校验,并写一个通过测试──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: 两次运行的并排日志、汇总仅提示词运行的 `failure_modes.json`, cũng như kết quả xác định của một dòng văn bản mô tả

智能体 là quy tắc nhỏ, tập trung vào khả năng hỗ trợ chứ không phải mô hình. Trong phần còn lại của bài học này, bạn sẽ xây dựng lại khả năng hỗ trợ cho sản phẩm thực sự có thể sử dụng lại.

## 实际应用( Sử dụng nó)

Hiện tại có 3 địa điểm có khả năng làm việc, ngay cả khi không có người gọi như thế:

- **Claude Code、Codex、Cursor。** `AGENTS.md`和 `CLAUDE.md` chỉ định  khả năng;  chỉ định  là phạm vi; 子  là chứng nhận.
- **LangGraph、OpenAI Agents SDK。**检查点和会话存储是状态支能力,交接就是交接支能力──
- **真实仓库的 CI。**测试、代码检查和类检查是验证;PR 模板是交交接;CODEOWNERS是审查;;

工作台工程 là xác định rõ ràng những khả năng này, và làm cho nó có thể được sử dụng lại, thay vì để mỗi nhóm tái phát hiện chúng.

## 交付成果(Ship It)

`outputs/skill-workbench-audit.md`Có thể chuyển giao kỹ năng, kiểm tra 7 công việc của kho có sẵn khả năng (Về mặt bàn làm việc), báo cáo thiếu hụt, phần có hoặc sức khỏe tình trạng.

## 练习(Các bài tập)

1. 选择已运行智能体的仓库,为七支能力从0(缺失) 到2(健康)评分──最弱的支能力是什么?
2. 扩展 `main.py`,让仅提示词运行也产生虚假的成功宣传――验证门禁应能抓获它――
3. Để tăng khả năng hỗ trợ thứ tám cho sản phẩm của mình, giải thích tại sao nó không thể được đưa vào số bảy hiện tại.
4. Một bộ tài liệu có thể được sử dụng để làm việc.
5. Các mô hình thường gặp thất bại trong 5 ngành trong giai đoạn 14 được phân tích thành 7 khả năng hỗ trợ.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作台（Workbench） | “配置环境” | 模型周围经过工程设计、使工作可靠的支撑能力 |
| 支撑能力（Surface） | “文档”或“脚本” | 智能体每轮读写的、具名且机器可读的输入 |
| 权威记录系统（System of record） | “笔记” | 聊天历史消失后，智能体视为事实来源的文件 |
| 完成定义（Definition of done） | “验收” | 有文件依据、客观且智能体无法伪造的清单 |
| 工作台审计（Workbench audit） | “仓库就绪检查” | 工作开始前检查七项支撑能力，标记缺失部分 |

## 延伸阅读(Vì tiếp tục đọc)

Để xem các thông tin sau đây là điểm dữ liệu, chứ không phải quyền lực. Mỗi phần là một phần phân loại hệ thống. Trước khi áp dụng, sẽ chuyển dịch từng khái niệm trở thành các thành phần cơ bản: hàm, người làm việc, bộ cảm biến, thời gian chạy, HTTP / RPC, hàng loạt, định kỳ, chiến lược.

厂商视角:

- [Addy Osmani《智能体执行框架工程》（Agent Harness Engineering）](https://addyosmani.com/blog/agent-harness-engineering/)- Có thể là:`Agent = Model + Harness`Với các mô hình cơ sở hạ tầng
- [LangChain《智能体执行框架剖析》（The Anatomy of an Agent Harness）](https://blog.langchain.com/the-anatomy-of-an-agent-harness/): core executive framework components提示词、工具、子、编排、沙箱、记忆、技能、子智能体、运行时;遗漏队列、部署和授权
- [OpenAI《执行框架工程：在智能体优先世界中利用 Codex》（Harness engineering: leveraging Codex in an agent-first world）](https://openai.com/index/harness-engineering/)Có-đè-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê-đê
- [OpenAI《展开 Codex 智能体循环》（Unrolling the Codex agent loop）](https://openai.com/index/unrolling-the-codex-agent-loop/):将智能体循环归结为围绕函数调用 `while`
- [Anthropic《长时间运行智能体的有效执行框架》（Effective harnesses for long-running agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents): Khả năng hỗ trợ dài trong thời gian vận hành cụ thể
- [Anthropic《长时间应用开发的执行框架设计》（Harness design for long-running application development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)ứng dụng thiết kế ghi chú
- [LangChain Deep Agents 执行框架能力](https://docs.langchain.com/oss/python/deepagents/harness):运行时配置接口

含可用细节的实践文章:

- [Martin Fowler / Birgitta Böckeler《编码智能体用户的执行框架工程》（Harness engineering for coding agent users）](https://martinfowler.com/articles/harness-engineering.html): chỉ dẫn (前) 与传感器 (反), 清晰的控制论表述
- [HumanLayer《技能问题：编码智能体执行框架工程》（Skill Issue: Harness Engineering for Coding Agents）](https://www.humanlayer.dev/blog/skill-issue-harness-engineering-for-coding-agents)Không phải vấn đề mô hình, mà là vấn đề cấu hình
- [MongoDB《智能体执行框架：为什么 LLM 是智能体系统中最小的部分》（The Agent Harness: Why the LLM Is the Smallest Part of Your Agent System）](https://www.mongodb.com/company/blog/technical/agent-harness-why-llm-is-smallest-part-of-your-agent-system): chứng cứ bao gồm Vercel từ 80% đến 100%  Harvey  xác thực tỷ lệ gấp đôi   Terminal Bench từ 30                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   
- [Augment Code《AI 编码智能体的执行框架工程》（Harness Engineering for AI Coding Agents）](https://www.augmentcode.com/guides/harness-engineering-ai-coding-agents):约束优先讲解
- [Sequoia 播客，Harrison Chase 谈长周期智能体上下文工程（Context Engineering Long-Horizon Agents）](https://sequoiacap.com/podcast/context-engineering-our-way-to-long-horizon-agents-langchains-harrison-chase/):运行时问题重重于模型问题

书籍、论文和参考实现:

- [Jaymin West《智能体工程》第 6 章：执行框架（Agentic Engineering — Chapter 6: Harnesses）](https://www.jayminwest.com/agentic-engineering-book/6-harnesses): Kỷ sách lớp thảo luận, sẽ thực hiện khung nhìn như biên giới an ninh chính
- [preprints.org《语言智能体执行框架工程》（Harness Engineering for Language Agents，2026 年 3 月）](https://www.preprints.org/manuscript/202603.1756): kiểm soát, tự chủ, vận hành
- [walkinglabs/awesome-harness-engineering](https://github.com/walkinglabs/awesome-harness-engineering): bao gồm trên các văn bản dưới đây, đánh giá, quan sát, sắp xếp
- [ai-boost/awesome-harness-engineering](https://github.com/ai-boost/awesome-harness-engineering): Một danh sách khác, bao gồm các công cụ, đánh giá, ghi nhớ, MCP, quyền hạn
- [HKUDS/OpenHarness](https://github.com/HKUDS/OpenHarness):内置个人智能体的开放执行框架

Đáng đọc phân biệt và không đồng ý của Hacker News  thảo luận:

- [HN：长时间运行智能体的有效执行框架（Effective harnesses for long-running agents）](https://news.ycombinator.com/item?id=46081704)
- [HN：一下午改善 15 个 LLM 的编码表现，只改变执行框架（Improving 15 LLMs at Coding in One Afternoon. Only the Harness Changed）](https://news.ycombinator.com/item?id=46988596)
- [HN：智能体执行框架应在沙箱之外（The agent harness belongs outside the sandbox）](https://news.ycombinator.com/item?id=47990675)Chủ đề sẽ được cấp quyền như một bình diện độc lập

本课程内部交叉引用:

- 第 14 阶段 · 23:OpenTelemetry GenAI 约定,传感器文献指向的可观测性层
- 第14阶段 · 26: 7支能力设计用于化解失效模式目录
- 第14 阶段 · 27: nằm trong các cấu trúc cơ bản của chiến lược ủy quyền
- 第14 阶段 · 29: sản xuất运行时(队列、事件、定时任务), tức là các thành phần cơ bản của bài học này trong triển khai
