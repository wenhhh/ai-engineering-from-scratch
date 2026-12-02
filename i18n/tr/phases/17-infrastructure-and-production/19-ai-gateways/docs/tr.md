# AI 网关(AI Gateways):LiteLLM、Portkey、Kong AI Gateway、Bifrost

> 网关, uygulama ve model sağlayıcıları arasında yer alır.**LiteLLM**MIT lisanslı açık kaynak yazılımları kullanıyor, 100'den fazla sağlayıcıyı destekliyor, OpenAI'yi kabul ediyor, ancak yaklaşık 2000 RPS'de bir hata oluştu, açık tabanlı depo 8 GB'ye kadar, ve bir bağlantı bozukluğu oluştu; Python için en uygun 、 500 RPS'ten azı geliştirme ve orijinal durumlar oluştu.**Portkey**定位为控制平面,提供防护、PII 脱敏、越狱检查和审计轨迹;2026年3月 Apache 2.0 开源,延迟开销为2040ms,生产档位为每月 $49。**Kong AI Gateway** 基于 Kong Gateway，Kong 自身在相同 12 个 CPU 上的基准表明，它比 Portkey 快 228%，比 LiteLLM 快 859%；价格为每模型每月 $100,Plus 档位最多支持 5模型;已使用的 Kong'ın işletmelerine uygundur.**Bifrost**(Maxim AI) Support configurable back avoid of otomatik yeniden deneme,OpenAI  geri dönmek 429 时可以回归到人类――**Cloudflare / Vercel AI Gateway**Bu, temel ağırlıklı denemeyi sağlayan bir taşımacılık ürünüdür. Veriler, kendiliğinden taşımacılık yapılması için gerekli olan bir karar vermektedir.

**Type:** Learn
**Languages:** Python（标准库，简化的网关路由模拟器）
**Prerequisites:** 阶段 17 · 01（托管 LLM 平台），阶段 17 · 16（模型路由）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 列出七个网关核心功能:路由、回退、重试、限流、密钥、可观测性和防护──
- 2026 yılında LiteLLM,Portkey,Kong AI,Bifrost ve büyüklüğü ve kullanım sahnesine karşı karşıya gelecek.
- 引用 Kong 基准:相比Portkey 快 228%,相比LiteLLM 快 859%,并解释为什么这对500 RPS'den fazla olan olaylar için önemlidir。
- Veriler ve çalışma bütçeleri ile ilgili olarak, kendiliğinden ve sorumlulukla ilgili seçim yapılır.

## 问题(Problem)

Bu nedenle, bu ürünler, farklı ürünler, farklı ürünler ve farklı ürünler üretmektedir.

Uygulama seviyesinde bu yetenekleri tekrar tekrar gerçekleştirmek, her hizmetin her sağlayıcıyla 合 olmasına izin verir. 网关层将其集中到一个进程,通过一个API (通常兼容的OpenAI) 通过不同提供商发送请求.

## 概念(Konsep)

### 七项核心功能 (Yedi temel özellik)

1. **提供商路由（provider routing）**OpenAI, Antropik, Gemini, Öz-Tümümüm Modelleri ve diğerleri aynı API'nin arkasında yerleştirilecektir.
2. **回退（fallback）**429 ̊5xx veya质量失败时,换一个目标重试――
3. **重试（retries）**: indeks geri kaç,并限制尝试次数──
4. **限流（rate limits）**: kiracıya göre, anahtar ve model sınırlı trafik
5. **密钥引用（secret references）**Şirketin sigorta kayıtlarından alınan sertifikalar:
6. **可观测性（observability）**:OTel + GenAI 属性(阶段 17 · 13) + 成本归因──
7. **防护（guardrails）**:PII 脱敏、越狱检测、允许主题过──

### LiteLLM:MIT 开源, Python kullan  MIT OSS, Python)

- 支持100多供应商,兼容 OpenAI,提供路由器配置、回归和基本可观测性──
- Kong'da 2000 RPS'de bir yanık oluştu; 8 GB'lık bir bellek, sürekli yük altında bir sınıf yanık oluştu.
- Python'a en uygun uygulama, 500 RPS'den az bir sahne, geliştirme veya ön yayınlama, ve deneysel yollar.
- Ücret: $0 açık kaynak versiyonu;

### Portkey: kontrol平面定位(Portkey  kontrol düzleminin konumlandırılması)

- 2026 yılının 3 ayı başlamasından bu yana Apache 2.0 açık kaynaklı olarak, koruma, PII 脱敏、越狱检测和审计轨迹提供.
- Her istek 20~40 ms için gecikti.
- Veri koruma ve SLA'nın üretim fiyatı ayda 49 dolar.
- En uygun, koruma ve gözlemleyici olarak denetim sektörüne yönelik birleştirme ihtiyacı.

### Kong AI Gateway:面向规模化(Kong AI Gateway  ölçek oyunu)

- Kong Gateway'e dayalı, sonrakiler olgun API 网关产品, lua + OpenResty kullanımıdır.
- Kong kendi başına 12 CPU'nun üzerinde bir basınç gösterdi, Portkey 快 228%, LiteLLM 快 859% 👍
- 定价为每模型每月100$,Plus档位最多5个模型──
- En uygun olan Kong'u kullanmış ve 1000 RPS'den fazla olan ve satın alma izni almaya hazır olan ekiplerdir.

### Bifrost ((Maxim AI)

- 支持自动重试和可配置退避──
- OpenAI 返回 429 时回归到人类,是典型配置方案──
- Yeni ticari ürünler

### 托管边缘网关(Cloudflare AI Gateway / Vercel AI Gateway)

- 托管,无需运维,提供基本重试和可观测性──
- En uygun Cloudflare/Vercel'de hizmet sunmak için JavaScript uygulaması.
- Kong/Portkey'de koruma ve sınırlı akım kapasitesi arasında sınırlamalar vardır.

### 自托管与托管(Özle konutlanan vs yönetilen)

Veriler kararlı bir şekilde kalmıştır. Sağlık ve finans genellikle LiteLLM gibi kendi kendine yönetim seçimini tercih eder. Portkey gibi açık kaynaklı bir sürüm veya Kong gibi tüketim ürünleri genellikle Cloudflare AI Gateway gibi bir yönetim seçimi tercih eder.

### 延迟预算 (Gecikme bütçesi)

- LiteLLM: tipik açık satış 515ms
- Portkey: 20~40 ms.
- Kong: Açık satış 38ms
- Cloudflare/Vercel: Kapatma 1  3ms,                                                                                                                                                                                                                                                       

网关延迟直接叠加到首词元延迟(TTFT) ・・・若 SLA 要求 TTFT P99 <100ms,选择 Kong 或 Cloudflare;若 P99 <500ms,则任一种都可以──

### 限流语义很重要 (samantik konuları)

简单令牌桶(token-bucket) orta ölçek için uygundur.

### 网关、可观测性与路由可以组合(Gateway + gözlemsellik + yönlendirme oluşturun)

阶段 17 · 13(可观测性) 、16(模型路由) 及 19(网关) üretim ortamında aynı katmanlara aittir.

### 应记住的数字(Hatırlamalısın numaralar)

- LiteLLM: 2000 RPS 时出现故障,内存占占占用8 GB──
- Portkey: 2040ms; 2026 yılından itibaren Apache 2.0 kullanmaya başlandı.
- Kong: Portkey'e göre 快 228%, LiteLLM'e göre 快 859%
- Kong 定价: Her model ayda 100 dolar, Artı 档位 maksimum 5 个──
- Cloudflare/Vercel: 边缘开销 13ms

```figure
mx-gateway-fallback
```

## 动手使用(Yap)

`code/main.py`429/5xx  hata sırasında, simülasyon 3 sağlayıcıların internet bağlantı yolları ve geri dönüş, rapor gecikmesi、 tekrar deneme oranı ve geri dönüş oranı

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-gateway-picker.md`◊ Ölçü, koşullar, şartlar ve geç bütçe seçimleri ile ilgili olarak.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`, Configuration OpenAI→Anthropic→自托管的回退链──provider error rate 5% ,预期命中率是多少?
2. SLA'nın TTFT P99 <320ms gerektirdiği, modelin kendisinin P99'da gerçekte geç kalması 300ms'e ulaştı.
3. 医疗客户要求自托管、PII 脱敏和审计──选择 Portkey 开源版或 Kong──
4. LiteLLM ile Kong karşılaştırın: Ekip ne kadar RPS'ye ulaşmalı?
5. Birçok kiracı için SaaS  tasarımı sınırlı akış stratejisi, ücretsiz arşiv, deneme arşiv ve ödeme arşivleri dahil olmak üzere.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 网关（Gateway） | “API 代理” | 位于应用和提供商之间的进程 |
| LiteLLM | “MIT 许可的那个” | Python 开源产品，支持 100 多家提供商，2K RPS 时出现故障 |
| Portkey | “防护网关” | 控制平面与可观测性，Apache 2.0 |
| Kong AI Gateway | “适合大规模的那个” | 基于 Kong Gateway，在基准中领先 |
| Bifrost | “Maxim 的网关” | 重试及 Anthropic 回退方案 |
| Cloudflare AI Gateway | “边缘托管” | 部署在边缘的托管网关，无需运维 |
| PII 脱敏（PII redaction） | “数据清洗” | 发给模型前，用正则表达式与命名实体识别（NER）遮蔽信息 |
| 越狱检测（Jailbreak detection） | “提示词注入防护” | 对用户输入运行分类器 |
| 审计轨迹（Audit trail） | “合规日志” | 每次 LLM 调用的不可变记录 |
| 令牌桶（Token-bucket） | “简单限流” | 通过补充令牌控制速率 |
| 滑动窗口（Sliding-window） | “精确限流” | 基于时间窗口的限流器，公平性更好 |

## 延伸阅读(Daha Fazla Okumak)

- [Kong AI Gateway 基准测试](https://konghq.com/blog/engineering/ai-gateway-benchmark-kong-ai-gateway-portkey-litellm)
- [TrueFoundry：2026 年 AI 网关对比](https://www.truefoundry.com/blog/a-definitive-guide-to-ai-gateways-in-2026-competitive-landscape-comparison)
- [Techsy：2026 年主流 LLM 网关工具](https://techsy.io/en/blog/best-llm-gateway-tools)
- [LiteLLM 的 GitHub 仓库](https://github.com/BerriAI/litellm)
- [Portkey 的 GitHub 仓库](https://github.com/Portkey-AI/gateway)
- [Kong AI Gateway 文档](https://docs.konghq.com/gateway/latest/ai-gateway/)
