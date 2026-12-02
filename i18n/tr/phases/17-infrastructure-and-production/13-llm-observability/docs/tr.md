# LLM 可观测性技术选型(LLM Gözlem Güçlülik Satır Seçimi)

> 2026 yılı可观测性(Observability) Market segmentation in two categories── Development Platform LangSmith、Langfuse、Comet Opik monitoring and evaluation、提示词管理、会话回放打包;网关/埋点工具 Helicone、SigNoz、OpenLLMetry、Phoenix 专注遥测──Langfuse 核心 MIT 许可,开源平衡较好,云端每月免费 50K 事件──Phoenix 原生支持OpenTelemetry,Elastic License 2.0,可适合漂移/RAG视,不持久化后端──Arize AX 通过零拷贝 Iceberg/Parket 集成, 分别便宜化测量性追踪生产100倍──LkeySmith/Czech Czech Czech 网关费率,基于软件/Language Czech Czech Czech Czech Czech Czech Czech Czech Czech Czech Czech Czech C Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin  Latin

**Type:** Learn
**Languages:** Python (标准库，简化追踪采样模拟器)
**Prerequisites:** 阶段 17 · 08（推理指标，Inference Metrics）、阶段 14（智能体工程，Agent Engineering）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 区分捆绑评估、提示词、会话的开发平台, 区分捆绑评估、提示词、会话的开发平台, 区分捆绑评估、提示词、会话的开发平台, 区分捆绑评估、提示词、会话的开发平台, 与仅提供追踪和标标的网关/遥测工具──
- Langfuse, LangSmith, Phoenix, Arize AX, Helicone, Opik,
-  açıklama nasıl OpenTelemetry  连接网关工具与独立评估平台──
- 指出2026 yıl 零拷贝与一体化数据摄取,差距约100倍──

## 问题背景 (Problem)

Yaratıcılar, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre, bir süre sonra, bir süre, bir süre, bir süre sonra, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre,

它们解决并非相同的问题──LangSmith 回答 This time LangGraph 运行为什么失败,Phoenix 回答RAG 流水线是否漂移,Helicone 回答哪个应用在大量消耗词元,Langfuse 回答能否全部自托管──工具和受众各不相同──

选型看四个维度:技术(LangChain、原始 SDK、多服务商) 许可接受范围((MIT 、接受Elastic、商业也可以) 预算(免费、$100/月、$1000/月), ayrıca kendiliğinden yönetim gereksinimleri (doğrusu, seçilebilir, gerekmez)

## 核心概念(Köncept)

### 两类工具(İki kategori)

**开发平台（Development platforms）**Bu nedenle, bu yeni önerilerle ilgili bir deney yapabilirsiniz. Bu deneylerde LangSmith, Langfuse, Comet Opik, LangSmith, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse, Langfuse,

**网关/遥测工具（Gateway/telemetry tools）**Bu nedenle, bu tür bir sistemle ilgili olarak, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için, bu sistemin kullanımı için kullanılabilir.

### Langfuse:开源平衡(Langfuse  OSS dengesi)

- 核心采用Apache / MIT 许可,可通过Docker自托管──
- 云端免费档每月50K 事件,团队付费档 29/月──
- 提供评估、提示词管理、追踪、数据集,对四个开发平台能力的合理覆盖――
- 优势场景: LangSmith sınıfı fonksiyonlara ihtiyaç duyulur, ancak kendi kendine yönetilmelidir veya açık kaynaklı izin tutmalıdır.

### Phoenix(Arize):遥测优先、OpenTelemetry 原生(Phoenix (Arize)  telemetry-first, OpenTelemetry-native)

- Elastik Lisans 2.0,自托管简单――
- 擅长 RAG 和漂移可视化,嵌入空间散点图等功能──
- Sürdürülebilir üretim sonrası tasarımı değil, esas olarak görülebilirlik geliştirmek için kullanılır.
- 优势场景:RAG 流水线开发、漂移调试,生产时搭配独立网关──

### Arize AX:规模化方案(Arize AX  ölçek oyunu)

- 商业产品,通过冰山/Parquet 零拷贝集成数据湖──
- 声称大规模下降Datadog 级一体化可观测性便宜约100倍──原理是追踪存入自己S3 上的Parquet,Arize 直接读取──
- 优势场景:每日 >10M 追踪,已有数据湖,需要LLM 专用仪表盘但不想支付 Datadog 价──

### LangSmith:LangChain/LangGraph  öncelikli

- 商业产品,$39/用户/月,只有企业能自托管──
- LangChain ve LangGraph'da 中属同类最佳; 没有两个时吸引力较低──
- 优势场景: ekip LangChain kullanmayı belirledi ve ödeme yapmaya hazırdı.

### Helicone: Based proxy of proxy's minimum viable)

- - Ben de .`OPENAI_API_BASE`改为 Helicone 代理,15-30 分钟完成配置──
- MIT  izin, aylık ücretsiz 100K Lütfen, ücret 20 / ay başlıyor
- 包含故障转移、缓存、速率限制,也充当网关──
- 智能体和多步骤追踪深度较弱──
- 优势场景:快速起步、单一技术应用,需要网关与可观测性一体化──

### Opik(Comet):开源开发平台(Opik (Comet)  OSS geliştirme platformu)

- Apache 2.0, tamamen açık kaynak.
- Langfuse gibi bir işlev,延续彗星体系──
- 优势场景: Comet'in ML 团队, aynı arayüzde LLM 可观测性 elde etmeyi istiyor.

### SigNoz:OpenTelemetry 优先的完整 APM(SigNoz  OpenTelemetry-first full APM)

- Apache 2.0, OpenTelemetry ile birlikte genel uygulama performans kontrolü (APM) ve LLM ile birlikte işleme yapmaktadır.
- 优势场景:统一服务与 LLM 调用可观测性──

### 连接层:OpenTelemetry 与 GenAI 语义约定(Kem: OpenTelemetry + GenAI semantik sözleşmeleri)

OpenTelemetry 2025 yılının sonunda GenAI'nin 语义约定'i yayınladı.`gen_ai.system`- Evet.`gen_ai.request.model`- Evet.`gen_ai.usage.input_tokens`❖ İstehlak Otel'in araçları birbirine uygulanabilir, oluşan üretim modeli:

1. Her LLM'de GenAI'nin belirlediği bir süreye uygun olarak eğitim verilir.
2. 路由到 Helicone / Portkey 网关,支持日常工作──
3. Aynı zamanda Phoenix / Langfuse'e gönderilmektedir.
4. 归档到冰山 数据湖,用 Arize AX 或 DuckDB 长期分析。

### 陷:在错误层埋点(Tuzak: yanlış katman üzerinde alet kullanmak)

Bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye dahil olmak üzere, bu çerçeveye taşınabilirlik ve taşınabilirlik sağlanmaktadır.

### 采样:不能保留全部内容(Mademleme  her şeyi tutamazsın)

Günlük > 1M Arama sırasında, tüm takip kalıcılığı maliyetinin LLM'yi 调用本身――regular采样: error 100%、高成本 100%、成功 5%──始终保留聚合值,为长尾问题保留原始数据──

### 应记住的数值 (Hatırlamalısın)

- Langfuse 免费云档:50K 事件/月。
- LangSmith: 39 $ / kullanıcı /月。
- Helicone 免费档:100K 请求/月。
- Arize AX: Skalalama zamanından daha kolay bir entegrasyon programı 100 katı.
- OpenTelemetry GenAI 2025 yılında yayınlanacak ve 2026 yılında yaygın olarak kabul edilecek.

```figure
i4-otel-glue
```

## 实际应用(Use It)

`code/main.py`模拟每日 1M 追踪在全量摄取、采样、采样加错保留策略下表现, rapor depolama maliyetleri ve kendi kayıplarındaki bilgileri──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-observability-stack.md`◊ Teknoloji 、 ölçek 、 bütçe ve izin stratejileri ile araç seçimi kitlesi ◊

## 练习(Eğitimler)

1. LangChain'in kullanımı için ekipler Langfuse ve Opik'te açık kaynaklı bir kontrolü ve kontrolü gerektirir.
2. Her gün 5M  Takip,Datadog  报价 $ 150K/月,计算Ariz AX 亏平衡点──
3. 设计组织规范中每次 LLM 调用必须包含的OpenTelemetry GenAI 属性集──
4. Phoenix 单独用于生产是否足够,何时不足?
5. Helicone 20 saniyelik satışa veriliyor. 300 saniyelik ücret alınabilir mi?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| OpenLLMetry | “LLM 的 OTel” | LLM 的开源 OpenTelemetry 埋点 |
| GenAI 语义约定（GenAI conventions） | “OTel 属性” | LLM 调用的标准 OTel 属性名 |
| LangSmith | “LangChain 可观测性” | 与 LangChain 生态整合的商业平台 |
| Langfuse | “开源 LangSmith” | MIT 开源，功能相似 |
| Phoenix | “Arize 开发工具” | OpenTelemetry 原生开发/评估平台 |
| Arize AX | “规模化可观测性” | 商业零拷贝 Iceberg/Parquet 可观测性 |
| Helicone | “代理可观测性” | 收集 LLM 遥测的 HTTP 代理，附带网关能力 |
| Opik | “Comet 的 LLM 工具” | Comet 的 Apache 2.0 开源开发平台 |
| 会话回放（Session replay） | “重新运行追踪” | 回放包含工具调用的完整智能体会话 |
| 评估（Eval） | “离线测试” | 在标注数据集运行候选模型或提示词 |

## 延伸阅读(Daha Fazla Okumak)

- [SigNoz：2026 年主要 LLM 可观测性工具](https://signoz.io/comparisons/llm-observability-tools/)
- [Langfuse：Arize AX 替代方案分析](https://langfuse.com/faq/all/best-phoenix-arize-alternatives)
- [PremAI：配置 Langfuse、LangSmith、Helicone、Phoenix](https://blog.premai.io/llm-observability-setting-up-langfuse-langsmith-helicone-phoenix/)
- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- [Arize Phoenix 文档](https://docs.arize.com/phoenix)
- [Helicone 文档](https://docs.helicone.ai/)
