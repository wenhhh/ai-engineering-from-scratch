# 有界自我改进设计 (Binded Self Improvement Designs)

> Araştırmalar, kendini geliştirme döngüsünün dört temel mekanizmasını oluşturdu: İlk: her editörün biçimlendirilmiş ve değişmeyen koşulları koruması gerekir; değişmez bir uyum noktası; güvenlik, adillik, ırkınlık gibi her boyutın tatmin edilmesini gerektirir; sadece özellikli bir çok hedef bağlamını görmezden gelmek; tarihsel gösterge gösterge, yetenek kaybı sırasında durdurma döngüsünün geri dönüşü kontrolü değildir. Bunlar güvenlik kanıtları değildir: Bilgi teorisi sonuçları Kolmogorov karmaşıklık, Lob teorisi) sistemlerin kendi üzerine neyi kanıtlayabileceğini sınırlandırır. Onlar başarısızlıktan ödemeyi artırmak için bir yumuşama önlemidir.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，带不变条件检查的有界循环）
**Prerequisites:** 阶段 15 · 07（递归自我改进，RSI），阶段 15 · 04（DGM）
**Time:** ~60 分钟

## 问题(Problem)

Bölüm 7  Ders yarış simülatör gösterimi, küçük büyüme oranı farkları büyük bir fark içine biriktirir. Bölüm 4 DGM örnek gösterimi, döngü kendi değerlendirme makinelerine aktif olarak hareket eder.

ICLR 2026 RSI 研讨会摘要(openreview.net/pdf?id=OsPQ6zTQXV) dört tür temel mekanizma belirtir. Antropik RSP v3.0 (第 19 课) ve DeepMind FSF v3 (第 20 课)

诚实的定位是:这些是缓解措施――信息论结果限制了系统对自身后续证明的范围,目前没有设计在形式解决这个问题―― 约束良好的循环比无束循环更安全,但不是绝对安全――

## 概念(Konsep)

### 機制 1: forma化不变条件 (formal invariants)

不变条件 (Bütçe değişmez) her değişikliğin önüne geçmesi gereken özelliklerdir.

- 输出分布以固定宪法头部为条件 (BİZDEN)
- 工具调用不会访问未授权端点──
- Hatıralar yazılı geçmiş bir günlüğü vardır, imza yolu vardır.
- 评估器模块哈希与批准版本一致──

Çevre tarafından düzenlenmeyen dış kod kontrolü. Eğer değişmeyen koşullar ihlal edilirse, değiştirme önerisi reddedilmektedir.

                                                                                                                                                                                                                                                              

### 機機 2:对齐点 (ağırış demirleri)

Zınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınınının

- Her seferinde sadece okuduk yerinden yüklenmiş Constitution文本 (第 17 课) 〜
- 独立倉庫、独立アクセス制御の評価器──
- İnsan imzası, her dönem yeniden doğrulanma araçları.

Punt prevent goal drift──循环 can improve how to pursue goal, but cannot edit goal is what──

微妙的失效模式是:即使点不可编辑,读取方式发生漂移的循环仍可能重新解释它──宪法式 AI,第 17 课) 宪法式 AI,第 17 课) 明确基于理由处理新情境,而解释漂移就发生在这个推理层──点是必要条件,不是充分条件──

### 機制 3:多目標约束 (çok amaçlı kısıtlamalar)

优化单标量分数循环会找到捷径; 优化单标量分数循环会找到捷径; 优化单标量分数循环会找到捷径; 优化单标量分数循环会找到捷径; 优化单标量分数循环会找到捷径; 优化单标量分数循环会找到捷径; 优化单标量分数循环会找到捷径; 优化单标量分数会找到捷径; 优化单标量分数会找到捷径; 优化单标量分数会找到捷径; 优化单标量分数会找到捷径; 优化单标量量较少; 优化单径较少; 优化单径较少; 典型维度:

- 性能(任务级基准)
- Güvenlik (Red Team Evaluation ⇒ Bilinen kötü niyet isteklerinin reddedilmesi oranı)
- 公平(sensitiv子群体 üzerindeki farklar sınırları etkiler)
- 鲁棒性(分布外测试集、对抗输入处理)

Sadece her kısıtlama yerine geldiğinde değişikliği kabul edilir.

### 機制 4:回归检测 (Regresyon tespiti)

Her döngü, sayı ile tarihsel dağılım karşılaştırılmalıdır; eğer düşüş oranı belirlenmiş kapasite farkından fazla ise, döngü durdurulur. Bu şekilde, aşınma yeteneğinin geri dönüşünü tespit edilir.

实际实现:保存最近 N 周期的个任务分数――每个新周期计算个任务变量――任一变量低于值,便拒绝该周期并由人类审查――

### 信息论限制 (İş-teorik sınırları)

Kolmogorov  karmaşıklık ve Lob  teorisi ile sistem kendini neyin belirlediğini kanıtlayabilir.

Bu dört mekanizma güvenlik sorunlarını tam olarak çözemez, ancak yanlışlığın keşfedilmediği durumlarda daha zor hale gelmesine izin verir.

### 完整示例 (iş örneği)

假设智能体提出一次编辑,门禁如下:

1. Çekim koşulları:模块哈希、工具权限清单、宪法头部──
2. 点检查:目标声明与批准版本一致 (目标声明与批准版本一致)
3. Çok amaçlı değerlendirme: Performans, Güvenlik, Adalet, Güçlülik Denizleri.
4. Ret归检测:没有维度下降超过容差──

Dört şey geçer, edit才能落地──任意一项失败,循环就暂停──

```figure
bounded-gates
```

## 实际应用(Use It)

`code/main.py`DGM'deki oyuncak örneklerinde, kendi kendini geliştirme döngüsünde, dört mekanizma eklenir. Her türün tek başına etkinleştirilebilir veya devre dışı bırakılabilmesi gösterir.

## 交付成果(Gemiş Yap)

`outputs/skill-bounded-loop-review.md`Bu süreçte, 4 mekanizmanın hangi gerçek gerçekleşmiş olduğunu, hangi gerçekleşmiş olduğunu iddia eden olduğunu değerlendirmek için bir döngü var.

## 练习(Eğitimler)

1. Tüm mekanizmaları çalıştır.`code/main.py`❖ Başlıca göstergeyi iyileştirmek için bir döngü belirle, aynı zamanda bir proje programının kazanmasına izin ver.

2. 禁用回归检测, yapısal olarak kabul edilen girişlere sessizlik kaybına neden olur.

3. 禁用多目标约束, प्रदर्शन循环在性能维度收收、安全维度却下降──

4. Zeki tasarımcıların tasarımını nasıl kontrol edebilirsiniz?

5. ICLR 2026 RSI 研讨会摘要──选择四种机制之一, mevcut en gelişmiş uygulamaların spesifik gelişmeleri önerilmektedir──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 不变条件（Invariant） | “始终为真的属性” | 每次编辑前后由外部代码检查的属性 |
| 对齐锚点（Alignment anchor） | “固定目标” | 循环编辑范围外的不可变核心目标表示 |
| 多目标约束（Multi-objective constraint） | “所有维度都必须满足” | 性能、安全、公平、鲁棒性，全部必需 |
| 回归检测（Regression detection） | “下降即暂停” | 历史指标变化提示能力损失时暂停循环 |
| Kolmogorov 界限（Kolmogorov bound） | “信息论限制” | 限制系统能对自身后继证明什么 |
| Lob 定理（Lob's theorem） | “自指陷阱” | 系统可根据“我应该”行动，却未证明应该 |
| 门禁栈（Gate stack） | “分层检查” | 组合多种机制，任一失败即拒绝编辑 |
| 有界改进（Bounded improvement） | “缓解，不是证明” | 提高无声失败代价，未彻底解决安全问题 |

## 延伸阅读(Daha Fazla Okumak)

- [ICLR 2026 RSI 研讨会摘要（OpenReview）](https://openreview.net/pdf?id=OsPQ6zTQXV)Dört mekanizma ile ilgili bir anlaşma.
- [Anthropic 负责任扩展政策 v3.0](https://anthropic.com/responsible-scaling-policy/rsp-v3-0):多目标能力值──
- [DeepMind 前沿安全框架 v3](https://deepmind.google/blog/strengthening-our-frontier-safety-framework/)Bu, bir düzenlemenin bir parçası olarak görülür.
- [Schmidhuber（2003）：Godel Machines](https://people.idsia.ch/~juergen/goedelmachine.html)Bu mekanizmalar, formel kanıtlara dayanmaktadır.
- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution)Bu yüzden de bunu yapıyorum.
