# 智能体可观测性:Langfuse、Phoenix、Opik(Agent Gözlem: Langfuse, Phoenix, Opik)

> Üç tane kendi kendine kontrol edilebilir akıllı beden gözlemlenebilir platform 主导 2026年──Langfuse(MIT): aylık yükleme hacmi 600.000'den fazla, takip etmeyi sağlar、提示词管理、评估与会话回放──Arize Phoenix(Elastic 2.0): derinlemesine akıllı beden özel değerlendirmesi、RAG 相关性和 OpenInference 自动插──Comet Opik(Apache 2.0):自动提示词优化护和LLM 裁判幻觉检测──

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 23（OTel GenAI）
**Time:** 约 45 分钟

## 学习目标(Eğitim hedefleri)

- 列表三主要可自管理智能体可观测性平台及其许可证,并说明哪种许可证不属于OSI 开源许可
- 区分各自最强的领域:Langfuse (Langfuse) 提示词管理与会话) Phoenix (RAG) RAG与自动插 (自动插) Opik (优化与护) 
- 解释为什么到2026年,89% 组织报告已部署智能体可观测性──
- Kullanılan standartlar, takipten cihazlık çubuğuna kadar, LLM  Hakim değerlendirmesini içerir.

## 问题(Problem)

OTel GenAI (İş 23 Sınıf) DATA MODE (Skeması) ;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;

## 概念(Konsep)

### Langfuse (MIT)

- SDK aylık yükleme sayısı 600.000'den fazla, GitHub 星标 19.000'den fazla.
- 功能:追踪、带版本控制与试验场(Playground) の提示词管理、评估(LLM 作为裁判、用户反、自定义评估)、会话回放──
- 2025 yıl 6 月:此前商业化模块(LLM 作为裁判、标注队列、提示词实验、Playground) MIT 许可开源──
- En güçlü durum: Öneriler ile söz yönetimi döngüsü yakın bir şekilde bağlanmış bir sonla sonla gözlemlenme.

### Arize Phoenix (Elastic License 2.0)

- Daha derinlemesine akıllı vücut özel değerlendirme: takipleme 聚类、异常检测、RAG 检索相关性──
- Özgür Özgürlük
- Arıze AX 配合
- Bu, daha geniş bir platform kullanımı için bir sürüm ve davranış geri dönüş aracı olarak kullanılır.
- En güçlü olay:RAG 相关性、行为漂移、异常检测──

### Komet Opik, Apache 2.0. Komet Opik.

- 通過 A/B 实验自动优化提示词──
- 护:PII 脱敏、主题约束──
- LLM 裁判幻觉检测──
- Komet kendi kendini test etmektedir: Opik 日志 ile değerlendirme süresi 23.44 saniye, uzunluğu 327.15 saniye, farkı yaklaşık 14 katı.
- En güçlü sahne: Optimization Cycle, Automatic Experiment, Care, Execution.

### 行业数据(Industry verileri)

Maxim'in 2026 yılındaki tarayıcı analizine göre, organizasyonların %89'u akıllı bedenlerin gözlemlenebilirliğini dağıttı; kalite sorunu ilk üretim engelli, sorguya alınanların %32'si bunu belirtti.

### 如何选择(Birini seçmek)

| 需求 | 选择 |
|------|------|
| 包含提示词管理的一体化平台 | Langfuse |
| 深入 RAG 评估与漂移检测 | Phoenix |
| 自动优化与护栏 | Opik |
| 开放许可，不使用 ELv2 | Langfuse（MIT）或 Opik（Apache 2.0） |
| Datadog / New Relic 集成 | 任意一个，三者都导出 OTel |

### 模式的失效点(Bu kalıp yanlış gittiğinde)

- **没有评估策略（No eval strategy）。**Hiç değerlendirme yapmadık. Sadece pahalı bir kitap.
- **自制 LLM 裁判缺乏事实依据（Self-rolled LLM-judge without grounding）。**CRITIC 模式 (第 05 课) 同适用:裁判需要外部工具核验事──
- **提示词版本未关联追踪（Prompt versions not tied to traces）。**Doğum dönerken, dönmeye neden olan noktaları ayırmak mümkün değildir.

```figure
wb-trace-ingest
```

## 动手实现(Build It)

`code/main.py`Kullanım Standards库实现追踪收集器 ve LLM 裁判评估器:

- 接收 GenAI 形式的跨度──
- 按会话分组,标记失败运行, örneğin 护拦截和低信度评估──
- 脚本化 LLM 裁判, 评分量规规 (BİL)
- 仪表盘式摘要: başarısızlık oranı, başlıca başarısızlık nedenleri, değerlendirme 分数分布,

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:逐会话评估分数和失败分类,对应 Langfuse/Phoenix/Opik 会展示的内容──

## 实际应用(Use It)

- **Langfuse**• Özgürlük veya güvenlik sistemi (SDK)
- **Arize Phoenix**:自托管, OpenInference kullanmak 自动插──
- **Comet Opik**: Otomatik optimizasyon döngüsü sağlayan otomatik optimizasyon döngüsü
- **Datadog LLM Observability**: Adapt to the already run Datadog's运维与机器学习混合团队──

## 交付成果(Gemiş Yap)

`outputs/skill-obs-platform-wiring.md`选择平台,将追踪、评估和提示词版本 选择平台,将追踪、评估和提示词版本 选择平台,将追踪、评估和提示词版本 选择平台,将追踪、评估和提示词版本 选择平台,将追踪、评估和提示词版本 选择平台,将追踪、评估和提示词版本 选择平台,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将追随,将将将将追随,将将追随,将将将将追随,将将将将将将将将将将将追随,将将将将将将将将将将将将追随,将将将将将将将将将将将将将将将将将将将将将将将将将将将将将将将将将将将将追随, 追随, 追随, 追随, 追随, 追随, 追随, 追随, 追随, 追随, 追随, 追随, 追随, 追随, 追随, 追随, 追随, 追随, 追随, 追随, 追随, 追及, 追及, 

## 练习(Eğitimler)

1. Bir hafta sonra Langfuse'e gönderilirken hangi toplantılar başarısız oldu?
2. Bu konuda, 50 条 takip üzerinde test, 语气, 范围遵循, 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容 内容  内容     内容  内容 内容 内容      内容  内容         内容                                                                                                                            
3. Langfuse 提示词版控制与尼克斯 追踪聚类... Hangi daha hızlı size sorunun nerede olduğunu söyler?
4. 阅读 Opik 护文档。为一次智能体运行接入 PII 脱敏护。
5. Kendi dilinde üç platform üzerinde temel test yapın.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 追踪（Tracing） | “跨度收集器” | 接收 OTel / SDK 跨度，按会话索引 |
| 提示词管理（Prompt management） | “提示词 CMS” | 与追踪关联的版本化提示词 |
| LLM 作为裁判（LLM-as-judge） | “自动评估” | 独立 LLM 按评分量规对智能体输出评分 |
| 会话回放（Session replay） | “追踪播放” | 逐步查看过去运行以调试 |
| RAG 相关性（RAG relevancy） | “检索质量” | 检索到的上下文是否匹配查询 |
| 追踪聚类（Trace clustering） | “行为分组” | 聚类相似运行，以检测漂移 |
| 护栏执行（Guardrail enforcement） | “记录日志时应用策略” | 对记录内容检查 PII、有害性和范围 |

## 延伸阅读(Daha Fazla Okumak)

- [Langfuse 文档](https://langfuse.com/): takip, değerlendirmek, göstermek
- [Arize Phoenix 文档](https://docs.arize.com/phoenix):自动插、漂移
- [Comet Opik](https://www.comet.com/site/products/opik/): Optimization & Care
- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/): 三者共同使用的数据模式(Skeması)
