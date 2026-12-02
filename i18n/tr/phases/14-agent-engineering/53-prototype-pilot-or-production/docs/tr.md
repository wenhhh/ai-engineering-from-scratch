# 有意选择原型、试点或生产(Bilerek Prototip, Pilot veya Üretim seçin)

> Bu aşamalar farklı koşullarda bilgi edinmek için kullanılır, fark ürünlerin daha da incelemesine bağlı değildir.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 50 至 52 课
**Time:** 约 70 分钟

## 学习目标(Eğitim hedefleri)

- Bilinmeyen projelere göre, kullanıcılar, veriler, sonuçlar ve hazırlık seçiminin yapı aşamasını seçmek için.
-  define her aşama kontrol ve çıkış standartları
- 防止原型变成生产系统──
- Bu, bir süre sonra gerçek bir güç sağlanmasını sağlayacak bir karar vermiştir.

## Üç farklı soru)

| 阶段 | 主要问题 |
|---|---|
| 原型（Prototype） | 该机制是否有可能产生所需证据？ |
| 试点（Pilot） | 在有边界的真实受众和真实条件下，能否安全工作？ |
| 生产（Production） | 能否以承诺的可靠性与风险水平持续承担责任？ |

Teknik tamamlılıktan bile, her zaman atılabilmektedir. Çalışmalar, üretim verilerini kullanmakla birlikte, kitle ve hakları sınırlamakla birlikte, üretimi ancak devamlı sorumluluk kabul ederken başlatır.

## 原型(Prototip)

Bilinmeyen konular gerçek kullanıcı veya gerçek veriler için kullanılabilir.

- Kaybolan;
- 隔离;
-  davranışlar;
- Öğrenme problemi belirlenir;
- Kalan bir trafik güvencesi yok.

Bu süreçte, yeni bir sistem oluşturmak için daha fazla zaman ayırmak gerekmez.

## 试点(Pilot)

Bilinmeyen programlar gerçek davranışlara ihtiyaç duyar, gerçek veri veya gerçek çalışma akışına yakın, ancak sonuçlar veya hazırlıklar yaygın olarak yayımlandığında, deney noktasını kullanmak için uygun değildir.

试点需要:

- 明确受众;
- 人工负责人;
- Süreklilik ve yetki sınırları vardır.
- 审计与回滚;
- 成效和护值;
- 扩大、修订或停止的退出标准──

## 生产(Yöneticilik)

生产不止部署, ayrıca ihtiyaç:

- 服务等级目标(Hizmetteki Hedef;
- 值班与事故责任 kapsamına;
- Güvenlik ve gizlilik incelemesi;
- Konum ve kapasite kontrolü;
- Geri dönüş ve geri dönüş;
- 持续 monitoring;
- 退役路径──

```mermaid
flowchart LR
  U[未知项] --> R{需要真实用户或数据?}
  R -->|否| P[原型]
  R -->|是| C{后果有界且运营就绪?}
  C -->|否| L[试点]
  C -->|是| D[生产]
```

## 阶段漂移 (Stage Drift)

Kodu kullanıcısı, verileri veya hakları elde ederken, aynı zamanda sorumluluk da dahil edilmemekle tehlikeli hale gelir.

阶段应从系统本身观察到──

## 动手实现(Build It)

实验根据决策上下文选择阶段,返回所需控制,并写入 `outputs/stage-decisions.json`- Evet.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Bu deney örneklerini daha düşük sonuçlara dönüştürmek ve üretime girmek için ne kanıtlara ihtiyaç olduğunu açıklamak.

## 练习(Eğitimler)

1. ⇒ Öğrenme aşamasına göre değil, dağıtım durumuna göre üç mevcut projenin sınıflandırılması.
2. 写出包含停止决定的试点退出标准──
3. 添加技术控制,原型接触生产数据を阻止する──
4. 找出使构建成为生产的首项运营责任──
5. Sınır denemesi için bir tasarım.

## 延伸阅读(Daha Fazla Okumak)

- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948)Bu konuda, her neslinin yatırım oranının uygun olması için tartışmalar yapıldı.
- [Fagerholm 等：持续实验的构建模块（Building Blocks for Continuous Experimentation）](https://doi.org/10.1145/2601248.2601276), deneylerin devamlı yürütülmesi için gerekli örgütlenme ve teknik koşulları tartışmak.

## 保留产物(Neyi saklarsınız)

Kalmak`outputs/stage-decisions.json` Bu, her aşamada neyin mantıklı olduğunu ve sonraki aşamada girmeden önce ne kontrol altında olmanız gerektiğini kaydeder.
