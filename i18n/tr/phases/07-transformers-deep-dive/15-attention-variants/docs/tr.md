# dikkat çekim: 滑动窗口、稀疏与差分(Dikkat Variantları  Çekilme Penceresi, Sparse, Farklı)

> 完全注意力像一圆,每个词元看到所有词元,内存为此付费;;三种变体改变圆的形状,收回一半成本;;

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力），阶段 7 · 12（KV 缓存 / Flash Attention）
**Time:** ~60 分钟

## 问题(Problem)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $O(N^2)$, hesaplama maliyeti$O(N^2)$❖ 128K 上下文 ❖ Llama 3 70B Her kat 160 milyar dikkat ❖ , tekrar 80 katı ❖ Flash dikkat ❖ 第 12 课) Hidden ❖$O(N^2)$激活内存,却不改变算术成本,每个词元仍然关注其他所有词元──

Üç tür değişken dikkat etkisi özünün değişkenliğini değiştirir:

1. **滑动窗口注意力（Sliding Window Attention，SWA）。**Her kelime sadece sabit komşu alanına odaklanır, tam olmayan bir ön¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬$O(N \cdot W)$, içinden $W$- Evet. - Evet. - Evet.
2. **稀疏/分块注意力（Sparse / block attention）。**Sadece belirlenmiş bir şey.`(i, j)`打分,余余强制零权重──用于Longformer、BigBird、OpenAI 稀疏变压器──
3. **差分注意力（Differential attention）。**Özgür bir Q/K 投影计算两张注意力图,再相减――消除把权重泄漏到前几个词元的注意力汇聚点──Microsoft's DIFF Transformer2024)──

Bu yöntemler ortaklaşa mevcuttur.2026 yıl ön kenar modelleri sıklıkla karışık kullanılır: çoğunluk seviyesi SWA-1024, her beş katı genel genel tüm dikkat, az sayıda fark ayırma tarzı temizleme kontrolü.

## 概念(Konsep)

### 滑动窗口注意力(Gelişkin Pencere Dikkat (SWA))

 konum $i$Sadece sorguya odaklanın.$[i - W, i]$(因果 SWA) veya $[i - W/2, i + W/2]$(双向) ◊窗口外词元在分数矩阵中设为 $-\infty$- Evet.

```
完整因果：             滑动窗口（W=4）：
位置 0-7               位置 0-7，W=4
    0 1 2 3 4 5 6 7        0 1 2 3 4 5 6 7
0 | x                0 |  x
1 | x x              1 |  x x
2 | x x x            2 |  x x x
3 | x x x x          3 |  x x x x
4 | x x x x x        4 |    x x x x
5 | x x x x x x      5 |      x x x x
6 | x x x x x x x    6 |        x x x x
7 | x x x x x x x x  7 |          x x x x
```

- Evet .$N = 8192$- Evet.$W = 1024$时,分数矩阵期望有1024 × 8192 个非零行,缩减8倍──

**SWA 缩小 KV 缓存。**Her kat sonuncuyu tutmak zorundasın.$W$个词元的 K、V──对于类 Gemma-3 配置(1024 窗口、128K 上下文),KV 缓存缩小 128 倍──

**质量代价。**純 SWA Transformer 難以處理長距離检索──解決法是交錯 SWA 与完整注意力層──Gemma 3 用 5:1 的 SWA:全局比例──Mistral 7B 使用因果 SWA 堆叠,信息经重叠窗向前流动: 每层将有效感受野扩展$W$Geçmişte .`L`层后可关注之前 `L × W`- Evet.

### 稀疏/分块注意力(Sparse / Block Dikkat)

预先选择  Önceden Seçim`N × N`稀疏模式──三种典型形态:

- **局部与跨步（OpenAI 稀疏 Transformer）。**关注最后 $W$个词元,再关注更早部分每隔 `stride`个的词元,以 $O(N \cdot \sqrt{N})$計算同時捕捉局部と長距離関係──
- **Longformer / BigBird。**局部窗口、小组全局词元(如 `[CLS]`, tüm konumları dikkatle ve tüm konumları dikkatle) ile birlikte nadir bağlantılarda bulunur.
- **原生稀疏注意力（Native Sparse Attention，DeepSeek，2025）。**Öğrenim`(Q, K)`Bu, bir çok önemli bloktan daha önemli olan bir bloktan daha önemli olan bir bloktan daha önemli olan bir bloktan daha fazla olan bir bloktan daha fazla olan bir bloktan daha fazla olan bir bloktan daha fazla olan bir bloktan daha fazla olan bir bloktan daha fazla olan bir bloktan daha fazla olan bir bloktan daha fazla olan bir bloktan daha fazla olan bir bloktan daha fazla olmayan bir bloktan daha fazla olmayan bir bloktan daha fazla atlamak için daha fazla güç sağlayabilir.

稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意 稀疏注意 稀疏注意 稀疏注意 稀疏注意 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀  稀 稀 稀   稀 稀 稀 稀 

### 差分注意力(Differential Attention (DIFF Transformer, 2024))

Normal dikkat  dikkat 汇聚点(Atention Sink) sorun:softmax 强制每行和为1, özellikle dikkat etmek istemediği herhangi bir içeriğin kelimeyi, ağırlığını ilk veya önceki birkaç kelimeye geri çevirir, bu gerçek içeriğin kapasitesine paylaşılacak şekilde ele geçirmek için kullanılır.

差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差  差 差 差 差 差 差 差 差 差 差 差 差 差  差 差 差 差 差 差 差 差 差 差   差 差 差   差 差      差 差 差    差 差 差 差 差   差 差    差**两张**Dikkat et, bunu çöz.

```math
\begin{aligned}
A_1 &= \mathop{\mathrm{softmax}}(Q_1 K_1^T / \sqrt{d}) \\
A_2 &= \mathop{\mathrm{softmax}}(Q_2 K_2^T / \sqrt{d}) \\
\text{DiffAttn} &= (A_1 - \lambda \cdot A_2) V
\end{aligned}
```

İçlerinden $\lambda$A1 捕捉真内容权重, A2 捕捉汇聚点──相减消除汇聚点,将权重重新分配相关词元──

Microsoft 2024 yıl rapor:困惑度降低 510%,同训长度下有效上下文长 1.52倍,大海捞针检索更准确──

### 变体比较(Variant karşılaştırma)

| 变体 | 计算量 | KV 缓存 | 相较完整注意力的质量 | 生产用途 |
|---------|---------|----------|-----------------|----------------|
| 完整注意力 | $O(N^2)$ | 每层 $O(N)$ | 基线 | 各模型默认层 |
| SWA（窗口 1024） | $O(N \cdot W)$ | 每层 $O(W)$ | 困惑度 -0.1，配合全局层效果好 | Gemma 2/3, Phi-3-Long |
| 局部与跨步稀疏 | $O(N \cdot \sqrt{N})$ | 混合 | 类似 SWA | OpenAI 稀疏 Transformer、Longformer |
| BigBird（局部、全局、随机） | 近似 $O(N)$ | 混合 | 2× 上下文时匹敌完整注意力 | 早期长上下文 BERT |
| 原生稀疏（DeepSeek-V3.2） | $O(N \cdot \text{active fraction})$ | $O(N)$ | 困惑度差距在 0.05 以内 | DeepSeek-V3.2，2025 |
| 差分 | $O(2 \cdot N^2)$ | $O(2N)$ | 困惑度 -5% 至 -10% | DIFF Transformer、2026 年早期模型 |

```figure
gqa-kv-sharing
```

## 动手实现(Build It)

参见 `code/main.py`Ya da Rust 移植 versiyonu`code/main.rs`△运行 Rust 版本:`rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson`❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖   ❖ ❖                                                                                                

### 第 1 步:完整因果掩码基线(Adım 1: Tam sebep maskası (bazalı çizgi))

```python
def causal_mask(n):
    return [[0.0 if j <= i else float("-inf") for j in range(n)] for i in range(n)]
```

第07 课基线,下三角,对角线上权重为零──

### 第2 步:滑动窗口因果掩码(Adım 2: kaydırıcı pencerenin nedensel maskası)

```python
def swa_mask(n, window):
    M = [[float("-inf")] * n for _ in range(n)]
    for i in range(n):
        lo = max(0, i - window + 1)
        for j in range(lo, i + 1):
            M[i][j] = 0.0
    return M
```

Sadece bir parametre var .`window`- Evet.`window >= n`时恢复完整因果注意力;`window = 1`时每词元只关注自己──

### 第 3 步:局部与跨步稀疏掩码(Adım 3: Yerel + adımlardaki azmaska)

```python
def strided_mask(n, window, stride):
    M = [[float("-inf")] * n for _ in range(n)]
    for i in range(n):
        lo = max(0, i - window + 1)
        for j in range(lo, i + 1):
            M[i][j] = 0.0
        for j in range(0, i + 1, stride):
            M[i][j] = 0.0
    return M
```

密局部窗,加上向前直到序列起点每隔 `stride`Sözcükler:                                                                                                                                                                                                                                                             

### 第 4 步:差分注意力(Adım 4: farklı dikkat)

```python
def diff_attention(Q1, K1, Q2, K2, V, lam):
    A1 = softmax_causal(Q1 @ K1.T / sqrt_d)
    A2 = softmax_causal(Q2 @ K2.T / sqrt_d)
    return (A1 - lam * A2) @ V
```

双注意力计算,可学习混合系数相减――代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码 代码

### 第 5 步:KV 缓存大小(Adım 5: KV önbelleği boyutları)

- Evet .$N = 131072$时印各变体各层缓存――SWA与稀疏变体减少10~100倍,差分则翻倍――自付内存成本的清明――

## 实际应用(Use It)

2026 yıl üretim modeli:

```python
from transformers import AutoModelForCausalLM
# Gemma 3 mixes SWA (window=1024) and global layers at 5:1.
model = AutoModelForCausalLM.from_pretrained("google/gemma-3-27b-it")
# print(model.config.sliding_window, model.config.layer_types)
```

PyTorch 2.5+ 接收掩码函数:

```python
from torch.nn.attention.flex_attention import flex_attention, create_block_mask

def swa_pattern(b, h, q_idx, kv_idx):
    return (q_idx - kv_idx < 1024) & (q_idx >= kv_idx)

mask = create_block_mask(swa_pattern, B=batch, H=heads, Q_LEN=n, KV_LEN=n)
out = flex_attention(q, k, v, block_mask=mask)
```

Triton 内核──常见模式速度FlashAttention-3% 10'dan fazla değil,掩码函数则是Python 可调用对象──

**各方案的选择时机：**

- **纯完整注意力：**Ünün altındaki 16K'dan daha yüksek seviyede, veya kontrol kalitesi çok önemlidir.
- **SWA 与全局混合：**长上下文(>32K), eğitim ve öneriler
- **稀疏分块注意力：**Özdefini内核、自定义模式,检索、音频等 için özel yüklenme için kullanılır.
- **差分注意力：**dikkat çekmek için, buğday ve sular için bir araç kullanın.

## 交付成果(Gemiş Yap)

参见 `outputs/skill-attention-variant-picker.md`◊ Bu beceri, hedef üzerinde aşağıdaki yazının uzunluğuna göre, kontrol gereksinimleri ve eğitim/sözleme hesaplama özetleri için dikkatli bir şekilde seçilir.

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`❖ Test`window=4`SWA her satırın son 4 kelimesini tamamen sıfırdan çıkarır .`window=n`Tam sonuç dikkatinin her bir özelliği ile aynıdır.
2. **中等。**7. ders genel uygulama temelinde gerçekleştirilmek`window=1024`SWA, mini-shakespeare'de 1000 adım üzerinde çalışmak.
3. **困难。**Gemma-3'ün 5:1 katlı karışımı, yani 5 katlı SWA,1 katlı genel yapı olarak gerçekleştirilmesi için, aynı parametrelerde, saf SWA ve saf genel yapı ile karşılaştırıldığında kayıp, bellek ve üretim kalitesi ile karşılaştırılır.
4. **困难。**实现每头具有可学习 $\lambda$Bu, bir dizi dikkat çekme ve kontrol görevi üzerinde yapılan eğitimlerin birinde, bir dizi dikkat çekme ve kontrol görevi ile karşılaştırıldığında, bir dizi dikkat çekme ve kontrol görevi ile karşılaştırıldığında, bir dizi dikkat çekme ve kontrol görevi ile karşılaştırıldığında, bir dizi dikkat çekme ve kontrol görevi ile karşılaştırıldığında, bir dizi dikkat çekme ve kontrol görevi ile karşılaştırıldığında, bir dizi dikkat çekme ve kontrol görevi ile karşılaştırıldığında, bir dizi dikkat çekme görevi ile karşılaştırıldığında, bir dizi dikkat çekme ve kontrol kontrol görevi ile karşılaştırıldığında, bir dizi dikkat çekme oranı ile karşılaştırıldığında, bir dizi dikkat çekme oranı ile karşılaştırıldığında, bir dizi dikkat çekme görevi ile karşılaştırıldığında, bir dizi dikkat çekme oranı ile karşılaştırıldığında, bir dizi dikkat çekme oranı ile karşılaştırıldığında, bir dizi dikkat çekme oranı, bir dizi dikkat çekme görevi ile karşılaştırıldığında, bir dizi dikkat çekme oranı, bir dizi dikkat çekme oranı ile karşılaştırıldığında, bir dizi ölçme oranı, bir dizi ölçme oranı ile karşılaştırıldığında, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, bir oranı, oranı, bir oranı, oranı, bir oranı, oranı, bir oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oranı, oran

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 滑动窗口注意力（SWA） | “局部注意力” | 每查询关注最近 $W$ 个词元，KV 缓存缩为 $O(W)$。 |
| 有效感受野（Effective receptive field） | “模型能回看多远” | 窗口 $W$、$L$ 层的 SWA 堆叠最多覆盖 $L \times W$ 个词元。 |
| Longformer / BigBird | “局部、全局、随机” | 带少量始终参与注意力的全局词元的稀疏模式，是早期长上下文方案。 |
| 原生稀疏注意力（Native Sparse Attention） | “DeepSeek 的内核技巧” | 学习块级稀疏性，在内核层跳过零块并保持质量。 |
| 差分注意力（Differential attention） | “两张图，一张用来相减” | DIFF Transformer 从第一张图减去可学习 $\lambda$ 乘第二张图，消除注意力汇聚点。 |
| 注意力汇聚点（Attention sink） | “权重流到词元 0” | Softmax 归一化强制行和为 1，无信息查询将权重倒向位置 0。 |
| FlexAttention | “用 Python 写掩码” | PyTorch 2.5+ API，将任意掩码函数编译为 FlashAttention 式内核。 |
| 层类型混合（Layer type mix） | “SWA 与全局 5:1” | 堆叠中交错稀疏与完整注意力，以更低内存保持质量。 |

## 延伸阅读(Daha Fazla Okumak)

- [Beltagy、Peters、Cohan（2020）：Longformer：长文档 Transformer（Longformer: The Long-Document Transformer）](https://arxiv.org/abs/2004.05150)Sızdırıcı pencereler ve genel kelime metinleri
- [Zaheer 等（2020）：Big Bird：面向更长序列的 Transformer（Big Bird: Transformers for Longer Sequences）](https://arxiv.org/abs/2007.14062)- Evet. - Evet.
- [Child 等（2019）：用稀疏 Transformer 生成长序列（Generating Long Sequences with Sparse Transformers）](https://arxiv.org/abs/1904.10509)OpenAI'nin durumu ve geçiş biçimi
- [Gemma Team（2024）：Gemma 2：在实用规模改进开放语言模型（Gemma 2: Improving Open Language Models at a Practical Size）](https://arxiv.org/abs/2408.00118)1:1 SWA: 全局混合──
- [Gemma Team（2025）：Gemma 3 技术报告（Gemma 3 technical report）](https://arxiv.org/abs/2503.19786): window 1024 的 5:1 混合,现已成为教科书式默认方案──
- [Ye 等（2024）：差分 Transformer（Differential Transformer）](https://arxiv.org/abs/2410.05258)DIFF Transformer 论文。
- [Yuan 等（2025）：原生稀疏注意力（Native Sparse Attention）](https://arxiv.org/abs/2502.11089)DeepSeek-V3.2'nin öğrenebilirliği
- [PyTorch：FlexAttention 博客与文档](https://pytorch.org/blog/flexattention/): gerçek uygulamada maskode modunun API'si 参考
