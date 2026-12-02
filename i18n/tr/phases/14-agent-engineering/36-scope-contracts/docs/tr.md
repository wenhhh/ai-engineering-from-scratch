# 范围契约与任务边界(Kapağı Sözleşmeleri ve Görev Sınırları)

> 模型不知道工作在哪里结束──范围契约, her görevin karşı karşıya olduğu bir dosyadır, işin nereden başladığını, nerede bittiğini ve nasıl döndüğünü açıklar.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 32（最小工作台），阶段 14 · 33（规则即约束）
**Time:** 约 50 分钟

## 学习目标(Eğitim hedefleri)

- 编写为智能体在任务开始时读取、供证器在任务结束时读取的范围契约──
- 指定允许文件、禁止文件、验收标准、回滚计划与审批边界──
- 实现范围检查器,将差与契约比较并标记违规──
- 让范围扩散可见、可自动检查、可供审查──

## 问题(Problem)

智能体的工作范围会蔓延──任务是修复登录错误,差异涉及登录路由、邮件辅助程序、数据库驱动、README和发布脚本──每次变化当时都有看似合理的原因,但总而言,已经不是最初审查的变化──

范围蔓延, akıllı bedenin çalışmalarında izleme en yetersiz başarısızlık modudur, çünkü akıllı beden her adımı iyi niyetle açıklıyor.

## 概念(Konsep)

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

### 范围契约包含什么 (bir sözleşmenin kapsamında ne yer alır)

| 字段 | 用途 |
|-------|---------|
| `task_id` | 关联看板上的任务 |
| `goal` | 审查者能够验证的一句话目标 |
| `allowed_files` | 智能体可以写入的通配模式（Globs） |
| `forbidden_files` | 智能体即使无意也不得触碰的通配模式 |
| `acceptance_criteria` | 证明完成的测试命令或断言 |
| `rollback_plan` | 需要中止时，操作者能够执行的一段回滚说明 |
| `approvals_required` | 范围外且需要人工明确批准的操作 |

缺少 `forbidden_files`Çatışma tamamlanmamıştı.

### Gölbe, çiğ yol değil)

实际仓库会移动文件──让契约绑定通配模式(`app/**/*.py`- Evet.`tests/test_signup*.py`Bu şekilde konuşmaların yeniden yapılandırılması anlaşmayı başarısızlığa uğratmaz.

### 回滚也是范围的一部分 (Rollback'in kapsamının bir parçasıdır)

写清如何回滚,将迫使契约作者思考可能出问题──不能回滚的契约不应获得批准──

### 范围检查就是差异检查(Scope kontrolü bir fark kontrolüdür)

智能体产出差异──检查器读取差异、允许通配模式、禁止通配模式,以及已运行的验收命令列表── her ihlal, etiketlenmiş bulgularla birlikte, onay kartı tarafından reddedilebilir.

### 范围的两个层级:功能清单与任务契约(İki alan yüksekliği: özellik listesi ve görev sözleşmesi)

范围契约约束一个任务,不约束整个项目――智能体可以完全遵守登录修复契约,但在下一轮决定项目还需要设置页、深色模式开关和路由器重写――契约从未被要求回答项目范围内的工作,只回答项目范围内的文件――

İkinci seviye kendi diline ihtiyaç duyar.`feature_list.json`◊ Makine okuyabilir, düzenli dosya gösterilen projeler.`status`Çı`todo`Bu işlev,`id`写入当前范围契约,并不得在同一会话中开始第二功能――一次只做一个功能不再是智能体可以找理由绕过的提示词,而成为磁盘读取的值和关卡强制执行检查――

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

两条规则使清单承担实际约束,而非装饰――首先,最多一个 `in_progress`Bu değişimsizlik kendiliğinden başlatma kontrolüdür. (SAT 14 · 33): Eğer iki liste varsa, konuşma yapay çözüm olana kadar başlatılmayı reddeder.`done`Bir sonraki toplantıda doğru bir tablo açalım, geriye kalanı yeniden yönlendirmek zorunda kalmayalım.

契约与清单按最小权限原则组合,下文的合并方式相同:任务契约的 `allowed_files`Bu, mevcut fonksiyonların içindeki sınırlarda bulunması gerekir ve asla aşılmaz.

```figure
wb-scope-bounce
```

## 动手实现(Build It)

`code/main.py`实现:

- `scope_contract.json`Yapılandırma şekli (JSON Schema)
- 差异解析器,将变更文件列表和已运行命令列表转换为 `RunSummary`- Evet.
- `scope_check`, Çevreye dönmek için .`(violations, in_scope, off_scope)`- Evet.
- 两次演示运行:一次守住范围,一次发生传播──检查器以确确文件和原因标记越界──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:契约、两次运行、每次运行的判定,以及保存的 `scope_report.json`- Evet.

## 实际生产中的模式 (Bölümdeki üretim biçimleri)

Bir 规格强化 (规格强化)  (规格强化)  (规格强化)  (规格强化)  (规格强化)  (规格强化)  (规格强化)  (规格强化)  (规格强化)  (规格强化)  (规格强化)  (规格强化)  (规格强化)  (规格强化)  (规格强化)  (规格强化)  (规格强化)  (规范强化)  (规范强化)  (规范强化)  (规范强化)  (规范强化)  (规范强化)                                                                                                                                         

**违规预算（Violation Budgets），而非非黑即白的失败。** `agent-guardrails`MCP kullanımı ile birlikte her görev için açık kaynaklı bağlantı kartı.`violationBudget`Bütçe içindeki hafif sınırlar uyarı olarak gösterir, sadece bütçe dışı çıkışlar kabul edilmeyi reddeder.`violationSeverity: "error" | "warning"`Kullanım: Raziyonel bütçe, ekiplerin bağlantı teslimatlarını kullanmaya devam edebileceklerini veya sonunda bunu kaldıramadıkları için devre dışı bırakabileceklerini belirler.

**按路径类别设置不对称严重度（Severity Asymmetry）。**- Evet .`docs/**`Genellikle `warn`-`scripts/**`- Evet.`migrations/**`- Evet.`config/prod/**`Bu yüzden, bu konuda çok şey yazıyorum.`block`Bu ifade, çalışmada değil, anlaşmada yazılmalıdır, çünkü projeye göre değişir ve görev değişir.

**文件预算之外，还要有时间与网络预算。** `time_budget_minutes`字段约束实际经过时间;超时后,运行时未经重新批准就拒绝继续──对主机名的`network_egress`允许列表,防止智能体调用任务范围之外的外部API──这些也是范围维度;文件通配模式是必要条件,但不充分──

**多契约合并语义（Multi-contract Merge Semantics）：最小权限。**两份范围契约同时适用时 (例如项目级契约与任务专属契约),合并规则是:对`allowed_files`取**交集**(İki anlaşma bu yolun izin verilmesi gerekiyor),`forbidden_files`取**并集**(herhangi bir bir şey yasaklanır),`time_budget_minutes`取最严格值(最小值),`approvals_required`- Evet.`network_egress`Çı`None`Şiddetli sınırlama göstermek,`[]`Tüm reddedildiğini göstermek,`[...]`% 1 % 1 % 1 % 1 % 1 % 2 % 1 % 2 % 2 % 2 % 2 % 2 % 2 % 2 % 2 % 2 % 2 % 2 % 2 % 2 % 2 % 2 % 2 % 2 % 2 % 2 % 2 % 2 % 2 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 % 3 %`None`                                                                                                                                                                                                                                                              

## 实际应用(Use It)

生产模式:

- **Claude Code 斜杠命令（Slash Commands）。** `/scope`命令写入契约,并将其固定为会话上下文──子智能体行动前读取契约──
- **GitHub PR。**Çeviri PR resmi olarak JSON dosyası olarak veya bir sürüm kontrolü ürün gönderisi olarak kullanmak için bir verifiye olarak kullanılır.
- **LangGraph 中断（Interrupts）。**范围违规触发中断;处理器询问人工,是扩大契约范围,还是让智能体回归边界内──

契约跟随任务流转――任务关闭时,契约归档至`outputs/scope/closed/`- Evet.

## 交付成果(Gemiş Yap)

`outputs/skill-scope-contract.md`Görev tanımına göre, her akıllı vücut farklılıkları için bir kontrol cihazı oluşturmak ve bir iletişim modeli tanımlamak için kullanılır.

## 练习(Eğitimler)

1. 添加 `network_egress`字段,列出允许访问的外部主机――拒绝访问其他主机的运行――
2. 扩展检查器:对 `docs/**`采用软失败,对 `scripts/**`采用硬失败──解释这种不对称的依据──
3. 让契约通过静态规则集((LLM gerek yok)`goal`字段推导 `allowed_files`İlk sınırda karşılaştığında ne sorun çıkaracak?
4. 添加 `time_budget_minutes`Aslında zaman geçtikçe devam etmekten kaçınmıştım.
5. Aynı farklılık için iki anlaşma geçerli olduğunda, doğru birleşme anlamı nedir?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 范围契约（Scope Contract） | “任务简报” | 每任务 JSON，列出允许／禁止文件、验收条件与回滚方案 |
| 范围蔓延（Scope Creep） | “它还动了……” | 同一任务修改了契约范围外的文件 |
| 回滚计划（Rollback Plan） | “可以撤销” | 操作者中止工作时使用的一段操作手册 |
| 审批边界（Approval Boundary） | “需要签字同意” | 契约中明确列为需要人工批准的操作 |
| 差异检查（Diff Check） | “路径审计” | 将变更文件与契约的通配模式比较 |

## 延伸阅读(Daha Fazla Okumak)

- [LangGraph 人工介入中断（Human-in-the-loop Interrupts）](https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/)
- [OpenAI Agents SDK 工具审批策略（Tool Approval Policies）](https://platform.openai.com/docs/guides/agents-sdk)
- [logi-cmd/agent-guardrails：合并关卡与范围验证（Merge Gates and Scope Validation）](https://github.com/logi-cmd/agent-guardrails)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
- [Dev|Journal：通过智能体契约测试防止配置漂移（Preventing AI Agent Configuration Drift with Agent Contract Testing）](https://earezki.com/ai-news/2026-05-05-i-built-a-tiny-ci-tool-to-keep-ai-agent-configs-from-drifting-in-my-repo/) 无外部依赖的 `--strict`模式
- [智能体编程不是陷阱：生产日志（Agentic Coding Is Not a Trap）](https://dev.to/jtorchia/agentic-coding-is-not-a-trap-i-answered-the-viral-hn-post-with-my-own-production-logs-33d9) 规格强化实证: %52 → %21
- [OpenCode 权限通配模式（Permission Globs）](https://opencode.ai/docs/agents/) 按权限细分范围
- [Knostic：AI 编程智能体安全：威胁模型与保护策略（AI Coding Agent Security: Threat Models and Protection Strategies）](https://www.knostic.ai/blog/ai-coding-agent-security) En az hak sınırları ilkesine dahil olacak
- [Augment Code：AI 规格模板（AI Spec Template）](https://www.augmentcode.com/guides/ai-spec-template) 三级边界系统:必须/询问/禁止(must/ask/never)
- 阶段 14 · 27                                                                                                                                                                                                                                                            
- 阶段 14 · 33  本契约按任务具体化规则集
- 阶段 14 · 38  检查器上报结果的验证关卡
