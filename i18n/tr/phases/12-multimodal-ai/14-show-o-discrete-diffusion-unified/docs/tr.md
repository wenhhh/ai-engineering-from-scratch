# Göster-o ile ayrılık genişleyiş üniform modelleri

> Transfüzyon 混合连续与离散表示──Show-o(Xie 等人,2024年 8月)走另一条路:文本词元采用因果下一词元预测,图像词元采用 MaskGIT 式掩码离散散散散散散;;Masked discrete diffusion)── ikisi de aynı değişim makinesi içinde,混合注意力掩码 kullanılarak bulunur.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，掩码离散扩散采样器）
**Prerequisites:** 阶段 12 · 13（Transfusion）
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- 解释掩码离散扩散:均遮蔽词元,再要求变换器恢复它们的调度──
- Hız ve kalite karşılaştırması ile birlikte görüntü çözümü (Show-o、MaskGIT) ve kendi kendine dönüşümlü görüntü çözümü (Chameleon、Emu3)
- Gösterme-o aynı kontrol noktası işleme dört görev kullanmak: metin üretmek, VQA, metin resimleri, T2I, resim düzeltmek.
- 选择掩码调度 (余弦、线性、截断), örnek kalitesine etkisini düşünerek

## 问题(Problem)

Transfüzyon 双损失训练有效,但动态更难处理:连续扩散损失与离散 NTP 损失的数值尺度不同──均衡损失权重需要超参数搜索──架构有效,却复杂──

Gösterme-o'nun cevabı, kameleon gibi iki biçimi ayırt etmek, ancak sırayla oluşturmak yerine görüntü üretmek için bir örtü örtü genişletmek ve aynı şekilde oluşturmak olacaktır.

## 概念(Konsep)

### 掩码离散扩散 (Masked discrete diffusion, MaskGIT)

Chang 等人(2022) Original MaskGIT 技巧很简洁──从完全遮蔽的图像开始,每个词元都是特殊的`<MASK>`ID── her adım tüm örtük kelimelerini tahmin eder, en yüksek üst-K 预测, kalan yeniden örtükler── yaklaşık 8-16 kez 代后, tüm kelimeler doldurulur── her adım kaldırılmalıdır 

訓練简单: 訓練变换器恢复被遮蔽部分──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

### Göster-o: bir değişim makinesi,混合掩码

Show-o will MaskGIT 放入因果语言模型变换器──注意力掩码为:

- 文本词元:因果,标准 LLM 方式──
- 图像词元: 同图像区域内完全双向,让遮蔽词元在预测时看到所有其他图像词元──
- 文本与图像之间:文本关注前置图像,图像关注前置文本──

訓練交替:
1. 文本序列上標準 NTP──
2. T2I 样本:文本 → 图像,遮蔽图像词元,采用掩码词元预测损失──
3. VQA 样本:图像 → 文本,遮蔽文本词元,实际上就是 NTP──

统一损失是                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `<MASK>`词元上交叉,同时覆盖文本 NTP((只遮蔽最后一个词元) 和图像掩码扩散(随机子集被遮蔽)

### 并行采样(Parallel örnekleme)

Gösterin-o yaklaşık 16 步骤生成一张图像, değil 1000 步骤 (逐词元自归) veya yaklaşık 20 步骤 (扩散) ⋅ her adım 并行预测全部遮蔽词元,确定置信度最高的顶-K,然后重复──

Benzet:
- Chameleon / Emu3:对词元自归,需要 N_tokens 次前向传播,每图通常 1024-4096 次。
- Transfüzyon:连续扩散, yaklaşık 20 步, her adım bir kez tam değişim makinesi前向传播──
- Gösterme: mask码离散扩散, yaklaşık 16 步,每步一次完整变换器前向传播──

Aynı büyüklükte, Show-o 快于Cameleon, step number大致接近输血, ancak her adım maliyeti daha düşüktür.

### Aynı kontrol noktasındaki görevler (Bir kontrol noktasında görevler)

Göstermek için dört görev:

- 文本生成:标准自归文本输出──
- VQA:输入图像,输出文本──
- T2I:输入文本,通过掩码离散扩散输出图像──
- 图像修补(Inpainting):输入部分词元被遮蔽的图像,填补缺失部分──

图像修复能力自然来自掩码预测训练──遮蔽 VQ 词元网格的一个区块,输入其余部分及文本提示词,预测被遮蔽词元──

### 掩码调度(Maskeleme programı)

Her adım kaldırılsın.

```math
\text{mask\_ratio}(t) = \cos\left(\frac{\pi t}{2T}\right) \qquad t = 0, \ldots, T
```

第 0 步全遮蔽, oran 1.0;第 $T$步无遮蔽──余弦将分布质量集中在预测最有信息量中比例──线性调度也有效,但更快进入平台期──

### Gösterme

Show-o2(2025 yılın sonraki versiyonu,arXiv 2506.15564) Extended Show-o:更大 LLM 基座、更好分词器、改进掩码调度──架构模式相同──

### Show-o'nun yeri:

2026 yılının sınıfları aşağıdakiler:

- 离散词元 + NTP:Chameleon、Emu3──简单,但推理慢──
- 离散词元 + 掩码扩散:Show-o、MaskGIT、LlamaGen、Muse。并行采样,仍受分词器有损性限制──
- 连续 + 扩散:Transfusion、MMDiT、DiT──质量最高,训练更复杂──
- VLM 中的连续表示 + 流匹配:JanusFlow、InternVL-U──最新路线──

按任务选择: needs an open model at reasonable speed to complete T2I + 修复 + VQA, select Show-o;质量至上且能承担双损失连接复杂度,选输血──

```figure
masked-diffusion-unmask
```

## 实际应用(Use It)

`code/main.py`Şov-o 采样:

- 16 VQ 词元 içeren bir oyuncak ağı.
- Bir benzerlik göstermek için bir değişim makinesi var.
- 按余弦调度执行 8 步并行掩码采样──
- 打印中状态 (hölümleme modeli)

- Nasıl kaybolduğunu izle.

## 交付成果(Gemiş Yap)

本课交付 `outputs/skill-unified-gen-model-picker.md`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                            

## 练习(Eğitimler)

1. Neden 1 adım değil? 0 adım tüm örtü kaldırmak ne sorun çıkarır?

2. 掩码扩散天然支持修补―― gerçek veya varsayılan bir ürün kullanımını önermek, Show-o 修补'nin özel modelden daha fazla avantajı vardır―

3. 余弦与线性调度: 追踪 T=8 时每步未遮蔽词元数──哪个更均衡?

4. Bir张 512x512 Göster-o 图像包含 1024 词元──词表 $K=16384$时,模型输出 $1024 \cdot \log_2(16384) = 14{,}336$位数据(約1.75 KiB) ――Stabil Diffusion 输出 512*512*24 = 6,291,456 位原始像素(約768 KiB) ―― basınç oranı nedir, değişmek için hangi kalite?

5. LlamaGen'in sınıf koşulları kendi kendine dönüştürülmüş görüntü modelleri ile Show-o 掩码 yöntemi arasında ne farkı var?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 掩码离散扩散（Masked discrete diffusion） | “MaskGIT 风格” | 训练时预测被遮蔽词元，推理时迭代解除最有置信度预测的遮蔽 |
| 余弦调度（Cosine schedule） | “解除遮蔽调度” | 遮蔽比例随推理步骤衰减，将置信度增长集中在中间范围 |
| 并行解码（Parallel decoding） | “一次所有词元” | 每步用一次前向传播预测整个被遮蔽词元序列，再确定 top-K |
| 混合注意力（Hybrid attention） | “因果 + 双向” | 文本词元之间因果、图像区域内部双向的掩码 |
| 图像修补（Inpainting） | “填补生成” | 以部分词元被遮蔽的图像为条件，预测缺失词元，天然来自训练目标 |
| 确定速率（Commitment rate） | “每步 top-K” | 每次迭代声明为“完成”的词元数量，控制推理成本与质量权衡 |

## 延伸阅读(Daha Fazla Okumak)

- [Xie 等人：Show-o（arXiv:2408.12528）](https://arxiv.org/abs/2408.12528)
- [Show-o2（arXiv:2506.15564）](https://arxiv.org/abs/2506.15564)
- [Chang 等人：MaskGIT（arXiv:2202.04200）](https://arxiv.org/abs/2202.04200)
- [Sun 等人：LlamaGen（arXiv:2406.06525）](https://arxiv.org/abs/2406.06525)
- [Chang 等人：Muse（arXiv:2301.00704）](https://arxiv.org/abs/2301.00704)
