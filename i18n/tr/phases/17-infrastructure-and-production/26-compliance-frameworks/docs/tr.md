# 合规:SOC 2、HIPAA、GDPR、PCI-DSS、EU AI Act、ISO 42001(Uyumlulık  SOC 2, HIPAA, GDPR, PCI-DSS, EU AI Act, ISO 42001)

> Çok çerçeve kapsamı 2026 yılında işletme işlemlerinin temel kapısıdır.**欧盟人工智能法案（EU AI Act）**2024'ten itibaren, çoğu yüksek riskli sistem yükümlülüğünün 15M € veya küresel yıllık işletme hacminin% 3'ü ile karşılanması için en yüksek ceza 2026'ın 2 Ağustos'unda uygulanmalıdır.**科罗拉多州人工智能法案（Colorado AI Act）**2026 yılının 30 Haziran'ında yürürlüğe giren SB25B-004'in 2026 yılının 2 ayında bir gecikme tarihi belirlenmesi; yüksek risk sisteminin etkileri değerlendirildiği ve AI kararlarına şikayet etme hakkı verildiği belirtilmiştir.**SOC 2 Type II**B2B AI'nin gerçek bir gereksinimidir; Finans teknolojisi, Tip I'nin yerine Tip II'nin gereksinimidir.**GDPR**Kayıtlı en büyük AI özel cezaları: Hollanda veri koruma kuruluşu tarafından 2024 Eylül'de Clearview AI'ye karşı 30.5 milyon Euro; İtalya Garante tarafından 2024 Eylül'de OpenAI'ye karşı 15 milyon Euro, ardından 2026 Mart'ta davasında iptal edilmiştir.**HIPAA**适用于医疗:没有BAA,不能将PHI 发送给外部AI服务──**PCI-DSS**AI interaksyon katmanının yapılandırma ve sözleşme gereksinimleri otomatik olarak elde edilmez.**ISO 42001**Bu, yeni gelişmiş AI 治理標準, ISO 27001 ile birlikte bir gün daha fazla satın alma gereksinimleri oluşturmaktadır. Reference合规概况:OpenAI 维持 SOC 2 Type 2、ISO/IEC 27001:2022、ISO/IEC 27701:2019、GDPR/CCPA/HIPAA(BAA) /FERPA, yanı sıra ChatGPT 支付组件 (PCI-DSS) kapsamlı olan PCI-DSS.

**Type:** Learn
**Languages:** （Python 可选；合规依靠策略与流程，而非代码）, TypeScript
**Prerequisites:** 阶段 17 · 25（安全），阶段 17 · 13（可观测性）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 2026 yılında LLM ürünleriyle ilgili yedi çerçeve listesi oluşturulur ve her çerçeve müşteri topluluğuna karşı karşıya olacaktır.
- 引用 EU AI Act 执行时间线:2024年8月生效,2026年8月执行高风险要求;说明两档罚款上限:高风险义务 €15M / 3%,禁止性实践 €35M / 7%──
- PII'nin neden neden açıklanmadığını açıklamak, GDPR'nin savunulabilir düzenini karşılamak için neden açıklanmadığını ve bu standartın gerçekte hassas olduğunu belirtti.
- 描述跨框架控制映射,例如访问控制对应 ISO 27001 A.5.15-5.18 + GDPR 32 + HIPAA §164.312 (a) 

## 问题(Problem)

企业客户采购要求 SOC 2 Type II、GDPR、HIPAA BAA、ISO 27001 和EU AI Act 合规声明──你的团队只有SOC 2 Type I,距离Type II还有六个月,连GDPR 第30条记录都没开始准备──

Çok çerçeve kapsamı sadece LLM'nin tek sorunları değil, kurumsal SaaS'in sorunlarıdır.

## 概念(Konsep)

### 七个框架 (Yedi çerçeve)

| 框架 | 范围 | LLM 特有要求 |
|-----------|-------|--------------------------|
| SOC 2 Type II | B2B SaaS 基准 | 对持续运行 6–12 个月的流程控制进行审计 |
| HIPAA | 美国医疗 | 必须有 BAA；未签署协议时，PHI 不能离开基础设施 |
| GDPR | 欧盟用户 | 实时 PII 脱敏、数据主体权利、第 30 条记录 |
| PCI-DSS | 支付数据 | 涉及支付的 AI 需要配置与合同 |
| EU AI Act | 服务欧盟用户 | 风险分级；高风险系统需合格评定、文档、日志 |
| Colorado AI Act | 服务科罗拉多州居民 | 影响评估、申诉权 |
| ISO 42001 | AI 治理 | 新兴标准，与 ISO 27001 配套 |

### AB AI Yasası 时间线(AB AI Yasası zaman çizelgesi)

- 2024 yıl 8 月 1 日:生效──
- 2025 yıl 2 月 2 日: Executiv prohibi性 AI 实践规则──
- 2026 yıl 8 月 2 日: Execution高风险系统要求,包括合格评定、文档、日志。
- 2027 yıl 8 月: koordinasyon yasası için uygulanmaktadır.

风险等级为不可接受 (禁止) ✓高风险 (合格评定与日志) ✓有限风险 (透明度) ✓最低风险 (透明度) ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓

罰款 (第 99 条): yüksek riskli sistem yükümlülükleri ihlal, en fazla 15M € veya küresel yıllık işletme hacminin % 3 (第 99 条); yasaklı AI uygulama ihlal, en fazla 35M € veya 7% (第 99 条);

### GDPR:实时脱敏是标准(GDPR  Gerçek zamanlı düzenleme standarttır)

Gereksiz çözümü, yani LLM'nin veriyi görmesi ve PII'den çekilmesi için savunulabilir bir düzenleme oluşturamadığı için, model veriyle temas kurmuştur.

- LLM 调用前实体识别进行──
- Birliği yapma yöntemleri
- 仅存脱敏提示词,以及用户同意主动选择保留的原文──

Geçmişte uygulanmış: Hollanda veri koruma kuruluşu, Clearview AI'ye 2024 Eylül'de 30,5 milyon € ceza, şimdiye kadar kaydedilen en büyük AI uzmanlığı GDPR cezası; İtalya Garante, OpenAI'ye 2024 Eylül'de 15 milyon € cezası, en büyük LLM uzmanlığı cezası, ancak 2026 Eylül'de başvuruda iptal edildi, karar daha da incelenmekte.

### HIPAA:BAA 不是可选项(HIPAA  BAA seçmeli değil)

没有签署业务伙伴协议(Business Associate Agreement),就不能将PHI 发送给外部AI服务──三家超大规模云的LLM 平台 Bedrock、Azure OpenAI、Vertex 都提供BAA──OpenAI直连API 和人类直连API也提供BAA──发送PHI 前必须确认──

### SOC 2 Tip II さんの要求(SOC 2 Tip II)

Tip I: kontrol tasarlanmış ve dosya oluşturulmuştur.
Tip II: kontrol 6 12 个月内有效运行.

2026 yıl B2B 采购默认要求 II. Tip I 起点, II. Tip 才是门──

常见审计关注点包括访问日志(谁看到了什么) 、变更管理(如何部署) 、季度风险评估,以及事件响应是否经过测试──阶段 17 · 25 的人看到了什么) 、变更管理(如何部署) 、季度风险评估,以及事件响应是否经过测试──阶段 17 · 25 的审计日志的直接复用──

### 跨框架映射(Kross-framework haritası)

Bir ziyaret kontrol stratejisi birden fazla kontrol çerçevesini karşılayabilir:

| 控制 | 框架 |
|---------|-----------|
| 访问日志 | ISO 27001 A.5.15-5.18、GDPR Art. 32、HIPAA §164.312(a) |
| 变更管理 | ISO 27001 A.8.32、PCI DSS Req. 6、HIPAA 泄露通知范围 |
| 传输中加密 | ISO 27001 A.8.24、GDPR Art. 32、HIPAA §164.312(e) |
| 密钥管理 | ISO 27001 A.8.19、PCI DSS Req. 8、SOC 2 CC6.1 |

Drata,Vanta,Secureframe, etc. Konformasyon araçları otomatik olarak haritalama tamamlayabilir.

### ISO 42001: 新兴标准(ISO 42001  ortaya çıkıyor)

2023 yılının sonunda yayınlanan ISO 27001 ile birlikte giderek daha yaygın bir satın alma gereksinimine dönüştü.

### OpenAI'nin referanslı konuları

OpenAI  SOC 2 Tipi 2 ISO/IEC 27001:2022 ISO/IEC 27701:2019 GDPR/CCPA/HIPAA(BAA) /FERPA, yanı sıra ChatGPT 支付组件leri kapsayan PCI-DSS  Bu büyük oranda 2026 yılı için işletme pazarının temel girişidir.

### 应记住的数字(Hatırlamalısın numaralar)

- AB AI Yasası 罚款:高风险义务最高15M € / 3%(Maddesi 99(4)); prohib性实践最高35M € / 7%(Maddesi 99(3))
- AB AI Yasası 高风险要求执行:2026 年 8 月 2 日──
- Kayıtlı en büyük AI 专项 GDPR 罚款:Clearview AI,€30.5M, Hollanda veri koruma kurumu,2024年9月―
- Maksimum LLM 专项 GDPR 罚款:OpenAI,€15M,Italy Garante,2024年 12月;2026年 3月上诉撤销──
- SOC 2 Tip II 时间窗口:控制运行 612 个月。
- Colorado AI Yasası 生效日期:2026年 6 月 30 日, SB25B-004 tarafından 2026 yıl 2 月推迟〜

```figure
i4-control-matrix
```

## 动手使用(Yap)

`code/main.py`Python'un uygulanması için bir kontrol oluşturmak için bir çerçeve oluşturmak için:

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-compliance-matrix.md` Müşteriler ve bölgeler üzerine kurulu, gerekli çerçeve ve kontrol belirlenir.

## 练习(Eğitimler)

1. 首个企业客户要求 SOC 2 Type II, HIPAA BAA 和 EU AI Act 声明── WIN交易所所需的最低可行合规安排是什么?
2. AB AI Yasası'na göre üç varsayımlı LLM ürün sınıfına ilişkin risk dereceleri yüksek risklere girdikten sonra hangi değişikliklerin gerekliliği var?
3. Bu nedenle, bir HİP'yi BAA'nın sağlayıcılarına göndermek için bir HİP'yi göndermek gerekir.
4. 论证 ISO 42001 için orta tipi pazar AI 供应商 için, 2026 yılında gerekli mi?
5. Bu, bir süre önce yapılan bir çalışma ile ilgili olarak belirtilmiştir.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| SOC 2 Type II | “经审计的控制” | 控制运行 6–12 个月，并经独立鉴证 |
| HIPAA BAA | “医疗合同” | 业务伙伴协议，处理 PHI 所必需 |
| GDPR | “欧盟隐私” | 实时 PII 脱敏是 2026 年可辩护的标准 |
| EU AI Act | “欧盟 AI 规则” | 2026 年 8 月执行高风险要求；高风险义务 €15M / 3%，禁止性实践 €35M / 7% |
| Colorado AI Act | “美国州级 AI 法” | 2026 年 6 月 30 日生效，由 SB25B-004 推迟，要求影响评估 |
| ISO 42001 | “AI 治理” | AI 风险与透明度的新兴框架 |
| ISO 27001 | “安全 ISMS” | 信息安全管理体系基准 |
| 合格评定（Conformity assessment） | “欧盟 AI 文档包” | 高风险要求：文档、测试、日志 |
| 跨框架映射（Cross-framework mapping） | “一项控制，多个框架” | 一项策略满足多个框架控制 |

## 延伸阅读(Daha Fazla Okumak)

- [OpenAI 安全与隐私](https://openai.com/security-and-privacy/): referir合规概况。
- [GuardionAI：2026 年 LLM 合规，ISO 42001、EU AI Act、SOC 2、GDPR](https://guardion.ai/blog/llm-compliance-guide-iso-42001-eu-ai-act-soc2-gdpr-2026)
- [Dsalta：2026 年 SOC 2 Type 2 审计指南，10 项 AI 控制](https://www.dsalta.com/resources/ai-compliance/soc-2-type-2-audit-guide-2026-10-ai-powered-controls-every-saas-team-needs)
- [EU AI Act 官方文本](https://eur-lex.europa.eu/eli/reg/2024/1689/oj)Bir elden kaynaklı.
- [Colorado AI Act 法案文本](https://leg.colorado.gov/bills/sb24-205)Bir elden kaynaklı.
- [ISO/IEC 42001:2023](https://www.iso.org/standard/81230.html):AI 管理体系标准。
