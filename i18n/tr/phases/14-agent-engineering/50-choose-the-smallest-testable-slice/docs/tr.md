# 选择能够改变决定的最小切片 (Kararı değiştirebilecek en küçük parça seçin)

> 缩小范围只有在能够证明重要事时才有价值―― bir çok küçük gerçekleşme, bir sonraki kararını değiştiremezse, sadece bir eksik gerçekleşme­tir.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 49 课
**Time:** 约 65 分钟

## 学习目标(Eğitim hedefleri)

- Çizgi kanıtı varsayımına göre tanımlıyor.
- Eğitim değerini  belirsizlik düşüşünü  yatırım ve sonuçları 
-  öncelikle karşı karşıya kanıt elde etmek, erken üretimden kaçınmak
- 拒绝遗漏工作流风险部分的切片──

## 垂直 anlamı端到端证据 (Dikayet sonu sonu)

Kullanıcıların kullanım alanını, veri miktarını, süremi ve kapasitesini sınırlayabilir, ancak boyutunu azaltmak için, deneme gereksiniminin belirsizliğini ortadan kaldıramaz.

Örneğin:

- 10 gerçek kaza için sadece test servis identification ve operator güvenliği
- Yapılandırılmış veriler kullanılarak, inceleme cihazları, anlayışını test edebilir, ancak verilerin kullanılabilirliğini test edemezler.
- Bir kere test tüm içeriği, son sonuç kabul edilemez.

## Önceden tanımlamak gereklidir.

Bu kuruluşun kapsamına sadece adaylık kesimi yeterlidir.

Sonra, yeterli olan parçaları karşılaştır:

| 维度 | 方向 |
|---|---|
| 成效价值（Outcome Value） | 越多越好 |
| 降低的不确定性（Uncertainty Reduced） | 越多越好 |
| 投入（Effort） | 越少越好 |
| 后果（Consequence） | 越小越好 |
| 可逆性（Reversibility） | 越高越好 |

实验评分刻意保持简单――资格关卡比算术更重要――

```mermaid
flowchart TD
  R[必需证明] --> C1[候选切片 1]
  R --> C2[候选切片 2]
  R --> C3[候选切片 3]
  C1 --> G{覆盖全部证明?}
  C2 --> G
  C3 --> G
  G -->|否| X[拒绝]
  G -->|是| S[比较每个候选切片：单位投入与风险获得的证据]
  S --> B[构建一个切片]
```

## 常见的伪最小方案(Uğlum Sahte Minimumlar)

- **仅 UI 的最小方案：**DATA ve Operasyon belirsizliği kaldırıldı.
- **仅基础设施的最小方案：**证明技术可能性, fakat kullanıcı değeri yok.
- **仅正常路径的最小方案：**遗漏产生大部分风险的异常──
- **演示型最小方案：**                                                                                                                                                                                                                                                              
- **平台型最小方案：**İş akışı haklılığını kanıtlayan bir çalışma akışı yok, tekrarlanabilir bir mekanizma inşa edilmiştir.

## 添加停止规则(Bir Durma Kuralı Ekle)

实现前写明切片失败时怎么办:

-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
-  hedef kullanıcı veya durum değişimi;
- 测试不同机制;
- 收集更好证据;
-  Daha da küçültme hakkı 

Eğer her sonuç doğru yönde devam ederse, parçalar deney değil.

## 动手实现(Build It)

实验根据必需证明 选选选选,对合格切片评分,并写入 `outputs/slice-decision.json`- Evet.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Daha ucuz bir tane ekleyin, ancak sadece bir tane gereklilik varsayımlı aday gösterin.

## 练习(Eğitimler)

1. Aynı sonuç için üç farklı kesim biçiminde tasarlanmıştır.
2. 评分前说明必需证明集合──
3. 移除一项能力, aynı zamanda kararlı kanıtları korumakla birlikte.
4. Başarısızlık için deneme kuralları eklenir.
5.  bir parça tamamlandıktan sonra yeniden inşa edilebilir bir tekrarlanabilir platform bileşeni bulmak.

## 延伸阅读(Daha Fazla Okumak)

- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948), her gelişme döngüsünün çözülmesi gereken riskleri tartışmak için uygun olması.
- [Lenarduzzi 与 Taibi：MVP 释义，最小可行产品定义的系统映射研究（MVP Explained: A Systematic Mapping Study on the Definitions of Minimal Viable Product）](https://arxiv.org/abs/1609.07592), tartışmak için yazılım ürünleri uygulamasında en az                                                                                                                                                                                                                                                         

## 保留产物(Neyi saklarsınız)

Kalmak`outputs/slice-decision.json`Bu kısım neden karar değiştiren en küçük bir çözüm olduğunu gösteriyor.
