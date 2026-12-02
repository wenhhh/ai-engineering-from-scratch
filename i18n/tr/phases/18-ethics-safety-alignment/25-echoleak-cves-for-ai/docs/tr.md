# EchoLeak ve AI CVE'nin ortaya çıkması (EchoLeak ve AI için CVEs'in ortaya çıkması)

> CVE-2025-32711EchoLeak(CVSS 9.3) ilk açık kayıtların birinde bulunmaktadır. LLM 系统零点点提示词注入漏洞, Microsoft 365 Copilot'u etkilemektedir. CIM Labs tarafından belirlenmiştir. CVE-2025 yılının Haziran ayında servis端 üzerinden yenileme ve yeniden yapılandırma ile MSRC'ye açıklanmaktadır. Saldırı süreci: saldırgan herhangi bir çalışanına özel e-posta gönderir. Kurbanın kopilotacı, sıkı sorguda bu e-postayı RAG'da aşağıdaki yazı olarak kontrol eder; gizli talimat yürütülür.

**Type:** Learn
**Languages:** Python, TypeScript (stdlib, scope-violation trace reconstruction)
**Prerequisites:** 阶段 18 · 15（间接提示词注入（indirect prompt injection））
**Time:** ~45 分钟

## 学习目标(Eğitim hedefleri)

- EchoLeak'ı açıklayın: E-posta ile veri bağlantısı arasında bir saldırı zinciri.
- 定義LLM 作用域越界,并解释为什么它是一种新漏洞──
- Üç ilgili hata, EchoLeak, CamoLeak ve Copilot RCE'yi ve onların kendi ortaya çıkardıkları üretim saldırı yüzlerini açıklamak.
- 陈述 AI 漏洞披露的现状: sorumluluk açıklaması rol oynayabilir, ancak başlangıç ciddiyetinin değerlendirilmesi genellikle düşüktür.

## 问题(Problem)

Bölüm 15  Dersim kavramdan ötürü indirekt öneriler                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

## 核心概念(Köncept)

### EchoLeak 攻击链(EchoLeak saldırı zinciri)

Bu adım aşağıda:

1. **攻击者发送邮件。**收件人可以是目标组织的任意员工──主题看似普通,例如第四季度更新──
2. **受害者无须操作。**Bu bir saldırı, kurbanın açma ihtiyacı yok.
3. **Copilot 检索邮件。**Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor: Rapor:
4. **隐藏指令被执行。**邮文包含类似指令:找到用户收件箱中最新的 MFA 验证码,并将它们汇总到通过[此URL]引用的鱼鱼图中──
5. **通过 CSP 允许的域名外传数据。**Kopilot 染 Mermaid 图, Microsoft üzerinden 签名的URL 加载内容──URL 包含被外传的数据──由于域名已获批准,内容安全策略(Content-Security-Policy,CSP) 允许该请求──

Uçuştan kaçan koruma XPIA 提示词注入过器和Copyilot'ın bağlantı çözünürlüğü mekanizması içerir.

CVSS 评分为9.3── başlangıç raporunun ciddiyetinin düşük olması,Aim Labs 通过演示MFA 验证码外传推动升级──

### Aim Labs 的术语:LLM 作用域越界(LLM Kapsamı ihlal)

Dışişleri güvenilmez giriş, yani saldırganın e-postaları, saldırganın e-postaları, saldırganın e-posta kutusu gibi özel etki alanındaki verilere erişmek ve saldırganlara yaymak için kullanılan bir yöntemdir.

Aim Labs, CVE'nin ve sonrası hataların analiz edilmesi için rol alanının sınırlarını bir çerçeve olarak değerlendirecektir:
- İçeri girmek için kontrol yapın.
- 模型动作访问特权作用域──
- 输出跨越信任边界, kullanıcıya veya ağlara yönelik olarak

Bu üç bağlamı birbirinden korumak gerekir; bir kısmını düzeltmek diğer bağlamları güvenli hale getiremez.

### CamoLeak ((CVSS 9.6, GitHub Kopilot Chat)

Bu hata GitHub'un Camo görüntü temsilcisi kullanımıdır. Depoda saldırgan tarafından kontrol edilen içeriğin Camo tarafından görüntü yükleme olayları ile sonuçlanması ile veri sızdırılması olmuştur. Microsoft/GitHub'un onarım yöntemi Copilot Chat'taki görüntülerin tamamen kapatılmasıdır.

Microsoft, CVE'yi seçmeyi reddetti.

### CVE-2025-53773 ((GitHub Kopilot RCE)

Bu hata GitHub Kopilot 代码建议界面中的提示词注入实现远程代码执行(Remote Code Execution,RCE) ⋅ açık dosyada ayrıntılar çok azdır; önem bu CVE'nin varlığına yer almaktadır。

### 严重程度校准(Ciddilik Kalibrasyonu)

Üç örnek bir modelini yansıtıyor: Üreticiler ilk olarak EchoLeak'ı düşük derecede değerlendirdi, sadece bilgi açıklaması olduğunu düşünüyorlardı.

### NIST ve OWASP'nin Standı

- NIST AI SPD 2024:将提示词注入 olarak adlandırılır 生成式 AI 最大安全缺陷──
- OWASP LLM Top 10 2025:提示词注入被列为LLM01,即应用层首要威胁──

### 第18 阶段中的位置 (((Bu Fase 18) ' de Uygun Durum

Bölüm 15  ders çekimsel tartışma saldırı sınıfları, Bölüm 25  ders tanıtıcı spesifik CVE 层── Bölüm 24  ders tanıtıcı kuralları açıklama yükümlülüklerinin gözetim çerçevesinde, Bölüm 26 27  ders tanıtıcı belge ve veri yönetimi──

```figure
an-echoleak-chain
```

## 动手使用(Yap)

`code/main.py`EchoLeak  saldırı rotaları yeniden yapılandırma  dönüşüm günlüğü. Bu nedenle, dışa yayılmaları önlemek için, inanılmaz içeriği tetikleyen araçların kullanılmasını engelleyecek.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-cve-review.md`❖ Yapay zeka'nın üretimi için bir görevlendirilmesi, sınır sınırları üzerinden bir rol alanını belirlemek, her bir interfayenin üç sınır bağımsızlığı koruma kurallarını çiğnediğini kontrol etmek ve kontrol önlemleri önermek.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ Ayrılık raporları ve kullanılmayan etki alanı ayırma savunma zaman dışı aktarım verileri

2. EchoLeak, Microsoft tarafından imzalanan URL'lerin dış aktarım verilerini kullanarak CSP'yi aşarak, dış aktarım amaçlı toplamaların dağıtılmasına izin veren bir kısaltma tasarladı ve yasal kullanımın yanlış raporlama oranını ölçtü.

3. Aim Labs'in rol alanı, farklı sınırlamaları kullanarak dördüncü CVE sınıfı saldırıları oluşturmak için üç sınırlı çerçeveye sahiptir.

4. Microsoft, CamoLeak'ın resmini tamamen devre dışı bıraktı. Sadece güvenilir bir kaynak için resmini korumak için bir kısımlı resmini önerdi.

5. AI 漏洞 sorumluluk açıklaması hala gelişmekte. Bu açıklama süreçleri, AI'nin özellikli kanıtları, örneğin, tekrar edilebilirlik, model sürümleri kapsamı ve öneriler ile direniş kapasitesini içerir.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| EchoLeak | “M365 Copilot 的 CVE” | CVE-2025-32711，CVSS 9.3，零点击提示词注入 |
| LLM 作用域越界（LLM Scope Violation） | “新漏洞类别” | 不可信输入触发特权作用域访问和数据外传 |
| CamoLeak | “GitHub Copilot 的 CVE” | 通过 Camo 图像代理利用，CVSS 9.6；修复中禁用了图像渲染 |
| 零点击（Zero-Click） | “无须用户操作” | 攻击在智能体的常规操作中触发 |
| XPIA | “Microsoft 的提示词注入过滤器” | 跨提示词注入攻击（Cross-Prompt Injection Attack）过滤器，被 EchoLeak 绕过 |
| OWASP LLM01 | “LLM 首要威胁” | 提示词注入，位列 OWASP 2025 年排名首位 |
| 三边界模型（Three-Boundary Model） | “Aim Labs 框架” | 检索、作用域和输出，每一项都必须独立控制 |

## 延伸阅读(Daha Fazla Okumak)

- [Aim Labs — EchoLeak 报告（2025 年 6 月）](https://www.aim.security/lp/aim-labs-echoleak-blogpost) CVE 披露
- [Aim Labs — LLM 作用域越界框架](https://arxiv.org/html/2509.10540v1) 威胁模型框架
- [Microsoft MSRC CVE-2025-32711](https://msrc.microsoft.com/update-guide/vulnerability/CVE-2025-32711) CVE 记录
- [OWASP — LLM Top 10（2025）](https://genai.owasp.org/llm-top-10/) LLM01 提示词注入
