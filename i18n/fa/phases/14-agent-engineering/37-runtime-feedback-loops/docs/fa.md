# 运行时反循环(بازدید در زمان اجرا)

> نگاه نمی شود تا دستور واقعی صادر شده است. هوش مصنوعی تنها می تواند حدس بزند.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 32（最小工作台），阶段 14 · 35（初始化脚本）
**Time:** 约 50 分钟

## 学习目标 (هدف های یادگیری)

- 区分运行时反与可观测性遥测──
- 构建封装 shell 命令并持久化结构化记录的反运行器──
- 确定性地截断大型输出, تا چرخه در بودجه کلمه نگه دارد.
- 缺少反时拒绝推进循环──

## 问题(مشکل)

智能体说现在运行测试,下一条消息说全部测试通过──实际上没有运行任何测试──它可能想象出,也可能运行命令但没有读取结果,或读取后截断失败行──

反运行器(Feedback Runner) از این کمبود دور می کند. هر دستور از طریق دستگاه کار می رود. هر رکورد شامل دستورات است.

## مفهوم

```mermaid
flowchart LR
  Agent[智能体循环] --> Runner[run_with_feedback.py]
  Runner --> Shell[subprocess]
  Shell --> Capture[stdout / stderr / exit / duration]
  Capture --> Record[feedback_record.jsonl]
  Record --> Agent
  Record --> Gate[验证关卡]
```

### 反记录包含什么(چه چیزی در یک رکورد بازخورد می رود)

| 字段 | 重要性 |
|-------|----------------|
| `command` | 确切的参数数组，避免 shell 展开带来的意外 |
| `stdout_tail` | 最后 N 行，确定性截断 |
| `stderr_tail` | 最后 N 行，与标准输出分开 |
| `exit_code` | 明确的成功信号 |
| `duration_ms` | 暴露缓慢探测与失控进程 |
| `started_at` | 用于回放的时间戳 |
| `agent_note` | 智能体记录预期结果的一行备注 |

### 截断是确定性的 (ترونکنشن دترمینستیک است)

50 MB ی日志会 باعث می شود که چرخه به طور طبیعی حرکت نکند.`...truncated N lines...`标记省略部分,确保 همان خروجی همیشه به همان رکورد برسد.

### 反与遥测(ردبخش در مقابل تله متری)

遥测(Telemetry,阶段 14 · 23,OTel GenAI 约定)面向跨时间审查运行情况的人工操作者──反面向本次运行下一轮──两者共享字段,但保存在不同文件中,采用不同保留策略──

### 缺少反时拒推进 ((رفض رفتن بدون بازخورد))

اگر دستگاه در حالت بازداشت و بازپرداخت باشد، ثبت شده است`exit_code: null`و`error: <reason>` حالت خروج`null`时, چرخه هوشیار باید اعلام موفقیت را رد کند.

```figure
wb-feedback-loop
```

## 动手实现(بنیادش کنید)

`code/main.py`实现:

- `run_with_feedback(command, agent_note)`,封装`subprocess.run`, گرفتن استاندارد صادرات / استاندارد خطا / خروج / زمان مصرف , قطع قطعیت , دوباره اضافه شدن`feedback_record.jsonl`
- JSONL را به صورت جریان برای پرکننده های کوچک لیست پایتون نصب کنید.
- 运行三条命令(成功、失败、缓慢) و چاپ هر دستور آخرین رکورد نمایشها

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: به سمت`feedback_record.jsonl`追加三条反记录,并直接印出各命令的最后条记录──多次重跑时查看文件尾部,可观察循环记录的累积──

## 实际生产中的模式 (نمونه های تولید در طبیعت)

سه نوع روش می توانند دستگاه های حمل و نقل را تقویت کنند تا به میزان قابل تحویل برسد.

**写入时脱敏（Redaction），而非读取时。**هر چیزی که مربوط به استاندارد صادرات یا استاندارد اشتباه ثبت شده است می تواند مخفیانه افشا شود.`^Bearer ``password=``api[_-]?key=``AKIA[0-9A-Z]{16}`(آلس)`xox[baprs]-`(Slack)  خواندن زمان才脱敏易埋隐患; مهاجم با فایل های دیسک تماس می گیرد.

**使用轮转策略（Rotation Policy），不要只用单一文件。**.`feedback_record.jsonl`限为每文件 1 MB;溢出后轮转为 `.1``.2`، ترک کرد`.5`△ چرخه هوشیار تنها فایل های موجود را می خواند، بنابراین هزینه های اجرا محدود است.

**用父命令 ID 连接重试链（Retry Chains）。**هر روز ثبت شده`command_id`دوباره سعی کن تا اون رو به بالا ببر`parent_command_id`◊ بررسی کننده شکست تلاش لیست  مرحله 14 · 40) با بررسی بررسی مدارک در طول زنجیره ردیابی.

## 实际应用(استفاده کنید)

حالت تولید:

- **Claude Code Bash 工具。**این ابزار استاندارد خروجی، استاندارد خطا، حذف کد و زمان مصرف را ضبط کرده است. این ابزار برای هر محصول هوشمند مناسب است.
- **LangGraph 节点（Nodes）。**با استفاده از دستگاه حمل و نقل بسته هر قسمت، اجازه دهید که ثبت به طور دائم در حالت خارج از حالت موجود باشد.
- **CI 日志。**به JSONL 传入 CI 产品存储;审查者无需重跑会话即可回放任意命令──

运行器 فقط بسته بندی ضعیف است، اما به دلیل داشتن قالب ثبت، می تواند پس از انتقال هر چارچوب استفاده شود.

## 交付成果(باده اش)

`outputs/skill-feedback-runner.md`  生成项目专属的`run_with_feedback.py`, تنظیم مناسب بودجه قطع بندی, JSONL در ایستگاه های کاری متصل, و همچنین بارنده های هر دوره خواندن در دستگاه های هوشمند

## تمرینات

1. برای هر روز`cwd`字段,区分在不同目录运行的同一命令──
2. 添加 `redaction`步骤،移除匹配 `^Bearer `یا`password=`از طریق نمونه های ثابت ثبت آزمون
3. از طریق تغيير`.1``.2`文件,将 `feedback_record.jsonl`总大小限制为1 MB――说明轮转策略的依据――
4. 添加 `parent_command_id`,让重试链可见: کدام دستور واردات بعدی را تولید کرد
5. برای JSONL 传入小型终端用户界面 (TUI) ، نتایج غیر零退出 اخیر را برجسته کنید.

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 反馈记录（Feedback Record） | “运行日志” | 包含命令、输出、退出码、耗时的结构化 JSONL 条目 |
| 尾部截断（Tail Truncation） | “裁剪日志” | 确定性地捕获头尾，让记录适配词元预算 |
| 空值即拒绝（Refuse-on-null） | “缺数据就阻止” | `exit_code` 为 null 时循环不得推进 |
| 智能体备注（Agent Note） | “预期标签” | 智能体读取结果前写下的一行预测 |
| 遥测分离（Telemetry Split） | “两个日志文件” | 反馈供下一轮使用，遥测供操作者使用 |

## 延伸阅读( ادامه مطلب)

- [OpenTelemetry GenAI 语义约定（Semantic Conventions）](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [Guardrails AI x MLflow：确定性安全、个人身份信息与质量验证器（Deterministic Safety, PII, Quality Validators）](https://guardrailsai.com/blog/guardrails-mlflow) به عنوان آزمون بازگشت به حالت حساسیت
- [Aport.io：2026 年最佳 AI 智能体护栏，行动前授权比较（Best AI Agent Guardrails 2026: Pre-Action Authorization Compared）](https://aport.io/blog/best-ai-agent-guardrails-2026-pre-action-authorization-compared/) 工具调用前后捕获
- [Andrii Furmanets：2026 年 AI 智能体，工具、记忆、评估与护栏的实用架构（AI Agents in 2026: Practical Architecture for Tools, Memory, Evals, Guardrails）](https://andriifurmanets.com/blogs/ai-agents-2026-practical-architecture-tools-memory-evals-guardrails) قابلیت مشاهده
- 阶段 14 · 23  遥测侧的 OTel GenAI 约定
- 阶段 14 · 24  智能体可观测性平台(Langfuse、Phoenix、Opik)
- 阶段 14 · 33                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       
- 阶段 14 · 38  读取 JSONL 的验证关卡
