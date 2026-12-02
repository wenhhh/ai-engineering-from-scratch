# 绘制假设地图,先解决风险最高的一项(Haritli tahminleri ve en riskli olanı önce çöz)

> 路线图把不确定性藏在功能里.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 48 课
**Time:** 约 65 分钟

## 学习目标(Eğitim hedefleri)

- Önerilen çalışmaların belirgin bir varsayım olarak çevrilmesi.
- Bölüm: Etkilerini değerlendirmek, belirsizlik ve geri dönüşü olmayanlık
- 风险而非热情选择下一项实验──
- Test sübeti ile karar yerine test sübeti kullanmak

## Her yapıda bahis var.

事故工具可能依赖以下条件全部成立:

- 警警上下文 yeterli bilgi tanımlama hizmetleri vardır;
- 工程师信任并非自推推的建议;
- 期望响应时间在运维上有意意;
- 无需不安全权限即可访问所需数据;
- İş akışı sıklığı, sürdürülmüş bir şekilde sürdürülmüş olduğunu kanıtlamak için yeterli.

Bu görevlerin yerine getirilmesi değil, değerli, kullanılabilir ve güvenli koşullar oluşturmak.

## 假设类别(Kesinlik sınıfları)

| 类别 | 问题 |
|---|---|
| 价值（Value） | 成效是否足够重要？ |
| 可用性（Usability） | 用户能否理解并据此行动？ |
| 技术可行性（Feasibility） | 系统能否在现有数据与约束下产出它？ |
| 运营可持续性（Viability） | 组织能否承担成本、责任与运营？ |
| 安全性（Safety） | 失败时能否避免不可接受的后果？ |

Bu nedenle, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda bir araştırma yaparak, bu konuda, bu konuda bir araştırma yaparak, bu konuda, bu konuda, bu konuda, bir araştırma yaparak, bir çalışma yaparak, bu konuda,

## Risk tek bir sayı değil.

实验使用三个 1 至 5 分维度:

- **影响（Impact）：**假设为假时的损害──
- **不确定性（Uncertainty）：**Bu konuda kanıtların zayıflığı ise çok daha fazla.
- **不可逆性（Irreversibility）：**Yeni durumların gerekli bedelini ancak uygulamaya başlatıldıktan sonra keşfetmek mümkün oldu.

Örnek sayı belirsizlik oranını çarpıp, tekrar tekrar geri dönüşü olmayan bir formülle etkileyecektir.

```mermaid
flowchart LR
  A[假设] --> S[风险评分]
  S --> H[最高未解风险]
  H --> X[最便宜的决定性实验]
  X --> E{证据}
  E -->|支持| B[有边界的构建]
  E -->|否定| R[重新界定或停止]
```

## 设计实验,而非确认仪式 (Bir Deneyim Tasarımlayın, Bir Bildirme Ritualı Olmayın)

Kullanılabilir test aletleri:

- Yalancı bir konu olabilir.
- İnsan topluluğu veya gerçek örnek;
- Gözlem sonucu;
- 看到结果前决定的值;
- Başarısızlık ve belirsiz kanıtları ayırt etmek için bir sonraki adım kararlaştırmak.

Sadece bir takımın fikirlerini ortaya koyuyor.

## 可逆性改变顺序(Dönüştürülebilirlik Değişiklikleri Düzen)

Sonuçlar önemli ve geri dönüşü olmayan seçimler daha erken kanıtlar elde etmek gerekir.

Yapım çalışmalarının nasıl düzenleneceği, çözülmesi beklenen belirsizliklere bağlıdır.

## 动手实现(Build It)

实验对假设排序,区分已测试与未解决主张,选择最高未解风险,并写入 `outputs/assumption-map.json`- Evet.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

改变最高风险假设的证据, observe the following experiment how to change──

## 练习(Eğitimler)

1. Yapım için beş varsayım yazmak istiyorum.
2. 添加功能清单遗漏 Bir güvenlik varsayımı
3.  define a will lead to stop building value──
4. Daha ucuz kararlılık testiyle büyük bir deneyin yerine kullanmak.
5. Risk seviyesini ve rota haritaları önceliklerini karşılaştırın, açıklamalar uyumsuz.

## 延伸阅读(Daha Fazla Okumak)

- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948), daha derinlemesine girişimden önce belirsizliklerin risk-drive geliştirme döngüsünü çözmek için tartışılmaktadır.
- [Dardenne、van Lamsweerde 与 Fickas：目标导向需求获取（Goal-Directed Requirements Acquisition）](https://doi.org/10.1016/0167-6423(93)90021-G), ayrıntılı hedefleri tartışırken, aynı zamanda engelleri ve bağları ortaya çıkarır.

## 保留产物(Neyi saklarsınız)

Kalmak`outputs/assumption-map.json`❖ NextKursus Seçimleri ile kararlı kanıtların en küçük parçaları üretilebilir.
