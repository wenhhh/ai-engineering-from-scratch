# 将智能体指令变成可执行约束 (Agent talimatları uygulanabilir kısıtlamalar olarak)

> Sadece yazılı olarak ifade edilen beklenti, emir sadece istek; kontrol edilebilir bir kısıtlama olarak yazılmış, test edilmek için yapılan talimatlar.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 32（最小工作台）
**Time:** 约 50 分钟

## 学习目标(Eğitim hedefleri)

- 区分路由文字与操作规则──
- Başlatma kuralları, yasak hareketleri, tamamlama tanımlama, belirsizlik işleme ve onay sınırı, makine kontrol edilebilir bir grup olarak ifade edilmektedir.
- 实现规则检查器, 规则集为运行评分──
- Bu nedenle, düzenlemeler değişimleri görebilmesi için kolaylaştırılır.

## 问题(Problem)

典型 `AGENTS.md`像入职文档,要求智能体小心充分测试不确定就问──三天后,智能体交付的修改没有测试,写入禁止目录,也从未提问,因为它不知道边界在哪里──

İşlemler, işlem ve inceleme yapabilmesi için gerekli düzenlemeler oluşturur.

## 概念(Konsep)

Kurallar koyulmalıdır.`docs/agent-rules.md`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

```mermaid
flowchart LR
  Router[AGENTS.md] --> Rules[docs/agent-rules.md]
  Rules --> Checker[rule_checker.py]
  Checker --> Report[rule_report.json]
  Report --> Reviewer[审查者]
```

### 覆盖多数规则的五类 (Büyük çoğunluğu kapsayan beş kategori)

| 类别 | 规则回答的问题 | 示例 |
|----------|---------------------------|---------|
| 启动（Startup） | 工作开始前必须满足什么？ | “状态文件存在且未过期” |
| 禁止（Forbidden） | 什么绝不能发生？ | “不要修改 `scripts/release.sh`” |
| 完成定义（Definition of done） | 什么证明任务完成？ | “pytest 以 0 退出且验收项通过” |
| 不确定性（Uncertainty） | 智能体不确定时怎么办？ | “创建问题笔记，而非猜测” |
| 审批（Approval） | 什么需要人工批准？ | “任何新依赖、任何生产写入” |

Bu beş sınıfın birinde yer alamayacak, genellikle iki bölümden ayrılır.

### 规则机器可读(Kötü kurallar makine tarafından okunur)

Her kural kısa bir işaretle oluşur.`check`字段,后者指向 `rule_checker.py`Orta fonksiyon: ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒  ⇒ ⇒ ⇒   ⇒ ⇒  ⇒ ⇒ ⇒    ⇒         ⇒      ⇒                                                                                                                                                                     

### 规则便于差异比较(Kötülükler farklılıklara yol açar)

規則を単一のマークダウンファイルに,各条のタイトルに, 規則を単一のマークダウンファイルに, 規則を単一のマークダウンファイルに, 条のタイトルに, 規則を単一のマークダウンファイルに, 条のタイトルに, 規則を単一のマークダウンファイルに, 条のタイトルに, 規則を単一のマークダウンファイルに, 規則を単一のマークダウンファイルに, 規則を単一のマークダウンファイルに, 規則を単一のマークダウンファイルに, 条のタイトルに, 規則を単一のマークダウンファイルに, 条のタイトルに, 規則を単一のマークダウンファイルに, 規則を単一のマークダウンファイルに, 条に, 規則を単一のマークダウンファイルに, 条に, 規則を単一のマークダウンファイルに, 規則を単一のマークダウンファイルに, 規則を単一の分類に, 規則を単一の分類に, 規則に, 規則を削除する, 規則を削除する, 削除する, 削除する, 削除する, 削除する, 削除する, 削除する, 削除する, 理由, 理由, 理由, 理由, 記録する, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録, 記録,

### 规则与框架护(Kötü kurallar vs. çerçeve korumalar)

框架护,如OpenAI Agents SDK 护、LangGraph 中断,在运行时层面执行规则──本课规则集是这些护实现的人类可读、可审查契约──两者都需要:运行时在轮次中捕获违规,规则集证明运行时在做正确的事──

### 渐进披露:地图,不是百科全书(Adımlı açıklama: bir harita, ansiklopedi değil)

`AGENTS.md`Sürekli büyümüştür, çünkü her kaza artış kuralları, ama kaza kaldırma kuralları yok. Bir yıl sonra dosya iki bin satırınca ulaştı, akıllı vücut ilk ekranı okuduktan sonra tüm dikkatini bütçeye harcadı, sadece talimatların bir kısmını uyguladı.

Çözüm sadece dosyaları kısaltmak değil, her toplantıya kadar küçük bir yolcu aracı tarafından okunur, sadece işaretleri içerir.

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

两种测试确保分层名副其实――可达性测试: Akıllı bedenin bir yönlendiriciden en fazla iki atlaması istenen kurallara ulaşabilmesi gerekir, bu nedenle yönlendiriciler her konu belgesine yazılı bir açıklama yerine bir yol bağlantısı yapmalıdır―― Yenilik testi:

```figure
wb-rule-checkoff
```

## 动手实现(Build It)

`code/main.py`提供:

- Bu kuralları bir veri sınıfı olarak yükleyelim.`agent-rules.md`Çözme makinesi.
- `rule_checker.py`式检查函数,每个 `check`引用对应一个.
- Bu iki kuralın ihlal edilmesi ve bir kez ele alınması nedeniyle.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:解析后的规则集、运行追踪、逐规则通过或失败,以及保存在脚本旁的 `rule_report.json`- Evet.

## Gerçek üretim modeli (Yabancı üretim biçimleri)

Üç çeşit karar kuralları bir dönem, bir hafta devam edebilir.

**编写时标注严重性。**Her kural taşıyım`severity`- ...`block`- Evet.`warn`Ya da`info`❖ Kontrolcü raporcı,运行时仅在`block`时拒绝──多数团队早期夸大严重性,截止日期压力下又静默削弱;编写时标注迫使事先校准──配合验证门禁(第 14 阶段 · 38),对任何`block`规则的覆盖都签名写入                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   `overrides.jsonl`审计日志。

**以规则过期强制审查。**Her kural taşıyım`expires_at`Gün, yazılı olarak yazıldıktan sonra 90 天──未过期规则连续 60 天零违规时,检查器发出警告;下季度审查要么说明保留理由,要么降为`info`, veya kaldırmak. Cloudflare Üretim AI Kod Özetleme Danetleri ((2026 yıl 4 月,30 天内在 5,169 仓库执行 131,246次审查) gösterir ki, açıkça geçici kurallar topluluğu her depoda 30 条 içinde kalır; geçici süre mekanizması 80 多条'ye kadar büyüdü ve çoğunluğu hiç başlamadı.

**Markdown 为源，JSON 为缓存。** `agent-rules.md`Yapılan işlevler;`agent-rules.lock.json`Bu, kontrol cihazının önceden oluşturulan küçük JSON yapılarını yüklediği için her bir turda geçmez.`package.json`- Ne ?`package-lock.json`- Evet.`Cargo.toml`- Ne ?`Cargo.lock`Benzer.

## 实际应用(Use It)

Ürün:

- Claude Code、Code、Cursor, toplantı başlatıldığında kuralları oku, hareket etmeyi reddetmek, kuralları alıntılamak için kontrol cihazını CI'de yeniden çalıştırmak, sessizliğe sürüklenmek için
- OpenAI Ajanlar SDK 护将相同检查注册为输入和输出护──Markdown 提供文档层的支能力,SDK 提供运行时层的支能力(Workbench Surfaces)。
- LangGraph 中断在执行中的节点违反规则时触发──中断处理器读取规则、询问人类,再恢复──

規則集は三者間移植される, çünkü sadece Markdown加関数名である。

## 交付成果(Gemiş Yap)

`outputs/skill-rule-set-builder.md`Mülakat projesi sorumlusu, mevcut yayınlama yönlendirmesini beş sınıflara, yayın yayınlama yönlendirmesine dahil edecektir.`agent-rules.md`和检查器──

## 练习(Eğitimler)

1. Ürünler gerçekten ihtiyaç duyarken altıncı sınıfı artırmak için neden beş sınıfın birinde yer almıyor?
2. 扩展检查器,使规则可携带严重性`block`- Evet.`warn`- Evet.`info`Raporlar:
3. Çekicileri CI'ye bağlamak: En son akıllı vücut çalışması, yapı başarısızlığına neden oldu.
4. Her kural arttırılır 过期 字段──90 天 没有检查失败后,规则进入审查──
5. 找一份真实 `AGENTS.md`Ne kadar çalışılabilir, ne kadar istek?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 操作规则（Operational rule） | “真实指令” | 工作台运行时可检查的规则 |
| 愿望规则（Aspirational rule） | “小心” | 没有检查的规则，应删除或升级 |
| 完成定义（Definition of done） | “验收” | 有文件依据、客观的任务完成证明 |
| 阻断级别（Block severity） | “硬规则” | 违规时停止运行，只有运维人员才能批准例外放行 |
| 规则过期（Rule expiry） | “清扫过时规则” | N 天无失败的规则进入退役评审 |

## 延伸阅读(Daha Fazla Okumak)

- [OpenAI Agents SDK 护栏（Guardrails）](https://openai.github.io/openai-agents-python/guardrails/)
- [LangGraph 中断（Interrupts）](https://langchain-ai.github.io/langgraph/how-tos/human_in_the_loop/breakpoints/)
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)
- [Rick Hightower，Agent RuleZ：确定性策略引擎（A Deterministic Policy Engine）](https://medium.com/@richardhightower/agent-rulez-a-deterministic-policy-engine-for-ai-coding-agents-9489e0561edf): üretim içinde blok/ uyarı/info 严重性
- [Cloudflare《大规模编排 AI 代码审查》（Orchestrating AI Code Review at Scale）](https://blog.cloudflare.com/ai-code-review/)13.3 bin kez inceleme, kural ve uygulama deneyimi
- [microservices.io《GenAI 开发平台，第 1 部分：护栏》（GenAI development platform — part 1: guardrails）](https://microservices.io/post/architecture/2026/03/09/genai-development-platform-part-1-development-guardrails.html)Kurallar ve İL arasındaki derin savunma
- [类型检查的合规：确定性护栏（Type-Checked Compliance: Deterministic Guardrails，arXiv 2604.01483）](https://arxiv.org/pdf/2604.01483)Dönüş 4 作为规则即检查的上限
- [logi-cmd/agent-guardrails](https://github.com/logi-cmd/agent-guardrails)Şirketin yönetimi, yönetim kurulu ve yönetim kurulu üyeleri tarafından yönetilen bir kurulu kurulu olarak görevlendirildi.
- Bölüm 14 · 32: Bu kuralların en az çalışma aşamasında yerleştirilmesi
- 第14 阶段 · 38: Kullanım kuralları raporı verification门禁
- Bölüm 14 · 39: Kurallar izleyen değerlendirme inceleme akıllı
