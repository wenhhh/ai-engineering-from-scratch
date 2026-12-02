# 机器学习系统设计: from问题定义到上线部署(ML Sistem Tasarımı  Sorundan dağıtılan modeline)

> Modeller sadece tüm sistemlerin bir parçasıdır. Sistem tasarımı, modelin neyi tahmin etmesini, kimlerin bu harekete geçeceğini, işletme maliyetinin ne kadar olduğunu ve neyin ne zaman olacağını belirler.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 09 课（模型评估）与第 13 课（机器学习流水线）
**Time:** ~110 分钟

## 学习目标(Eğitim hedefleri)

- İşletme sorunlarını, hedeflerini belirle, tahminleri kullanma kararlarını, kurallara dayanmanın neden yeterli olmadığını belirle
- 区分离线标标"",线标标"",业务标标与护标标(Gardrail Metric), her modeli sıradan ve açılışlı temel çizgi ile karşılaştırır
- 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量データ 流量量量 流量量量 流量量量 流量量 流量量量 流量量 流量量量 流量 流量量 流量 流量 流量量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量 流量
- Bu nedenle, bu durumun bir sonraki aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir diğer aşamasında, bir aşamasız olarak, bir aşamasız olarak, bir aşamasız olarak, bir aşamasız olarak, bir aşamasızdı.
- 识别反闭环(Feedback Loop) 即模型的决策反过来改变下一版模型训练数据的情形
- 编写机器学习设计文档,并使用固定检查清单为其评分

## 问题(Problem)

Bir abonelik şirketi bir kayıp tahmin modeli önerdi. Veri bilimcileri bir dereceli yükseltme sınıflandırma makinesi eğitildi.

Sebepler algoritma ile ilgili değildir: kimsenin tahmin puanları aldıktan sonra ne harekete geçeceğine karar vermediği; puanlar haftada bir seri üretildiği ancak kalıcı ekip her gün müşterilerle iletişim kurdu; etiketler aynı zamanda bir kez de geri gönderme nedenlerinin geri gönderme listesi ile kaydedildiği, bu da bir özelliğin doğrudan cevap içermesine neden oldu; ve hiç kimse bu modeli müşteri ekibinin kullandığı kurallarla karşılaştırmadı.

Yukarıdaki her hata, eğitim başlamadan önce meydana gelir. Sistem tasarım hatalarına aittir. Bir sayfa sistem tasarım dosyası ise bu sorulardan önce birbiriyle ilgilenmek için tasarlanmıştır. Bu ders size bu dosyada yapılması gereken kararları öğretir:

## 概念(Konsep)

### İş hedefinden makineler öğrenme görevine

事業目標は機械学習任務に等しくない. Aşağıdaki dört sorunun üzerinden, iş hedeflerini net bir görev olarak değiştirebilirsiniz:

1. 模型究竟预测什么,针对哪类实体(用户、支付订单、门店、商品?
2. Bu tahmin sonucu için hangi karar kullanılacak, bu kararı kim veya hangi sistem tarafından uygulanır?
3. Ne zaman tahmin sonuçları elde etmek gerekir, ve o anda hangi veriler kullanılabilir?
4. Bu kararın gerçekten iyi olduğunu nasıl kanıtlayabilirsin?

| 业务目标 | 预测内容 | 使用预测的决策 | 机器学习任务 |
|---|---|---|---|
| 降低用户流失 | 用户在未来 30 天内取消订阅的概率 | 每晚向风险最高的前 5% 用户发送挽留优惠 | 二分类（Binary classification） |
| 减少欺诈损失 | 一笔支付属于欺诈交易的概率 | 在 100 ms 内决定放行、人工审核或拦截 | 二分类（Binary classification） |
| 保持货架有货 | 未来一周每家门店每天的销量 | 确定每家门店的补货数量 | 预测（Forecasting） |
| 展示相关商品 | 一对 (user, item) 的相关性分数 | 信息流中商品的排列顺序 | 排序（Ranking） |

İkinci sırada en çok dikkatli bir şekilde çalışmak gerekir. Bu gece yapılan belirli görevlerin seçilmesi için, kullanıcıların 30 gün içinde geri döneceğini tahmin etmek için, bu süre boyunca yapılan tüm işlemler belirlenmiş durumda.

### 何時不該使用机器学习

Google'ın 机器学习规则(Rules of Machine Learning) ilk maddesi şöyle diyor: 机器学习 olmadan online ürünlerden korkmayın.

- Bir kısa kural, hedeflerine ulaşmak için uzun süre geçerlidir.
- Sen ne etiket yok, ne de gerçekten yapılacak bir etiket toplama yolu yok.
-  kimse tahminlere göre hareket etmez, bu yüzden daha iyi tahminler herhangi bir değişiklik getirmez.
- Önceden kullanılabilir verilerde geçerli sinyaller bulunmuyor.
- Tek sefer hata fiyatı kabul edilemez ve yapay bir çekirdek çıkışı düzenlenemez.
- Sistemlerin inşaat ve işletim maliyeti, daha iyi kararlar vermenin getirebileceği faydalardan daha yüksektir.

Kurallar uzun ve kırılgan olduğunda, ML'yi başlatmak için tasarlamaya başlamak gerekir. Aynı yönergenin üçüncü maddesi, karmaşık başlangıç kurallarını ML ile değiştirmeyi önerir, çünkü öğrenilen model daha kolay yenilenir ve korunur.

### Üç katlı gösterge sistemi

Bir makine öğrenme sistemini ölçmek için üç katından bir sınır oluşturmanız gerekir:

| 层次 | 何时可以测量 | 流失预测示例 |
|---|---|---|
| 离线指标（Offline metric） | 上线前，在留出的历史数据上 | 优惠触发阈值处的 F1、排名前 5% 的精确率 |
| 在线指标（Online metric） | 上线期间，在真实流量上 | 优惠接受率、获得评分的用户占比、分数分布 |
| 业务指标（Business metric） | 上线数周后，通过对照实验 | 实验组与对照组各自的 30 天流失率 |
| 护栏指标（Guardrail metric） | 全程持续监控 | 每挽留一名用户的优惠成本、退订通知率、p99 延迟 |

```mermaid
flowchart LR
    A[离线指标<br/>留出历史数据] --> B[在线指标<br/>线上实时流量]
    B --> C[业务指标<br/>对照实验结果]
    G[护栏指标<br/>绝不能变差] -.-> B
    G -.-> C
```

Bu birkaç katman göstergesi sıklıkla çelişkilidir: çevrimiçi gösterge değerlendirmesi tarihi veridir, geçmiş verilerde yeni modeliniz müdahale edilmiyor; çevrimiçi gösterge, kullanıcıların sistem kararlarına verdiği gerçek tepkiye bağlıdır; iş göstergesi değişimi yavaş ve şirketlerin diğer hareketlerinin getirdiği gürültüyle karışmaktadır.

Gerçek kararlara uygun olan bir çevrimiçi gösterge seçmek için. Eğer görev sadece en yüksek puan sayısının% 5'i olan kullanıcılarla bağlantılı ise, önde gelen% 5'in doğruluk oranını ölçmek gerekir.

### 基线(Baş çizgiler)

孤立 bir gösterge rakamı anlamsızdır. En iyi alternatif sadece 0.30, F1 0.56'ye ulaşırsa çok iyi olur.

- **平凡基线（Trivial baseline）。**永遠预测多数类,或永遠预测训练集平均值────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
- **启发式基线（Heuristic baseline）。**Derneğin deneyiminden kaynaklanan iş kurallar veya eğitim kitlesinde uygulanan tek özellikler  değerleri
- **现行系统（Current system）。**Bu kararın hazırda alınması için herhangi bir süreç, hatta sadece operatörlerin elinde bulunan elektronik formlar.

提升量 (Lift) olarak tanımlanan model puanı en güçlü temel çizginin puanı azaltır. Lütfen deney sonuçlarını kontrol ederken en düşük yükseltme kapısını belirleyin. Kapı da bu sistemin maliyetini karşılayacak kadar olmalıdır.

### Veri ve etiket gereksinimleri

开始训练前先下面这些问题回答:

- **标签来源。**Etiketleri hangi veri tablosu veya olayları belirlerken kim korumaya sorumlu?
- **标签延迟。**Gerçek sonuçlar, tahmin yayınlanmasından uzun süre sonra gelmez mi?
- **标签质量。**Etiket kim tarafından işaretlenir, hata oranı büyük ihtimalle çok yüksek mi?
- **预测时刻的可用性。**Eğer bir özellik sadece bir olayın ardından yazılı bir sistemde varsa, etiketlerin eğitim merkezinde yayılması gerekir.
- **各类别样本量。**Eğer sadece iki yüz tane tane örnek varsa, basit bir model kullanabilirsin.
- **按时间划分。**Zamanın bir bölümünde de aynı sebeple zaman ayırıyoruz.

### 延迟、吞吐量与成本预算

Tüm çevrimiçi servis yapılarını belirleyen üç sayısal çerçeve vardır:

- **延迟预算（Latency budget）。**p99 延期, 100 kere istekten 99 kez bu süre içinde tamamlanabilir.
- **峰值吞吐量（Peak throughput）。**Sistem kapasitesini, tüm gün ortalama değerine göre değil, en yoğun bir dakikada akışın değerine göre değerlendirmek için kullanılır.
- **成本预算（Cost budget）。**Bu şekilde farklı tasarımlara karşı yönlendirilir.

Little'in yasası) İlk iki göstergeyi bir araya getirir:并发处理中的请求数等吞吐量乘以延迟──; her saniyede 400 kez request、每次耗时50 ms,任意时时有20请求正在处理──;

###  Bütçecilik ve çevrimiçilik

Dışarıda tahmin sonuçları vermenin iki temel modeli vardır:

- **批量推理（Batch inference）。**Dönemli görev tüm varlıkların birleştirilmesi için sonuçları bir veri tablosuna veya anahtar değer depoya yazır; istek geldiğinde uygulamayı doğrudan önceden hesaplanmış değerleri okur.
- **在线推理（Online inference）。**应用在请求到达时将特征发送给模型服务,并等其现场回报分数――

| 特性 | 批量推理 | 在线推理 |
|---|---|---|
| 数据新鲜度 | 取决于上次运行时间加上任务耗时 | 直接使用当前请求时的最新数据 |
| 请求延迟 | 一次键值查询，仅几毫秒 | 读取特征耗时加上模型计算耗时 |
| 成本驱动因素 | 实体总数乘以每日运行次数 | 按峰值 QPS 预留的服务副本数 |
| 新实体 | 直到下次任务运行前都没有分数 | 第一次请求就能现场评分 |
| 发生故障时 | 旧分数依然可读 | 请求直接失败或超时 |

Bu dersin araç toplantısı iki farklı modelle karşılanmaktadır. Satı maliyeti, fiziksel miktar ve günlük çalışmalar sayısıyla birlikte artıyor, izin verilen veri süresi ne kadar kısa olursa olsun, günlük süresi ne kadar çok olursa olsun; çevrimiçi maliyet, zirve değerinin artması ile birlikte artıyor, çünkü Bo Valley döneminde boş bir kopya ödemek zorunda kalıyorsunuz.

實踐中常采用混合方案:夜间批量任务已知老用户提前算好分数,在线路径则负责新用户以及需要实时特征的请求──

### 部署与发布模式

Yeni model bölgeye gerçek kullanıcıya ulaştı:

1. **影子发布（Shadow）。**Yeni model, gerçek zamanlı akışın bir görüntü görüntülerini alır, sistem sadece tahmin sonuçlarını kaydeder ve pratik olarak kullanmaz. Bu nedenle yeni modelin gecikmesi, hata oranı ve tahmin dağılımına karşı kullanılır.
2. **金丝雀发布（Canary）。**Yeni model, bir küçük akım %1 ile %5 arasında gerçek bir karar vermeye başlar, sonra da oranı yavaş yavaş büyütür, bir kez patlatıldığında, gösterge hemen geri döner.
3. **A/B 测试（A/B test）。**Kullanıcıları zamanla farklı modeller kullanarak iki gruba ayırmak, istatistik testlerle iş göstergesi değişimini ölçmek, farkı görmek için yeterli miktarda akış ve yeterince uzun gözlem süresi gerektirir.

Her aşama birkaç dakika içinde tamamlanmak için geri dönüş yeteneğine sahip olmalıdır: eski sürüm modelini kullanma durumunda tutmak, yapılandırma ile değiştirme akışı = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = =[影子与金丝雀发布课](../../../17-infrastructure-and-production/20-shadow-canary-progressive/docs/en.md)和 [LLM 功能 A/B 测试课](../../../17-infrastructure-and-production/21-ab-testing-llm-features/docs/en.md)Bu üç model de açıklandı.

### 反闭环(Feedback Loops)

Model kararları modelin sonraki sürümünde kullanılan eğitim verilerine değiştikçe, doğrudan ve gizli olarak kullanılan kısaltmaların birincil kaynaklarından biri olarak ortaya çıkmıştır.

- **干预动作掩盖了真实标签。**流失模型发发发发保存优惠,优惠留住一部分用户; next个月再看,高风险用户显现成忠诚用户,重新训练的模型会错误认为这些特征并不代表流失――
- **被拦截的动作没有后续结果。**Hileli model bir ödemeyi durdurur, bu ödeme bu nedenle asla reddetme etiketi üretmez; yeniden eğitilen modeller, durdurulan bölgede gördüğü helleli örnekler giderek daha az olacaktır.
- **曝光限制了反馈来源。**排序模型 sadece önde gelen ürünleri gösterir, bu nedenle sadece bu ürünler toplanabilir.

Çözümlerin çözümü aynı temel düşünceyi çevrelemiştir: bir kısmını model tarafından etkilenmeyen verilerden korumak. Örneğin, bir kısmını müdahale edilmeyen bir random kontrol grubu tarafından bırakmak veya bir kısmını akışla ilgili bir random kararlar almak ve her örnekte model oranını ve gerçek kararları kaydetmek, sonraki eğitimlerin müdahale edilen verileri  ve  temiz verileri  arasında ayırt edebilmesi için.

### 失败模式与安全底

Sistemdeki her bileşen erken bir şekilde bozulur. Lütfen tasarım aşamasında her bozulmanın öntanımlı işlenme hareketi belirleyin, böylece bir kaza tekrar geçici olarak karar verildi:

| 故障情形 | 缺乏预案的后果 | 安全兜底（Safe default） |
|---|---|---|
| 模型服务超时 | 请求直接失败 | 降级使用启发式基线 |
| 夜间批量任务失败 | 分数缺失或严重过期 | 在规定时间窗内继续沿用上一次有效分数，超时后切回规则 |
| 特征缺失或超出范围 | 模型对错误输入打出异常分数 | 填充文档规定的默认值并记录日志 |
| 没有任何历史的新实体 | 找不到对应分数 | 使用业务规则或总体均值 |
| 预测分数分布突然漂移 | 大规模做出错误决策 | 暂停自动执行并向人工告警 |

Bu nedenle, önce inşa edilmesi için en büyük güvenlik sisteminin temelini oluşturur.

### 系统设计文档

Sistem tasarım dosyası eğitimden önce yukarıdaki tüm kararları bir araya getirir. Bu dersin kontrol cihazı, dosyanın JSON sürümüne yönelik olarak bir inceleme yapar.

| 章节 | 要回答的问题 | 是否为阻断项 |
|---|---|---|
| 问题定义（Problem） | 预测什么、哪项决策使用它、为什么仅靠规则不够？ | 使用预测的决策 |
| 指标（Metrics） | 适用哪些离线、在线、业务与护栏指标？ | 业务指标 |
| 基线（Baselines） | 对比哪些平凡基线、启发式基线和现行系统？ | 启发式或现行系统基线 |
| 数据（Data） | 标签来自哪里、延迟多久、每个特征在预测时是否都已存在？ | 确认无数据泄露 |
| 预算与服务模式（Budgets and serving） | 延迟、峰值 QPS、成本和过期限制分别是多少，哪种服务模式匹配？ | 否 |
| 发布策略（Rollout） | 采用哪些影子、金丝雀和 A/B 阶段，如何回滚？ | 影子或金丝雀阶段，外加回滚方案 |
| 反馈闭环（Feedback loops） | 模型会如何改变自己的未来数据，靠什么保留干净数据？ | 否 |
| 失败模式（Failure modes） | 每种故障的默认兜底动作是什么？ | 为每项故障指定兜底动作 |
| 监控（Monitoring） | 上线之后要持续盯住哪些指标？ | 否 |

```figure
mlprod-serving-cost
```

## 动手实现(Build It)

`code/main.py`İçinde sadece Python standart kutubu kullanan kod üç araç içerir: servis maliyeti modeli, temel bağlantı makinesi ve tasarım dosya kontrol cihazı.

### İlk adım: çalışma yükü ve fiyat modeli

工作负载保存流量规模和各类预算,成本模型保存单价参数── burada tek fiyatı kullanmak kolay pratik hesaplama tam sayı değerini, gerçek olmayan 云厂商报价──

```python
@dataclass(frozen=True)
class Workload:
    name: str
    entities: int
    requests_per_day: int
    peak_qps: float
    max_staleness_hours: float
    latency_budget_ms: float


@dataclass(frozen=True)
class CostModel:
    batch_dollars_per_million: float = 0.40
    batch_job_hours: float = 1.0
    lookup_dollars_per_million: float = 0.25
    lookup_latency_ms: float = 4.0
    replica_dollars_per_hour: float = 0.50
    replica_qps: float = 200.0
    min_replicas: int = 2
    online_latency_ms: float = 35.0
```

### İkinci adım: Bilgisayarlı verileme ve çevrimiçi hizmet maliyeti

Toplu görevler en fazla izin verilen süre içinde çalışmalıdır, iki çalışmanın arasındaki boşluk ise, görevlerin kendiliğinden harcandığı zamanı azaltmak için zaman etkisini artırır.

```python
def batch_plan(workload: Workload, costs: CostModel) -> ServingPlan:
    refresh_hours = workload.max_staleness_hours - costs.batch_job_hours
    if refresh_hours <= 0:
        return ServingPlan(
            "batch", False, math.inf, costs.lookup_latency_ms, math.inf, 0.0,
            "staleness limit is shorter than one batch job",
        )
    runs_per_day = 24.0 / refresh_hours
    predictions = workload.entities * runs_per_day
    dollars = (
        predictions / 1e6 * costs.batch_dollars_per_million
        + workload.requests_per_day / 1e6 * costs.lookup_dollars_per_million
    )
    ...
```

Online servisler, en yüksek değerli QPS'e göre yeterli kopyalar miktarını hazırlarken, yüksek kullanım için en az iki kopyayı saklar:

```python
def online_plan(workload: Workload, costs: CostModel) -> ServingPlan:
    replicas = max(costs.min_replicas, math.ceil(workload.peak_qps / costs.replica_qps))
    dollars = replicas * costs.replica_dollars_per_hour * 24.0
    feasible = costs.online_latency_ms <= workload.latency_budget_ms
    ...
```

`choose_serving`Gecikme ve veri süresi sınırlı olan programı yerine getirir ve en düşük maliyetli olan programı geri gönderir.`None`Bütçe sınırlarını ayarlaman gerektiğini hatırlatıyorum.

### Üçüncü adım: Modelle ile Kline karşılaştırma

Tıbbi cihazlar için aynı gösterge değerlendirme modeli ve tüm temel hattlar, en güçlü temel hattlara değil en zayıf temel hattlara yönelik olarak yükseltme miktarını hesaplamak için kullanılır.

```python
def compare_to_baselines(
    y_true: list,
    model_pred: list,
    baselines: dict[str, list],
    metric,
    metric_name: str,
    higher_is_better: bool = True,
    min_lift: float = 0.02,
) -> BaselineReport:
    if not baselines:
        raise ValueError("a model needs at least one baseline")
    scores = {name: metric(y_true, pred) for name, pred in baselines.items()}
    pick = max if higher_is_better else min
    best_name = pick(scores, key=scores.get)
    model_score = metric(y_true, model_pred)
    lift = model_score - scores[best_name] if higher_is_better else scores[best_name] - model_score
    return BaselineReport(metric_name, {"model": model_score, **scores}, best_name, lift, min_lift)
```

启发式基线, tek bir özellik kuralıdır.`fit_rule`Eğitim verilerinde bu özelliğin her değerini değer olarak değerlendirmeye çalışarak F1'in en yüksek değerini koruyun.

### 第4 步:为设计文档评分

Kontrol listesinin her bir maddesi anahtar adı, ağırlık, engelleme işaretleri, ipuçları ve kontrol işlevi içerir.

```python
CheckItem("decision", 2, True, "name the action that uses each prediction", lambda d: _text(d, "problem.decision")),
CheckItem("baselines", 2, True, "add a heuristic or current-system baseline", check_baselines),
CheckItem("no_leakage", 2, True, "confirm every feature exists at prediction time",
          lambda d: get_path(d, "data.features_available_at_prediction_time") is True),
CheckItem("serving_fit", 1, False, "pick a serving mode that meets the staleness, latency, and cost budgets",
          check_serving_fit),
```

`check_serving_fit` Önceki maliyet modelini tekrarladı: dosyalardan çalışma yüklü parametreyi okudu, seçilen hizmet modunun maliyetini ve kısıtlamasını hesapladı. Seçilen model veri zamanlılığından, gecikmeden veya günlük maliyet bütçesinden fazla ise, kontrol başarısız olur. Örneğin dosya "batch" seçti, fakat üç dakikalık yenilik gerektiriyor, burada durdurulur.

`review_design_doc`Önemli olan, değerlendirme sonuçları, değerlendirme için hazır olarak değerlendirilmiş olan değerlendirme sonuçlarını sadece puan 0.85'e ulaştığında ve herhangi bir engelleme başarısız olduğunda verir.

### 第5 步:运行程序

```bash
python3 code/main.py
npx tsx code/main.ts
```

```console
nightly churn scores
  ok batch        $0.91/day      4 ms  1.0 runs per day over 2,000,000 entities
  ok online      $24.00/day     35 ms  2 replicas sized for 40 peak QPS
  choose: batch

feed ranking, 2-hour freshness
  ok batch       $48.50/day      4 ms  24.0 runs per day over 5,000,000 entities
  ok online      $24.00/day     35 ms  2 replicas sized for 120 peak QPS
  choose: online

=== Model versus baselines (churn, metric F1) ===
  model                    0.564
  days_idle > 12.8688      0.500
  random at base rate      0.232
  majority class           0.000
  model beats the strongest baseline (days_idle > 12.8688) by +0.064
```

Çoğu tip temel hattın F1'i 0 ile ayırır, çünkü tahmin edilmez; gerçek rekabetçi rakipler uygun kurallardır. Model 0.064'e ulaşır. Bu da bunun hattın üzerinde durmaya değer olduğunu kanıtlar. Eğer sinyallerin daha zayıf özelliklerini değiştirirsek, kural tamamen süper model karşısında mümkündür.

设计文档评审部分会分别印出六个阻断项包含的薄弱文档,以及一个成绩为1.00的完整文档――传入文件路径即可审查您自己的设计文档:

```bash
python3 code/main.py my_design_doc.json
npx tsx code/main.ts my_design_doc.json
```

## 实际应用(Use It)

Bu araç kutusundaki her parça, mühendislik ekibinin üretiminde kullandığı gerçek araçlara göre bir şekilde tasarlanmıştır.

**基线（Baselines）。**Sikit-learn (Skimler) biçimi sıradan bir temel çizgiyi sağlar, bu nedenle doğrudan resmi modellerin aynı çizginin içine yerleştirilebilir:

```python
from sklearn.dummy import DummyClassifier, DummyRegressor
from sklearn.metrics import f1_score

majority = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)
base_rate = DummyClassifier(strategy="stratified", random_state=0).fit(X_train, y_train)
mean_value = DummyRegressor(strategy="mean").fit(X_train, y_reg_train)

print(f1_score(y_test, majority.predict(X_test)))
```

`most_frequent`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `majority_baseline`... ve ...`stratified`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `base_rate_baseline`❖ küçük öğrenme, başlangıç kuralları belirli bir iş alanından kaynaklandığı için başlangıç temelini sağlamaz.

**批量服务（Batch serving）。**Apache Airflow veya Dagster tarafından düzenli olarak değerlendirme görevleri, sayı yazma veya Redis、DynamoDB ve diğer önemli değerler veritabanına yerleştirmek için düzenli olarak değerlendirme görevleri oluşturulur.

**在线服务（Online serving）。**KServe、BentoML、NVIDIA Triton 和 TorchServe 等 model servis çerçevesinde modelleri HTTP veya gRPC 接口 olarak kapsamlı kılmak;

**灰度发布（Rollouts）。**Kubernetes 生态中的 Argo Rollouts等工具可为金丝雀发行切分流量;GrowthBook、Statsig等实验平台负责A/B 测试分配用户并计算统计检查──

**设计评审（Design review）。**Breck  et al. ML 测试评分(ML Test Score) önerdi. Bu bir dizi 28 üretim sistem testi ve denetim gereksinimlerini içeren bir nükleer standarttır.

## 交付物(Gemiş Ol)

本课交付物为 `outputs/skill-ml-design-review.md` Bu beceri kurulu, bir makineler öğrenme tasarım dosyasını bir aşama bir araya getirerek, öncelikli olarak engelleyici eksiklikleri belirler ve bu kursun toplu ve çevrimiçi maliyetlerini kullanır.

## 练习(Eğitimler)

1. Çı`choose_serving`添加混合(Hybrid)方案:已知用户走批量计算,新用户走在线推理,并比较它的日用成本──
2. 调整流失数据的生成参数,模型不再打败规则,报告使提升量消失的最小系系变动──
3. Çekşek listesi içinde yeni artış`budgets.max_dollars_per_1k_predictions`检查项,并编写一个在缺失项目的时失败的测试――
4. Yalancılık karşıtı bir sahne için bir JSON tasarım dosyası yazın, kontrol cihazını çalıştırın ve tüm engelleri düzeltin.
5. 模拟流失挽留中的反闭环:移除收到挽留优惠用户标签后重训,测量F1的变化──

## 核心术语(Key Terms)

| 术语 | 通俗说法 | 准确含义 |
|------|----------------|----------------------|
| 机器学习任务（ML task） | “做个流失模型” | 明确预测目标、实体、时间窗口以及消费该预测的业务决策 |
| 离线指标（Offline metric） | “模型跑分” | 上线前在留出的历史数据上计算得到的指标 |
| 在线指标（Online metric） | “线上实时数据” | 模型在真实流量上运行时实时观测到的指标 |
| 业务指标（Business metric） | “最终业务目标” | 决策真正要改善的公司级结果，通过对照实验测量 |
| 护栏指标（Guardrail metric） | “不能伤及无辜” | 新模型上线时绝不允许恶化的约束指标 |
| 基线（Baseline） | “傻瓜模型/对照模型” | 模型必须超越约定幅度的平凡预测器、启发式规则或现行系统 |
| 批量推理（Batch inference） | “离线提前算好” | 定时任务对所有实体评分并将结果存入存储供查询 |
| 在线推理（Online inference） | “实时模型” | 每次请求到达时由模型现场完成评分 |
| 影子部署（Shadow deployment） | “暗发布” | 新模型对实时流量打分，但系统并不采纳其输出 |
| 金丝雀发布（Canary release） | “小流量灰度” | 新模型接管一小部分且逐步扩大的流量决策，并随时准备回滚 |
| 反馈闭环（Feedback loop） | “模型自己训练自己” | 模型的历史决策改变了未来用于训练下一版模型的数据分布 |

## 延伸阅读(Daha Fazla Okumak)

- [Sculley 等，Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html): Çatışan Çeviri, Özellik Çelişkisi ve Modelin Çevresi Sistem Sınıfı Masrafları
- [Google，Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml)İlk model  İşaret tasarım ve eğitim- hizmet uyumluluğu
- [Breck 等，The ML Test Score (IEEE Big Data 2017)](https://research.google/pubs/the-ml-test-score-a-rubric-for-ml-production-readiness-and-technical-debt-reduction/): Ölçmek için 28 核对标准
- [Kohavi、Tang 与 Xu，Trustworthy Online Controlled Experiments (Cambridge University Press, 2020)](https://experimentguide.com/)Nasıl tasarlanır ve nasıl çalışır?
- [Sato、Wider 与 Windheuser，Continuous Delivery for Machine Learning (2019)](https://martinfowler.com/articles/cd4ml.html): Data、Model ve Deployment Streamline'nin Versiyonlandırma ve teslimat uygulaması
- [Google Cloud，MLOps: Continuous delivery and automation pipelines in machine learning](https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning)Eğitim ve hizmet otomasyonunun üç olgunluk aşaması
