# 通過隔離与合并契约委派智能体工作(Verili temsilci İş İşleşme ve birleşme sözleşmeleri ile)

> Sadece birbirinden bağımsız çalışırlar, aynı zamanda akıllı bedenler gerçek zaman tasarrufu için çalışır.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 39、44 课
**Time:** 约 70 分钟

## 学习目标(Eğitim hedefleri)

- Gerçek bağımsızlık kararları komisyonun mantıklı olup olmadığını gösterir.
- Her çalışan için özel bir belgeye sahiplik hakkı ve açıklama belgesi dağıtılmaktadır.
- 根据依赖计算执行波次――
- 設計合并契约,安全组合智能体工作──

## 并行性检验 (Parallelizm Testi)

Bu yüzden kullanılabilir zekâlı daha fazla yetkiliyi bulunmaya çalışmayın.

-  iki araştırma farklı bilinmeyen konulara bağımsız olarak cevap verebilir;
-  iki farklı anlaşma ve belgelerin gerçekleşmesi;
- 审查者可检查已完成产品而不修改它;
- 缓慢的外部检查可与本地工作同时运行──

Eğer akıllı bir vücut aynı dosyalara ihtiyaç duyarsa, aynı kararlılık veya aynı değişen ortamda, devamlı bir şekilde hareket eder.

## 工作单元就是契约 (Bir İş Birimi Bir Sözleşmedir)

Her birim için gerekli olan:

| 字段 | 含义 |
|---|---|
| 目标（Goal） | 一个可观察结果 |
| 负责人（Owner） | 一个承担责任的工作者 |
| 路径（Paths） | 独占写入所有权 |
| 依赖（Dependencies） | 开始前必须完成的单元 |
| 证明（Proof） | 返回给集成者的确切证据 |
| 交接（Handoff） | 变更文件、所作决定、剩余风险 |

İşleme sonrası birim değil.`app/accounts.py`Tekrar kontrol gerçekleştirmek için, fokus hesap testi kullanmak bunu kanıtlamak için yeterli değil.

## 隔離的三个层次 (Ayrınma Üç Katmanlı)

1. **文件系统隔离（Filesystem Isolation）：**独立工作树或沙箱防止意外共享编辑──
2. **所有权隔离（Ownership Isolation）：**契约防止 iki işçi aynı yolla edit etmeyi istemez.
3. **状态隔离（State Isolation）：**独立日志与输出 bir işçinin diğerinin kanıtı üzerine örtbas etmesini önlemek.

文件系统隔离不能解决所有权──两个干净工作树仍可能产出冲突设计──合并契约必须在工作开始前解决共享接口问题──

```mermaid
flowchart TD
  P[已批准计划] --> A[API 工作单元]
  P --> D[文档工作单元]
  A --> H1[证明与交接]
  D --> H2[证明与交接]
  H1 --> R[只读集成审查]
  H2 --> R
  R --> G[完整验证关卡]
```

## 集成者不重做工作 (Integrator İşleri Yeniden Yapmaz)

集成者应:

1. 确认每份交接符合分配范围;
2. 阅读证明输出,而不只是工作者摘要;
3. 按依序组合变更;
4. 运行完整的跨单元关卡;
5.  gizlenme alanının genişlemesini reddetmek;
6. Çatışma kaydını yeni kararlar için, sessizce düzenlemek yerine.

Eğer bir bütünleşme işçinin büyük kısmını yeniden yazması gerekiyorsa, orijinal ayrılma yanlış bir sonuç olacaktır.

## 人工与智能体角色 (İnsan ve ajan rolleri)

Komisyon, yapay yargıyı ortadan kaldırmayacaktır. Açık davranışları, riskleri, yetkileri veya geri dönüşü olmayan maliyetleri değiştirme seçeneği hala yapayındır. Akıllı bedenler sınırlı araştırmalar, gerçekleştirmeler, doğrulama ve incelemeler yapabilir.

Bu, kalibrli özerklik (Calibrated Autonomy): kanıt ve geri dönüşü, yeterli zaman özgürlüğü sağlamak, son büyük zaman ayarlama kontrol noktası

## 动手实现(Build It)

实验检查路径重叠、验证依赖、计算安全执行波次,并写入 `outputs/delegation-plan.json`- Evet.

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Arşivini birleştirmek için`app/`◊ planın durdurulması gerekir, çünkü bu yollar API'yle 单元重叠――

## 练习(Eğitimler)

1. Gerçekleşmek ve iki bağımsız çalışma birimi ve bir bütünleşmeci olarak bölünmek.
2. şebekeme kararını açıklamak için bağımsız görünen bir ortaklık bul.
3. 添加一个只读研究工作者,输出事实表──
4. 添加合并关卡,将最终变更文件集合与全部单元契约比对对──
5. İşçi başarısızlığı için kuralları tanımlamak

## 延伸阅读(Daha Fazla Okumak)

- [Reid Smith：契约网协议（The Contract Net Protocol）](https://doi.org/10.1109/TC.1980.1675516), dağıtılmış görev dağılımı ve sonuç raporlarının erken biçimlendirilmesi üzerine bir açıklama.
- [Eric Horvitz：混合主动用户界面原则（Principles of Mixed-Initiative User Interfaces）](https://dl.acm.org/doi/10.1145/302979.303030), otomatisiyon hakkında konuşmalı, kontrolü ne zaman geri vermeli, ne zaman hareket etmeli, ne zaman yapmalı.

## 保留产物(Neyi saklarsınız)

Kalmak`outputs/delegation-plan.json`                                                                                                                                                                                                                                                              
