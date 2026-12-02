# 多头注意力(Kendi dikkat)

> Bir dikkat bir kez bir ilişki öğrenmek, sekiz başı öğrenmek için sekiz çeşit.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 02（从零实现自注意力）
**Time:** ~75 分钟

## 问题(Problem)

单个自注意头计算一个注意矩阵―― bu矩阵, genellikle mevcut eğitim sinyalleri altında en fazla kayıpları azaltan bir ilişkiyi algılar. DATA'daki的主题一致、共指、长距离篇章关系与句法分块 交织在一起,单个头将它们混成一个软max 分布,丢失半信号――

2017 Vaswani 论文 的解决办法是:并行运行多重注意函数,每个函数使用独立的Q、K、V投影,再拼接输出──每个头在维度为$d_{\text{model}} / n_{\text{heads}}$Genel konular değişmez, ifade yeteneği güçlenir.

Çoğu kişiye dikkat etmek için bir proje kullanmak gerekir.

## 概念(Konsep)

![多头注意力的拆分、注意力计算与拼接](../assets/multi-head-attention.svg)

**拆分。**取形为 `(N, d_model)``X`, proje for shape  `(N, d_model)`Bu, bir şey değil.`(N, n_heads, d_head)`, içinden $d_{\text{head}} = d_{\text{model}} / n_{\text{heads}}$, yeniden yerleştirilmek için`(n_heads, N, d_head)`- Evet.

**并行计算注意力。**Her başta çalışmak için yoğunlaşın.`(N, d_head)`                                                                                                                                                                                                                                                              

**拼接并投影。**Her bir başı yeniden bir araya getirmek için.`(N, d_model)`,乘以形为`(d_model, d_model)`Çıkış ve çıkış çizgisini öğrenmek için.`W_o`❖ Her birinden geçiyor`W_o`混合──

**为什么有效。**Her bir kelimenin farklı özellikleri vardır. Bu özellikler, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin, farklı karakterlerin ve farklı karakterlerin bulunduğunu ortaya çıkardı.

**截至 2026 年的变体谱系：**

| 变体 | Q 头数 | K/V 头数 | 使用模型 |
|---------|---------|-----------|---------|
| 多头注意力（MHA） | N | N | GPT-2, BERT, T5 |
| 多查询注意力（MQA） | N | 1 | PaLM, Falcon |
| 分组查询注意力（GQA） | N | G（如 N/8） | Llama 2 70B, Llama 3+, Qwen 2+, Mistral |
| 多头潜在注意力（MLA） | N | 压缩为低秩 | DeepSeek-V2, V3 |

GQA, modern bir standart programdır, çünkü anahtar değerleri depolama (Key-Value Cache, KV Cache)$N/G$倍,質量几乎不变──MLA Daha da ileri, K/V 压缩到潜在空间,计算时再投影回来,浮点运算量换取更多内存节省──

```figure
multihead-split
```

## 动手实现(Build It)

### 第 1 步: var olan tek başlı dikkatli ayrılma çok başlı ayırma

取第 02 课的 `SelfAttention`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`code/main.py`Bu da şu:

```python
def split_heads(X, n_heads):
    n, d = X.shape
    d_head = d // n_heads
    return X.reshape(n, n_heads, d_head).transpose(1, 0, 2)  # (heads, n, d_head)

def combine_heads(H):
    h, n, d_head = H.shape
    return H.transpose(1, 0, 2).reshape(n, h * d_head)
```

Bir kere yeniden şekillendirildi, bir kez değiştirildi, hiçbir döngü yok.`nn.MultiheadAttention`İçeride böyle yapılıyor.

### 第 2 步:逐头运行缩放点积注意力(Adım 2: baş başına ölçekli nokta- ürünü dikkat çalıştırın)

Her baş kendi Q、K、V 切片を獲得します.

```python
def mha_forward(X, W_q, W_k, W_v, W_o, n_heads):
    Q = X @ W_q
    K = X @ W_k
    V = X @ W_v
    Qh = split_heads(Q, n_heads)         # (heads, n, d_head)
    Kh = split_heads(K, n_heads)
    Vh = split_heads(V, n_heads)
    scores = Qh @ Kh.transpose(0, 2, 1) / np.sqrt(Qh.shape[-1])
    weights = softmax(scores, axis=-1)
    out = weights @ Vh                    # (heads, n, d_head)
    concat = combine_heads(out)
    return concat @ W_o, weights
```

Gerçek bir cihazda,`Qh @ Kh.transpose(...)`Bir kere oldu.`bmm`◊GPU 看到的是形状为 `(heads, N, d_head) × (heads, d_head, N) -> (heads, N, N)`Tek seferlik birim oranı çarpı­cı­lık.

### 第 3 步:分组查询注意力变体(Adım 3: Gruplandırılmış Sorgular Dikkat variansı)

Sadece anahtar ve değerlerin değiştirilmesi.`n_heads`组;K、V 分为 `n_kv_heads < n_heads`组,再重复以匹配:

```python
def gqa_project(X, W, n_kv_heads, n_heads):
    kv = split_heads(X @ W, n_kv_heads)       # (kv_heads, n, d_head)
    repeat = n_heads // n_kv_heads
    return np.repeat(kv, repeat, axis=0)      # (n_heads, n, d_head)
```

Bu zaman kaydı kurtarır çünkü KV kaydı sadece kaydedilir.`n_kv_heads`份,而非 `n_heads`份──Llama 3 70B  64 查询头和 8 KV头,缓存缩小8倍──

### 第 4 步:探测各头学到的内容(Adım 4: her başın ne öğrendiklerini araştırın)

Bir kısa metin için 4 başlı MHA'yı basın.`(N, N)`Dikkatli bir düzen, farklı bir yapı seçilir.

## 实际应用(Use It)

PyTorch 中的一行版本:

```python
import torch.nn as nn

mha = nn.MultiheadAttention(embed_dim=512, num_heads=8, batch_first=True)
```

PyTorch 2.5+ 中的 GQA:

```python
from torch.nn.functional import scaled_dot_product_attention

# scaled_dot_product_attention auto-dispatches Flash Attention on CUDA.
# For GQA, pass Q of shape (B, n_heads, N, d_head) and K,V of shape
# (B, n_kv_heads, N, d_head). PyTorch handles the repeat.
out = scaled_dot_product_attention(q, k, v, is_causal=True, enable_gqa=True)
```

**用多少个头？**2026 yılının üretim modelinin deney kuralları:

| 模型规模 | d_model | n_heads | d_head |
|------------|---------|---------|--------|
| 小型（~125M） | 768 | 12 | 64 |
| 基础型（~350M） | 1024 | 16 | 64 |
| 大型（~1B） | 2048 | 16 | 128 |
| 前沿型（~70B） | 8192 | 64 | 128 |

`d_head`                                                                                                                                                                                                                                                              $\sqrt{d_{\text{head}}}$Bu nedenle, bu konuda daha fazla uzmanlık kazanmak için daha fazla bilgi almak gerekir.

## 交付成果(Gemiş Yap)

参见 `outputs/skill-mha-configurator.md` Bu beceri, parametre bütçesine göre, dizi uzunluğu ve dağıtım hedefine göre, yeni Transformer için  başlık sayısı, KV başlık sayısı ve proje stratejisi için kullanılır.

## 练习(Eğitimler)

1. **简单。**Çekil`code/main.py`Orta MHA, sabit `d_model=64`,将 `n_heads`1'den 16'ya kadar değişim yaparak, yapay kopyalanma görevinde küçük tek katlı model çizmek kayıplar. Daha fazla başlık, etkinliği iyileştirir mi, platform döngüsüne girer mi, yoksa zarar mı getirebilir?
2. **中等。**实现 MQA(所有查询头共享一个 KV 头) ・测量参数相比完整MHA 减少多少,并计算 N=2048 时推理 KV 缓存缩小多少──
3. **困难。**实现微型多头潜在注意力:将 K、V 压缩为为为`r`Bu nedenle, bu değerlerin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin değerinin`r`Kaş kaydını MHA'nın tam 8'inden az hale getirmek için ne kadar?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 头（Head） | “单个注意力回路” | 维度为 $d_{\text{head}} = d_{\text{model}} / n_{\text{heads}}$ 的一组 Q/K/V 投影，拥有独立注意力矩阵。 |
| d_head | “头维度” | 每头隐藏宽度；生产环境中几乎总是 64 或 128。 |
| 拆分/合并（Split / combine） | “重塑技巧” | 注意力前后的 `(N, d_model) ↔ (n_heads, N, d_head)` 重塑与转置。 |
| W_o | “输出投影” | 拼接各头后应用的 `(d_model, d_model)` 矩阵，各头在此混合。 |
| 多查询注意力（MQA） | “一个 KV 头” | 单个共享 K/V 投影，KV 缓存最小，但有一定质量损失。 |
| 分组查询注意力（GQA） | “Llama 2 以来的默认方案” | 使用 `n_kv_heads < n_heads`，通过重复来匹配 Q。 |
| 多头潜在注意力（MLA） | “DeepSeek 的技巧” | K、V 压缩为低秩潜变量，在计算注意力时解压。 |
| 归纳头（Induction head） | “上下文学习背后的回路” | 检测先前出现的内容并复制其后续内容的一对头。 |

## 延伸阅读(Daha Fazla Okumak)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）§3.2.2](https://arxiv.org/abs/1706.03762):原始多头规范──
- [Shazeer（2019）：快速 Transformer 解码：一个写入头就够了（Fast Transformer Decoding: One Write-Head is All You Need）](https://arxiv.org/abs/1911.02150):MQA 论文。
- [Ainslie 等（2023）：GQA：从多头检查点训练广义多查询 Transformer 模型（GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints）](https://arxiv.org/abs/2305.13245)MHA'yı GQA'ya nasıl dönüştürülecek?
- [DeepSeek-AI（2024）：DeepSeek-V2 技术报告（DeepSeek-V2 Technical Report）](https://arxiv.org/abs/2405.04434)MLA ve onun depolama kaydesi MHA/GQA'dan daha iyi.
- [Olsson 等（2022）：上下文学习与归纳头（In-context Learning and Induction Heads）](https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html)Makine açısından dikkatli bir gözlem yapılması için:
