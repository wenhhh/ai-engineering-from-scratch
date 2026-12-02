# 具身视觉语言动作模型:RT-2、OpenVLA、π0、GR00T(Körelmiş VLA'lar: RT-2, OpenVLA, π0, GR00T)

> İlk kez bir model oluşturmak ve web sitesinden yemek okumayı ve mutfak makinesi üzerinde gerçekleştirmek için RT-2 ((Google DeepMind,2023 yılının 7 月) ⋅RT-2 hareketini yazılı kelimelere ayırarak, web verileri ve makineler hareketinin verilerini kullanarak birleşik birleştirir.

**Type:** Learn
**Languages:** Python（标准库，动作分词器 + VLA 推理骨架）, TypeScript
**Prerequisites:** 阶段 12 · 05（LLaVA），阶段 15（自主系统，作为参考）
**Time:** ~180 分钟

## 学习目标(Eğitim hedefleri)

- 描述动作词元化:离散分箱编码(RT-2) 、FAST 高效动作词元、连续流匹配动作(π0)。
-  Neden ağ ve bilgisayar verilerinde birleşmiş mikro düzenleme yeni görevlere aktarma genel bilgiyi koruma yeteneğini açıklamak.
- Bu nedenle, bu programın en iyi yönleri, bu programın en iyi yönleri ve en iyi yönleri ile karşılaştırıldığında, bu programın en iyi yönleri ve sonuçları ile karşılaştırıldığında, bu programın en iyi yönleri ve sonuçları ile karşılaştırıldığında, bu programın en iyi yönleri ve sonuçları ile karşılaştırıldığında, bu programın en iyi yönleri ile karşılaştırıldığında, bu programın en iyi yönleri ve sonuçları ile karşılaştırıldığında, bu programın en iyi yönleri ile karşılaştırıldığında, bu programın en iyi yönleri ile karşılaştırıldığında, bu programın en iyi yönleri ile karşılaştırıldığında, bu programın en iyi yönleri ile karşılaştırıldığında, bu programın en iyi yönleri ile karşılaştırıldığında, bu programın.
- 介绍 Open X-Embodiment 数据集, yanı sıra RT-X 訓練语料の作用──

## 问题(Problem)

20. yüzyıldan bu yana, doğal dil talimatlarına göre ev işlemi yapan makineler, 2020 yıllarının yanıtları olarak görsel dil hareketleri (VLA) modellerini kullanıyor.

VLA'nın Özel Çabası:

1. 动作空间连续(关节角度、力) 且高维(7 自由度机械臂 + 3 自由度爪 = 以 30 Hz 输出 10 维空间) ⋅
2. 机器人专属训练数据稀缺――Open X-Embodiment 约有1M 条轨迹;网络图文数据有5B+──
3. Kontrol frekansı önemli. 30 Hz kontrol döngüsü, her hareketin sadece 33 ms olduğunu gösterir.
4. Güvenlik. Hatalar, cihazı bozabilir.

## 概念(Konsep)

### 动作词元化(Action Tokenization (RT-2))

RT-2'nin teknikleri: 将每个关节目标表示为一个量化文本词元――将归结化的 [-1, 1] 范围离散为 256 分盒,每个分盒映射为一个词表 ID――每个控制步骤的10自由度动作变化为10 个词元――

PaLM-X VLM'de karışık veriler üzerinde birleşik mikro düzenleme:

- 网络图文对(描述生成、VQA) ⋅
- 机器人示范,以词元表示动作──

模型看拿起红色方块(语言)→ 图像(视觉)→ 10 词元动作序列(离散关节目标)。网络预训练保留了通用知识迁移:即使训练数据中没有快速移动,RT-2 也能遵循朝快速移动的物体移动──

RT-2 论文中的推理频率为 3-5 Hz, VLM 自归解码に限られている.

### OpenVLA:开放的 7B 参考模型(OpenVLA  açık 7B referansı)

OpenVLA(Kim 等人,2024 yıl 6 月) is open权重的 RT-2 对应方案──采用7B Llama 骨干网络、DINOv2 + SigLIP 双视觉编码器,以及 256 分箱动作词元化──

Açık X-Bodiment Üst eğitimde bulunmak için 22 种机器人 970k 条轨迹) 提供低秩适配 (Low Rate)

推理: A100'de ölçüm sonrası 4-5 Hz'e ulaşmak için yeterli, ancak yüksek frekanslı kontrolde yetersiz.

### Hızlı 分词器:更快的动作解码(Hızlı işaretlemeci  daha hızlı eylem çözme)

Pertsch 等人(2024) gösterdi ki, boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş boş

30 步动作轨迹变化为约10 快速词元,而不是300 散分箱词元──推理加速 3-5x,且不损质──

### π0 ile akış uyumlu hareketler

Fiziksel Zeka'nın ö0(Kara 等人,2024 年 10 月)

- Küçük hareket değişim makinesi okuşuş VLM  gizli durum, tüm akış yoluyla Düzeltilmiş akış yoluyla Düzeltilmiş akış yoluyla Düzeltilmiş akış yoluyla Düzeltilmiş akış yoluyla Düzeltilmiş akış yoluyla Düzeltilmiş akış yoluyla Düzeltilmiş akış yoluyla Düzeltilmiş akış yoluyla Düzeltilmiş akış yoluyla Düzeltilmiş akış yoluyla Düzeltilmiş akış yoluyla Düzeltilmiş akış yoluyla Düzeltilmiş akış yolu Düzeltilmiş akış yolu Düzeltilmiş Düzeltilmiş Düzeltilmiş Düzeltilmiş Düzeltilmiş Düzeltilmiş Düzlet 
- 动作头使用流匹配损失训练;VLM 预训练保持不变──
- 推理: 约5个去噪步骤输出完整动作序列,实际实现 50 Hz 控制──

π0 的主张: geniş bir işletim görevinde OpenVLA ve Octo'yu aşan bir dizi hareket biçimi, dağılmanın bozulmasının düzlüğünü korudu.

π0.5 和 π0-FAST, büyüme yükseltme biçimidir.

### GR00T N1: Face向人形机器人的双系统(GR00T N1  humanoidler için çift sistem)

NVIDIA'nın GR00T N1(2025 yıl 3 月) face向人形机器人构建(>30 özgürlük,全身):

- Sistem 2: Büyük VLM 读取场景和指示,以约1 Hz 产生高层子目标──
- 系统 1: küçük hareketli baş değiştiricisi, 子目標為条件生成低層 50-100 Hz 关节指示──

Kahneman'ın hızlı düşüncesine karşı bu bölünme: sistem 2 规划,系统 1 行动── faydaları şunlardır: VLM 规模的慢速规划不会阻塞快速控制;系统 1 保持小规模以后低延迟──

GR00T N1.7 ((2025 yıl sonu) done ölçeğinin genişletilmesini geliştirdi.

### Açık X-Body ((Açık X-Body)

Bu eğitim veri. RT-X (RT-X) 22 adet veri kümesi topladı.

- ALOHA / Köprü V2 / Droid / RT-2 Mutfağı / Dil Masası。
- Her örnek: 机器人状态,摄像头视图,命令,动作序列)
- 訓練数据规范:统一动作空间、归一化关节范围、调整摄像头图像尺寸──

OpenVLA ve π0'da Open X-Embodiment'de Üzerine Eğitimler Yapılır. 100-1000 görev özel gösteriminde LoRA 微调, belirli cihazlarla alan farkını ortadan kaldırmak için uygulanır.

### 联合微调与仅机器人训练(Co-fine-tuning vs. robot-only)

联合微调将网络 VQA 数据与机器人轨迹混合――比例很重要:VQA 太多,模型会忘记动作;机器人数据太多,模型会失去通用知识――

RT-2 oranı yaklaşık 1:1'dir. OpenVLA'nın ağ ve bilgisayar verileri oranı yaklaşık 0.5:1'dir.

                                                                                                                                                                                                                                                              

### Güvenlik ve hareket sınırları)

Her üretilen VLA şehri donanımlı:

- 硬性关节限制 (strengitlik düzenini aşamaz)
- 速度限制 (sükûttü)
- 工作空间边界 (末端执行器 cannot leave the table)
- Yeni görevler için insanlık çevresinde onaylanmak.

Bunlar kontrol katman kontrol olarak VLA dış departmanında mevcut.

```figure
mm-action-tokens
```

## 动手使用(Yap)

`code/main.py`- ...

- 实现 256 分箱动作词元化与反词元化──
- 勾勒基于DCT + 量化 FAST 分词器──
- BİR KİÇİNİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİN SİZMETİZ
- 打印 RT-2 → OpenVLA → π0 → GR00T 的演进概览──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-vla-action-format-picker.md`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                            

## 练习(Eğitimler)

1. 10 Freedom Machine Arm at 30 Hz  kontrol. 256 分箱の散分箱词元化/saniye ne kadar sözcük çıkar? 7B VLM 能跟上?

2. FAST 词元化 30 步轨迹压缩到约10 词元―― eğer轨迹包含高频运动 (örneğin, çarpma davusu) ise, kullanıcı ne kaybeder?

3. π0'un akış uyumlulığı yaklaşık 5 adım sonucu sona erer.

4. GR00T'nin sistemi 1 / 系统 2 拆分对应 Kahneman── iki ayaklı yürüyüşün farklı ayrıntılarına yardımcı olabilecek bir yöntem önerdi.

5. Açık X-Bodiment Bölüm 4 Veritalet düzenlemesi içeriği hakkında.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| VLA | “视觉-语言-动作” | 接收图像与指令、输出动作命令的模型 |
| 动作词元化（Action tokenization） | “离散分箱” | 将连续关节目标在每维量化为 256 个分箱，每个对应一个词表 ID |
| FAST 分词器（FAST tokenizer） | “频域动作词元” | DCT + 量化，将 30 步轨迹压缩为约 10 个词元 |
| 联合微调（Co-fine-tune） | “混合网络与机器人数据” | 同时在网络 VQA 数据和机器人示范上训练，以保留通用知识 |
| 流匹配动作头（Flow-matching action head） | “π0 连续输出” | 通过整流流输出 50 步动作序列的小型变换器 |
| 系统 1 / 系统 2（System 1 / System 2） | “双系统控制” | 大型 VLM 慢速规划，小型动作头快速行动；GR00T 模式 |
| Open X-Embodiment | “RT-X 数据集” | 包含 1M 条轨迹的跨机器人数据集，作为训练语料 |

## 延伸阅读(Daha Fazla Okumak)

- [Brohan 等人：RT-2（arXiv:2307.15818）](https://arxiv.org/abs/2307.15818)
- [Kim 等人：OpenVLA（arXiv:2406.09246）](https://arxiv.org/abs/2406.09246)
- [Black 等人：π0（arXiv:2410.24164）](https://arxiv.org/abs/2410.24164)
- [NVIDIA：GR00T N1（arXiv:2503.14734）](https://arxiv.org/abs/2503.14734)
- [Open X-Embodiment 合作组：RT-X（arXiv:2310.08864）](https://arxiv.org/abs/2310.08864)
