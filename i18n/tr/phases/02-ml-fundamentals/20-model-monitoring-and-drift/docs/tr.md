# 生产环境模型监控:数据漂移与概念漂移(İşlemede Modeller İzlemek  Veri Drift ve Konsep Drift)

> 已部署的模型失效时往往不会抛出任何报错. Gerçek dünya eğitim verilerinden giderek uzaklaşırken, bu hataları tam olarak kontrol etmekle kalır.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 09 课（模型评估）、第 16 课（异常检测）与第 19 课（机器学习系统设计）
**Time:** ~110 分钟

## 学习目标(Eğitim hedefleri)

- Dört aşamada izleme sinyallerini seçin: Sistem Sağlığı, Giriş Özellikleri, Model Önceden Görüşme ve İş Sonuçları
- 根据联合分布中发生变化的因子,区分协变量漂移 (Böyük dağılımında meydana gelen değişimlerin faktörlerine göre)
- 0 gerçekleştirilen grup istikrar göstergesi PSI) 双样本 Kolmogorov-Smirnov 统计量以及卡方检查
- Sıkı referans penceresi ile kaydırıcı mevcut pencerelere karşı, açıklayın pencerenin büyüklüğü nasıl ses ve yanıt gecikmesini tartıyor
-  tasarım bir kombinasyon etkisi ölçümleri  çoklu kontrol kuralı doğrulamak ve sürekli etki kuralı uyarı stratejisi, yanlış raporlama engelleme
- 判断哪类漂移需要重新训练 哪类需要先收集新标签 哪类无需立即操作

## 问题(Problem)

Bir ödeme rüzgar kontrolü modeli 95% doğruluk oranıyla çevrimiçi olarak yayınlandı. İki ay sonra bir pazarlama faaliyeti daha yüksek bir müşteri fiyatı ile yeni kullanıcılar getirdi.

Bu süre zarfında, model servis, her bir talebe HTTP 200'e geri döndü, istek geç kalmıştı, kayıtta da hiçbir hata yoktu. Ekibin bulduğu sorunun ilk sinyalinin bir kaç hafta sonra finansal açıdan gelen bir reddedilme raporudur.

软件监控只检查服务有没有响应;模型监控则检查答案是否仍然准确;输入数据是否还像训练时的数据; 软件监控只检查服务有没有响应;模型监控则检查答案是否仍然准确;输入数据是否还像训练时的数据; 软件监控只检查服务有没有响应;模型监控则检查答案是否仍然准确;输入数据是否还像训练时的数据; 软件监控只检查服务有没有响应; 软件监控只检查服务有没有响应;模型监控则检查答案是否准确;输入数据是否像训练时的数据; 输入数据是否还像数据. 本课将从零构建到完成第二工作的统计指标; 滑窗与告警策略.

## 概念(Konsep)

### Neyi izleyeceksin ?

監控四層をカバーすべきだ. 前三層は早期予報を提供できる. Sadece dördüncü aşama doğrudan modelin doğru olup olmadığını ölçer.

| 层次 | 监控信号 | 何时可用 | 它回答的问题 |
|---|---|---|---|
| 系统健康（System health） | p50 与 p99 延迟、错误率、吞吐量、内存 | 实时 | 服务正常应答吗？ |
| 输入（Inputs） | 各特征分布、缺失值率、数据模式（Schema）、新出现类别 | 实时 | 线上数据还像训练数据吗？ |
| 预测（Predictions） | 分数分布、正类预测率、默认兜底输出占比 | 实时 | 模型的输出行为和之前一致吗？ |
| 结果（Outcomes） | 准确率、精确率、校准度、业务指标 | 标签延迟到达之后 | 模型预测得还准吗？ |

输入监控, bu dersin merkezinde yer alır çünkü gerçek etiket gelmeden önce etkisiz hale gelebilir.

### Üç çeşit sürükleme)

输入 `x`Etiketler`y`Birleştirilmiş dağılım iki eşit fiyat ayrıştırma biçiminde yazılabilir:

```math
P(x, y) = P(x) \cdot P(y \mid x) = P(y) \cdot P(x \mid y)
```

Her hareket değişikliğinin nedeni farklıdır:

| 漂移类型 | 发生变化的部分 | 保持不变的部分 | 支付风控示例 | 哪个监控能看到 |
|---|---|---|---|---|
| 协变量漂移（Covariate drift） | `P(x)` | `P(y \| x)` | 更多客单价更高的 App 用户涌入 | 输入监控 |
| 先验漂移（Prior drift） | `P(y)` | `P(x \| y)` | 攻击期间欺诈率翻倍，但欺诈订单长相没变 | 预测与结果监控 |
| 概念漂移（Concept drift） | `P(y \| x)` | 可保持不变 | 同样金额的订单如今对应不同的欺诈风险 | 仅结果监控可见 |

Gama  et al   `P(y | x)`Değişiklik gerçek kavramın hareketini, sadece değişimini belirler.`P(x)`Değişmez.`P(y | x)`Bu değişimlerin adı ise 虚拟漂移── onların genel anlatısı da zaman şeklinde 突发型、渐增型、缓变型、周期重现型─ olarak ayrılır.

协变量漂移 her zaman model performansını incitmez.`P(y | x)`Yeni girişlerle karşı karşıya kalırken doğruyu belirleyebilir; ancak akım, eğitim verisi yoksun bir bölgeye veya yakın karar sınırlarına girerse, doğruluk oranı hala düşebilir.

### 延迟标签

Gerçek sonuçlar genellikle uzun süre sonra gönderilen tahminlerle geri alınır.

| 业务问题 | 标签何时到达 |
|---|---|
| 广告点击 | 数秒内 |
| 未来 30 天流失 | 30 天后 |
| 银行卡欺诈 | 收到拒付通知时，通常在数周之后 |
| 贷款违约 | 数月甚至数年 |

Etiket ulaşmadan önceki bu boş dönemde, elinde sadece giriş ve tahmin vardı, gerçek sonuç yoktu. Lütfen önce giriş ve tahminleri izleyin, t.b. etiket geri akışı sonra yeniden bağlantı kurun, sadece etiketlerin elde edilen örneğinde hesaplama sonuçları göstergesi bulunmaktadır. Bu ders gösterisi 500'den fazla olayın etiket gecikmesini ayarladı, bu nedenle sonuçlar izleyici tarafından görülürken 500'den fazla olayın penceresi olacaktır.

### Reference window ile mevcut pencereler

Her seferinde iki örnekle karşılaştırıldığında test yapılır:

- **参考窗口（Reference window）。**Genellikle eğitim verileri veya yapay nükleer deneyden geçiren sabit üretim döneminin verileri vardır.
- **当前窗口（Current window）。**Son bir olay, örneğin son bir olay.`N`条 olay veya son `T`Küçük bir zamanın verileri.

滑窗每次向前移动小于窗长的步长,因此相邻窗会重叠;滚窗(Tumbling window) 每次直接前进整个窗长度──窗大小是一种权衡: çok küçük pencereler tepki gösterir, ancak kolayca随机噪音的漂移; çok büyük pencereler istikrarlıdır, ancak gerçek değişiklikleri çok geç buluyor──

周期性(Sezonal) ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒   ⇒ ⇒ ⇒  ⇒ ⇒      ⇒       ⇒                                                                                                                                                      

### 群体稳定性指标 (Population Stability Index, PSI)

PSI  Güvenli değerlendirme alanı. Önce referans örneklerini birkaç kutuya ayırmak. Genellikle referans örneklerinin sayısı 10 kutuya ayrılır, her kutu referans örneklerinin %10'unu oluşturur.

```math
\text{PSI} = \sum_{\text{bins}} (\text{current\_share} - \text{reference\_share}) \cdot \ln\left(\frac{\text{current\_share}}{\text{reference\_share}}\right)
```

Eğer bir bölge oranı 0, sayı oranı sonsuz büyüktürse, bu nedenle her oranı çok küçük bir doğru değere kesmek gerekir. Örneğin 0.0001) ⋅PSI ≠ ≠ ≠ ≠ ≠ ∞, bu oranın, referans dağılımının KL ≠ ≠ ∞ ve referans dağılımının KL ∞ arasındaki ∞ ile eşit olması gerekir.

工程 uygulamasında sık sık sabit deney bölgeye göre PSI açıklama: 0.1'den aşağı, 0,1'den 0.25'e kadar, ortalama ve belirgin bir etkisi, 0.25'den yüksek bir etkisi. Ancak bu bölgeyi deney olarak belirleyin, ciddi bir varsayım testi yerine.

### Kolmogorov-Smirnov 统计量

双样本 KS 统计量 `D`İki deney toplam dağılım işlevi (ECDF) arasındaki en büyük dikey mesafe:

```math
D = \max_x \left\lvert F_{\text{reference}}(x) - F_{\text{current}}(x) \right\rvert
```

İki tamamen aynı örnek .`D`0'dan tamamen farklı.`D`1, ve bunun öncesine gerek yoktur.`n * m / (n + m)`Kolmogorov'un karşılaştığı sonuçlar...

Örnek miktarı çok büyük olduğunda, hatta küçük ve iş anlamı olmayan bir kayma olsa da, p değerinin de 0'ya yakın düşmesi gerekir. Eğer her pencerede bir milyon olay varsa, sadece 0.02 standart farkı hareketinin statistik olarak önemli olduğu belirlenecektir.`D`Bu nedenle, bu durumun bir sonraki sonucu olarak, D ve p değerinin iki katı değerden fazla olmasıdır.

### 类特征的卡方检查

Ödeme Yolu'nun bu sınıf özellikleri için, bir iki satır oluşturun; referans penceresi, mevcut penceresi, her sınıf bir sıra bir dizi çizelgeyi oluşturur.

```math
\begin{aligned}
\text{expected}[r][c] &= \text{row\_total}[r] \cdot \text{column\_total}[c] / \text{grand\_total} \\
\text{chi2} &= \sum_{\text{cells}} (\text{observed} - \text{expected})^2 / \text{expected}
\end{aligned}
```

- Evet .`k`个类别,该检验有 `k - 1`个自由度── eğer bir sınıf sadece mevcut pencerede ortaya çıkarsa, çok büyük bir karakterin katkıda bulunur, böylece inceleme hassaslığı yeni sınıfların ortaya çıkmasına yakışır olur. Cramer'in V'si, karşı karşı karşı karşı etki miktarıdır: sadece iki satırlı bir bağlantı tablosunda, eşit olarak `chi2 / grand_total`Çekirde kök.

### 告警值与误报控制

Her değişim gerçekleşmediğinde, her bir istatistik kontrolü hala var.`alpha`概率の誤報率── 監控システム往往同時数十 deneme çalıştırır: Eğer her saatte `alpha = 0.05`检查 50 个特征,即便系统风平浪静,每天也会产生约60次误报不用长时间,值班人员就会彻底无视告警

Aşağıdaki dört kural polislerin gerçek bir değeri olabilmesini sağlayabilir:

1. **做多重检验校正。**Bonferroni 校正把总显著性水平 `alpha`均分给每项检查. 本课演示在两项检查上设定家族 `alpha`0.01 için, bu nedenle tek bir test  değer 0.005 olarak.
2. **要求满足效应量门槛。**Sadece PSI'de.`D`Cramer'in V'i de aynı şekilde.
3. **要求持续性。**连续 `k`个窗口都出现漂移才发告警 演示采用 `k = 2`)。
4. **把预警和告警分开。**轻微异常发给监控看板 (Alerts), gerçekten müdahaleye ihtiyacı olan haberdar polisler sadece insanları uyarmak için uyarı)

演示程序直观, 2. maddenin kurallarının etkisini göstermiştir: normal pencerelerin birinin karekâbı p  değerinin 0.0009                                                                                                                                                                                                                                             `alpha`), ama Cramér'in V'i 0.1'e fazla değil.

### 重训练触发条件

工程中常见重训触发器 üç türde bulunur:

- **定时触发（Schedule）。**Her hafta veya her ay tekrar çalışmak. Bu basit bir şey, ama veriler değişmezken, tekrar veriler değişirken, tekrar çalışmak gibi.
- **漂移触发（Drift）。**Önemli özelliklerin giriş süresi  değerinden fazla devam ederken 触发重训──
- **性能触发（Performance）。**Sonuç olarak, gösterge düştüğünde, toleransın azalması nedeniyle yeniden eğitime başlandı.

Ne hareket yapılması gerektiği, hangi hareketin meydana geldiğine bağlıdır:

| 漂移类型 | 有效应对方式 |
|---|---|
| 协变量漂移，准确率稳定 | 通常无需动作，继续盯紧结果指标即可 |
| 协变量漂移到样本稀疏区域 | 用包含这些新区域的近期数据重新训练 |
| 先验漂移 | 重新校准模型输出概率，或调整决策阈值 |
| 概念漂移 | 必须先收集新标签。拿旧标签重训只会把过时概念再学一遍 |

Yeniden eğitim tamamlandıktan sonra, lütfen son etiketlenen verilere yeni modelleri test edin, sistem tasarımının bir sınıfındaki gölgelerle bir çerçeve aşamasında adım adım yayınlayın, sonra referans penceresini yeni eğitim verilerine yeniden koyun.

```figure
mlprod-drift-psi
```

## 动手实现(Build It)

`code/main.py`中的代码仅使用Python 标准库──

### İlk adım: PSI ile

Çekilmezlik, örneklemenin 10'u, kullanın.`bisect_right`Her sayıdaki değerini bul.

```python
def quantile_edges(reference: list[float], bins: int = 10) -> list[float]:
    ordered = sorted(reference)
    n = len(ordered)
    edges = [ordered[min(n - 1, (n * i) // bins)] for i in range(1, bins)]
    return sorted(set(edges))


def psi_from_fractions(expected: list[float], actual: list[float], eps: float = 1e-4) -> float:
    total = 0.0
    for e, a in zip(expected, actual):
        e, a = max(e, eps), max(a, eps)
        total += (a - e) * math.log(a / e)
    return total
```

### 第2 步:KS 统计量与p 值

Aynı zamanda iki sıralanmış örneği tarayın: her farklı değerle karşılaştığında, önce iki örneğin tüm tekrarlamalarını geçerek, iki toplama dağılım işlevi arasındaki farkı yeniden karşılaştırın. Böylece tekrarlama değerini doğru bir şekilde işleyebilirsiniz.

```python
def ks_statistic(sample_a: list[float], sample_b: list[float]) -> float:
    a, b = sorted(sample_a), sorted(sample_b)
    n, m = len(a), len(b)
    i = j = 0
    d = 0.0
    while i < n and j < m:
        x = min(a[i], b[j])
        while i < n and a[i] <= x:
            i += 1
        while j < m and b[j] <= x:
            j += 1
        d = max(d, abs(i / n - j / m))
    return d
```

Kolmogorov'un değerini değerlendirmek`2 * sum((-1)^(k-1) * exp(-2 k^2 lambda^2))`, içinden `lambda = sqrt(n * m / (n + m)) * D`- Evet.

### Üçüncü adım: Karapanı kontrol etmek

`chi2_sf`通过正则化上不完全马函数计算卡方生存函数:小自变量用级数展开,大自变量用连分式展开──`chi_square_test`构建两行列联表、计算卡方统计量,并返回 p 值与Cramér's V──

```python
def chi_square_test(reference_counts: dict[str, int], current_counts: dict[str, int]) -> ChiSquareResult:
    categories = [c for c in sorted(set(reference_counts) | set(current_counts))
                  if reference_counts.get(c, 0) + current_counts.get(c, 0) > 0]
    rows = [[reference_counts.get(c, 0) for c in categories], [current_counts.get(c, 0) for c in categories]]
    row_totals = [sum(r) for r in rows]
    grand = sum(row_totals)
    if len(categories) < 2 or 0 in row_totals:
        return ChiSquareResult(0.0, 0, 1.0, 0.0)
    statistic = 0.0
    for col, _ in enumerate(categories):
        col_total = rows[0][col] + rows[1][col]
        for r in range(2):
            expected = row_totals[r] * col_total / grand
            statistic += (rows[r][col] - expected) ** 2 / expected
    dof = len(categories) - 1
    return ChiSquareResult(statistic, dof, chi2_sf(statistic, dof), math.sqrt(statistic / grand))
```

### 4. adım: Çekim penceresi ve hareket izleyicisi

`SlidingWindow`Kullan .`deque`维护 son zamanlarda `size`条事件;`DriftMonitor`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `check`方法 for each numeric characteristic return PSI ∞`D`KS p                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

### 第5 步:Bilgi kurma stratejisi

警策略 警策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策策

```python
def level(self, metrics: dict[str, float]) -> str:
    if "psi" in metrics:
        if metrics["psi"] >= self.psi_drift or (metrics["ks"] >= self.ks_drift and metrics["ks_p"] < self.alpha):
            return "drift"
        return "warn" if metrics["psi"] >= self.psi_warn else "ok"
    if metrics["p"] < self.alpha and metrics["v"] >= self.min_cramers_v:
        return "drift"
    return "warn" if metrics["p"] < self.alpha else "ok"
```

`update`Sıkı bir şekilde tekrar dön .`ALERT`, ve polis alarmı açıldıktan sonra ilk defa normalleşmiş pencerelere geri döndü .`resolved`- Evet.

### 6. adım: Geçici veri akışına girdi

合成 veri akışı 9000 条 ödeme olayı içerir, her kayıtla `amount`- Evet.`channel`Ve dolandırıcılık .`label`,共分为四段:

| 事件区间 | 金额（Amount） | 渠道占比（app, store, web） | 标签分界线 | 变化类型 |
|---|---|---|---|---|
| 0 到 2999 | 均值 100，标准差 20 | 35%、15%、50% | 120 | 参考基准期 |
| 3000 到 4999 | 均值 118，标准差 24 | 60%、10%、30% | 120 | 协变量漂移 |
| 5000 到 6499 | 均值 100，标准差 20 | 35%、15%、50% | 120 | 恢复正常 |
| 6500 到 8999 | 均值 100，标准差 20 | 35%、15%、50% | 105 | 概念漂移 |

Model: 2000'den önceki olaylara uygun.`amount`值规则── pencerenin kapasitesi 500 条事件、步长为 250 条,标签延迟 500 条事件才到达──

```bash
python3 code/main.py
npx tsx code/main.ts
```

```console
  end    PSI   KS D   chi2 p    acc  levels (amount/channel/accuracy)  events
 3000  0.010  0.041  3.0e-01  0.932  ok/ok/ok
 3250  0.152  0.163  7.6e-06  0.924  drift/warn/ok
 3500  0.463  0.298  2.8e-26  0.936  drift/drift/ok                     ALERT amount
 3750  0.609  0.343  3.5e-35  0.942  drift/drift/ok                     ALERT channel
 ...
 5500  0.026  0.044  2.6e-01  0.898  ok/ok/ok                           resolved amount, resolved channel
 ...
 7250  0.040  0.048  7.1e-01  0.848  ok/ok/drift
 7500  0.022  0.039  6.1e-01  0.778  ok/ok/drift                        ALERT accuracy
```

Bu çıkışını açıklamak için:

- **协变量漂移。**漂移从第3000条开始,`amount`告警在 3500 时触发; etiket kuralları değişmediği için, doğruluk oranı 0.89 ila 0.95 arasında sabit kalmıştır.
- **恢复正常。**第 5000 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条 条  条  条 条                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  
- **概念漂移。**6500 条 başlayan kavram süresi, giriş özelliklerinin kendisinde değişmediği için tüm giriş izleme kontrolü sessiz kalır; doğru oranı 0.946  ından 0.76 0.79 〜 doğru oranı polis tarafından 7500 时触发, değişim 1000 条 geç oldu, bunların 500 条 条 正是标签延迟造成的.

## 实际应用(Use It)

**scipy。** `scipy.stats`Bu iki testin gerçekleşmesi ve statistikal değerler bizim el yazma kodumuzla uyumludur.

```python
from scipy import stats

result = stats.ks_2samp(reference_amounts, current_amounts)
print(result.statistic, result.pvalue)

table = [[1000, 700, 300], [140, 290, 70]]
chi2 = stats.chi2_contingency(table)
print(chi2.statistic, chi2.pvalue, chi2.dof)
```

Biz de kendiliğimizde olacağız.`ks_statistic`和 `chi_square_test`1.18.1'de yapılan bir inceleme ile birlikte: KS 统计量、卡方统计量和卡方 p 值均在浮点精度内完全相合; 200 组随机样本对, KS p 值与 scipy 值差最多为其值的18%,最大差出出极小的 p 值区域――

Bu fark farklı hesaplama yöntemlerinden kaynaklanmaktadır: Kodumuz Kolmogorov'un bölünmesini kullanıyor; iki örnek 10 bin'den fazla element içermezse,`ks_2samp`默认采用精确计算法,其渐近模式也将使用整体有效样本量套用有限样本分布.`chi2_contingency`默认会应用 Yates 连续性校正, bu nedenle statistika da biraz farklı olacaktır.

**开源监控库。**Birçok açık kaynaklı araç bu istatistik denetimlerini rapor ve tablo ile birleştirir:

- **Evidently**按列自动挑选漂移检测方法: When reference集 does not exceed 1000 行, the number value of rows with KS 检测、类别列 with card test; 较大数据集上则默认使用Wasserstein 距离与值为0.1 的Jensen-Shannon 散度,同时支持选用PSI──
- **NannyML**能在标签到前预估模型表现──它的基于信任的性能估计;;CBPE) iyi bir kurulumla yapılan tahmin olasılığına bağlıdır;NannyML 文档明确指出 CBPE 适用于协变量偏移,但无法应对概念漂移如本课演示所示,只有真标能揭露概念漂移──
- **TensorFlow Data Validation**Sıralama aşamalarındaki veri parçalarına karşı kullanılır: L-sonuz mesafeyi kullanan sınıf özellikleri, yakın Jensen-Shannon ızgarasını kullanan sayısal özellikler; ayrıca eğitim verileri ile çevrimiçi servis verileri karşılaştırmayı destekler. Bu, aşağıdaki ders için özellik depolama temasıdır.

Bu ders, bu araçların temel aşamasının ne olduğunu ortaya çıkarırken, olgun araçlar bu temel üzerinde depolama, zaman düzenleme, görsel tablo ve daha fazla kontrol yöntemini tamamlıyor.

对于大语言模型应用,基础设施阶段的[LLM 可观测性课](../../../17-infrastructure-and-production/13-llm-observability/docs/en.md) Link Tracking ve Evaluation araçlarını açıkladı, ancak bu ders, giriş çıkış dağıtım kontrolü ile ilgili temel fikirlere de uygundur.

## 交付物(Gemiş Ol)

本课交付物为 `outputs/skill-drift-monitoring.md`Bu beceri yeni bir model planlama ve izleme sisteminde kullanılabilir, ayrıca hareketli polislerin hareketli olduğunu belirleyen adım adım olarak belirlenebilir: hangi aşamaların hareketli olduğunu belirlemek, hangi aşamaların hareketli olduğunu belirlemek, hangi aşamaların hareketli olduğunu belirlemek ve izlemeyi sürdürmek, yeniden düzenlemek, etiketlemeyi tamamlamak veya yeniden eğitmek için seçilmelidir.

## 练习(Eğitimler)

1. Bölüm pencerelerinin büyüklüğünü 200 ve 2000 条 olayların yeniden kaydedilen veri akışına, 3000 条 öncesindeki yanlış uyarı sayısı ve uyarı tetikleme gecikmesi kaydedilen kayıtlara göre değiştirmekle birlikte.
2.  ayar `n_tests=1`- Evet.`patience=1`ile`min_cramers_v=0`5000-6500 arasında normal bölgede kaç kez haber geldi.
3. Yeni bir ortalama değer 100 条 olay artışı 0.01 ′ın ilerleme özelliklerini, PSI ve KS 哪个信号更早报警──
4. Aynı 10 oranlı bir kutuda Jensen-Shannon mesafesini gerçekleştirir ve her pencerede PSI ile karşılaştırılır.
5. Yeni bir model doğruluk tahmin oranı izleyicisi, kavram süresi sırasında neden sessiz kaldığını açıkladı.

## 核心术语(Key Terms)

| 术语 | 通俗说法 | 准确含义 |
|------|----------------|----------------------|
| 数据漂移（Data drift） | “数据变了” | 相比参考窗口，输入、预测或标签的分布发生了变化 |
| 协变量漂移（Covariate drift） | “来了不同类型的新用户” | `P(x)` 发生变化而 `P(y \| x)` 保持不变 |
| 先验漂移（Prior drift） | “正样本比例比以前高了” | `P(y)` 发生变化而 `P(x \| y)` 保持不变，也称标签偏移（Label shift） |
| 概念漂移（Concept drift） | “游戏规则变了” | `P(y \| x)` 发生变化，导致相同的输入如今对应不同的正确答案 |
| 参考窗口（Reference window） | “基准数据” | 固定的对比样本（通常是训练数据），每个当前窗口都与之比较 |
| PSI | “稳定性分数” | 对称的分布差异指标：各分箱中（当前占比减参考占比）乘以两者比值的自然对数之和 |
| KS 统计量 | “KS 检验” | 两条经验累积分布函数之间的最大垂直距离 |
| Cramér's V | “类别特征效应量” | 缩放到 0 至 1 区间的卡方统计量 |
| 标签延迟（Label delay） | “真实结果晚点才到” | 做出预测与真实业务结果回流之间的时间间隔 |
| 告警疲劳（Alert fatigue） | “告警刷屏麻木了” | 因绝大多数告警都是误报，导致值班人员开始忽略告警 |

## 延伸阅读(Daha Fazla Okumak)

- [Gama 等，A Survey on Concept Drift Adaptation (ACM Computing Surveys, 2014)](https://research.tue.nl/en/publications/a-survey-on-concept-drift-adaptation)Gerçek sürüş ve sahte sürüş, sürüş biçimi ve uyum yöntemi genel özet
- [Rabanser、Günnemann 与 Lipton，Failing Loudly: An Empirical Study of Methods for Detecting Dataset Shift (NeurIPS 2019)](https://arxiv.org/abs/1810.11953): Data集偏移检测的双样本检验实证研究
- [Lu 等，Learning under Concept Drift: A Review (2020)](https://arxiv.org/abs/2004.05785)Bu nedenle, bu konularda, bir araya gelmek için, bir çözüm yolu seçin.
- [Yurdakul，Statistical Properties of Population Stability Index (Western Michigan University, 2018)](https://scholarworks.wmich.edu/dissertations/3208/)PSI: Örnek ve kutu sayısı değişiminin istatistikal doğası
- [scipy.stats.ks_2samp 文档](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ks_2samp.html)İki örnek: KS 检验的精确法与渐近 p 值计算说明
- [Evidently：数据漂移检测原理](https://docs.evidentlyai.com/metrics/explainer_drift): Liste türü ve veri büyüklüğü üzerine otomatik olarak seçilen öntanımlı inceleme yönteminin kuralları
- [NannyML：性能预估](https://nannyml.readthedocs.io/en/stable/how_it_works/performance_estimation.html):CBPE 算法原理 ve onun uygulanabilirlik şartları
