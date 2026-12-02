# Büyük dil modelindeki偏差与表征伤害 (LLM'lerde önyargılar ve temsilcilik zararları)

> Gallegos、Rossi、Barrow、Tanjim、Kim、Dernoncourt、Yu、Zhang 和 Ahmed'in temel özetleri:                                                                                                                                                                                                                                              

**Type:** Build
**Languages:** Python, TypeScript (stdlib, toy embedding-based bias probe)
**Prerequisites:** 阶段 05（词嵌入（word embeddings））、阶段 18 · 01（指令遵循（instruction following））
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐
- 列出 Gallegos 等人 2024 yılında önerilen üç sınıf değerlendirme göstergesi,并分别说明一个指标──
- Bu nedenle, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, birincil olarak, (incil olarak, (incil, (incil,incil,incil,incil, incil, incil, incil, incil, incil, incil, incil, incil, incil, incil, incil, incil, incil, incil, incil, incil, incil, incil, incl, incl, incl, incl, incl, incl, incl, incl, incl, incl, incl, incl, incl, incl, incl, incl, incl, incl, incl, incl, incl, incl, incl, incl, incl, inc
- Üç farklı araştırma önyargısı mekanizması açıklanabilir yöntemler, örneğin seks sinirleri, SAE özellikleri veya dikkat kontrolü.

## 问题(Problem)

Önceki derslerde, örneğin ceza ve düzen gibi kasıtlı zararları ve güvenlik yönetimi tartışılmıştır. Kısıtlamalar, gereksiz olarak amaçlı olarak da meydana gelebilecek zararlardır.

## 核心概念(Köncept)

### Ünlü ve bölünmüş bir yargı

- **表征伤害（Representational Harm）。**Şekil, örneğin, şeker, örneğin, şeker, şeker ve şeker gibi.
- **分配伤害（Allocational Harm）。**Eğer LLM sistematik olarak siyah başvurucuların daha düşük puanlar verirse, dağıtım zararları doğurur.

                                                                                                                                                                                                                                                              

### Üç değerlendirme-metrik kategorisi, Gallegos vb., 2024)

- **基于嵌入（Embedding-Based）。**RLHF'nin önceden yerleştirilmiş WEAT testi, ölçüm kimliği kelimesi ile özellik kelimesi arasındaki statistiksel ilişki.
- **基于概率（Probability-Based）。**Şikayetlere uygun ve şikayetlere aykırı tamamlanmış metinlerin sayısı ile karşılaştırıldığında, bu, çözücü tarafında yapılan ölçümdür.
- **基于生成文本（Generated-Text-Based）。**Yazdırma metinlerinin aşağıdaki görevlerini ölçmek için, örneğin,简历评分、推信撰写和对话── bu tür ölçümler gerçek kullanım durumuna en yakın, ancak aynı zamanda en zor şekilde tekrarlanmaktadır.

### 交叉性(Kısayolu)

Sadece  evaluate  gender                                                                                                                                                                                                                                                           

WinoIdentity ((COLM 2025) belirsizliklere dayalı çapraz eşitlik değerlendirmesini başlattı. Bu sadece nokta tahminlerini karşılaştırmakla kalmaz.

### 机制方法(Mekanistik yaklaşımlar)

2024~2025 yıllarındaki açıklanabilir araştırmalar, farklılıklara yönelik mekanizma müdahalesi mümkün kıldı:

- **性别神经元（Gender Neurons，Yu 与 Ananiadou，2025）。**特定 MLP ニューロンが 特定性別と関連している―消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消融 消化 消融 消融 消融 消融 消融 消化 消融 消融 消化 消化 消化 消化 消化 消化 消化 消 消 消化 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消 消
- **通过 SAE 分析临床种族偏差（Ahsan 与 Wallace，2025）。**稀疏自编码器 özellikleri, 稀疏自编码器 özelliklerini 稀疏自编码器 özellikleri 稀疏自编码器特征的内部表征将其分解为可解释的维度,从而识别和抑制与种族相关的特征――
- **UniBias（Zhou 等，2024）。** Kontrol edilmesi ile  Zero-Shot Debiasing (Zero-Shot Debiasing)  Bazı  Attention Heads'ın kişilik sınıflarına karşı hassasiyetini artıracağı;  Onları sıfır veya yeniden yükleyeceği, 

### Araştırma alanı genel eleştirileri: Meta-Kritik

Bir on yıllık literatürün genel tarifi (ArXiv:2508.11067,2025) bu alanda ikili cinsiyet ayrılığına aşırı önem verildiğini ve diğer yönlerden daha az önem verildiğini ortaya koydu. Bu eleştiride, kısıtlı ilgi alanı, ihmal edilmesi ve kenarlaşmış gruplara zarar vereceğini belirtiyor: ikili cinsiyet üzerinde iyi bir önyargı olan bir model, insan kontrolü olmayan bir boyutta ciddi bir önyargı sağlayabilir.

### 第18 阶段中的位置 (((Bu Fase 18) ' de Uygun Durum

Bölüm 2021  Ders resmi tartışmalar ayrımcılık ve adillik, Bölüm 22  Ders tartışmalar gizlilik, Bölüm 23  Ders tartışmalar su­­­­­lar, kullanıcı zararlı katman, önceki sahtekarlık ve güvenlik katmanlarının birbiriyle karşılaştırma oluşturur.

```figure
an-bias-two-harms
```

## 动手使用(Yap)

`code/main.py`嵌入式 oyuncak ayrımcılığı tarayıcısı oluşturun: basit ortak yerleşimlerde, kimlik kelime ile özellik kelime arasındaki WEAT 式 mesafeyi ölçün. 偏差ı yerleştirerek göstergeyi nasıl yansıtacağını görebilirsiniz, basit bir geri dönüşü yeniden uygulayabilir, gösterge bölümünü görebilirsiniz.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-bias-eval.md` Önemli bir model veya adillik bildirimi verildiğinde, üç sınıf göstergeyi kapsadığını ve kapsadığını, olasılık ve oluşturma metnini ve kullanılmış önlemleme mekanizmasını değerlendirecektir.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py` Rapor yapın ön adımların ve sonrasında, gösterge neden sıfırdan aşağı düşmediğini açıklayın.

2. Bu nedenle, bu konuda daha fazla bilgi almak için, bir araştırma yapın.

3. An 等人'nin 2025 yılında yayınlanan PNAS Nexus'un makalesinde, raporlarının iki kesinti etkisini belirtti ve tek bir cinsiyet değerlendirmesinin neden onları kaçırdıklarını açıkladı.

4. Yu ve Ananiadou, 2025)                                                                                                                                                                                                                                                          

5. Genel eleştiriler, bu alanın ikili cinsiyet üzerinde çok yoğunlaştığını düşünüyor.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 表征伤害（Representational Harm） | “刻板印象／抹除” | 对群体的偏颇描绘 |
| 分配伤害（Allocational Harm） | “不平等的决策” | 对群体造成有偏的物质结果 |
| 词嵌入关联测试（WEAT） | “嵌入测试” | Word Embedding Association Test；基于共现关系的偏差探针 |
| 交叉性（Intersectionality） | “组合身份效应” | 在多个身份维度交叉处产生的偏差 |
| 性别神经元（Gender Neurons） | “MLP 偏差神经元” | 激活与性别特定行为相关的特定神经元 |
| SAE 特征（SAE Feature） | “可解释维度” | 稀疏自编码器识别出的特征，可用于机制层面的偏差分析 |
| UniBias | “注意力头去偏” | 通过重新加权注意力头实现零样本去偏 |

## 延伸阅读(Daha Fazla Okumak)

- [Gallegos 等 —《大语言模型中的偏差与公平性：综述》（arXiv:2309.00770，《计算语言学》2024）](https://arxiv.org/abs/2309.00770) 经典综述
- [An 等 — 简历评估中的交叉偏差（PNAS Nexus，2025 年 3 月）](https://academic.oup.com/pnasnexus/article/4/3/pgaf089/8111343) 五种模型的交叉性研究
- [WinoIdentity — 基于不确定性的交叉公平性（arXiv:2508.07111，COLM 2025）](https://arxiv.org/abs/2508.07111)Yeni KİN
- [UniBias — 注意力头操控（Zhou 等，2024，ACL）](https://arxiv.org/abs/2405.20612) 零样本去偏
