# LLaVA-OneVision:一个模型处理单图、多图与视频(LLaVA-OneVision: Tek Resim, Çok Resim, Bir Modeldeki Video)

> LLaVA-OneVision (L.A.V.A. , 2024 yılının Ağustos ayında) öncesi, VLM dünya çapında birbirinden bağımsız bir dizi var: tek tabloyu işleyen LLaVA-1.5, Mantis、VILA vb. çok tabloyu işleyen, ayrıca Video-LLaVA、Video-LLaMA vb. video modeli. Her model kendi tabanında başarır, ancak diğer sahneyi yenemez. LLaVA-OneVision 主张,统一课程训练 (Peklim) üste bir modelin üç farklı sahne arasında lider olmasına izin verir. Tek tabloyu videoya taşımak, tek tabloyu tek tabloya taşımak, hatta özel modellerin toplamından daha iyi bir beceride taşımak gibi etkinliklere sahip görevler aktarma etkinliği, tek tabloyu videoya taşımak, hatta özel modellerin genel birleştirilmesi.

**Type:** Build
**Languages:** Python, TypeScript（标准库，词元预算求解器 + 课程规划器）
**Prerequisites:** 阶段 12 · 05（LLaVA）、阶段 12 · 06（任意分辨率）
**Time:** ~180 分钟

## 学习目标(Eğitim hedefleri)

- 设计在单图、多图和视频输入之间保持平衡的视觉词元预算──
- An排单图向视频迁移技能的训练课程,避免灾难性遗忘 (Katastrofic forgetting)
-  Ders düzenlemesinde doğru olduğu zaman, neden aynı parametre birleştirilmiş modeli özel modelden daha iyidir.
- LLaVA-OneVision  raporının üç yönü:多摄像头推理、标记集提示(Sett-of-mark prompting) 、iPhone 截图智能体──

## 问题(Problem)

单图、多图和视频分别 model için farklı talepler ortaya koymuştur.

单图需要高分辨率词元 (BİR, yaklaşık 2880 个视觉词元), OCR 和细节──ı tanımlamak için.

Çoğu resim, birkaç orta çözünürlüklü görüntü gerektirir.

视频需要许多低分辨率(池化后每约196 词元),捕捉时间动态──每样本预算:8-32 ,每 196 词元,总计1600-6200 词元──

                                                                                                                                                                                                                                                              

OneVision 之前,默认答案是训练一个场景,忽略其他场景──视频-LLaVA 通过额外训练阶段为图像模型补充视频能力──LLaVA- NEXT 通过分块加入多图支持──没有哪个能妥善处理全部三种场景──

## 概念(Konsep)

### OneVision 词元预算(OneVision token bütçesi)

LLaVA-OneVision belirli bir kelime sayısını sabitlemedi, her örnekin en büyük görsel kelime sayısını dengeledi ve üç olayı aynı bölgede yaklaşık 6.000 ila 9.000 kelime arasında yerleştirdi.

- 单图:AnyRes-Max-9( en fazla 9 个图块加 1 个基础视图), her 384x384 视图经 SigLIP SO400M 产生 729 个词元──上限:729 * (1 + 9) = 7290 个词元──
- 多图:每张图像分辨率为 384(不分块),不池化,729 词元──最多 12 张图像 → 8748 词元──
- 视频:最多 32 ,分辨率 384,采用2x2 双线性池化 → 每 196 词元──总计:32 * 196 = 6272 词元──

Bu dağılım, en büyük toplam miktarı aynı miktar seviyesinde tutarak, bir olayın yönlendirmesinden veya derecesinden kaçınarak farklı durumlar için farklı geometrik yapı üreten kodlayıcılara yöneliktir.`code/main.py`规划器 kullanmak daha küçük 4096 öğretim bütçesi aynı denge mantığını göstermek için.

### 三阶段课程 (Üç aşamalı ders programı)

LLaVA-OneVision 分三阶段训练:

1. 单图监督微调(SFT,SI 阶段)  Tüm veriler tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek tek
2. OneVision SFT(OV 阶段) ――混合单图 + 多图 + 视频(均采样),统一词元预算训练,教会模型处理异构批次形――不重置权重,从SI 阶段继续──
3. 任务迁移 (Task transfer,TT 阶段) ;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;

Önemli olan ders sırasıdır. Bilgi aynıdır, önce eğitim video veya daha fazla resim, resim gösterimi de daha önce tek resim gibi değildir.

### Neden ders programı çalıştırmak işe yarıyor?

单图训练建立感觉基础――图片块词元携带细粒度视觉特征,LLM öğrenmek, onu metin bütünleşmesi­le 更多图和视频 引入结构挑战,例如哪张图是哪张、什么先发生;没有扎实感觉基础,这些很难学会──

Eğer tüm olaylar birlikte sıfırdan eğitim alırsa, model algılama üzerinde uygunsuz olur, yapı üzerinde çok fazla resim/video verisi bulunur. Sonuç olarak model, genel resim düşüncesi modelini izler, ancak görsel anlayış zayıfdır.

 Kursu sırası, modelin önce SI aşamasından algılama yeteneğini, sonra OV aşamasından da zaman düşünme yeteneğini elde etmesini sağlarken, ikisi de korunur.

### 跨场景涌现技能(Önemli senaryolar arası beceriler)

LLaVA-OneVision 论文报告三项涌现能力:

1. Çoğu fotoğraf kullanımı ve video kullanımı; çok fotoğraf kullanımı ve video kullanımı; çok fotoğraf kullanımı ve video kullanımı; çok fotoğraf kullanımı ve video kullanımı; çok fotoğraf kullanımı ve video kullanımı; çok fotoğraf kullanımı ve video kullanımı; çok fotoğraf kullanımı ve video kullanımı; çok fotoğraf kullanımı ve video kullanımı; çok fotoğraf kullanımı ve video kullanımı; çok fotoğraf kullanımı ve video kullanımı.
2. 标记集提示──用户用编号标记图中对象,模型推理标记3 相对标记7 正在做什么──训练中既没有标记也没有标记,而是通过空间依据关联与多图引用的组合学会──
3. iPhone 截图智能体──用户提供 iPhone 屏幕截图,要求规划下一次点击──模型训练过 UI 截图、用户工作流视频和多图前后对照,因此泛化到智能体用途──

Bunlar doğrudan eğitilmiş görevler değil, derslerin yapılandırma yapısından ortaya çıkmıştır.

### 视觉词元池化(Visual-token pooling)

词元预算要求池化.OneVision 在二维图像块网格上使用双线性插值.Bilinar 插值.24x24 = 576 个图像块变成12x12 = 144 倍因子.

Her türlü olayın birikleme faktörü kendiliğinden bir süperparametre (hiperparametre) 〜 daha az birikleme = 更多词元 = 更丰富表示;更多的池化 = 更少的词元 = 能放入更多/图像──

### LLaVA-OneVision-1.5

2025 yılının sonraki sürümü LLaVA-OneVision-1.5 ((arXiv 2509.23661) eğitim verileri, model ağırlığı ve kod üzerinde  tamamen açık .

### Qwen2.5-VL ile karşılaştırıldığında

Qwen2.5-VL(第 12.09 课)选择不同──它使用M-RoPE 和动态 FPS,取代固定池化──预算随输入扩展:1 分钟视频比 5 秒视频使用更多词元──LLaVA-OneVision 固定预算,调整池化──两者都有效,可配置性与可预测性之间作出差权衡──

```figure
l5-onevision-budget
```

## 实际应用(Use It)

`code/main.py`Bir vizyon olarak VLM programı ve bütçeyi belirlemek için, bir örnek sözcük için bütçe ve hedef sahne topluluğu (örneğin %40 单图、30% 多图、30% 视频), şunları yapar:

- Her durum için çözünürlük,                                                                                                                                                                                                                                                           
-  Her olayı kontrol etmek için ortak bütçeye yerleştirebilirsiniz
- 報告预期词元数、LLM 浮点运算量(FLOPs), yanı sıra hangi durumlarda sözcüğün eksikliği vardır。
- 打印逐阶段训练调度──

OneVision'ı planlamak için kullanın veya VLM'nin istekleri için uygun bir maliyet olup olmadığını kontrol edin.

## 交付成果(Gemiş Yap)

本课交付 `outputs/skill-onevision-budget-planner.md`❖ Görevi görev dağılım ve her örnek bütçe, herhangi bir faktör, her bir gruplama, video sayısı ve ders aşamaları için bir güç üretir.

## 练习(Eğitimler)

1. 产品支持 80% 单图、10% 多图(2-4 张图像) 、10% 视频(8-16 ) ・・・ tasarım sözcükleri bütçe。

2. LLaVA-OneVision bölüm 4.3 节 (涌现能力) )  bir ders önerir                                                                                                                                                                                                                                                  

3. 交换课程顺序:先多图,再单图,最后视频──预测哪些基准会下降,以及原因──

4. 论文报告的视频基准训练每样本只用8──这能泛化到推理时的30秒视频吗?

5. 24x24 ı görüntü bloklarının ikilitilisinde 12x12 olarak birleştirilmesi, her boyutun 2 katı azaltılmasıdır, bu nedenle kelime sayısı dörtte bir olarak azaltılır. Python standart kütüphanesi ile ikilitilisinde birleştirilmeyi gerçekleştirmek, her ikilitilisinde birleştirilen blokların ortalama değerinin ikilitilisinde birleştirilmesini doğrulamaktır.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| OneVision 场景（OneVision scenario） | “单图、多图或视频” | 统一 VLM 处理的三种输入形状之一；跨场景保持预算平衡 |
| 词元预算（Token budget） | “每样本多少词元” | LLM 在每个训练/推理样本中看到的视觉词元总数，LLaVA-OneVision 中上限约为 6k 到 9k |
| 课程（Curriculum） | “训练顺序” | 为涌现迁移而选择的阶段顺序：单图 → 多图 → 视频 |
| 双线性池化（Bilinear pooling） | “缩减词元” | 对二维图像块网格应用双线性插值，在保留局部性的同时减少词元数 |
| 涌现技能（Emergent skill） | “没训练过，仍能做到” | 由于课程组合而在推理时出现、没有匹配训练数据的能力 |
| AnyRes-k | “k 图块设置” | k 个固定分辨率子图块加一张缩略图，典型 $k \in \lbrace 4, 9 \rbrace$ |
| 任务迁移（Task transfer） | “跨场景泛化” | 通过共享骨干网络，将单图学到的技能应用于视频，反之亦然 |

## 延伸阅读(Daha Fazla Okumak)

- [Li 等人：LLaVA-OneVision（arXiv:2408.03326）](https://arxiv.org/abs/2408.03326)
- [LLaVA-OneVision-1.5：完全开放框架（Fully Open Framework）（arXiv:2509.23661）](https://arxiv.org/abs/2509.23661)
- [Lin 等人：Video-LLaVA（arXiv:2311.10122）](https://arxiv.org/abs/2311.10122)
- [Lin 等人：VILA（arXiv:2312.07533）](https://arxiv.org/abs/2312.07533)
- [Wang 等人：Qwen2-VL（arXiv:2409.12191）](https://arxiv.org/abs/2409.12191)
