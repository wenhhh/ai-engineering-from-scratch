# 运行时反循环(Runtime Feedback Loops)

> Gerçek emirler çıkaran akıllı beden sadece tahmin edebiliyor. Aksine, operatörler standart çıkış, standart hata, geri çıkış, ve zaman tüketimi ile yapısal kayıtlar için yakalayarak, bu şekilde akıllı bedenin yanıtları gerçeklere karşı kendi öngörüsü değil, gerçeklere karşı gerçeklerdir.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 32（最小工作台），阶段 14 · 35（初始化脚本）
**Time:** 约 50 分钟

## 学习目标(Eğitim hedefleri)

- 区分运行时反与可观测性遥测──
- 构建封装 shell 命令并持久化结构化记录的反运行器──
- 确定性地截断大型输出, böylece döngü sözcük bütçesinde kalsın.
- 缺少反时拒绝推进循环──

## 问题(Problem)

智能体说现在运行测试,下一条消息说全部测试通过──实际上没有运行任何测试──它可能想象出,也可能运行命令但没有读取结果,或读取后截断失败行──

Bu eksikliği gidermek için, her emir, bir operatör aracından geçer. Her kayıt, bir emir içerir.

## 概念(Konsep)

```mermaid
flowchart LR
  Agent[智能体循环] --> Runner[run_with_feedback.py]
  Runner --> Shell[subprocess]
  Shell --> Capture[stdout / stderr / exit / duration]
  Capture --> Record[feedback_record.jsonl]
  Record --> Agent
  Record --> Gate[验证关卡]
```

### 反记录包含什么 (Respond kayıtlarında ne yer alır)

| 字段 | 重要性 |
|-------|----------------|
| `command` | 确切的参数数组，避免 shell 展开带来的意外 |
| `stdout_tail` | 最后 N 行，确定性截断 |
| `stderr_tail` | 最后 N 行，与标准输出分开 |
| `exit_code` | 明确的成功信号 |
| `duration_ms` | 暴露缓慢探测与失控进程 |
| `started_at` | 用于回放的时间戳 |
| `agent_note` | 智能体记录预期结果的一行备注 |

### Kesinlikle kesinleşmiş.

50 MB'nin日志会让循环无法正常运转――运行器保留头尾,并使用 `...truncated N lines...`标记省略部分, ensure the same output always produces the same record──采样不使用;智能体需要查看的最后条错误和最终摘要位于输出尾部──

### 反与遥测(Feedback vs. Telemetri)

Telemetri, aşama 14 · 23,OTel GenAI 约定) 面向跨时间审查运行情况的人工操作者──反面向本次运行下一轮──两者共享字段,但保存在不同文件中,采用不同保留策略──

### 缺少反时拒绝推进(Bağışlama olmadan ileri gitmekten kaçınmak)

Eğer bir araç bir haksızlık yaparsa, kayıt taşı.`exit_code: null`和 `error: <reason>` Çıkış durumu`null`时,智能体循环必须拒绝宣称成功――没有退出结果,就不能推进――

```figure
wb-feedback-loop
```

## 动手实现(Build It)

`code/main.py`实现:

- `run_with_feedback(command, agent_note)`,封装 `subprocess.run`, standard output/standard error/output/output/output/output, determination cut, re-add to `feedback_record.jsonl`- Evet.
- Python listesi küçük yükleyici için JSONL 流式 yüklemek
- 运行三条命令(成功、失败、缓慢)并印各命令的最后条记录的演示──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:      `feedback_record.jsonl`追加三条反记录,并直接印各命令的最后条记录──多次重跑时查看文件尾部,可观察循环记录的累积──

## 实际生产中的模式 (Bölümdeki üretim biçimleri)

Üç çeşit modül, operatörleri güçlendirir ve teslim edilebilir bir seviyeye ulaştırır.

**写入时脱敏（Redaction），而非读取时。**任何涉及标准输出或标准错误的记录都可能泄露秘密──运行器在加载 JSONL 前执行脱敏:移除匹配 `^Bearer `- Evet.`password=`- Evet.`api[_-]?key=`- Evet.`AKIA[0-9A-Z]{16}`- Evet.`xox[baprs]-`(Slack) 之行──读取时才脱敏易埋隐患; saldırganı temas edenler disk dosyalarıdır── her dönem üretim sırasında gerçek olarak gözlemlenen gizli biçimleri sonucu kontrol edilme biçimleri vardır──

**使用轮转策略（Rotation Policy），不要只用单一文件。**- Ben de .`feedback_record.jsonl`限为每文件 1 MB;溢出后轮转为 `.1`- Evet.`.2`, terk edilmiş .`.5`△ Akıllı beden döngüsü sadece mevcut dosyaları okur, bu nedenle çalıştırma süresi maliyetleri sınırlıdır。 CI ırk depolamaları tüm döngü dönüşümlerini korur。 Eğer döngü dönüşümsüzse, her yükleme cihazı kullanımı sürekli büyüyen dosyalara bağlı olacaktır。

**用父命令 ID 连接重试链（Retry Chains）。**Her kayıt elde edildi .`command_id`Tekrar denemeyi denemek için bir kez daha yukarı çek .`parent_command_id` inceleyicilerin başarısızlık girişimleri  listesi (Büyük bölüm 14 · 40)  verification card auditı ile bağlantılı değildir.

## 实际应用(Use It)

生产模式:

- **Claude Code Bash 工具。**Bu araç standart çıkış, standart hata, çıkış ve zaman kullanımı elde etti. Bu araç herhangi bir akıllı ürün için uygundur.
- **LangGraph 节点（Nodes）。**Bu kayıtların kalıcı olarak kalmasını sağlayan bir şel bölümü kullanın.
- **CI 日志。**JSONL'i CI ürün depolarına aktarmak; inceleyicinin istedikleri herhangi bir emir göndermesi gerekmez.

运行器 sadece ince bir kapak, ancak kayıt biçimine sahip olduğu için, her çerçeve taşındıktan sonra kullanmaya devam edebilir.

## 交付成果(Gemiş Yap)

`outputs/skill-feedback-runner.md`生成项目专属的 `run_with_feedback.py`, uygun kesim bütçesi, iş tabanının JSONL yazıcıları ve akıllı bedenin her bir turda okuduğu yükleme cihazları yapılandırılması

## 练习(Eğitimler)

1. Her günki kayıtları ekle .`cwd`字段,区分在不同目录运行的同一命令──
2. 添加 `redaction`步骤,移除匹配 `^Bearer `Ya da`password=`Yapılan testler,
3. Değişiklik yoluyla.`.1`- Evet.`.2`文件,将 `feedback_record.jsonl`总大小限制为1 MB──说明轮转策略的依据──
4. 添加 `parent_command_id`, let re-test chain visible: hangi emir bir sonraki emir tüketimi giriş oluşturdu.
5. JSONL'i küçük terminal kullanıcı arayüzüne aktarmak, son olmayan çıkış sonuçlarını ortaya çıkarmak için, inceleme için yararlı olan ve gösterilmesi gereken sekiz önemli işlevleri listede bulunmaktadır.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 反馈记录（Feedback Record） | “运行日志” | 包含命令、输出、退出码、耗时的结构化 JSONL 条目 |
| 尾部截断（Tail Truncation） | “裁剪日志” | 确定性地捕获头尾，让记录适配词元预算 |
| 空值即拒绝（Refuse-on-null） | “缺数据就阻止” | `exit_code` 为 null 时循环不得推进 |
| 智能体备注（Agent Note） | “预期标签” | 智能体读取结果前写下的一行预测 |
| 遥测分离（Telemetry Split） | “两个日志文件” | 反馈供下一轮使用，遥测供操作者使用 |

## 延伸阅读(Daha Fazla Okumak)

- [OpenTelemetry GenAI 语义约定（Semantic Conventions）](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [Guardrails AI x MLflow：确定性安全、个人身份信息与质量验证器（Deterministic Safety, PII, Quality Validators）](https://guardrailsai.com/blog/guardrails-mlflow) Geri dönüş test olarak 
- [Aport.io：2026 年最佳 AI 智能体护栏，行动前授权比较（Best AI Agent Guardrails 2026: Pre-Action Authorization Compared）](https://aport.io/blog/best-ai-agent-guardrails-2026-pre-action-authorization-compared/) 工具调用前后捕获
- [Andrii Furmanets：2026 年 AI 智能体，工具、记忆、评估与护栏的实用架构（AI Agents in 2026: Practical Architecture for Tools, Memory, Evals, Guardrails）](https://andriifurmanets.com/blogs/ai-agents-2026-practical-architecture-tools-memory-evals-guardrails) 可观测性支能力
- 阶段 14 · 23  遥测侧的 OTel GenAI 约定
- 阶段 14 · 24  智能体可观测性平台(Langfuse、Phoenix、Opik)
- 阶段 14 · 33  要求宣告完成前必须有反的规则
- 阶段 14 · 38  读取 JSONL 的验证关卡
