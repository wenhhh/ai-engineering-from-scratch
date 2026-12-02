# 托管 LLM 平台(Managed LLM Platforms):Bedrock、Vertex AI、Azure OpenAI

> Üç süper büyüklükteki bulut serviscisi (Hyperscaler) üç stratejiyi benimseyerek. AWS Bedrock, aynı API ile Claude, Llama, Titan, Stability, Cohere'yi sağlayan bir model pazarıdır. Azure OpenAI, OpenAI'nin özel işbirliği ile özel kapasiteye önceden hazırlanmış birim ve nüfuz sağlayan birimleri (PTU) tarafından hizmetler sunar.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，成本与延迟的简化比较器)
**Prerequisites:** 阶段 11（LLM 工程，LLM Engineering）、阶段 13（工具与协议，Tools & Protocols）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- Üç farklı platform stratejisi belirtilir, model pazarı, özel işbirliği, ikizleri öncelikle belirlenir ve her strateji için ürün kullanım örneği uygulanır.
- Azure OpenAI'nin önceden belirtilen toplama birimi (PTU) neyi getirir ve neden 405B'de Bedrock'un test gecikmesi genellikle 25 ms kadar yavaşlar?
- 绘制各平台的FinOps 归因能力图:Bedrock Application Inference Profiles、Vertex 每团队一个项目、Azure 作用域加PTU 预留──
- En az iki hizmet sağlayıcısının stratejisini yazın ve 2026 yılında tek bir tedarikçi tarafından yüksek fiyat ödenmesi için neden bir çözüm oluşturulduğunu açıklayın.

## 问题背景 (Problem)

Siz ürün için Claude 3.7 Sonnet'i seçtiniz, şimdi önerilen hizmetleri sunmak gerekiyor. Antropic API'yi doğrudan kullanabilirsiniz, AWS Bedrock veya net关调用, doğrudan API'yi en basit şekilde kullanabilirsiniz.

Daha derin bir sorun model katalogudur. Eğer aynı ürün Claude、Llama 和 Gemini'yi isterse, bu giriş aynı anda Bedrock、Vertex ve Azure OpenAI'yi birleştirmedikçe, tüm modelleri aynı yerden satın alamayacaklardır.

Bu ders, üç tip bahis ve gecikme farkı, FinOps  fark ve tedarikçi kilitleme riskleri ile ilgilidir.

## 核心概念(Köncept)

### Üç strateji)

**AWS Bedrock**Bu nedenle, bu ürünler, bir dizi yenilikçi ve yenilikçi ürünler ve ürünler üretmek için bir araya gelmiştir.

**Azure OpenAI**Azure OpenAI Servisi目录不包含非OpenAI 模型; bunlar bağımsız ürünlere aittir Azure AI Foundry。Azure'nin yargılaması: OpenAI önde kalacak, müşteriler bu belirli işbirliği ilişkilerinde kurumsal düzeyde yönetim elde etmek isterler。

**Vertex AI**İkizleri ilk sırada yerleştirmek, diğer modeller ise ikinci yerlerde yerleştirmek.

### 规模化部署的延迟差距 (skalada gecikme farkı)

Yapay Analiz 基准测试继续开展──在等效的Llama 3.1 405B 部署中,Azure PTU'nun首词元延迟(Time to First Token,TTFT) 中位数约50 ms,Bedrock'da paylaşılan talep biçiminde yaklaşık 75 ms. 差距不是AWS'in başarısızlığı,而是容量模式的差异──Azure 销售 PTU,为您租户预留 GPU 容量──Bedrock ayrıca应应的 Provisioned Throughput,但每单位起价约21$/小时,大多数客户仍使用共享需求容量──

Bu nedenle, özel kapasite, diğer tüm müşterilerin akış yarışı ile birlikte olmayacaktır.

### 预配吞吐量的经济性 (Bazımlanmış Üretim ekonomisi)

Azure PTU, bir blok öncekil hesaplama gücüdür. Önceden tahmin edilebilir iş yükü için, talep moduluyla karşılaştırıldığında en fazla %70 tasarruf edilir.

Bedrock Provided Throughput  fiyatı saat başına$21-$50, model ve bölgeye bağlıdır. Hesaplama biçimi benzer,  hesaba çekmek noktası, en yüksek değer kullanım oranının yaklaşık yarısını oluşturur, aylık sözleşme kullanım miktarına ihtiyaç vardır.

Vertex Gemini SKU'ya göre satış ön nakli kapasitesi, fiyatları model ve bölge değişikliğine göre, açık açıklama daha az

### FinOps 能力:真正的差异所在(FinOps yüzeyi  gerçek farklılık)

**Bedrock Application Inference Profiles** model pazarında en doğrudan özelliği yöntemini sağladı.`team`- Evet.`product`- Evet.`feature`标签, tüm modellerin bu arşivden geçmesine izin verin; CloudWatch arşivin ayrılması, sonrası işlem gerekmez.

**Vertex**Bu nedenle, bir ekip oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje oluşturmak için, bir proje, bir proje, bir proje, bir proje, bir proje oluşturmak, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir proje, bir

**Azure**Tüketici veya kaynak grup rol alanı etiketiye bağlı olarak, PTU 预留作为一等成本对象―― etiketi, istek yerine, kaynak gruptan miras almıştır, bu nedenle istekler aralıksız özelleştirme göstergesi, veya netleşme yazma istek başlığı olarak kullanılır.

总体模式是:Bedrock 原生能力最直接,Vertex 借借助 BigQuery 最灵活;Azure Eğer gömülmemişse,成本最不透明──

### 供应商锁定是 2026 年的风险(Lock-in 2026 riski)

Bir model baskın bir konumdayken, sadece bir bulut hizmetçisi kullanma konusunda hiçbir engel yoktur. 2026 yılında, ön kenar model her ay değişmektedir: Bu dönem Claude 3.7, sonraki dönem Gemini 2.5, sonraki dönem GPT-5.. bir platform kilitlemek, kendini üçüncüsü ikinci ön kenar modelinin dışında tutacaktır.

实践团队采用模式是:产品关键 LLM 调用至少接入两家服务商──常见组合是Bedrock加Azure OpenAI:一家提供Claude,另一家提供GPT,通过同一网关进行故障转移──网关会选择最优路由,因此成本增幅可以忽略;但在故障期间,例如2025年1月的Azure OpenAI 事故和AWS us-east-1中断,其可用性收益具有决定性意义──

### Data residence, BAAs ve düzenlenmiş endüstriler)

Bedrock: Çoğu bölge BAA 、VPC 端点和防護機 (BADROCK) ), finans ve teknoloji yaygın bir tercih olarak kullanılır.
Azure OpenAI: HIPAA ̊SOC 2 ̊ISO 27001 ̊ ve Avrupa Birliği verileri sağlayan, denetim altında olan işletmelerin tercih edilen seçeneği.
Vertex: HIPAA, GDPR, bölgeye göre veri kalımını ve Google Cloud'un uyumlu sistemini sunar.

Üçüdü doyuruş temel şartlar listesi. Farklılık, veri saklama stratejisi, günlük işleme biçimi ve kötüye kullanımı izleme ile birlikte.

### 应记住的数值 (Hatırlamalısın)

- Azure OpenAI'nin Llama 3.1 405B'nin dağıtımına eşdeğer olduğu bir platformda, TTFT ortalama sayısı yaklaşık 50 ms'dir.
- Bedrock 按需模式 TTFT ortalama oranı yaklaşık 75 ms¬
- Yataklı Yüküm: 每单位 $21-$50/小时──
- Azure PTU  haksızlık dengesi: Sürekli kullanım oranı yaklaşık olarak 40-60%
- Yüksek kullanım oranı, PTU'nun talep modulu ile karşılaştırıldığında en fazla %70 tasarruf sağlar.

```figure
i4-platform-lanes
```

## 实际应用(Use It)

`code/main.py`Yapımcılık yükü ile karşılaştırıldığında üç platform, ihtiyaç ve PTU'nun ekonomikliği, TTFT 波动与成本归因的精确程度――, çalıştırılmaktadır, PTU'nun hangi koşullarda tasarımı ve model pazarının kapsamının genişliği TTFT 差距'dan daha önemlidir.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-managed-platform-picker.md` giriş iş yükleme görüntü, ihtiyaç modelleri, TTFT SLA, günlük kullanım miktarı ve şart şartları, bu da ana platform, yedek platform ve FinOps'in ödenme noktası programlarını önerecektir.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ 70B sınıfı model için, Azure PTU'nun sürekli kullanım oranı, talep modüsünden daha ucuz olduğu için, reklamın %40-60'ı ile karşılaştırılır.
2. 产品需要Claude 3.7 Sonnet 和 GPT-4o。设计双服务商部署:各模型部署到哪家云服务商,前端使用什么网关,故障转移策略是什么?
3. Bir yönetim altında olan sağlık müşterisi BAA ̊US-East veri konaklama, ve 100 ms altında P99 TTFT ̆ talep eder.
4. Bu ay Bedrock 账单增至4倍,流量没有变化――不使用应用推理个人资料 时,如何找到原因?使用配置档案后需要多久?
5. 阅读Anthropic API 和 Bedrock 定价页面──对于每月100M 词元的Claude 工作负载,直接Anthropic API、Bedrock 按需模式和Bedrock Provisioned Throughput 哪个更便宜?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Bedrock | “AWS 的 LLM 服务” | 覆盖 Claude、Llama、Titan、Mistral、Cohere 的模型市场 |
| Azure OpenAI | “Azure 的 ChatGPT” | 在 Azure 数据中心提供专属 OpenAI 模型，附带企业级管控 |
| Vertex AI | “Google 的 LLM” | 以 Gemini 为先，并通过 Model Garden 提供第三方模型的平台 |
| 预配吞吐量单位（PTU） | “专用容量” | Provisioned Throughput Unit，预留推理 GPU，按小时计费 |
| Application Inference Profile | “Bedrock 打标签” | 按产品记录成本和用量的带标签配置档案，由 CloudWatch 原生支持 |
| Model Garden | “Vertex 模型目录” | Vertex AI 的第三方模型区域，与 Gemini 分开 |
| 至少两家服务商（Two-provider minimum） | “LLM 冗余” | 每条关键 LLM 路径跨 ≥2 家超大规模云服务商运行的策略 |
| 业务伙伴协议（BAA） | “HIPAA 文书” | Business Associate Agreement，处理受保护健康信息（PHI）所必需，三家均提供 |
| 滥用监控（Abuse monitoring） | “日志监视器” | 服务商对提示词和输出执行安全扫描，企业客户可以退出 |

## 延伸阅读(Daha Fazla Okumak)

- [AWS Bedrock 定价](https://aws.amazon.com/bedrock/pricing/):权威费率表及 定价──
- [Azure OpenAI Service 定价](https://azure.microsoft.com/en-us/pricing/details/azure-openai/):PTU 经济性及费率表
- [Vertex AI 生成式 AI 定价](https://cloud.google.com/vertex-ai/generative-ai/pricing)Gemini 档位及 Model Garden 附加费用──
- [Artificial Analysis LLM 排行榜](https://artificialanalysis.ai/):跨服务商持续开展延迟与吞吐量基准测试──
- [The AI Journal：AWS Bedrock 与 Azure OpenAI 的 2026 年 CTO 指南](https://theaijournal.co/2026/03/aws-bedrock-vs-azure-openai/)Şirket Kararları Çerçeve
- [Finout：Bedrock、Vertex 与 Azure 的 FinOps 对比](https://www.finout.io/blog/bedrock-vs.-vertex-vs.-azure-cognitive-a-finops-comparison-for-ai-spend):并排比较成本归因机制──
