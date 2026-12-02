# 智能体初始化脚本(Agentler için başlangıç Scripts)

> Her soğuk başlatma toplantısı hazırlık maliyetini ödemek zorunda: Zeki bir vücut aynı dosyaları okuyor, aynı araştırmayı tekrar dener, aynı yolu yeniden keşfeder.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 32（最小工作台），第 14 阶段 · 34（仓库记忆）
**Time:** 约 45 分钟

## 学习目标(Eğitim hedefleri)

- 识别智能体每个会话都不应重复做的工作──
-  yapısal kesinlik başlangıç metni, araştırma çalışmaları,  bağımlılık ve depot sağlık
- 持久化探测结果,让智能体读取,而非重跑检查──
- Başlangıçlı başarısızlıkta, hızlı hızlı, açıkça başarısız,并提供单一排查位置──

## 问题(Problem)

打開會话,智能体猜 Python 版本、猜测命令、列五次仓库根目录寻找入口、尝试导入未安装包、问用户配置文件在哪里──等真正修改,已花了十万字元做本应由单脚本完成的准备工作──

Çözüm bir başlangıç kitabı: Akıllı bedenin diğer her şeyi yapmadan önce çalış, yazmaya başlayınca okuyucuları yaz `init_report.json`- Evet.

## 概念(Konsep)

```mermaid
flowchart TD
  Start[会话开始] --> Init[init_agent.py]
  Init --> Probes[探测运行时与依赖与路径与环境与测试]
  Probes --> Report[init_report.json]
  Report --> Decision{健康?}
  Decision -- 是 --> Agent[智能体循环]
  Decision -- 否 --> Halt[明确报错并中止并告知人工]
```

### İlk başta hangi yazı yazıldığını araştırıyor?

| 探测项 | 为什么重要 |
|-------|----------------|
| 运行时版本 | 错误 Python 或 Node 版本会产生静默版本缺陷 |
| 依赖可用性 | 稍后才发现缺包，成本是现在捕获的十倍 |
| 测试命令 | 智能体必须知道如何验证；命令缺失说明工作台损坏 |
| 仓库路径 | 硬编码路径会漂移，应一次解析并固定 |
| 环境变量 | 缺少 `OPENAI_API_KEY` 是明确失效点，不是运行时谜团 |
| 状态与任务板新鲜度 | 崩溃会话留下的陈旧状态易造成误操作 |
| 最后已知正常提交 | 会话结束时交接差异的锚点 |

### 明确、快速、集中地失败(Çok sesli başarısız olun, hızlı başarısız olun, tek bir yerde başarısız olun)

探测失败就停止并向人报告,不接受智能体会想办法──初始化的目的就是工作台损坏时拒绝启动──

### 等性(İdepotent)

连续运行两次,第二次除更新时间,应不发生变化──等性让脚本能连接 CI、子或任务前斜命令──

### İlk başlama ve başlatma kuralları (Init vs. Start-up rules)

規則 (第 14 段)  33) 規定行动前必须满足的条件,初始化脚本则确保这些规则能够得到检查――没有初始化,规则就退化成一句要小心;没有规则,初始化流程再完善也无法避免失败――

```figure
wb-init-probes
```

## 动手实现(Build It)

`code/main.py` gerçekleştirmek `init_agent.py`- ...

- Python 版本、通過 `importlib.util.find_spec`检查列出的依赖、测试命令能否解析、必需环境变量、状态文件新鲜度──
- Her seferinde geri dön .`(name, status, detail)`- Evet.
- 写入包含全部探测结果的 `init_report.json`; herhangi bir engelleme seviyesinin araştırması başarısız olduğunda, geri çekim kodu olarak non-zero değeridir.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本打印探测表,写入 `init_report.json`Normal yollar sıfırdan çıkmak, yoksa başarısızlık göstermek sıfırdan çıkmak değil.

## Gerçek üretim modeli (Yabancı üretim biçimleri)

Aşağıdaki üç uygulama, başlangıç metni'nin pratik bir etkisi olmasına neden olur.

**锚定最后已知正常提交。**Son başarıyla birlikte hazırda gönderilen yazılar.`LKG`文件对照── Eğer fark bütçeden fazla ise, 50 dosya, başlatmayı reddeder ve yeni bir yapı oluşturmasını gerektirir. Cloudflare AI Code Review'un, akıllı cihazların sınırlı boyutunu incelemek için kullanılan bir yöntemdir.

**带生存时间（TTL）的锁文件。**İlk kez tüm başarılarını keşfettim .`prereqs.lock`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                    

**热路径无网络、无 LLM、无意外。**İlk başlatma araştırması, belirlenme temel çalışmasıdır. LLM sınıfı başarısızlık, veya giriş dış hizmet kontrol izni araştırması, araştırmak değil, çalışma akışıdır.

## 实际应用(Use It)

Ürün:

- **Claude Code 钩子。** `pre-task`子调用初始化脚本,失败就拒绝启动智能体──
- **GitHub Actions。** `setup-agent`作业运行初始化脚本,智能体作业依赖于它──
- **Docker 入口点。**智能体容器先运行初始化,再执行 智能体运行时;失败时展示日志。

İlk başta yazılı yazı belirli bir çerçeveyi kullanmıyor, bu nedenle taşınabilir.

## 交付成果(Gemiş Yap)

`outputs/skill-init-script.md`调研项目,将准备工作归类为探测,输出项目特定 `init_agent.py`Bu, bir insan için bir şey değil.

## 练习(Eğitimler)

1. 添加探测, karşı karşıya mevcut gönderilen ve son bilinen normal gönderilen, 50'den fazla dosya değişimleri başlatılmayı reddetmiştir.
2. 让脚本写 `prereqs.lock`7 gün sonra da çalışmayı reddetti.
3. 添加 `--fix`标志,自动安装缺失开发依赖,但未经批准绝不修改运行时依赖
4. Test, sert kodlama fonksiyonlarından YAML'e geçecek.
5. Bu, bir araştırma için bir zaman bütçesi daha fazla.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 探测（Probe） | “检查” | 返回 `(name, status, detail)` 的确定性函数 |
| 初始化报告（Init report） | “准备输出” | 写在状态旁、包含探测结果的 JSON |
| 幂等（Idempotent） | “可安全重跑” | 连续两次报告除时间戳外完全相同 |
| 明确失败（Fail loud） | “不要吞错” | 停止并向人报告，不静默回退 |
| 准备成本（Setup tax） | “引导成本” | 智能体每个会话重新发现显而易见内容消耗的词元 |

## 延伸阅读(Daha Fazla Okumak)

- [Anthropic《长时间运行智能体的有效执行框架》（Effective harnesses for long-running agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [GitHub Actions：用于准备工作的复合动作（Composite actions for setup）](https://docs.github.com/en/actions/sharing-automations/creating-actions/creating-a-composite-action)
- [microservices.io，GenAI 开发平台：护栏（Guardrails）](https://microservices.io/post/architecture/2026/03/09/genai-development-platform-part-1-development-guardrails.html): başlatma öncelikle CI kontrol olarak
- [Augment Code《如何构建 AGENTS.md》（How to Build Your AGENTS.md，2026）](https://www.augmentcode.com/guides/how-to-build-agents-md)Başlangıç:
- [Codex Blog《Codex CLI 上下文压缩》（Codex CLI Context Compaction）](https://codex.danielvaughan.com/2026/03/31/codex-cli-context-compaction-architecture/)Konuşmayı duygular basıncının başlangıcı olarak başlatmak
- 第 14 阶段 · 33: 本脚本 başlatma kuralları
- 第 14 阶段 · 34: Bu scriptin başlangıcı durum dosyası
- 第14 阶段 · 38: Başlangıç yazısı verification门禁
- 第14 阶段 · 40: İstehlak başlangıcı raporu son bilinen normal noktaların bağlantısı
