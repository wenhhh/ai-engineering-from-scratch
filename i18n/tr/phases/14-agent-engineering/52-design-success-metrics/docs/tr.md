# Sonuç ortaya çıkmadan önce tasarım başarısı göstergesi (Designing Success Metrics Before the Result Exists)

> 量应回答决策问题,而非装饰仪表盘──从目标出发,推导问题,再选择能回答问题的最小指标集合──

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 47、51 课
**Time:** 约 70 分钟

## 学习目标(Eğitim hedefleri)

- Başarı hedeflerini belirleyen sorunlar ve göstergeleri:
- 观察结果前定义值、窗口、来源与方向──
- Sonuç göstergesi ile                                                                                                                                                                                                                                                             
- 让评估证匹配构建必须支持的决定――

## 目標、問題、度量(Müddet, Soru, Metrik)

Bir hedefden başlayarak:

> 缩短识别受影响服务的时间,同时不增加不安全操作──

推导问题:

- Çok hızlı bir şekilde doğru bir hizmet mi?
- 识别出服务的比例是多少正确的?
- Sadece okuyacak mısın?
- 工作流, polis ihmalini veya operatörlerin iş yükünü artırdı mı?

Sonra bu sorunları işletilenebilir ölçüm göstergesine dönüştürmeyi seçti.

```mermaid
flowchart LR
  G[目标] --> Q1[成效问题]
  G --> Q2[风险问题]
  Q1 --> M1[成效指标]
  Q2 --> M2[护栏指标]
  M1 --> D[决策规则]
  M2 --> D
```

## Bir Metrik Bir Sözleşme Gerektirir)

Her gösterge gerektirir:

| 字段 | 示例 |
|---|---|
| 名称（Name） | `median_identification_seconds` |
| 方向（Direction） | 至多 |
| 阈值（Threshold） | 120 |
| 窗口（Window） | 十次事故回放 |
| 来源（Source） | 回放事件日志 |
| 人群（Population） | 试点中的值班工程师 |
| 类型（Kind） | 成效或护栏 |

没有来源与窗口,数字无法复现;没有值,数字无法驱动决定──

## 成效、护与反向指标(Ketişim, Garderrail ve karşı-metrik)

- **成效指标（Outcome Metric）：**期望 durumu iyileşecek mi?
- **护栏（Guardrail）：**Sıkı bir bağ hâlâ var mı?
- **反向指标（Counter-metric）：**Yerel iyileşme maliyetleri veya zararları başka bir yere mi taşıyacak?

事故 iş akışı için, sadece hız yetersiz¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

## 离线与在线证据(Offline ve Online Deliller)

离线回放, tekrarlanabilirliği ve sınır kapsamını destekler.  边界试点, gerçek davranışları, güven ve iş akımının etkilerini gözlemlemeye yardımcı olur.

Bu, gerçek kullanıcıların deneme riskini üstlenmesine izin vermek için, sadece gerçekleştirilen şey için değil, en düşük maliyetli kanıtlar elde etmek için kullanılabilir.

## Önceden karar ver, yeniden ölçmek

Sonuçları görmeden önce, açık sonuçları yazmak başarısız veya belirsiz olduğunda nasıl ele alınırsa, ekip, gerçekleştirilmiş olanları korumak ve değerleri düzenlemek için çalışabilir.

Örneğin:

- 通過: servis识别正确率至少0.9,时间中位数至多120秒;
- 失败: herhangi bir üretim kaydı veya doğru oranı 0.75'ten düşük;
- 模糊: küçük ve büyük bir gelişme, daha büyük bir geri dönüşüm gerektirir.

## 动手实现(Build It)

实验证测量计划,评估包含边界值的值,记录缺失值,并写入 `outputs/measurement-report.json`- Evet.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

                                                                                                                                                                                                                                                              

## 练习(Eğitimler)

1. Bir başarı hedefi ile üç sorunu yönlendirelim.
2.                                                                                                                                                                                                                                                               
3. Her bir gösterge için bir kaynak, bir insan topluluğu ve bir pencere tanımlanır.
4. Önemli bir değer oluşturmak için, başarısızlık ve belirsiz kararlar alınmalıdır.
5. Bir kolay bir şekilde toplanıp değiştiremeyeceğin bir belirteci bul, onu kaldır.

## 延伸阅读(Daha Fazla Okumak)

- [Basili：软件建模与测量，目标／问题／度量范式（Software Modeling and Measurement: The Goal/Question/Metric Paradigm）](https://drum.lib.umd.edu/items/8119803a-362b-42ec-b6ce-2311713e7236), açık hedeflerden kullanılabilir ölçümler hakkında tartışmak.
- [Basili、Caldiera 与 Rombach：目标—问题—度量方法（The Goal Question Metric Approach）](https://www.cs.toronto.edu/~sme/CSC444F/handouts/GQM-paper.pdf)Bu yöntemin, karşılaştırıldığında, geliştirme sistemleri olarak kullanılacağı tartışılmıştır.

## 保留产物(Neyi saklarsınız)

Kalmak`outputs/measurement-report.json`                                                                                                                                                                                                                                                              
