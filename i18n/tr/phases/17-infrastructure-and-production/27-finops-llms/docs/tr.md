# LLM'nin FinOps:单位经济性与多租户归因(LLM için FinOps  Birim Ekonomisi ve Çoklu Kiracı Atribuasyonu)

> 传统 FinOps 无法直接处理 LLM 支出――成本来自词元交易,而不是资源运行时间――标签也无法直接映射,因为 API 调用是交易,不是资产――提示词设计、上下文窗口、输出长度等工程决策同时也是财务决策――2026 yılının pratik gereksinimleri ilk günden itibaren üç yönlü boyutlara sahiptir: kullanıcılara göre`user_id`) Seat pricing and increase purchase için; görev göre`task_id`+ `route`) ürünlerin işlevi maliyetleri ve öncelikleri için;`tenant_id`) birim ekonomikliği ve süresi için kullanılır. Sözcükler birer nokta olarak belirlenir. Sözcükler, araçlar, anılar, yanıtlar, dört kat, bir masraf boru olarak birleştirilmektedir.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，带紧急停止开关的简化成本归因模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 14（缓存）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 解释传统FinOps's标签与档位为何不能直接处理 LLM 支出,并指出三个新归因维度──
- 列出提示词、工具、记忆、响应四个词元层,解释单一费用桶为何会掩盖成本──
- Çekimler sınırlı → Çekimler sınırlı → Acil Durum Açıklık
- 选择每次已解决查询或每产品成本作为单位指标,而不是每百万词元美元数――

## 问题(Problem)

- 40 bin dolar, ama bilmiyorsun.
- Bu parayı hangi kiracı harcadı?
- Hangi ürünlerin fonksiyonları harcamaları yönlendiriyor?
- Sadece bir kullanıcı kullanımı var mı?
- Önemli olan, bir anımsatma, bir anımsatma, bir anımsatma.

                                                                                                                                                                                                                                                              

## 概念(Konsep)

### Üç katı boyut)

**按用户（per-user）**, kullan `user_id`: Kim ne kadar para harcadı.

**按任务（per-task）**, kullan `task_id`+ `route`: Hangi ürünlerin işlevleri için ne kadar para harcandı?

**按租户（per-tenant）**, kullan `tenant_id`• hangi müşteriye yararlı; • birim ekonomikliği için; • fiyatlandırma ve sınıflandırma değerleri için; • değerlendirme

İlk günlerden beri işlerin daha da kötüye gittiği görülüyor.

### 四个词元层 (Dört tane işaret katmanı)

| 层 | 示例 | 典型总量占比 |
|-------|---------|---------------------|
| 提示词（Prompt） | 系统与用户输入 | 40–60% |
| 工具（Tool） | 回传给模型的工具调用结果 | 20–40%，智能体工作负载 |
| 记忆（Memory） | 先前对话或检索文档 | 10–30% |
| 响应（Response） | 模型输出 | 10–30% |

Dört katı aynı maliyet kutuya yerleştirmek, optimize edilme eksikliğini sağlar.

### 分级约束(Kötülük merdiveni)

1. **按租户限流（rate limit）**Önceki: 3 倍`Retry-After`Kiracıların sınırlamaları olacak ama beklenmedik bir fatura almayacak.

2. **按租户每日支出上限（daily spend cap）**Şirketin başarı takımını bilgilendirmek için:

3. **紧急停止开关（kill switch）**: Rekenöye göre temel, harcama z puanı >4。 Otomatik olarak askıya alınmış kiracı, değerli personel çağırma, ve taşımacılık ve müşteri başarısı takımına yükseltme。

### 归因模式(Eklentime kalıpları)

- **打标签后聚合（tag-and-aggregate）**: write in: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文: 文
- **遥测关联器（telemetry joiner）**: Trace ID 关联链路与账单――准确率最高,成熟团队采用这种方式――
- **抽样与外推（sampling + extrapolation）**Çekim maliyeti düşük, fakat uzun süreli olarak kayboluyor.
- **基于模型的分摊（model-based allocation）**Etiketsiz tarihteki verilere yönelik bir geri dönüş sonucu olarak maliyet yönlendirici faktörler.
- **事件溯源（event-sourced）**Bu nedenle, bu durumun bir parçası olarak, bir diğerini de ele alalım.
- **实时流处理（real-time streaming）**:>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>

### 单位指标是每项成果成本(X'e karşı yapılan maliyet birim metriktir)

Her milyon sözcük dolar sayısı tedarikçi dilidir.

- Her bir müşteri işinin maliyeti çözüldü.
- Her yazı oluşturma maliyeti.
- Her başarılı akıllı vücut görevinin maliyeti.
- Her kullanıcı konuşur, dakikalarca.

Ürün sonuçlarıyla bağlantılı olarak, ödemenin hiçbir değeri yoktur.

### 成本归因链路结构(Kost atributı iz şekli)

```
trace_id: abc123
  user_id: u_42
  tenant_id: t_7
  task_id: task_classify_doc
  route: model_haiku
  layers:
    prompt_tokens: 1800
    tool_tokens: 600
    memory_tokens: 400
    response_tokens: 150
  cost_usd: 0.0135
  cached_input: true
  batch: false
```

Her seferinde bu kayıtlar, her boyutda bir araya gelerek, kayıtlara yerleştirilmiştir.

### 叠加节省的技术组合(Yüklü tasarruf yığını)

组合为缓存 + 批处理 + 路由 + 网关──四者都使用时:
- L2 缓存(阶段 17 · 14):输入成本约降至1/10──
- 批处理 (阶段 17 · 15):
- 路由到低成本模型 (Könüllü)
- 网关效率(阶段 17 · 19):冗余与重试──

En iyi üstleme sonucu basit temel maliyetin yaklaşık %5'ine ulaşılabilir. Çoğu ekip 2'3'ü kullanır, çok azı tüm dört'ü üstlemiştir.

### 应记住的数字(Hatırlamalısın numaralar)

- 归因维度: kullanıcı, görev, kiralama.
- Çııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııı
- 紧急停止开关: harcama z puanı >4
- 单位标标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 单位标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标: 标
- 叠加优化:可能降至基准的约510%──

```figure
i4-spend-ladder
```

## 动手使用(Yap)

`code/main.py`模拟带三级约束的多租户 LLM 服务,注入一个滥用租户,展示紧急停止开关触发──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-finops-plan.md`                                                                                                                                                                                                                                                              

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`◊ acil durdurma 关关在什么z-score 下触发?
2. 設計按租户、按任务的成本仪表盘── en önce hangi beş görüntüyü inşa ettiniz?
3. Maksimum kiracılık birimi ekonomik olarak negatif olarak üç farklı müdahale önerildi.
4. 計算客服产品每张已解决工单的成本: 工单 3M 词元, günde yaklaşık 800 工单, tüm ithalatlar GPT-5 缓存费率 $0.125/M(发布时标价;请查查实时费率表) 计算──
5. 论证事后补标签是否可能有效, ne zaman kabul edilebilir?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 按用户归因（Per-user attribution） | “用户级成本” | 每次调用都标记 `user_id` |
| 按任务归因（Per-task attribution） | “功能成本” | `task_id` + `route` 标识产品功能 |
| 按租户归因（Per-tenant attribution） | “客户成本” | `tenant_id`，用于单位经济性 |
| 四个词元层（Four token layers） | “成本层” | 提示词 + 工具 + 记忆 + 响应 |
| 限流（Rate limit） | “429 防护” | 网关执行的租户级上限 |
| 每日支出上限（Daily spend cap） | “每日额度” | 带告警的租户预算 |
| 紧急停止开关（Kill switch） | “自动暂停” | 支出 z-score >4 触发自动停用 |
| 每次解决成本（Cost per resolved） | “产品单位指标” | 成本关联产品结果，而非词元 |
| 遥测关联器（Telemetry joiner） | “链路到账单” | 准确率最高的归因模式 |
| 叠加优化（Stacked optimization） | “缓存、批处理、路由、网关” | 叠加节省至基准的约 5–10% |

## 延伸阅读(Daha Fazla Okumak)

- [FinOps Foundation：AI 的 FinOps 概览](https://www.finops.org/wg/finops-for-ai-overview/)
- [FinOps School：2026 年单位成本指南](https://finopsschool.com/blog/cost-per-unit/)
- [Digital Applied：2026 年 LLM 智能体成本归因](https://www.digitalapplied.com/blog/llm-agent-cost-attribution-guide-production-2026)
- [PointFive：Azure OpenAI 中的托管 LLM](https://www.pointfive.co/blog/finops-for-ai-economics-of-managed-llms-in-azure-open-ai)
