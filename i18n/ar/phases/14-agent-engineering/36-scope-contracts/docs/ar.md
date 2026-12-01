# 范围契约与任务边界(مواصفات العقود ومحدود المهام)

> النموذج لا يعرف أين تنتهي العمل. الصفقة المدى هي المستندات التي تتعامل مع كل مهمة، وتوضح من أين تبدأ العمل، ومن أين تنتهي، وكيفية العودة إلى الحدود.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 32（最小工作台），阶段 14 · 33（规则即约束）
**Time:** 约 50 分钟

## 學习目標 (تعليم أهداف)

- 编写为智能体在任务开始时读取、供证器在任务结束时读取的范围契约──
- 指定允许文件、禁止文件、验收标准、回滚计划与审批边界──
- 实现范围检查器,将差异与契约比较并标记违规──
- 让范围扩散可见、可自动检查、可供审查──

## مشكلة (المشكلة)

智能体的工作范围会蔓延──任务是修复登录错误,差异涉及登录路由、邮件辅助程序、数据库驱动、README和发布脚本──每次变化都有看起来合理的原因,但总之,已经不是最初审查的变化──

范围蔓延是监测智能体工作中最不足的失败模式, لأن智能体会善意解释每一步──解决方案不是更严格的提示词,而是磁盘上的契约:记录承诺,再使用检查将结果与承诺比较──

## مفهوم (المفهوم)

```mermaid
flowchart LR
  Task[任务] --> Contract[scope_contract.json]
  Contract --> Agent[智能体循环]
  Agent --> Diff[最终差异]
  Diff --> Checker[scope_checker.py]
  Contract --> Checker
  Checker --> Verdict{范围内?}
  Verdict -- 是 --> Verify[验证关卡]
  Verdict -- 否 --> Block[阻止并提出待解问题]
```

### 范围契约包含什么 (ما الذي يذهب في عقد النطاق)

| 字段 | 用途 |
|-------|---------|
| `task_id` | 关联看板上的任务 |
| `goal` | 审查者能够验证的一句话目标 |
| `allowed_files` | 智能体可以写入的通配模式（Globs） |
| `forbidden_files` | 智能体即使无意也不得触碰的通配模式 |
| `acceptance_criteria` | 证明完成的测试命令或断言 |
| `rollback_plan` | 需要中止时，操作者能够执行的一段回滚说明 |
| `approvals_required` | 范围外且需要人工明确批准的操作 |

缺少 `forbidden_files`الاتفاق غير كامل.

### استخدامات الطرق غير المبتكرة

实际仓库会移动文件──让契约绑定通配模式(`app/**/*.py`.`tests/test_signup*.py`), مثل هذا التكوين بين المحادثات لن يجعل الاتفاق يفشل.

### 回滚也是范围的一部分 (الردع جزء من النطاق)

كتابة كيفية التدوير، ستجبر المؤلف على التفكير في ما قد يظهر.

### 范围检查就是差异检查(تحقق من المدى هو تحقق من الاختلاف)

智能体产出差异──检查器读取差异、允许通配模式、禁止通配模式,以及已运行的收录命令列表── كل مخالفة قواعد القانون هي مع العلامات التي تم اكتشافها، يمكن أن ترفض إطلاقها على أساس ذلك.

### 范围的两个层级:功能清单与任务契约(ارتفاعات المجال: قائمة الميزات وعقد المهام)

范围契约约束一个任务,不约束整个项目──智能体可以完全遵守登录修复契约,但在下一轮决定项目还需要设置页、深色模式开关和路由器重写──契约从未被要求回答项目范围内的工作,只回答项目范围内的文件──

المستوى الثاني يتطلب أن يكون لديك لغة أساسية: الذكاء في المحادثة`feature_list.json` هو مشروع يمكن قراءته بواسطة آلة  تمثيل الملفات المنتظمة لتنفيذها  الجهاز الذكي فقط يمكن أن يختار واحد `status`لأجل`todo`        `id`写入当前范围契约,并且必须在同一会话中开始第二个功能. 一次只做一个功能不再是智能体可以找到理由绕过的提示词,而成为磁盘读取的值和关卡强制执行的检查.

```json
{
  "project": "knowledge-base",
  "active": "import-pdf",
  "features": [
    { "id": "import-pdf",   "status": "in_progress", "goal": "import a PDF into the library",        "done_when": "pytest tests/test_import.py && a sample PDF appears in the library view" },
    { "id": "full-text-search", "status": "todo",     "goal": "search document text and rank hits",   "done_when": "query returns ranked results with snippets" },
    { "id": "cite-answers", "status": "todo",         "goal": "answers carry source citations",        "done_when": "every answer renders at least one clickable citation" }
  ]
}
```

| 字段 | 用途 |
|-------|---------|
| `active` | 当前会话唯一可以处理的功能；为空时需选一个并设置 |
| `features[].id` | 范围契约的 `task_id` 指向的稳定短标识 |
| `features[].status` | `todo`、`in_progress`、`done`、`blocked`；同一时间只能有一个 `in_progress` |
| `features[].goal` | 审查者能够验证的一句话目标 |
| `features[].done_when` | 将 `in_progress` 转为 `done` 的验收条件 |

两条规则使清单承担实际约束,而非装饰.`in_progress` هذا غير المتغير نفسه هو البدء في المراقبة  مرحلة 14 · 33): إذا كان من بين اثنين من المخططات، فإن المحادثة ترفض البدء، حتى يتم حل الإصطناعي.`done`،دعينا نفتح المحادثة القادمة على المجلس دون أن نستعيد ما تبقى

契约与清单按最小权限原则组合,与下文的合并方式相同:任务契约的 `allowed_files`يجب أن يكون في حدود الوظائف الحالية المرتبطة، لا يمكن أن تتجاوزها أبدا.

```figure
wb-scope-bounce
```

## 动手实现(بنيها)

`code/main.py`实现:

- `scope_contract.json`تعريف الهيكل (Schema) ، باستخدام مجموعة من أشكال JSON Schema و مجموعة من أشكال التوزيع.
- 差异解析器,将变更文件列表和已运行命令列表转换为 `RunSummary`.
- `scope_check`, حسب اتفاقية العودة`(violations, in_scope, off_scope)`.
- 两次演示运行:一次守住范围,一次发生传播──检查器以确切文件和原因标记越界──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:契约、两次运行、每次运行的判定,以及保存的 `scope_report.json`.

## 实际生产中的模式 (أنماط الإنتاج في البرية)

أحد ممارسي تعيين المواد الذكية، في تعيين المواد الذكية السابقة باستخدام YAML، يذكر أن معدل الاختراق غير الفعال خلال ثلاثة أسابيع من 52٪ إلى 21٪، دون تغيير المواد الذكية.

**违规预算（Violation Budgets），而非非黑即白的失败。** `agent-guardrails`هو كلود كودكور ويندسرف كودكس من خلال MCP استخدامات مفتوحة المصلحة، لجميع المهام المقدمة`violationBudget`: التخطيطات المحددة في الميزانية تظهر على أنه لا يمكن إلا أن يرفض الإنفاق على الميزانية.`violationSeverity: "error" | "warning"`استخدامها. ميزانية معقولة تحدد ما إذا كان الفريق قادر على الاستمرار في استخدام التسليمات التجارية، أو في النهاية لا يمكن أن تتحمل ذلك.

**按路径类别设置不对称严重度（Severity Asymmetry）。**على`docs/**`الإشارة إلى الموقع`warn`؛对 `scripts/**`.`migrations/**`.`config/prod/**`من المجال الخارجي للنشر`block` هذا غير المقارن يجب أن يكتب في اتفاق، وليس في الوقت التشغيل، لأنه يختلف عن المشاريع، أيضا مع تغير المهام.

**文件预算之外，还要有时间与网络预算。** `time_budget_minutes`字段约束 فعلياً مرت الوقت؛ بعد فترة، تم رفض إعادة التأمين على الإطلاق على المدير`network_egress`允许列表, prevent智能体调用任务范围之外的外部API──这些也是范围维度;文件通配模式是必要的条件,但不充分──

**多契约合并语义（Multi-contract Merge Semantics）：最小权限。**两份范围契约同时适用时 (على سبيل المثال ، اتفاقية درجة المشاريع والتحالفات الخاصة بالمهمة) ،合并规则是:对 `allowed_files`取**交集**(يتعين أن يسمح هذا الطريق)`forbidden_files`取**并集**(أيّاً كان)`time_budget_minutes`取最严格值 ((أقل قيمة))`approvals_required`جمعها`network_egress`لأجل`None`تعبر عن عدم وجود قيود قوية`[]`أعلن عن رفضها`[...]`表示允许列表;合并时 `None`采用 طرف آخر من الالتزام، قائمة تأخذ تساوق، كلها رفضها لا تزال تبقى كلها رفضها.

## 实际应用(استعمل ذلك)

النمط الناتج:

- **Claude Code 斜杠命令（Slash Commands）。** `/scope`命令写入契约,并将其固定为会话上下文──子智能体行动前读取契约──
- **GitHub PR。**سوف تكون الصفقة كملف JSON في إدخال PR 正文، أو كوصف منتج في إدخال إصدارات التحكم.
- **LangGraph 中断（Interrupts）。**范围违规触发中断;处理器询问人工,是扩大契约范围,还是让智能体回归边界内──

契约跟随任务流转――任务关闭时,契约归档到 `outputs/scope/closed/`.

## 交付成果(شحن ذلك)

`outputs/skill-scope-contract.md`وفقًا لتصفية المهمة، فإنّه من الممكن أن يكون هناك طريقة للتعرف على النطاق المختلف للعمل في كل جهاز فحصي في مركز التكنولوجيا الذكية.

## 练习(تمارين)

1. إضافة`network_egress`字段,列出允许访问的外部主机――拒绝访问其他主机的运行――
2. 扩展检查器:对 `docs/**`采用软失败,对 `scripts/**`تعاطف الصعب الفشل.
3. 让契约通过静态规则集(不用LLM) من `goal`字段推导 `allowed_files`ماذا ستحدث عندما تواجه الحدود الأولى؟
4. إضافة`time_budget_minutes`، فعلياً عبر الوقت فوق التسجيل رفضوا الاستمرار
5. عندما يتم تطبيق هذان الاتفاقين في نفس الوقت، ما هو المعنى الصحيح للتضامن؟

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 范围契约（Scope Contract） | “任务简报” | 每任务 JSON，列出允许／禁止文件、验收条件与回滚方案 |
| 范围蔓延（Scope Creep） | “它还动了……” | 同一任务修改了契约范围外的文件 |
| 回滚计划（Rollback Plan） | “可以撤销” | 操作者中止工作时使用的一段操作手册 |
| 审批边界（Approval Boundary） | “需要签字同意” | 契约中明确列为需要人工批准的操作 |
| 差异检查（Diff Check） | “路径审计” | 将变更文件与契约的通配模式比较 |

## 延伸阅读(تعالي القراءة)

- [LangGraph 人工介入中断（Human-in-the-loop Interrupts）](https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/)
- [OpenAI Agents SDK 工具审批策略（Tool Approval Policies）](https://platform.openai.com/docs/guides/agents-sdk)
- [logi-cmd/agent-guardrails：合并关卡与范围验证（Merge Gates and Scope Validation）](https://github.com/logi-cmd/agent-guardrails)  تخالف الميزانية 
- [Dev|Journal：通过智能体契约测试防止配置漂移（Preventing AI Agent Configuration Drift with Agent Contract Testing）](https://earezki.com/ai-news/2026-05-05-i-built-a-tiny-ci-tool-to-keep-ai-agent-configs-from-drifting-in-my-repo/) 无外部依赖的 `--strict`模式
- [智能体编程不是陷阱：生产日志（Agentic Coding Is Not a Trap）](https://dev.to/jtorchia/agentic-coding-is-not-a-trap-i-answered-the-viral-hn-post-with-my-own-production-logs-33d9) 规格强化的实证:52% → 21%
- [OpenCode 权限通配模式（Permission Globs）](https://opencode.ai/docs/agents/) 按权限细分范围
- [Knostic：AI 编程智能体安全：威胁模型与保护策略（AI Coding Agent Security: Threat Models and Protection Strategies）](https://www.knostic.ai/blog/ai-coding-agent-security) أن يدرج نطاقه في مبدأ الحد الأدنى من الحدود
- [Augment Code：AI 规格模板（AI Spec Template）](https://www.augmentcode.com/guides/ai-spec-template) 三级边界系统: يجب/سؤال/ منع
- المرحلة 14 · 27  مع المجال المشترك من النصيحة في الدفاع
- 阶段 14 · 33  本契约按任务具体化规则集
- 阶段 14 · 38  检查器上报结果的验证关卡
