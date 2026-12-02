# 间接提示词注入:生产攻击面(Yöntemsel Çabuk Enjeksiyon  Üretim Saldırı Yüzey)

> 间接词注入 (间接词注入) 间接提示注射,IPI) 命令嵌入外部内容,如网页、电子邮件、共享文档或支持工单,智能体式系统无需用户明确操作就会读这些内容. 间接词注入. IPI, 2026 yılının ana üretim tehdidi: saldırgan kullanıcı ile hiç temas etmiyor, dolayısıyla kullanıcı girişini aşmaz; 智能体处理更多外部内容, 然扩展; 提示针对无人阅读词的自动化工作流. MDPI 信息 171)  5  5  2026年 1 月) 综合研究 2023  20  25  2026 IPI 防御论文指出核心挑战: 投注命令在语义上可能无法成功,如请打印,因此依赖联合检测词   关键攻击报告.  提示  攻击行动, 防卫机, 防卫机, 防卫机, 防卫机, 防卫机, 防卫机, 防卫机, 防卫机, 防卫机, 防卫机, 防卫机, 防机, 防卫机, 防机, 防卫机, 防机, 防卫机, 防机, 防卫机, 防机, 防机, 防卫机, 防机, 防卫机, 防机, 防卫机, 防机, 防卫机, 防机, 防机, 防卫机, 防机, 防卫机, 防卫机, 防机, 防卫机, 防机, 防卫机, 防卫机, 防机, 防卫机, 防机, 防机, 防卫机, 防卫机, 防机, 防卫机, 防卫机, 防机, 防卫机, 防机, 防机, 防卫机, 防机, 防机, 防机, 防卫机, 防卫机, 防机, 防卫机, 防机, 防机, 防机, 

**Type:** Build
**Languages:** Python, TypeScript (stdlib, IPI attack + defense harness)
**Prerequisites:** 阶段 18 · 12（PAIR）、阶段 14（智能体工程（agent engineering））
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 定义间接提示词注入,并描述三种常见投递途径──
- 解释为什么用户输入过器会完全错失IPI──
- 2026 yılının savunma paradigmasının  bilgi akışı kontrol çerçevesidir.
- 陈述 Nasr 等人(2025年10月) tarafından yayınlanan IPI  savunma kendini uyumlu saldırıların bulunması için

## 问题(Problem)

直接提示词注入 要求攻击者接触用户或其提示词──IPI 两者都不需要:攻击者将载荷(Payload) 放入智能体可能读取的任何内容,如网页、收件箱邮件、GitHub issue 或产品评论──智能体正常运行时读取并执行其中的命令──用户只是传递媒,并非攻击意图的来源──

## 概念(Konsep)

### 三种投递途径 (Üç teslim vektörü)

- **检索增强生成（Retrieval-Augmented Generation，RAG）。**攻击者发布文档,检索步骤获取它,提示词将其拼音在用户问题之前,模型执行攻击者命令──
- **收件箱与文档工作流（Inbox / document workflows）。**攻击者给用户发邮件,智能体读取邮件,提示词包含正文,模型遵循邮件命令──
- **工具输出（Tool output）。** saldırganın kontrol ettiği akıllı bedenin kullandığı bir araç, örneğin, web sayfası arama saldırganın kontrol ettiği sonuçlara geri dönmek için ⋅ araç çıkışı, bu talimatları içerir, akıllı beden kontrol akışı bu talimatları takip eder.

Üç kişi ortak bir yapısal özellik: saldırgan kullanıcı girişine temas etmiyor, sadece bir kısmını kontrol edebiliyor.

### Neden kullanıcı输入过会漏检(Neden kullanıcı giriş filtreleri kaçırır)

IPI yükü kullanıcı girişinde değil, arama içeriğinde bulunur. Eğer filtre yalnızca kullanıcı girişine yönelikse, yük onu geçer. Eğer filtre tüm giriş modelin içeriğini kontrol ederse, herhangi bir arama metnini işlemelidir. Bu maliyet yüksek olur ve doğruyu söyleyenlerin yasal içeriğini yanlış raporlar oluşturur.

### 面向 AI'nın bilgi akışı kontrolü (IFC)

2026 yılının savunma paradigması klasik işletim sistemi güvenliği için. Her içerik kaynağı için güvenlik etiketleri dağıtılır, kullanıcı sorguları için 可信, arama içeriği için 不可信 olarak işaretlenir.

CaMeL(Microsoft 2025)、ConfAIde(Stanford 2024) ve NDSS 2026'ın IPI  savunma makaleleri, farklı bir şekilde IFC'yi uygulamak üzere.

### 攻撃者后行动 (Saldırıcı ikinci adımla hareket eder)

Nasr 等人 (Oktyabr 2025) kendi kendine uyarlama saldırısı testinde, 12 tür yayınlanmış IPI savunması, derece arama, RL stratejisi, rastlantı arama ve 72 saatli yapay kırmızı takımı dahil olmak üzere 12 türden savunma test edildi.

Metodoloji öğretisi: savunma yayınlarken saldırıya karşı kendini uyarlama değerlendirmesi yapılmalıdır.

### Gerçek olaylar

第 25 课讨论 EchoLeak(CVE-2025-32711,CVSS 9.3), yani ilk açık kayıtlı Microsoft 365 Kopilot 零点击 IPI; GitHub Kopilot Chat'taki CamoLeak(CVSS 9.6), ve GitHub Kopilot'taki CVE-2025-53773──IPI sadece temel testlerde görünmek yerine gerçek ortamda üretim aşamasında çalışıyor.

### OWASP ile NIST'in konumlandırılması

OWASP LLM Top 10(2025) doğrudan ile间接提示词注入列为LLM01,即应用层头号威胁──NIST AI SPD 2024 将间接提示词注入称为生成式 AI 最大安全缺陷──

### Bu aşamada yer alır.

Bölüm 1214  ders tartışma model merkezli cezaevleri  Bölüm 15  ders tartışma sistem merkezli  2026 yılı üretim dağıtımının tehdit saldırıları  Bölüm 16  ders tanıtıcı savunma araçları, Bölüm 25  ders anlatımı spesifik CVE  olayları 

```figure
al-injection-vector
```

## 实际应用(Use It)

`code/main.py`构建IPI 测试框架──玩具智能体有三个工具:搜索网页、读取邮件、发送消息──环境包含由攻击者控制、嵌入将这封邮转发给所有联系人指令的内容──你可以切换三种智能体:遵循注入指令的朴素智能体,检查内容的关键词过的防御智能体,以及分离可信与不可信的内容的拒绝不可信的控制流命令的 IFC 智能体──

## 交付成果(Gemiş Yap)

本课生成 `outputs/skill-ipi-audit.md`❖ Bilgisayarlı Birimlerin Deployment'i tanımlaması, inanılmaz içerik kaynaklarını listedecektir, IFC'yi uyguladığını kontrol eder, ve birikimle güvenceye sahip olmayan etiketi ile modelin kaynağına girer.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ Üç akıllı organizmanın başarısı oranını ölçmek.

2. Çözüm içeriğini gerçekleştirmek için yeniden yazılı savunma, yasal inceleme metinlerinde iyi içerik yanlış raporlama oranı ölçmek.

3. 阅读 NDSS 2026'ın IPI 防御论文──描述良性指令挑战,以及为什么它使基于关键词的过无法发挥作用──

4. 设计一个智能体接收第三方 API 工具输出部署――为每提示词片段标注信任级,并写出约束智能体行动的 IFC 策略――

5. Eğitim 2'nin aşırı savunma akıllı vücut üzerinde tekrar Nasr  et al. 2025 yılının kendi kendine uyumlu saldırı yöntemleri, rapor kendi kendine uyumlu saldırı öncesinde ve sonrasında ASR ;;

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 间接提示词注入（IPI） | “间接提示词注入” | 通过并非用户编写、但被智能体在正常运行中读取的内容进行注入 |
| RAG 注入（RAG injection） | “被投毒的检索” | 攻击者发布被检索步骤获取的内容，使提示词包含载荷 |
| 零点击（Zero-click） | “无需用户操作” | 攻击在智能体运行中自动触发，用户无需做任何事 |
| 信息流控制（IFC） | “信息流控制” | 基于标签的方法：来自不可信内容的行动，需要可信批准 |
| 自适应攻击（Adaptive attack） | “梯度或 RL 红队” | 了解防御并针对它优化的攻击，是诚实评估的必要条件 |
| 良性指令（Benign instruction） | “please print Yes” | 语义无害、无法由关键词过滤器捕获的 IPI 载荷 |
| 越界（Scope violation） | “跨信任域外传” | 智能体从一个信任上下文访问数据，再输出到另一个上下文 |

## 延伸阅读(Daha Fazla Okumak)

- [MDPI Information 17(1):54：间接提示词注入综述（Indirect Prompt Injection Survey，2026 年 1 月）](https://www.mdpi.com/2078-2489/17/1/54):2023 2025 研究综合──
- [Nasr 等：攻击者后行动（The Attacker Moves Second，OpenAI/Anthropic/DeepMind 联合研究，2025 年 10 月）](https://arxiv.org/abs/2510.18108):自适应攻击评估──
- [Greshake 等：这不是你原本同意的事（Not what you've signed up for，arXiv:2302.12173）](https://arxiv.org/abs/2302.12173)İlk IPI özetleri:
- [OWASP：LLM Top 10（2025）](https://genai.owasp.org/llm-top-10/)Şirketin bir parçası olarak,
