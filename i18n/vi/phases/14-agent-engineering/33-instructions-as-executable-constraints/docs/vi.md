# 将智能体指令变成可执行约束 (Các hướng dẫn của đại lý là những hạn chế thực thi)

> Chỉ bằng văn bản biểu hiện mong muốn, chỉ thị chỉ là mong muốn; viết thành một ràng buộc kiểm tra, chỉ thị để trở thành kiểm tra.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 32（最小工作台）
**Time:** 约 50 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 区分路由文字与操作规则──
- Để bắt đầu quy tắc, cấm hoạt động, hoàn thành định nghĩa, xử lý không chắc chắn và phê duyệt giới hạn biểu hiện cho máy tính có thể kiểm tra về.
- 实现规则检查器, theo quy tắc tập hợp为运行评分──
- Để quy tắc tập hợp dễ dàng hơn so với sự khác biệt, để kiểm tra có thể xem xét thay đổi.

## 问题(Vấn đề)

典型 `AGENTS.md`Như trong văn bản nhập công, yêu cầu thông minh, yêu cầu tâm trí, không chắc chắn về vấn đề.

Chỉ thị cụ thể có thể vận hành, chỉ có ý muốn có thể không có.

## 概念(The Concept)

Quy tắc nên được đặt `docs/agent-rules.md`, với đơn giản là đường dẫn phân chia.

```mermaid
flowchart LR
  Router[AGENTS.md] --> Rules[docs/agent-rules.md]
  Rules --> Checker[rule_checker.py]
  Checker --> Report[rule_report.json]
  Report --> Reviewer[审查者]
```

### 覆盖多数规则的五类 (Trong số 5 quy tắc có nhiều quy tắc)

| 类别 | 规则回答的问题 | 示例 |
|----------|---------------------------|---------|
| 启动（Startup） | 工作开始前必须满足什么？ | “状态文件存在且未过期” |
| 禁止（Forbidden） | 什么绝不能发生？ | “不要修改 `scripts/release.sh`” |
| 完成定义（Definition of done） | 什么证明任务完成？ | “pytest 以 0 退出且验收项通过” |
| 不确定性（Uncertainty） | 智能体不确定时怎么办？ | “创建问题笔记，而非猜测” |
| 审批（Approval） | 什么需要人工批准？ | “任何新依赖、任何生产写入” |

Không thể được đưa vào một trong 5 quy tắc này, thường nên được chia thành hai điều.

### 规则机器可读(Các quy tắc có thể đọc được bằng máy)

Mỗi quy tắc có short tag (slog) 类别 (slog) `check`字段,后者指向 `rule_checker.py`Trong số các hàm, quy tắc tăng nghĩa là tăng kiểm tra, kiểm tra máy với công việc.

### 规则便于差异比较(Các quy tắc là thân thiện với sự khác biệt)

规则存储在单个Markdown文件中,每条一个标题――重新命名在差异中可见,新规则放在属类顶部――过时规则应删除,而不是注释掉,因为工作台是事实来源,不是记录团队上季度想法的聊天日志――

### 规则与框架护(Định luật so với khung chăn)

框架护, như OpenAI Agents SDK 护、LangGraph 中断, 在运行时层执行规则──本课规则集是这些护实现的人类可读、可审查契约──两者都需要: 在运行时在轮次中捕获违规, 在运行时在做正确的事──

### 渐进披露:地图,不是百科全书(Khám phá tiến bộ: một bản đồ, không phải một ensiklopedia)

`AGENTS.md`Không ngừng tăng trưởng, vì mỗi lần tai nạn tăng quy tắc, nhưng không có tai nạn xóa quy tắc. Một năm sau tài liệu đạt hai ngàn dòng, smart body đọc xong màn hình đầu tiên đã tiêu tốn hết sự chú ý của mình vào ngân sách, chỉ theo một phần nhỏ của hành động nhận được chỉ thị.

Giải pháp không chỉ là rút ngắn các tài liệu, mà là phân cấp. Router器小到每次会话都能读, chỉ chứa chỉ dẫn.

```
AGENTS.md                  # 路由入口，少于 50 行：仓库是什么、去哪里看、五条硬规则
docs/
  agent-rules.md           # 完整规则集（本课）
  architecture.md          # 任务涉及模块边界时加载
  testing.md               # 任务编写或运行测试时加载
  deploy.md                # 仅发布工作加载，受审批规则限制
feature_list.json          # 待办清单（阶段 14 · 36）
```

| 层级 | 所在位置 | 何时读取 | 大小预算 |
|------|----------|-----------|-------------|
| 路由器（Router） | `AGENTS.md` | 每个会话，始终 | 约 50 行以内 |
| 规则（Rules） | `docs/agent-rules.md` | 每个会话启动时 | 每类一屏 |
| 主题文档（Topic docs） | `docs/<topic>.md` | 仅任务涉及该主题时 | 按需深入 |

两种测试确保分层名副其实――可达性测试: Điện tử có thể nhảy từ router nhiều nhất hai nên có thể đạt được bất kỳ quy tắc nào, vì vậy router phải liên kết theo đường dẫn cho mỗi tài liệu chủ đề, chứ không phải sử dụng mô tả văn bản―― Freshness test: route should be short enough, let the reviewer each PR 都重读; đây là cách duy nhất để ngăn chặn nó yên tĩnh dài dài trở lại toàn bộ cuốn sách―― chỉ số thất bại hơn so với thiếu luật lệ, vì vậy router xấu liên kết chính nó là khởi động kiểm tra vi phạm.

```figure
wb-rule-checkoff
```

## 动手实现(Construit It)

`code/main.py`提供:

- 将规则加载为数据类 `agent-rules.md`解析器。
- `rule_checker.py`式检查函数, mỗi `check`引用对应一个.
- Vì vậy, hành động biểu diễn vi phạm hai quy tắc, cũng như một vòng kiểm tra bắt giữ chúng.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:解析后规则集、运行追踪、逐规则通过或失败,以及保存在脚本旁边的 `rule_report.json`

## 真实生产模式(Phần thức sản xuất trong tự nhiên)

三种模式决定规则集能维持一个季度,还是一个周就腐化.

**编写时标注严重性。**Mỗi quy tắc mang theo`severity`- Có thể là:`block``warn`Hoặc`info`❖ kiểm tra báo cáo,运行时仅在`block`时拒绝──多数团队早期夸大严重性,截止日期压力下又静默削弱;编写时标注迫使事先校准──配合验证门禁(第 14 阶段 · 38), đối với bất kỳ `block`规则的覆盖都签名写入 `overrides.jsonl`审计日志。

**以规则过期强制审查。**Mỗi quy tắc mang theo`expires_at`日期,默认编写后 90 天──未过期规则连续 60 天零违规时,检查器发出警告; 下季度审查要说明保留理由,要降为`info`,要么删除;;Cloudflare 生产 AI Code Review 数据(2026年4月,30天内在 5,169 仓库执行 131,246次审查) cho thấy, các quy tắc quá hạn rõ ràng giữ trong mỗi kho chứa 30 条; không có cơ chế quá hạn tăng lên 80 多条, và phần lớn chưa bao giờ触发──

**Markdown 为源，JSON 为缓存。** `agent-rules.md`là biên tập tài liệu;`agent-rules.lock.json`là kiểm tra viên trong nhiệt路读取的缓存――锁文件由提交前子再生成──Markdown 差异可审查;Markdown 解析不进入每轮,因为 kiểm tra viên chỉ tải trước cấu trúc JSON nhỏ được xây dựng.`package.json`- `package-lock.json``Cargo.toml`- `Cargo.lock`Tương tự như vậy.

## 实际应用( Sử dụng nó)

生产中:

- Claude Code、Code、Cursor 在会话启动时读取规则,拒绝动作时引用规则──检查器在CI重新运行,以捕获静默漂移──
- OpenAI Agents SDK 护 sẽ đăng ký kiểm tra tương tự cho nhập và xuất护。Markdown 提供文档层的支能力,SDK 提供运行时层的支能力(Workbench Surfaces)。
- LangGraph 中断在执行中的节点违反规则时触发──中断处理器读取规则、询问人类,再恢复──

规则集可移植在三者之间, vì nó chỉ là Markdown加函数名──

## 交付成果(Ship It)

`outputs/skill-rule-set-builder.md`访谈 người chịu trách nhiệm dự án, sẽ đưa ra các chỉ thị hiện có trong 5 loại,输 xuất bản bản `agent-rules.md`和检查器──

## 练习(Các bài tập)

1. 产品 thực sự cần tăng thứ sáu, luận chứng tại sao không thể được đưa vào một trong năm loại.
2. 扩展检查器,使规则可携带严重性`block``warn``info`), báo cáo theo tổng số:
3. Để kết nối máy kiểm tra vào CI: mới nhất thông minh vận hành vi phạm các quy tắc nghiêm trọng ngăn chặn, khiến xây dựng thất bại.
4. Mỗi quy tắc gia tăng 过期 字段──90 天没有检查失败后, quy tắc vào kiểm tra──
5. Tìm một câu chuyện thật `AGENTS.md`, viết lại cho 5 loại quy tắc.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 操作规则（Operational rule） | “真实指令” | 工作台运行时可检查的规则 |
| 愿望规则（Aspirational rule） | “小心” | 没有检查的规则，应删除或升级 |
| 完成定义（Definition of done） | “验收” | 有文件依据、客观的任务完成证明 |
| 阻断级别（Block severity） | “硬规则” | 违规时停止运行，只有运维人员才能批准例外放行 |
| 规则过期（Rule expiry） | “清扫过时规则” | N 天无失败的规则进入退役评审 |

## 延伸阅读(Vì tiếp tục đọc)

- [OpenAI Agents SDK 护栏（Guardrails）](https://openai.github.io/openai-agents-python/guardrails/)
- [LangGraph 中断（Interrupts）](https://langchain-ai.github.io/langgraph/how-tos/human_in_the_loop/breakpoints/)
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)
- [Rick Hightower，Agent RuleZ：确定性策略引擎（A Deterministic Policy Engine）](https://medium.com/@richardhightower/agent-rulez-a-deterministic-policy-engine-for-ai-coding-agents-9489e0561edf): sản xuất trong khối / cảnh báo / thông tin 严重性
- [Cloudflare《大规模编排 AI 代码审查》（Orchestrating AI Code Review at Scale）](https://blog.cloudflare.com/ai-code-review/)- 13,1 nghìn lần kiểm tra, quy tắc tập hợp kinh nghiệm
- [microservices.io《GenAI 开发平台，第 1 部分：护栏》（GenAI development platform — part 1: guardrails）](https://microservices.io/post/architecture/2026/03/09/genai-development-platform-part-1-development-guardrails.html): quy tắc và phòng thủ sâu sắc giữa CI
- [类型检查的合规：确定性护栏（Type-Checked Compliance: Deterministic Guardrails，arXiv 2604.01483）](https://arxiv.org/pdf/2604.01483)Đường 4 như quy tắc là giới hạn trên của kiểm tra
- [logi-cmd/agent-guardrails](https://github.com/logi-cmd/agent-guardrails): 合并门禁实现, bao gồm phạm vi, biến đổi kiểm tra, vi phạm ngân sách
- 第14阶段 · 32: 本规则集嵌入的最小工作台
- 第14 阶段 · 38: tiêu dùng quy tắc báo cáo chứng nhận门禁
- 第14阶段 · 39: Đối với quy tắc theo đánh giá kiểm tra thông minh
