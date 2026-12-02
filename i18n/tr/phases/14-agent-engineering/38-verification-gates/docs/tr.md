# 验证关卡(Verification Gates)

> 智能体无权自行把工作标记为完成――验证关卡读取范围契约、反日志、规则报告与差异,只回答一个问题:

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 33（规则），阶段 14 · 36（范围），阶段 14 · 37（反馈）
**Time:** 约 55 分钟

## 学习目标(Eğitim hedefleri)

- Bu, işlev ürünleri için belirlenme işlevi olarak tanımlanır.
- Kurallar rapor, kapsam rapor, karşılaştırmalar ve farklar bir karar olarak birleştirilmiştir.
- 输出审查智能体与CI 都市能读取的`verification_report.json`- Evet.
- Başarısızlıktan herhangi bir engel çıkarabilir, görevleri ileri sürmeyi reddedebilir ve istisna yoktur.

## 问题(Problem)

智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能体 智能 智能体 智能体 智能体 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智能 智 智能 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 智 

-  görünüşe göre yanlış.  model kendi farkını okudu, doğru olduğuna karar verdi.
- 测试通过了──说得肯定,但没有测试确实运行的记录──
-                                                                                                                                                                                                                                                               

工作台的解决方案是一个统一验证关卡:读取智能体已产生的材料,做出判断;;关卡是确定性的,纳入版本控制,纳入CI;;智能体无法收购它;;

## 概念(Konsep)

```mermaid
flowchart TD
  Diff[差异] --> Gate[verify_agent.py]
  Scope[scope_report.json] --> Gate
  Rules[rule_report.json] --> Gate
  Feedback[feedback_record.jsonl] --> Gate
  Gate --> Verdict[verification_report.json]
  Verdict --> Pass{通过?}
  Pass -- 是 --> Review[审查智能体]
  Pass -- 否 --> Refuse[拒绝完成并告知人工]
```

### 关卡检查什么(Gate ne kontrol ediyor)

| 检查 | 来源产物 | 严重度 |
|-------|-----------------|----------|
| 所有验收命令均已运行 | `feedback_record.jsonl` | block |
| 所有验收命令退出码均为零 | `feedback_record.jsonl` | block |
| 范围检查没有禁止写入 | `scope_report.json` | block |
| 范围检查没有范围外写入 | `scope_report.json` | block 或 warn |
| 所有阻断级规则均通过 | `rule_report.json` | block |
| 反馈中没有 `null` 退出码 | `feedback_record.jsonl` | block |
| 变更文件匹配 `scope.allowed_files` | 两者 | warn |

`warn`发现为判定添注释;`block`发现阻止出现 `passed: true`- Evet.

### 确定性,而非概率性 (bkz: 确定性,而非概率性)

Aynı grup ürünlerin her birinde aynı karar verilmelidir. LLM 裁判──LLM 裁判 belongs to the review side (Büyük inceleme)  (Büyük inceleme)  (Büyük inceleme)  (Büyük inceleme)  (Büyük inceleme)  (Büyük inceleme)  (Büyük inceleme)  (Büyük inceleme)  (Büyük inceleme)  (Büyük inceleme)  (Büyük inceleme)  (Büyük inceleme)  (Büyük inceleme)  (Büyük inceleme)  (Büyük inceleme)  (Büyük)  (Büyük)  (Büyük)  (Büyük)  (Büyük)  (Büyük)  (Büyük)  (Büyük)  (Büyük) )  (Büyük)  (Büyük)  (Büyük)  (Büyük) )  (Büyük)  (Büyük)  (Büyük)  (Büyük)  (Büyük)  (Büyük) )

### Bir rapor, bir yol)

Her görev bitince, bir çıkış çıkartılır.`verification_report.json`, yazın `outputs/verification/<task_id>.json`❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖

### 拒绝,不设例外 (Bırakmak istisna olmadan reddedildi)

Zeki organlar, engelleme derecesini kapsayacak bir şey değildir.`override_reason`和 `overridden_by`Kullanıcı Kimliği: Eksi bir değişiklik, bir imzalanma değişikliği değil, bir akıllı bedenin kararıdır.

```figure
wb-gate-sequence
```

## 动手实现(Build It)

`code/main.py`实现:

- Her türlü giriş ürün yükleyici, tüm kendi yerindeki verileri kullanın, bu ders kendi kendini içerir.
- `verify(task_id, artifacts) -> VerdictReport`純函数──
- 显示逐项检查结果及最终通过/失败的打印机──
- 包含三个任务场景的演示:全部通过、范围蔓延、缺少验收──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: 三份判定报告,各自保存在脚本旁──

## 实际生产中的模式 (Bölümdeki üretim biçimleri)

五种模式把关卡从另一个静态检查任务升级到最终决策点──

**纵深防御（Defense-in-depth），而非单一关卡。**提交前子 → CI 状态检查 → 工具调用前授权子 → 合并前关卡── her katı belirtilendir, bir katı kaçırılır başarısızlık aşağı katı tarafından yakalama──microservices.io'nun 2026 yıl 3月手明确指出:提交前子不可回避, çünkü model tarafındaki becerilerinden farklı olarak, bu, akıllı bedenin talimatlara uymasına bağlı değildir──验证关卡 yer alan CI/合并前层──

**确定性检查负责防御，模型裁判只处理细微判断。**Antropik'in 2026 yılı karışık kuralları (Hybrid Norm) 配对方式:可验证奖励 (可验证奖励) 单元测试、结构定义 (Schema) 检查、退出码) 回答代码解决问题已吗?;LLM 评分标准回答代码是否易读、安全、符合风格?关卡运行第一类,审查者 (Censors) 阶段 14 · 39) 运行第二类──混会破坏信号──

**签署的例外放行日志（Signed Override Log），而非 Slack 讨论串。**Her seferinde gittim.`outputs/verification/overrides.jsonl`写入一行,包含时间、发现代码、原因、签署用户、当前 HEAD 提交──运行时拒绝缺少签名的放行;审计轨迹由 git 跟踪──这些记录使例外放行政策能够接受审计,而不仅仅是形式规则──

**把覆盖率下限（Coverage Floor）作为一等检查。** `coverage_report.json`Çı`coverage_floor`Kontroller giriş sağlıyor, öntanımlı alt sınır %80'dir. Gerçek test kapsamı alt sınırdan aşağıdır, veya önceki birleştirme alt sınırından %1'den fazla düştü.

**`--strict` 模式把警告升级为阻止。**Çekilme ve çatışmadan sonra yapılan bir ilişki sorunu,`--strict`Bu açıklamalar, her türlü zorlukla işlenmenin günlük süreci bozacağı için genel olarak kabul edilmez.

## 实际应用(Use It)

生产模式:

- **CI 步骤。** `verify_agent`任务对智能体的最终产品运行关卡.`passed: true`...birlikte korumak için, bırakmayı reddetmek için.
- **交接前钩子（Pre-handoff Hook）。**智能体运行时在生成交接文档前调用关卡──没有通过判定,就没有交接──
- **人工排查（Manual Triage）。**Zeki bir vücut başarıyı iddia ederken, yapay bir insan şüpheye düşerken, operatör rapor okuyor.

关卡是工作台流程的最终决策点──其余工作台支能力── 关卡是工作台流程的最终决策点──其余工作台支能力── 关卡是工作台流程的最终决策点──其余工作台支能力── 关卡是工作台流程的最终决策点──其余工作台支能力──其余工作台支能力──其余工作台支能力──其余工作台支能力──其余工作台支能力──其余工作台支能力──其余工作台支能力──其余工作台支能力──其余工作台支能力──其余工作台支能力──其余工作台支能力──其余工作台支能力──其余工作台支能力──其余工作的上游──

## 交付成果(Gemiş Yap)

`outputs/skill-verification-gate.md`Özel projelere bağlanmak: hangi kabul emirleri giriş sağlar, hangi kuralları engelleme seviyesine uygulanır, hangi alanlar dışına yazılmaya dayanılır ve nasıl bir istisna depolama ve denetim günlüğü vardır.

## 练习(Eğitimler)

1. 添加 `coverage_floor`检查: test emri en az %80'lik bir kapsamlılık raporunu oluşturmalıdır.
2. 支持 `--strict`模式,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `warn`升为 `block`◊ kayıt hangi durumlarda sıkı bir şekilde kullanılmalıdır.
3. 让关卡除 JSON 外还输出 Markdown 摘要──说明哪些字段应进入摘要及其依据──
4. 添加 `time_since_last_human_touch`检查:人工按键后60秒内编辑的任何文件,免除范围外标记──
5. Ürünlerdeki gerçek akıllı vücut farkı için hangi sorunlar ortaya çıkıyor?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 验证关卡（Verification Gate） | “阻止事情继续的检查” | 针对工作台产物的确定性函数，输出通过／失败判定 |
| 阻断级严重度（Block Severity） | “硬失败” | 阻止 `passed: true`，且需签署例外放行的发现 |
| 例外放行日志（Override Log） | “为什么让它通过” | 含原因与用户 ID 的签署条目，由审查进行审计 |
| 验收命令（Acceptance Command） | “证据” | 零退出状态定义 `done` 的 shell 命令 |
| 单一报告路径（One Report Path） | “事实来源” | `outputs/verification/<task_id>.json`，CI 与人工共同消费 |

## 延伸阅读(Daha Fazla Okumak)

- [Anthropic：长时间应用开发的执行框架设计（Harness Design for Long-running Application Development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)
- [OpenAI Agents SDK 护栏（Guardrails）](https://openai.github.io/openai-agents-python/guardrails/)
- [microservices.io：GenAI 开发平台护栏（GenAI Dev Platform: Guardrails）](https://microservices.io/post/architecture/2026/03/09/genai-development-platform-part-1-development-guardrails.html)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
- [ICMD：2026 年智能体 AI 运维手册（The 2026 Playbook for Agentic AI Ops）](https://icmd.app/article/the-2026-playbook-for-agentic-ai-ops-guardrails-costs-and-reliability-at-scale-1776661990431) 审批关卡阶梯:草稿 → 审批 → 值内自动执行
- [类型检查合规：确定性护栏（Type-Checked Compliance: Deterministic Guardrails，arXiv 2604.01483）](https://arxiv.org/pdf/2604.01483) Lean 4  olarak belirlenme bağlantısı 
- [logi-cmd/agent-guardrails：合并关卡规格（Merge Gate Spec）](https://github.com/logi-cmd/agent-guardrails) 范围与变异测试关卡
- [Guardrails AI x MLflow](https://guardrailsai.com/blog/guardrails-mlflow) 确定性验证器 olarak CI 评分器
- 阶段 14 · 27  提示注入防御(关卡的对抗防御搭档)
- 阶段 14 · 36  Bu bağın yürütülmesinin kapsamı
- 阶段 14 · 37  The关卡评分的反日志
- 阶段 14 · 39  关卡交接给的审查智能体
