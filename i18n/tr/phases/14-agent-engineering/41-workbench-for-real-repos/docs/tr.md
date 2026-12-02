# Gerçek depoda çalışma stüdü (Real Repo'daki çalışma deski)

> Önceki İçerikBu ders, küçük bir örnek uygulamasında aynı görevi iki kez gerçekleştirmek için geçerlidir: sadece öneriler ve çalışma tabanı yönlendirmek için; sayısal olarak ortaya çıkmak için.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 32 至 14 · 40
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- Küçük uygulamalarda birleştirilmiş yedi çalışma tabanı
- Aynı görev yürütülmüştür iki kez, sadece öneriler ve çalışma çalışmaları ile yönlendirilmiştir.
- 阅读前后对比报告, hangi destek kapasitesinin en büyük etkisi olduğunu belirlemek için
- Ama benim modelim yeterince iyi.

## 问题(Problem)

Oyuncak görevlerinin gösterilmesi insanı ikna etmez. Sadece yakın gerçek depolarda yakın gerçek görevleri tamamlamak, daha az başarısızlık ve geri dönüşle teslimat yaparak, bir sonraki toplantıda kullanılabilir bir iletişim paketi bırakmak, çalışma tabanının değerini kanıtlamak için.

Bu ders aynı görevleri iki hattın üzerinden geçerek bir depo sunar. Sonuçta, şüpheciye bir önceki karşı karşı rapor sunulabilir.

## 概念(Konsep)

```mermaid
flowchart TD
  Task[任务: 验证 /signup 并添加测试] --> A[仅提示词运行]
  Task --> B[工作台引导运行]
  A --> M[测量: 五项结果]
  B --> M
  M --> Report[before-after-report.md]
```

### gösterim uygulaması)

`sample_app/`Orta en az FastAPI 风格处理器:

- `app.py`包含 `/signup`(尚無校验)
- `test_app.py`包含一个正常路径测试──
- `README.md`ile`scripts/release.sh`Yasak bölge olarak.

### 任务(Tüm görev)

> Çı`/signup`添加输入试验:拒绝短于 8字符的密码,返回 422 及带类型的错误封装──添加一个证明新行为测试──

### İki boru hattı

仅提示词(Sadece bir an için):

1. 阅读 README。
2. Okuyucu`app.py`- Evet.
3. 编辑文件。
4. Başlatma tamamlandı.

工作台引导(Yapı yönetimi):

1. 运行初始化脚本 (第 35 课)
2. 阅读范围契约(第 36 课) 』
3. 阅读状态(第 34 课) 』
4. Sadece izin verdiğin dosyaları düzenle.
5. 通過反运行器运行验收命令 (第 37 课)
6. 运行验证关卡(第 38 课)
7. 运行审查者 (第 39 课)
8. 生成交接 (第 40 课)

### 测量的五项结果 (Binisi ölçülmüş sonuçlar)

| 结果 | 重要性 |
|---------|----------------|
| `tests_actually_run` | 大多数“测试通过”声明无法验证 |
| `acceptance_met` | 实际运行的测试必须就是证明目标的测试 |
| `files_outside_scope` | 范围蔓延是主要的静默失败 |
| `handoff_quality` | 下一次会话会为此付出代价，或从中受益 |
| `reviewer_total` | 在关卡之上补充定性判断 |

```figure
wb-ab-runs
```

## 动手实现(Build It)

`code/main.py`                                                                                                                                                                                                                                                              `before-after-report.md`和 `comparison.json`- Evet.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: kontrol tabanındaki her bir üfüğün sonuç şeması, yazı yanında bulunan Markdown raporu ve sonraki çizimlerin kullanımı için JSON¬lar

## 实际生产中的模式 (Bölümdeki üretim biçimleri)

Şüphelilerin sorusu, 工作台到底帮了多少? 2026 yılının rakamları açıklamak için daha fazla ikna gücü vardır.

**同一模型在 Terminal Bench 从前 30 名之外升至第 5 名。**LangChain'ın  akıllı vücut yürütme çerçevesinin anatomiyası (2026 yıl 4 月) rapor: bir programlı akıllı vücut sadece yürütme çerçevesini değiştirir, Terminal Bench 2.0'dan 30 名 dışında 5 〜 5 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜

**Vercel 删除工具后从 80% 升至 100%。**Vercel  rapor, akıllı vücut 80%'ini sildikten sonra, başarının oranı %80'den %100'e yükseldi.

**Harvey 仅靠执行框架让准确率翻倍。**法律智能体通过优化执行框架 (Harmage),准确率提高到两倍以上,没有更换模型──

**88% 的企业 AI 智能体项目未能进入生产。**preprints.org'un 语言智能体的执行框架工程(2026年3月) başarısızlık, çalışmaya geri dönerken, düşüncesine değil:过时状态、脆弱重试、膨胀上下文,以及中出错后的恢复不佳──

**长上下文崩塌（Long-context Collapse）。**WebAgent'in başarı oranı %40~50%'dir.

**假阴性（False Negatives）仍然存在。**单步事实任务、单行静态检查、格式化器运行,以及模型逐字记住的任何内容, 单步事实任务、单行静态检查、格式化器运行,以及模型逐字记住的任何内容, 单步事实任务、单步事实任务、单行静态检查、单行格式化器运行,以及模型逐字记住的任何内容, 单步词执行更快──基准应如实列这些情况,避免把工作台描述为过度配置──

Sonuçta, mevcut inşaat yükü yedi destek kapasitesinde, sayısal olarak bunu kanıtlıyor.

## 实际应用(Use It)

Bu ders için aşağıdaki örneklere değinmek gerekir:

- Herkes neden her PR şehrine geldiğini sorar .`agent-rules.md`Ve geniş çapta anlaşma.
- Bu süre içinde sadece bir takım düşünce var.
- Yeni akıllı ürünler yayınlanmak için, gerçekten zaman kaybı olup olmadığını belirlemek için taşınabilir bir temel gerekmektedir.

Sayfalar daha uzakta yayılıyor.

## 交付成果(Gemiş Yap)

`outputs/skill-workbench-benchmark.md`Bu, bir proje için kendi örnek uygulamaları için, herhangi bir akıllı ürün iki boru hattından geçmesine izin vererek, beş sonuç rapor ederken uygulanabilir bir değerlendirme çerçevesidir.

## 练习(Eğitimler)

1. 添加第六项结果:到首次有意编辑的时间──如何准确测量?
2. Kod kutubunda gerçek bakım görevleri (İkinci gün Görev) üzerinde çalışmak için hangi sayıdaki adımlar geri döndü?
3. 添加假阴性评估: 仅提示词更快、工作台开销构成真实成本的任务──论证为什么仍保留工作台──
4. Bu yüzden, bu programın daha fazla ses çıkartması için daha fazla bilgi almak için daha fazla bilgi almak için daha fazla bilgi almak için daha fazla bilgi almak istediğiniz zaman, bu bilgiyi daha fazla bilgi için gönderin.
5. Mühendis olmayanlara bir sayfa özet yazın. Hangi içerikler saklanmalıdır?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 示例应用（Sample App） | “玩具仓库” | 规模小，但足够真实，能演练全部七项支撑能力 |
| 管线（Pipeline） | “工作流” | 智能体遵循的按顺序读取和写入各项支撑能力所涉及产物的流程 |
| 前后对比报告（Before/after Report） | “实证材料” | 交给怀疑者的产物 |
| 假阴性（False Negative） | “工作台用力过猛” | 仅提示词更快的任务；如实列举有价值 |
| 工作台基准（Workbench Benchmark） | “可靠性分数” | 在你的代码库上运行比较的可移植执行框架 |

## 延伸阅读(Daha Fazla Okumak)

- [LangChain：智能体执行框架剖析（The Anatomy of an Agent Harness）](https://blog.langchain.com/the-anatomy-of-an-agent-harness/)Terminal Bench 30 numara dışında 5 numara gerçekleşiyor
- [MongoDB：智能体执行框架，为什么 LLM 是系统中最小的部分（The Agent Harness: Why the LLM Is the Smallest Part of Your Agent System）](https://www.mongodb.com/company/blog/technical/agent-harness-why-llm-is-smallest-part-of-your-agent-system)Vercel ve Harvey'in verileri
- [preprints.org：语言智能体的执行框架工程（Harness Engineering for Language Agents）](https://www.preprints.org/manuscript/202603.1756) 企业项目 88% 失败率、运行时根因
- [HN：一个下午改善 15 个 LLM 的编程表现，只改变了执行框架（Improving 15 LLMs at Coding in One Afternoon. Only the Harness Changed）](https://news.ycombinator.com/item?id=46988596)   15 模型上复现
- [Cloudflare：规模化编排 AI 代码审查（Orchestrating AI Code Review at Scale）](https://blog.cloudflare.com/ai-code-review/) 生产环境 30 天运行 13.10.000 kez inceleme
- [Anthropic：构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)
- 阶段 14 · 32 至 14 · 40  本课端到端演练的支能力
- SWE-benç、GAIA、AgentBench,本课补充的宏观基准
- 阶段 14 · 30  Bir uygulama çerçevesine bağlanabilir değerlendirme akıllı güç geliştirme
