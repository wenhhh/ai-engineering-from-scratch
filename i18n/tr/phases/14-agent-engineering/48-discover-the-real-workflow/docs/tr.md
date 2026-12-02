# 发现人们实际执行的工作流(İnsanların Aslında Yaptıkları İş Akışını Bul)

> İhtiyaçlar toplantıların ortasında toplanmıyor.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 47 课
**Time:** 约 70 分钟

## 学习目标(Eğitim hedefleri)

- Bu, mevcut çalışmaların kanıtlarla yapılması için bir düzenli çalışma olacaktır.
- Doğrudan gözlemlenme ve dönüştürme veya sonucu çıkarma davranışları arasındaki farkı
- 定位阻力、交接、权限与隐藏状态──
- 保持不确定主张可见, 保持不确定主张可见, 保持不把它们直接变为需求.

## 从当前系统开始(Current Sistemle başlayın)

Önce insanların ne istediğini sorma.

Her adım kaydı:

| 字段 | 示例 |
|---|---|
| 行动者（Actor） | 值班工程师 |
| 触发（Trigger） | 生产告警到达 |
| 动作（Action） | 打开告警，然后搜索仪表盘 |
| 输入（Input） | 告警载荷与部署记录 |
| 输出（Output） | 候选服务与负责人 |
| 阻力（Friction） | 在三个工具间切换上下文 |
| 权限（Authority） | 事故指挥者批准写入 |
| 证据（Evidence） | 屏幕录制、事故日志、操作手册 |

工作流不止屏见──işteşte­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­te­

## 证据有强弱 (Delillerin Gücü Var)

Use simple of evidence:

1. **直接行为（Direct Behavior）：**观察、追踪、录制或系统事件──
2. **产物（Artifact）：**工单、操作手册、日志、表单或完成的输出──
3. **转述行为（Reported Behavior）：**Birileri kendini nasıl yaptığını anlatıyor.
4. **推断（Inference）：**Takım tahmin ediyor ki ne oldu?

Önceki iki türden doğrudan kanıtlar mevcut davranışlar, diğer türleri işaret, güvenin  büyümesini önlemek için kullanılabilir.

```mermaid
flowchart TD
  T[触发] --> A1[行动者动作]
  A1 --> H[交接]
  H --> A2[下一位行动者动作]
  A2 --> O[成效]
  E1[直接证据] -.支持.-> A1
  E2[产物] -.支持.-> H
  E3[转述行为] -.支持.-> A2
```

## 寻找四类信息(Dört Şey Arama)

- **阻力（Friction）：**Çıkışın geri dönüşü
- **隐藏状态（Hidden State）：**Hatıraların, sohbetlerin ya da kişisel notlarda olan gerçeklerin varlığını korumak.
- **权限（Authority）：**Büyük değişiklikler yapmalarına izin verilir.
- **异常（Exceptions）：**Normal iş akışı artık normal bir durum değil.

AI fonksiyonu, tasarımda sadece normal yolları düşünerek, normal olmayan durumlarla bağlantıda başarısız olur.

## Ortalama kullanmayın)

两名用户可能因合理原因执行不同工作流.

- Farklı roller;
- Şiddet seviyesi;
- Eski ve mevcut süreçler;
- 专业能力差异;
- Gerçek politik ayrılığa...

平均后的工作流可能不符合任何人.

## 动手实现(Build It)

实验在每工作流步骤存储证据,验证顺序与信任度,计算直接证据比例,并写入 `outputs/workflow-evidence.json`- Evet.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

添加部署记录缺失的异常路径──保持主序不变,记录分支从何处开始──

## 练习(Eğitimler)

1. Kimseye röportaj yapmayın, sadece日志還原一个工作流──
2. 访谈用户,并标记仍缺乏直接证据的每项主张──
3. Bir güç sınırı ekle bir başarısız geri dönüş adımıyla.
4. İki iş akımı için farklı yapılandırma, uyumsuzluk.
5. 找出一个拟议功能: 移除了可见步骤,但没有改变隐藏工作.

## 延伸阅读(Daha Fazla Okumak)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf)Özellikle ihtiyaçların açıklama, yapım ve test olarak alınması, basit bir toplama değil.
- [Gotel 与 Finkelstein：需求可追溯性问题分析（An Analysis of the Requirements Traceability Problem）](https://doi.org/10.1109/ICRE.1994.292398), ihtiyaç ve kaynak ilişkisini sürdürme zorluklarını tartışmak.

## 保留产物(Neyi saklarsınız)

Kalmak`outputs/workflow-evidence.json`❖ Sonraki ders gözlemlenen engeller ve belirsizlikler, bir muhtemel harita olarak dönüştürülecek.
