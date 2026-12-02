# 审查智能体:分离构建者与评分者(Reviewer Agent: Marker'dan Ayrı Yapıcı)

> Kodu yazma akıllı bedenleri kendi kod değerlendirmesine sahip değildir. Censor, farklı sistem önerileri kullanan, farklı hedefler kullanan ve sadece okuyucu olarak inşaatçı tarafından üretilen tüm içeriğe erişen ikinci döngüdür.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 38（验证关卡）
**Time:** 约 55 分钟

## 学习目标(Eğitim hedefleri)

- Neden aynı akıllı insan kendi işini güvenilir bir şekilde inceleyemiyor?
- 构建消费 构建者产品并输出 结构化审查报告的审查智能体循环──
- ), belirli boyutlara göre değil, duygusal değerlendirmelere göre yazılmaktadır.
- Censörler işlevlerine girsin, yapay incelemeyi gerçek ürünlerden başlatın.

## 问题(Problem)

Siz de akıllı bedenin bir eksikliği düzeltmesine izin verin.`passed: true`İki gün sonra, sadece eksikliğin bir kısmını düzelttiğini ve düzeltme ihtiyacı olmayan bir kısmını bulduğunu fark ettin.

验收, gerekli koşullardır, ancak yeterli değildir. 验收, eleştirmenlerin ortaya koyduğu sorular üzerinde durulmaz: Sorunun çözülmesi doğru mu?

## 概念(Konsep)

```mermaid
flowchart LR
  Builder[构建智能体] --> Artifacts[差异与状态与反馈与判定]
  Artifacts --> Reviewer[审查智能体]
  Reviewer --> Rubric[reviewer_checklist.md]
  Reviewer --> Report[review_report.json]
  Report --> Human[人工批准]
```

### 审查评分标准(Reviewer Rubric)

5 boyut, her boyut 0 ila 2 dakika arasında.

| 维度 | 问题 |
|-----------|----------|
| 问题匹配度（Problem Fit） | 变更是否解决了明确提出的任务，而非相近任务？ |
| 范围纪律（Scope Discipline） | 编辑是否限定在契约内，或者契约是否经过有意扩展？ |
| 假设（Assumptions） | 所有隐藏假设是否都记录在可审查的位置？ |
| 验证质量（Verification Quality） | 验收命令是否真的证明目标达成，还是只证明了较弱版本？ |
| 交接就绪度（Handoff Readiness） | 下一次会话能否从当前状态顺利接手？ |

总分 10 分──低于 7 分为软失败;低于 5 分,或任一维度为 0 分,均为硬失败──

### 审查者是独立角色,而非独立模型 (censor is an independent role, not a separate model)

审查cu, yapılandırıcı ile aynı model kullanılabilir.

### 审查者不能编辑差异 (cansör farklılıkları düzenleyemez)

审查者读取差异、状态、反与判定,写出报告,不修补差异──如果报告说修复这里,由下一轮构建者修复,审查者继续审查──混合角色会破坏这种分离──

### 审查标准与验证关卡(Başlamayı yapan rubrik karşılaştırıldığında doğrulama kapısı)

关卡(阶段 14 · 38) Check determination facts:验收是否运行、规则是否通过、范围是否守住──审查者作定性判断:工作是否正确、是否有文档、交接是否可用──两者都需要──

```figure
wb-builder-marker
```

## 动手实现(Build It)

`code/main.py`实现:

- `ReviewerInputs`Önemli bir bilgi, bilgi ve bilgi
- Bu derslerdeki her bir fonksiyonun değerlendirme cihazı, belirlenme için değerlendirilmiştir.
- `review_report.json`写入器,包含五项分数、总分和判定`pass`- Evet.`soft_fail`- Evet.`hard_fail`)。
-  iki örnek: 干净的变化,以及测试正确的问题错了的变化

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: dosyaların iki inceleme raporu ve kontrol tabanındaki ölçüm değerlendirmeleri.

## 实际生产中的模式 (Bölümdeki üretim biçimleri)

实证:Cloudflare'ın 2026 yılının Nisan ayında AI Code Review 系统, 30 gün içinde 5,169 depoların 48,095 合并 ricası ile 131,246 kez inceleme yapıldı. inceleme zamanının ortalaması 3 分 39 saniye.

Bu yöntemin büyüklüğüne imkan sağlayan dört moduldur.

**专业审查池（Specialist Pool），而非一个庞大审查者。**Bir beş boyutlu inceleyicinin kişisel depoya uygun olması gerekir. Bir kez kod kütüphanesi güvenli anahtarlara, performans anahtarlarına ve dosya bölgelere sahip olduğunda, daha küçük bir profesyonel rolü oluşturmak gerekir.

**把偏差缓解（Bias Mitigation）作为设计要求，而非优化项。**LLM 裁判呈现四种稳定偏差(Adnan Masood,2026年 4 月): konum偏差(GPT-4对 (A,B) 与 (B,A) 序列判断约有40%不一致) 冗长偏差(较长输出分分约高估 15%、自我偏差(裁判偏爱与模型家族的输出) 权力偏差 ((引用知名作者的内容高估评分) 缓解方法:两种顺序都评估,只明确一致的胜;使用确实奖励简洁的14 分量表;跨模型家族轮换裁判;评分前删除作者姓名;;

**使用校准集（Calibration Set），而非凭感觉。**20 已知正确判定的历史任务──每次修改提示词都让审查员一遍跑──如果与历史记录一致率低于80%,则先修改标准,再交付审查员──每个团队迟早都会重新发现这一点,不如从一开始就做──

**与关卡配合的混合规范（Hybrid Norm）。**验证关卡(阶段 14 · 38)处理确定性检查(验收是否运行、测试是否通过、范围是否守住) ・・・审查者处理语义检查(工作是否正确、假设是否记录、交接是否可用) ・・・Anthropic's 2026 Year Guide明确要求这种分工:不要让审查者重做关卡已经证明的事情──

## 实际应用(Use It)

生产模式:

- **Claude Code 子智能体（Subagents）。**Constructor shutdown görevden sonra çalıştırma incelemeçinde, ve ölçüm oranı olarak yorum olarak PR yayınlanmaktadır。
- **OpenAI Agents SDK 交接（Handoffs）。**Görev tamamlandığında, inşaatçı, denetçiye teslim edilir.
- **双模型配对（Two-model Pairing）。**建設者运行更快、更便宜的模型──审查者使用更强模型和更小上下文,专注判断──

Yapay bir inceleme yapamıyorsa, inceleyiciler işlevlerinin artışının ikinci gözleri.

## 交付成果(Gemiş Yap)

`outputs/skill-reviewer-agent.md`Üretim projeleri özel inceleme standartları, giriş yapıcı ürünleri inceleme akıllı , ve onaylama kartı ile entegrasyon, yapay inceleme yazılı rapor ve boş sayfa değil başlatılsın.

## 练习(Eğitimler)

1. Ürün alanına ilişkin altıncı boyut ekleyin.
2. İki sistemli öneriler kullanın.
3. Her bir boyut için eklenir.`confidence`字段──最低分维度的信度低于0.6 时,拒绝交付报告──
4. 构建校准集:10 已知正确判定的历史任务尾记录──让审查员评估,找出与历史记录不一致的处处──
5. 添请求更多证证的交互:审查者可以在评分前要求构建者运行某项测试──应如何退避,避免陷入循环?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 审查评分标准（Reviewer Rubric） | “检查清单” | 五维 0–2 分评分，每个维度有书面问题 |
| 软失败（Soft Fail） | “需要修改” | 总分低于 7；构建者收到待处理发现 |
| 硬失败（Hard Fail） | “拒绝” | 总分低于 5 或任一维度为 0；中止并告知人工 |
| 角色分离（Role Separation） | “换提示词” | 同一模型可担任两个角色；关键在输入与立场 |
| 置信度下限（Confidence Floor） | “不交付低信号报告” | 标准判断不确定时拒绝输出判定 |

## 延伸阅读(Daha Fazla Okumak)

- [OpenAI Agents SDK 交接（Handoffs）](https://openai.github.io/openai-agents-python/handoffs/)
- [Anthropic Claude Code 子智能体（Subagents）](https://code.claude.com/docs/en/sub-agents)
- [Cloudflare：规模化编排 AI 代码审查（Orchestrating AI Code Review at Scale）](https://blog.cloudflare.com/ai-code-review/) 七专业角色加协调者架构,30 天运行 13.1万次
- [智能体作为裁判：用智能体评估智能体（Agent-as-a-Judge: Evaluating Agents with Agents，OpenReview / ICLR）](https://openreview.net/forum?id=DeVm3YUnpj)DevAI 基准,366 项分层解决要求
- [Adnan Masood：基于评分标准的评估与 LLM 裁判：方法、偏差与实证验证（Rubric-Based Evaluations and LLM-as-a-Judge: Methodologies, Biases, Empirical Validation）](https://medium.com/@adnanmasood/rubric-based-evals-llm-as-a-judge-methodologies-and-empirical-validation-in-domain-context-71936b989e80) 4 farklılık ve çözme yöntemleri
- [MLflow：LLM 裁判评估（LLM-as-a-Judge Evaluation）](https://mlflow.org/llm-as-a-judge) İnşaatçı/ değerlendirici üretim aracı
- [LangChain：用人工修正校准 LLM 裁判（How to Calibrate LLM-as-a-Judge with Human Corrections）](https://www.langchain.com/articles/llm-as-a-judge) 校准集工作流
- [Evidently AI：LLM 裁判完整指南（LLM-as-a-judge: A Complete Guide）](https://www.evidentlyai.com/llm-guide/llm-as-a-judge)
- [Arize：LLM 裁判入门与预置评估器（LLM as a Judge — Primer and Pre-Built Evaluators）](https://arize.com/llm-as-a-judge/)
- 阶段 14 · 05  自我改进(Özünü Düzeltmek)
- 阶段 14 · 30  评估驱动的智能体开发 (BİZİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİNİ
- 阶段 14 · 38  审查者读取的验证关卡
- 阶段 14 · 40  审查报告进入的交接包
