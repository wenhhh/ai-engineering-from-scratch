# 多词元预测(Multi-Token Tahmin,MTP)

> GPT-2'den Llama 3'e kadar, kendi kendine geri dönüş büyük dil modeli (Autoregressive Large Language Model,LLM) her pozisyonda sadece bir kayıp eğitimi: bir sonraki sözcüğü tahmin etmek (Token) ⋅DeepSeek-V3 her pozisyonda ikinci kayıp artırmak, bir sonraki sözcüğü yeniden tahmin etmek ⋅ 671B'nin üzerinde artmış 14B ′parametrinin, dereceli akış (Gradient Flow) ile bilgi akışı (Kidem) yeniden başlatılması; iyi bir MTP başlığı geliştirilen bir başlık olarak kullanılmaktadır.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10 · 04（预训练迷你 GPT）、阶段 10 · 15（推测解码）
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- 陈述 MTP 训练目标,推导各预测深度的联合损失(Joint Loss)
- 解释 Gloeckle 等人的并行 MTP 头(2024) ile DeepSeek-V3 顺序 MTP 模块的区别,以及顺序设计为何保持因果链──
- 计算预训中增加 MTP 模块的参数和内存开销──
- Bir MTP 模块:共享嵌入 (Bütündüz gömülmüş) 、各深度的变压器块、投影 (Projection) 及共享输出头 (Bütündüz çıkış başı) ⋅

## 问题(Problem)

Aşağıdaki sözcükler: Önceki Token Tahmin) LLM'nin standart eğitim amacıdır. Her gizli durum: Gizli Devlet: yalnızca bir denetim kabul eder: Öncülük ve sonraki sözcüklerle birlikte. Bu sinyaller insan isteklerinden zayıflar.

MTP  Sorusu: Eğer her gizli durumu aynı anda öngörürse, nasıl olacak?Gloeckle 等人(Meta,2024) bunu etkili bir şekilde gerçekleştirdi.

DeepSeek-V3 (Yeni Yıl) 2021 (Yeni Yıl) MTP yeniden tasarlanacak, her tahmin derinliğini koruyacak.`h_i^(0)`预测 `t+1`,再将 `h_i^(0)`ile`E(t+1)`Yeni bir gizli durum oluşturmaya gömülmüş.`h_i^(1)`Bu tahminlere göre .`t+2`Bu tür önerilerde bulunur. Her derinliklerde kendi küçük Transformer blokları vardır. Ortak yerleşim ve çıkış başları parametrelerin satışını kontrol eder. DeepSeek-V3'ün büyüklüğünde, 671B ana model ağırlığı dışında MTP modüllerinin toplam 14B parametresi artmıştır. Bu % 2 satış hem daha yoğun bir eğitim sinyali hem de mevcut bir önerme taslak üreticisi sağlar.

Bu ders, bir MTP modülü oluşturmak ve D derinlik kaybı için.

## 概念(Konsep)

### 顺序 MTP 的构建方法(Sekvensiyel MTP tarifi)

DeepSeek-V3 , ana model üzerinde büyütülüyor .`D`个 MTP 模块──主模型预测 `t_{i+1}` her bir modül`k`(Ondan `k = 1..D`) belirli bir konuma göre`i`Yaşıtın, tekrar tekrar`k`步,即词元 `t_{i+k+1}`- Evet.

模块 `k`包含:

- 带有独立注意力 (Akatlılık) 和多层感知机 (Büyük katmanlı algılama makinesi, MLP) 变体器块`T_k`- Evet.
- 投影矩阵(Projection Matrix)`M_k`, yukarıdaki derinliklerde gizli durum ve aşağıdaki derinliklerde gerçek kelimelerin yerleşimleri ile birleştirilmiştir.
- Ana model ile aynı paylaşım yerleşimleri `E`- Evet.
- Üst model ile aynı paylaşılan çıkış başlığı`Out`- Evet.

訓練時,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `i`Önceki, her derinliklerin gizli durumları:

```math
\begin{aligned}
h_i^{(0)} &= \text{main model backbone at position } i \\
h_i^{(k)} &= T_k\Big( M_k \cdot \mathop{\mathrm{concat}}\big(\mathop{\mathrm{RMSNorm}}(h_i^{(k-1)}), \mathop{\mathrm{RMSNorm}}(E(t_{i+k}))\big) \Big) \quad \text{for } k \ge 1
\end{aligned}
```

Çeşitli derinlikler:

```math
\text{logits}_{i+k+1} = \mathop{\mathrm{Out}}(h_i^{(k)}) \quad \text{for } k = 1, \ldots, D
```

Gerçek değerlere göre derinlik kaybı var .`t_{i+k+1}`Çarpışıklık:

```math
L_k = \mathop{\mathrm{CE}}(\text{logits}_{i+k+1}, t_{i+k+1})
```

跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨深度 跨 跨深度 跨深度 跨深度 跨 跨深度 跨深度 跨深度 跨 跨深度 跨 跨 跨深度 跨 跨 跨深度 跨 跨 跨深度 跨 跨深度 跨 跨 深度 跨 跨 跨 深度 跨 深度 跨 跨 跨 深度 跨 跨 跨 深度 跨 深 深 深 深 深 深 深 深 深 深 深 深 深 深     深      深                                                                    

```math
L_{\text{MTP}} = \frac{\lambda}{D} \sum_{k=1}^{D} L_k
```

`lambda`Daha küçük bir ağırlıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılıklılık`L_main + L_MTP`- Evet.

### Neden sıradan değil paralel kullanılır?

Gloeckle'nin ilk paralel MTP'de D                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 `h_i^(0)`, aynı kemikten gizli durum tahmin`t_{i+k}`︎ normal eğitim yapılır, ama öngörüler birbirine karşı koşullar ︎ kullanılamaz ︎`head_1`Çıkışlı yardım`head_2`Çünkü onlar da aynı şekilde yürürler.

DeepSeek-V3'ün dizayn sırası`h_i^(k-1)`和真实下一词元嵌入 `E(t_{i+k})`Yapım`h_i^(k)`Bu, sonuç zincirini koruyor.`k`模块预测 `t_{i+k+1}`Görüyorum.`t_{i+k}`MTP 模块, yapısal olarak kendi kendini çözücü ile aynı şekilde çıkarılır, bu nedenle MTP 模块 doğrudan önerme çözücüye bir taslak üreticisi olarak kullanılabilir.

推理时,将 `h_i^(k-1)`和草稿词元 `t_{i+k}`输入模块 `k`- Al .`t_{i+k+1}`Bu, EAGLE 式草稿生成, sadece iyi bir MTP 模块 olarak eğitim görecektir 草稿 ağı olarak.

### 参数核算 (parametre muhasebe)

对于藏维度为 `h`、词表大小为 `V`Model:

- Önemli model: milyarlarca parametre, artı büyüklükte`V * h`Çıkışın başı...
- 共享输出头:重用主模型的头,不增加参数──
- 共享嵌入:重用主模型的嵌入,不增加参数──
- Her MTP modülü:
  - 投影 `M_k`- ...`(2h) * h = 2h^2`- Evet.
  - Transformer 块 `T_k`Dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli olmak için çok fazla dikkatli`4h^2`)加 MLP(比例8/3 `8h^2`), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ),)`12h^2`- Evet.

Her bir modülün ekseji parametre toplamı`~14h^2`DeepSeek-V3 için.`h = 7168`,D = 1 模块的理论参数为 `~14 * 7168^2 = ~720M`❖ DeepSeek-V3  rapor 14B, fark öncelikle MTP 模块中的专家层也采用混合专家 (Büyük Uzmanlar Karışığı, MoE) ❖

### 推测解码的收益(Spekülatör-dekodlama ödeme)

预训期间,MTP 模块sı eğitimleri% 10 oranında yavaşlatmıştır çünkü daha fazla ön hesaplama ve ek kaybın gerektirilir.

1. Daha yoğun bir eğitim sinyalleri. Her gizli durum D+1 个监督目标.

2. 推理时免费获得推测解码草稿网络──MTP 模块 has been trained for prediction after several words,改作草稿网络 after acceptance rate exceeds 80%──N=3 veya N=5'in önerme çözümü bu seviyede, ilk düşünme sırasında %10'luk eğitim süresi maliyetinin 1.8 katı 吞吐量 olarak elde edilebilir──

### ÖGLE ile ilişki

EAGLE, önceden eğitimden sonra tek başına eğitimli küçük taslak modelini, MTP ise hazırlık eğitimi önceden eğitimle birleştirir.

| 维度 | EAGLE-3 | MTP (DeepSeek-V3) |
|-----------|---------|------------------|
| 训练时机 | 预训练之后 | 预训练期间 |
| 是否兼容现有权重 | 是 | 否（需要重新训练） |
| 草稿参数 | 1–2 层 Transformer | 1 个 Transformer 块 + 投影 |
| 接受率 | 0.88–0.92 | 深度 1 时超过 0.80 |
| 加速之外的收益 | 仅推测解码 | 更密集的训练信号 + 加速 |

```figure
multi-token-predict
```

## 动手实现(Build It)

`code/main.py`端到端构建单个MTP 模块,包括共享嵌入,投影,变压器块和共享输出头――, ardından kısa bir sentez dizisinde, her derinliğin交叉损失ı hesaplanır,并按组件印参数――, Toy örneği 32 kelime kelimesinin kelime tablosunu kullanır, sayı değerini okumak için kolaydır.

### 步骤 1:共享嵌入表(Adım 1: paylaşılan gömülü masa)

Hükümetin ve her derinliğin tüm MTP modüllerinin aynı bir kullanımı var.`vocab_size x hidden`Çıkarım. İkinci bir bölüm değil aynı bir bölüm.

### 步骤 2:各深度的组合(Adım 2: derinlik birleştirme)

```python
def combine(prev_hidden, next_token_embed, M_k):
    # concat along feature dim, then project down to hidden
    concat = rms_norm(prev_hidden) + rms_norm(next_token_embed)  # vector addition stand-in
    projected = matvec(M_k, concat)
    return projected
```

Gerçek DeepSeek-V3 iki geçiş yoluyla geçer.`[2h]`, tekrar kullan `h x 2h`矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 量加── 矩阵投放

### 步骤 3:深度 k 的 Transformer 块(Adım 3: k derinliğinde transformer blok)

Kendi dikkatli olmak, ayrıca net bir yapı görmek için kullanılır.

### 步骤 4:共享输出头(Adım 4: paylaşılan çıkış başlığı)

复用主模型的输出投影, get over the whole词表的未归化分数 (Logits) ⋅

### 步骤 5:各深度损失(Büyük 5 adım: derinlik kaybı)

计算 softmax (logits)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `k+1`处真实词元的交叉,再用 `lambda / D`缩放系数汇总各深度损失──

### 步骤 6:参数核算(Adım 6: parametre muhasebe)

印总参数、共享部分(嵌入、输出头) 参数, yanı sıra her modülün ek参数 sayısı── MTP 额外参数与主模型规模之比比──

## 使用方法(Yap)

DeepSeek-V3 (Yeni Yıl) ve DeepSeek-R1 (Yeni Yıl)

- DeepSeek kendiliğinden servis 可直接将 MTP 模块用作推测解码器──
- 截至 2026年 4月,vLLM 和 SGLang 提供 DeepSeek-V3 MTP 集成路径──
- AMD'nin ROCm SGLang öğretimi, spesifik MTP 推测解码配置, v3 检查点 (checkpoint) 实测加速 1.8 倍──

Yeni ön eğitim görevlerinde MTP kullanmak:

- Tuğla hattını kontrol ediyorsun, daha yoğun bir eğitim sinyalini almak istiyorsun.
- Büyük çapta model hizmetleri sağlayacağınızı emin olun.
- 1B'de, satışların olumsuz etkisi kazançtan daha büyüktür.

何時不使用:

- 微调已有的预训练密模型(Dense Model):MTP 模块尚未训练──
- MTP Yapılarını Değiştirecek.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-mtp-planner.md`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                                  `lambda`调度、内存开销,以及推理时推测解码的连接方式──

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py` Tüm derinlik kaybını, sentetik sinyallerin güçlendirilmesi ve tek bir şekilde düşmesi ile göstermek.

2. 計算密 70B 模型(隐藏维度 8192、80 层) D=1 个 MTP 模块的参数开销, DeepSeek-V3 报告的 14B 比较──解释后者为何更高:MTP Transformer 块继承了相同的MoE 结构,增加了每块参数──

3. Oyuncak sürümünde D=2 gerçekleştir: İkinci MTP modülü ekle, al$h^{(1)}$Not:`t_{i+3}` Testing Joint Loss and Parameter Accounts with DeepSeek 论文公式 1921 一致──

4. Oyuncak versiyonu değiştirmek için paralel MTP (Gloeckle): Ana gizli durum üzerinde D 个输出头, kendi tahminleri farklı yönlü konumlarda bulunmaktadır. Aynı sentez sinyallerinde farklı derinlik kaybı karşılaştırılır.

5. İyi bir eğitim MTP 模块用作 EAGLE 式草稿网络:推理时调用模块 k 提议 `t_{i+k+1}` On left out sequence (Held-Out Sequence) üzerinde,对照主模型预测量草稿词元接受率── Eğer oyuncak sürümü %50'den fazla olursa, MTP'nin yapılabilir bir taslak ağının deneyim özelliklerini yeniden ortaya çıkarabilir──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MTP 模块（MTP Module） | “额外损失块” | 小型 Transformer 块加投影，预测主模型前方 `k` 个位置的词元 |
| 预测深度（Prediction Depth） | “哪个偏移” | 整数 `k`；模块 `k` 从截至位置 `i` 的前缀预测 `t_{i+k+1}`（主模型为深度 0，预测 `t_{i+1}`） |
| 并行 MTP（Parallel MTP） | “Gloeckle 式” | D 个独立头读取同一骨干隐藏状态，没有条件依赖链 |
| 顺序 MTP（Sequential MTP） | “DeepSeek-V3 式” | 每个模块以上一深度隐藏状态及下一词元嵌入为条件，保持因果链 |
| 共享输出头（Shared Output Head） | “复用主输出头” | MTP 模块调用主模型的语言模型（Language Model，LM）头，不另建输出投影 |
| 共享嵌入（Shared Embedding） | “复用主嵌入表” | 各处使用同一词表嵌入表，不重复参数 |
| 投影矩阵 $M_k$（Projection Matrix） | “合并隐藏状态与下一词元” | `h x 2h` 线性层，将上一隐藏状态与目标词元嵌入合并为下一深度的输入 |
| 联合损失 $L_{\text{MTP}}$（Joint Loss） | “额外损失取平均” | 各深度交叉熵损失的算术平均，再乘 `lambda` |
| 深度 1 接受率（Acceptance Rate at Depth 1） | “MTP 草稿多常正确” | D=1 模块的最高分预测与主模型最高分预测一致的比例；DeepSeek-V3 超过 80% |
| Lambda 加权（Lambda Weighting） | “额外损失的重要性” | 各深度缩放系数；DeepSeek-V3 在训练开始时为 0.3，之后为 0.1 |

## 延伸阅读(Daha Fazla Okumak)

- [DeepSeek-AI：DeepSeek-V3 技术报告（arXiv:2412.19437）](https://arxiv.org/abs/2412.19437)MTP açıklaması: (§ 2.2 节), birleşik kayıp formülü ve 1.8 倍加速的推理を含む.
- [Gloeckle 等人：通过多词元预测构建更好、更快的大语言模型（arXiv:2404.19737）](https://arxiv.org/abs/2404.19737):DeepSeek 设计所改进的并行 MTP 基线──
- [Hugging Face 上的 DeepSeek-V3 模型卡（Model Card）](https://huggingface.co/deepseek-ai/DeepSeek-V3)Genel sayı: 685B(671B 主模型 + 14B MTP)及部署说明。
- [Leviathan 等人：通过推测解码实现 Transformer 快速推理（arXiv:2211.17192）](https://arxiv.org/abs/2211.17192):MTP 所接入的推测解码框架──
- [Li 等人：EAGLE-3（arXiv:2503.01840）](https://arxiv.org/abs/2503.01840)EAGLE'nin 2025 yılının taslak yapısı, MTP ile karşı karşıya­lıkta.
