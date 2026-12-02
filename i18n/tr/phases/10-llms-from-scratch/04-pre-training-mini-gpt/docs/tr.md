# 预训迷你 GPT:124M 参数(Mini GPT'nin Ön Eğitimleri (124M Parametre))

> GPT-2 Small 12 kat Transformer, 12 dikkat başı ve 768 kat yerleştirme dahil 1.24 milyar parametre vardır. Bir tek GPU'da birkaç saat boyunca sıfırdan antrenman yaparak bunu yapabilirsiniz. Çoğu insan bunu yapmaz, ancak önceden antrenman kontrol noktasını kullanır.

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 01-03 课（分词器、构建分词器、数据流水线）
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- GPT-2'nin tamamını gerçekleştirmek için, 124M 参数:词元嵌入、位置嵌入、Transformer 块和语言模型头
- kullanın 下一词元预测(Next-token tahmin) 和交叉损失(Cross-entropy loss),在文本语料上训练 GPT 模型
- 实现带温度采样 (temperature sampling)及 top-k/top-p 过的自归 (自归) 自動退化 (autoregressive)文本生成
- 监控训练损失曲线,验证模型是否学会连贯的语言模式

## 问题(Problem)

Transformer'ın ne olduğunu biliyorsun, çizimlerini izlemişsin, dikkatini ihtiyacın olan her şeye verebilirsin, ayrıca beyaz tahtada dikkat çekmek için bir çerçeveye de bakabilirsin.

Bu, bir model oluştururken ne olduğunu anlamanın bir göstergesi değil.

权重绑定 (重量绑定) GPT-2 Small  124,438,272 参数── her参数 eğitim döngüsü yoluyla belirlenir:前向传播、计算损失、反向传播、更新权重──12 变体块, her blok 12 注意力头,768 维嵌入空间,50,257 个词元的词表── her model bir kelime oluşturur, tüm 1.24 milyar 参数  矩阵乘链, 词元 ID 序列 序列 转换 into 词元的概率分布──

Eğer hiç kişisel olarak inşa edilmemişse, bu bir kara kutudır. API'yi ayarlayabilir, ince ayarlayabilirsiniz. Ancak bir model halüsinasyon halüsinasyonuna sahip olduğunda, kendini tekrarlamak veya talimatları takip etmeyi reddetmek için, bunun nedenini açıklayamazsınız.

Bu ders GPT-2'yi sıfırdan inşa etmekten ibarettir. Küçük, PyTorch'tan ibaret değil, numpy'den ibaret.

## 概念(Konsep)

### GPT 架构(GPT mimarisi)

GPT, kendi kendine dönüşümlü bir dil modelidir. Bu, her bir sözcükün oluşumunu ve koşulları anlamına gelir.

Sözcük ID'den sözcük概率'ın tam hesaplama şablonu ({{lang-en}}) aşağıdaki gibi:

1. 输入词元 ID,形状为 (batch_size, seq_len)
2. 查找词元嵌入(Token embedding),每个 ID 映射为 768 维向量,形状为 (batch_size, seq_len, 768)。
3. 查找位置嵌入 (Position embedding), her konum (0, 1, 2, ...) 映射为 768 维向量,形状相同──
4. Sözcükleri yerleşim ve yerleşim yapısı ile ekleyeceğiz.
5. 12 tane Transformer blokundan geçtim.
6. 执行最终层归一化 (Satın normallendirme)
7. 线性投影至词表大小,形状为 (batch_size, seq_len, vocab_size)
8. Softmax kullanmak  get概率──

Bu, tüm modelin bir parçasıdır.

```mermaid
graph TD
    A["词元 ID\n(batch, seq_len)"] --> B["词元嵌入\n(batch, seq_len, 768)"]
    A --> C["位置嵌入\n(batch, seq_len, 768)"]
    B --> D["相加"]
    C --> D
    D --> E["Transformer 块 1"]
    E --> F["Transformer 块 2"]
    F --> G["..."]
    G --> H["Transformer 块 12"]
    H --> I["层归一化"]
    I --> J["线性输出头\n(768 -> 50257)"]
    J --> K["Softmax\n下一词元概率"]

    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style B fill:#1a1a2e,stroke:#0f3460,color:#fff
    style C fill:#1a1a2e,stroke:#0f3460,color:#fff
    style D fill:#1a1a2e,stroke:#16213e,color:#fff
    style E fill:#1a1a2e,stroke:#e94560,color:#fff
    style F fill:#1a1a2e,stroke:#e94560,color:#fff
    style H fill:#1a1a2e,stroke:#e94560,color:#fff
    style I fill:#1a1a2e,stroke:#16213e,color:#fff
    style J fill:#1a1a2e,stroke:#0f3460,color:#fff
    style K fill:#1a1a2e,stroke:#51cf66,color:#fff
```

### Transformer blokları

12 个块都遵循相同模式,采用前置归归归归化(Pre-norm) 架构──GPT-2 使用前置归归化,而不是原始变压器的后置归归归归化(Post-norm):

1. 层归一化 (LayerNorm)
2. 多头自注意力 (Büyük Başlı Kendine Dikkat)
3. Geri kalan bağlantı, geriye girme
4. 层归一化 (LayerNorm)
5. Ön网络(Feed-Forward Network,FFN),即多层感知机(Multilayer Perceptron,MLP)
6. Geriye kalan bağlantı, içeriği ekle ve geri getir.

Geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yolları, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş yollar, geri dönüş dönüş dönüş yollar, geri dönüş yollar, geri dönüş dönüş dönüş yollar, geri dönüş dönüş dönüş dönüş yollar, geri dönüş yollar, geri dönüş dönüş dönüş dönüş dönüş dönüş, geri dönüş dönüş dönüş dönüş dönüş dönüş, geri dönüş dönüş dönüş dönüş dönüş,

### dikkat: çekirdek mekanizması)

Öz dikkatli ((Öz dikkatli) Her kelimeyi gör, önce tüm kelimeyi gör,并决定对各词关注多少──数学过程如下──

Her kelime konum için, girişden hesap üç vektör:
- **查询（Query，Q）**Ne arıyorum?
- **键（Key，K）**İçinde ne var?
- **值（Value，V）**Ne haber taşıyorum?

```
Q = input @ W_q    (768 -> 768)
K = input @ W_k    (768 -> 768)
V = input @ W_v    (768 -> 768)

attention_scores = Q @ K^T / sqrt(d_k)
attention_scores = mask(attention_scores)   # causal mask: -inf for future positions
attention_weights = softmax(attention_scores)
output = attention_weights @ V
```

Çünkü gizli maske) GPT'nin kendi kendine geri dönüş yapısı olmasına izin verin. 5 pozisyon 0-5 pozisyonu üzerinde odaklanabilir, ancak 6、7、8 vb. gelecekteki konum üzerinde odaklanamaz.

**多头注意力（Multi-head attention）**768 维空间'u 12 头, her başı 64 维── olarak ayırmak. Her baş farklı dikkat biçimi öğrenir: bir baş başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da başı da baş baş baş başı da baş baş baş başı da başı da başı da başı da başı da başı da baş baş baş

```mermaid
graph LR
    subgraph MultiHead["多头注意力（12 个头）"]
        direction TB
        I["输入（768）"] --> S1["拆为 12 个头"]
        S1 --> H1["头 1\n(64 维)"]
        S1 --> H2["头 2\n(64 维)"]
        S1 --> H3["..."]
        S1 --> H12["头 12\n(64 维)"]
        H1 --> C["拼接（768）"]
        H2 --> C
        H3 --> C
        H12 --> C
        C --> O["输出投影\n(768 -> 768)"]
    end

    subgraph SingleHead["每个头的计算"]
        direction TB
        Q["Q = X @ W_q"] --> A["scores = Q @ K^T / 8"]
        K["K = X @ W_k"] --> A
        A --> M["应用因果掩码"]
        M --> SM["Softmax"]
        SM --> MUL["weights @ V"]
        V["V = X @ W_v"] --> MUL
    end

    style I fill:#1a1a2e,stroke:#e94560,color:#fff
    style O fill:#1a1a2e,stroke:#e94560,color:#fff
    style Q fill:#1a1a2e,stroke:#0f3460,color:#fff
    style K fill:#1a1a2e,stroke:#0f3460,color:#fff
    style V fill:#1a1a2e,stroke:#0f3460,color:#fff
```

Üstelik$\sqrt{d_k}$,即 $\sqrt{64} = 8$, ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), ), 

### 键值缓存:推理为何更快(KV Cache: Neden Tahmin Hızlı)

訓練時一次処理全序列,推理(Inference) 時每次生成一个词元──若不优化,生成第 $N$个词元  个词元                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     $N-1$个词元的注意, 个词元的复杂性为 个词元的注意, 个词元的复杂性为 个词元的注意, 个词元的复杂性为 个词元的复杂性为 个词元的注意, 个词元的注意, 个词元的复杂性为 个词元的复杂性为 个词元的复杂性为 个词元的复杂性为 个词元的注意$O(N^2)$,长度 $N$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $O(N^3)$- Evet.

键值缓存(Key-Value Cache,KV Cache) bu sorunu çözdü.$N+1$个词元时, sadece yeni kelimelerin Q'sını hesaplamak, önceki tüm kelimelerin K、V、K、V 计算的每个词元成本从 查找$O(N)$降至 $O(1)$                                                                                                                                                                                                                                                              $O(N)$Bu yüzden, tüm önceki konumları dikkatle ele alalım, ancak giriş üzerinde tekrar tekrar tekrarı kaçınalım.

GPT-2 12 katman 、12 个头,KV 缓存每词元保存 2 (K + V) x 12 katman x 12 baş x 64 dims = 18,432 个值。1024 词元序列使用 32 位浮点数(32 bit yüzen nokta,FP32) 时占约75MB。

### 预填充与解码:推理的两个阶段(Prefill vs Decode: Two Stages of Inference)

Görelim: "Sadece bir dil için bir kelime var.

**预填充（Prefill）**Ve tüm noktaları işlemek için bir süreliğine çalıştırmak için bir süreliğine çalıştırmak için bir süreliğine çalıştırmak için bir süreliğine çalıştırmak için bir süreliğine çalıştırmak için bir süreliğine çalıştırmak için bir süreliğine çalıştırmak için bir süreliğine çalıştırmak için bir süreliğine çalıştırmak için bir süreliğine çalıştırmak için bir süreliğine çalıştırmak için bir süreliğine çalıştırmak için bir süreliğe çalıştırmak için çalıştırmak için bir süreliğe başvurmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırmak için çalıştırılır.

**解码（Decode）**个别生成词元,每个新词元都依赖于此前所有词元──此阶段受内存限制,瓶是从 GPU 内存读取模型权重和KV 缓存,而不是矩阵运算本身──GPU 计算核心大多空,等内存读取──对GPT-2而言,无论矩阵乘法需要多少浮点运算次数(浮点运算,FLOPs),每个解码步骤耗时差不多,因为限制因素是内存带宽──

Bu fark üretim sisteminde önemlidir. GPU  hesaplama gücü büyümesiyle birlikte, FLOPS   yüksek,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     

```mermaid
graph LR
    subgraph Prefill["阶段 1：预填充"]
        direction TB
        P1["完整提示词\n（所有词元已知）"]
        P2["并行计算\n（计算受限）"]
        P3["建立 KV 缓存"]
        P1 --> P2 --> P3
    end

    subgraph Decode["阶段 2：解码"]
        direction TB
        D1["生成词元 N"]
        D2["读取 KV 缓存\n（内存受限）"]
        D3["追加到 KV 缓存"]
        D4["生成词元 N+1"]
        D1 --> D2 --> D3 --> D4
        D4 -.->|重复| D1
    end

    Prefill --> Decode

    style P1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style P2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style P3 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style D1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style D2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style D3 fill:#1a1a2e,stroke:#e94560,color:#fff
    style D4 fill:#1a1a2e,stroke:#e94560,color:#fff
```

### 训练循环 (Eğitim Çubuğu)

Büyük dil model eğitimi就是下一词元预测──给定词元 [0, 1, 2, ..., N-1],预测 [1, 2, 3, ..., N]──损失函数是模型预测概率分布与真实下一词元之间的交叉──

Bir eğitim adımları şunları içerir:

1. **前向传播（Forward pass）**Bu da bir çok farklı noktayı oluşturur.
2. **计算损失**Hedef: Hedef ve logik değer arasındaki bir kesim, hedef ise giriş ve geride taşınma.
3. **反向传播（Backward pass）**:TÜRÜNİNİN KİYENİN tüm 124M 参数 梯度
4. **优化器步骤（Optimizer step）**Yenileme: Update权重──GPT-2 使用 Adam,并结合学习率预热(Bilime oranı 暖化) 和余弦衰减(Cosine decay)。

Öğrenme oranı düzenlemesi, tahmin ettiğinizden daha önemlidir. GPT-2 ön 2000 adımdan 0 预热到峰值学习率, sonra余弦曲线沿线衰退.

### GPT-2 Küçük sayılar (GPT-2 Küçük sayılar)

| 组件 | 形状 | 参数量 |
|-----------|-------|------------|
| 词元嵌入 | (50257, 768) | 38,597,376 |
| 位置嵌入 | (1024, 768) | 786,432 |
| 每块注意力（$W_q, W_k, W_v, W_{\text{out}}$） | 4 x (768, 768) | 2,359,296 |
| 每块前馈网络（升维 + 降维） | (768, 3072) + (3072, 768) | 4,718,592 |
| 每块层归一化（2 次） | 2 x 768 x 2 | 3,072 |
| 最终层归一化 | 768 x 2 | 1,536 |
| **每块总计** | | **7,080,960** |
| **总计（12 个块）** | | **85,054,464 + 39,383,808 = 124,438,272** |

输出投影, yani mantıksal değer başı, sözcükle yerleştirilmiş matron paylaşım hâkimiyetidir. Bu hâkimiyet bağlanması olarak adlandırılır, 38M 参数 azaltılabilir, ayrıca performansını artırabilir, çünkü giriş ve çıkış için aynı ifade alanını kullanmasını zorluyor.

## 动手实现(Build It)

```figure
iso-machine {"machine":"mini-gpt"}
```

### 步骤 1:嵌入层(Adım 1: Yapıştırma katmanı)

词元嵌将 50,257 个可能词元各自映射为 768 维向量──位置嵌入加入词元在序列中处位置位置的信息,两者相加──

```python
import numpy as np

class Embedding:
    def __init__(self, vocab_size, embed_dim, max_seq_len):
        self.token_embed = np.random.randn(vocab_size, embed_dim) * 0.02
        self.pos_embed = np.random.randn(max_seq_len, embed_dim) * 0.02

    def forward(self, token_ids):
        seq_len = token_ids.shape[-1]
        tok_emb = self.token_embed[token_ids]
        pos_emb = self.pos_embed[:seq_len]
        return tok_emb + pos_emb
```

İlk başlangıç standartı farkı 0.02 GPT-2'den alınmıştır. Çok büyük, ilk başlangıçtan sonra yayılmaya yönelik bir etki oluşur, bu nedenle eğitim sabit değildir.

### 步骤 2:带因果掩码的自注意力(Büyük adım 2: Sebep Maskası ile Kendine Dikkat)

Önceden tek başlı dikkatle uğraşmak. Sonuçlar gizlenmek.

```python
def attention(Q, K, V, mask=None):
    d_k = Q.shape[-1]
    scores = Q @ K.transpose(0, -1, -2 if Q.ndim == 4 else 1) / np.sqrt(d_k)
    if mask is not None:
        scores = scores + mask
    weights = np.exp(scores - scores.max(axis=-1, keepdims=True))
    weights = weights / weights.sum(axis=-1, keepdims=True)
    return weights @ V
```

softmax 实现在取指数前先减减最大值,否则 exp(large_number) 会溢出为无穷―― bu sayısal sabitlik teknikleri herhangi bir sabit değere karşı çıktıyı değiştirmez.$c$- Evet .$\mathop{\mathrm{softmax}}(x - c) = \mathop{\mathrm{softmax}}(x)$- Evet.

### 步骤 3:多头注意力(Adım 3: Çok Başlı Dikkat)

768 维输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输入 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 

```python
class MultiHeadAttention:
    def __init__(self, embed_dim, num_heads):
        self.num_heads = num_heads
        self.head_dim = embed_dim // num_heads
        self.W_q = np.random.randn(embed_dim, embed_dim) * 0.02
        self.W_k = np.random.randn(embed_dim, embed_dim) * 0.02
        self.W_v = np.random.randn(embed_dim, embed_dim) * 0.02
        self.W_out = np.random.randn(embed_dim, embed_dim) * 0.02

    def forward(self, x, mask=None):
        batch, seq_len, d = x.shape
        Q = (x @ self.W_q).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        K = (x @ self.W_k).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        V = (x @ self.W_v).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)

        scores = Q @ K.transpose(0, 1, 3, 2) / np.sqrt(self.head_dim)
        if mask is not None:
            scores = scores + mask
        weights = np.exp(scores - scores.max(axis=-1, keepdims=True))
        weights = weights / weights.sum(axis=-1, keepdims=True)
        attn_out = weights @ V

        attn_out = attn_out.transpose(0, 2, 1, 3).reshape(batch, seq_len, d)
        return attn_out @ self.W_out
```

重塑、转置、再重塑是多头注意力最困惑的部分──具体过程是:(batch, seq_len, 768) 张量变成 (batch, seq_len, 12, 64),再变成 (batch, 12, seq_len, 64)──这样 12 个头各有自己的 (seq_len, 64) 矩阵来计算注意力──计算后反向操作:(batch, 12, seq_len, 64) 变成 (batch, seq_len, 12, 64),最后变成 (batch, seq_len, 768)──

### 步骤 4:Transformer blokları

完整Transformer 块包含:层归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

```python
class LayerNorm:
    def __init__(self, dim, eps=1e-5):
        self.gamma = np.ones(dim)
        self.beta = np.zeros(dim)
        self.eps = eps

    def forward(self, x):
        mean = x.mean(axis=-1, keepdims=True)
        var = x.var(axis=-1, keepdims=True)
        return self.gamma * (x - mean) / np.sqrt(var + self.eps) + self.beta


class FeedForward:
    def __init__(self, embed_dim, ff_dim):
        self.W1 = np.random.randn(embed_dim, ff_dim) * 0.02
        self.b1 = np.zeros(ff_dim)
        self.W2 = np.random.randn(ff_dim, embed_dim) * 0.02
        self.b2 = np.zeros(embed_dim)

    def forward(self, x):
        h = x @ self.W1 + self.b1
        h = np.maximum(0, h)  # GELU approximation: ReLU for simplicity
        return h @ self.W2 + self.b2


class TransformerBlock:
    def __init__(self, embed_dim, num_heads, ff_dim):
        self.ln1 = LayerNorm(embed_dim)
        self.attn = MultiHeadAttention(embed_dim, num_heads)
        self.ln2 = LayerNorm(embed_dim)
        self.ffn = FeedForward(embed_dim, ff_dim)

    def forward(self, x, mask=None):
        x = x + self.attn.forward(self.ln1.forward(x), mask)
        x = x + self.ffn.forward(self.ln2.forward(x))
        return x
```

Önceki  网络把 768 维输入扩展到 3,072 维,即 4 倍,施加非线性,再投影回 768 维. Bu, önceki  维.

### 步骤 5:完整 GPT 模型(Adım 5: Tam GPT Model)

堆叠 12 个 Transformer 块,前面加入嵌入层,后面加入输出投影──

```python
class MiniGPT:
    def __init__(self, vocab_size=50257, embed_dim=768, num_heads=12,
                 num_layers=12, max_seq_len=1024, ff_dim=3072):
        self.embedding = Embedding(vocab_size, embed_dim, max_seq_len)
        self.blocks = [
            TransformerBlock(embed_dim, num_heads, ff_dim)
            for _ in range(num_layers)
        ]
        self.ln_f = LayerNorm(embed_dim)
        self.vocab_size = vocab_size
        self.embed_dim = embed_dim

    def forward(self, token_ids):
        seq_len = token_ids.shape[-1]
        mask = np.triu(np.full((seq_len, seq_len), -1e9), k=1)

        x = self.embedding.forward(token_ids)
        for block in self.blocks:
            x = block.forward(x, mask)
        x = self.ln_f.forward(x)

        logits = x @ self.embedding.token_embed.T
        return logits

    def count_parameters(self):
        total = 0
        total += self.embedding.token_embed.size
        total += self.embedding.pos_embed.size
        for block in self.blocks:
            total += block.attn.W_q.size + block.attn.W_k.size
            total += block.attn.W_v.size + block.attn.W_out.size
            total += block.ffn.W1.size + block.ffn.b1.size
            total += block.ffn.W2.size + block.ffn.b2.size
            total += block.ln1.gamma.size + block.ln1.beta.size
            total += block.ln2.gamma.size + block.ln2.beta.size
        total += self.ln_f.gamma.size + self.ln_f.beta.size
        return total
```

Dikkat et:`logits = x @ self.embedding.token_embed.T`◊输出投影复用转置后的词元嵌入矩阵── bu sadece parametre tasarruf etmekle kalmaz, aynı zamanda modelin anlamında 词元, yani yerleşme,和预测词元, yani çıkış, aynı 量空间 kullanırken anlamına gelir──

### 步骤 6: eğitim döngüsü

Gerçek eğitim 124M 参数 GPU ve PyTorch gerekir. Burada eğitim döngüsü saf numpy küçük model gösterim mekanizması ile yapılır.

```python
def cross_entropy_loss(logits, targets):
    batch, seq_len, vocab_size = logits.shape
    logits_flat = logits.reshape(-1, vocab_size)
    targets_flat = targets.reshape(-1)

    max_logits = logits_flat.max(axis=-1, keepdims=True)
    log_softmax = logits_flat - max_logits - np.log(
        np.exp(logits_flat - max_logits).sum(axis=-1, keepdims=True)
    )

    loss = -log_softmax[np.arange(len(targets_flat)), targets_flat].mean()
    return loss


def train_mini_gpt(text, vocab_size=256, embed_dim=128, num_heads=4,
                   num_layers=4, seq_len=64, num_steps=200, lr=3e-4):
    tokens = np.array(list(text.encode("utf-8")[:2048]))
    model = MiniGPT(
        vocab_size=vocab_size, embed_dim=embed_dim, num_heads=num_heads,
        num_layers=num_layers, max_seq_len=seq_len, ff_dim=embed_dim * 4
    )

    print(f"Model parameters: {model.count_parameters():,}")
    print(f"Training tokens: {len(tokens):,}")
    print(f"Config: {num_layers} layers, {num_heads} heads, {embed_dim} dims")
    print()

    for step in range(num_steps):
        start_idx = np.random.randint(0, max(1, len(tokens) - seq_len - 1))
        batch_tokens = tokens[start_idx:start_idx + seq_len + 1]

        input_ids = batch_tokens[:-1].reshape(1, -1)
        target_ids = batch_tokens[1:].reshape(1, -1)

        logits = model.forward(input_ids)
        loss = cross_entropy_loss(logits, target_ids)

        if step % 20 == 0:
            print(f"Step {step:4d} | Loss: {loss:.4f}")

    return model
```

损失初始值接近 ln(vocab_size) ・・・ 256 词元的字节级词表,就是 ln(256) = 5.55。随机模型给每个词元分配相同概率──随着训练推进,模型学会预测常见模式,例如"t" 后的"th"、句号后的空格,损失便会下降──

生产中应使用Adam 优化器,结合梯度累积(Gradient akkumulation) 、学习率预热和梯度剪切 (预热和梯度剪切) 、前向传播、损失、反向传播、更新的循环相同,只是优化器更完善──

### 步骤 7:文本生成(Adım 7: Metin Yürütme)

Üretim sonrası model, her tahmin bir kelime.

```python
def generate(model, prompt_tokens, max_new_tokens=100, temperature=0.8):
    tokens = list(prompt_tokens)
    seq_len = model.embedding.pos_embed.shape[0]

    for _ in range(max_new_tokens):
        context = np.array(tokens[-seq_len:]).reshape(1, -1)
        logits = model.forward(context)
        next_logits = logits[0, -1, :]

        next_logits = next_logits / temperature
        probs = np.exp(next_logits - next_logits.max())
        probs = probs / probs.sum()

        next_token = np.random.choice(len(probs), p=probs)
        tokens.append(next_token)

    return tokens
```

温度( sıcaklık) kontrol随机性。1.0 原始分布,0.5 使分布更尖、输出更确定,模型更常选择最高分项;1.5 使分布更平坦、更随机,低概率词元机会更大──0.0 表示贪心解码(Greedy decoding),始终选择概率最高的词元。

`tokens[-seq_len:]`窗口是必需的,因为模型有最大上下文长度,GPT-2为 1024──一旦超出,就必须丢弃最早的词元──这是大家说的上下文窗口──语文窗口──

```figure
sampling-decoder
```

## 实际应用(Use It)

### 完整训练与生成演示(Tüm eğitim ve nesil gösterisi)

```python
corpus = """The transformer architecture has revolutionized natural language processing.
Attention mechanisms allow the model to focus on relevant parts of the input.
Self-attention computes relationships between all pairs of positions in a sequence.
Multi-head attention splits the representation into multiple subspaces.
Each attention head can learn different types of relationships.
The feedforward network provides nonlinear transformations at each position.
Residual connections enable gradient flow through deep networks.
Layer normalization stabilizes training by normalizing activations.
Position embeddings give the model information about token ordering.
The causal mask ensures autoregressive generation during training.
Pre-training on large text corpora teaches the model general language understanding.
Fine-tuning adapts the pre-trained model to specific downstream tasks."""

model = train_mini_gpt(corpus, num_steps=200)

prompt = list("The transformer".encode("utf-8"))
output_tokens = generate(model, prompt, max_new_tokens=100, temperature=0.8)
generated_text = bytes(output_tokens).decode("utf-8", errors="replace")
print(f"\nGenerated: {generated_text}")
```

Küçük dil yazısı da küçük bir model oluşturur. Bu, eğitim yazısından bazı karakter seviyesine kadar öğrenir, ancak 40GB  eğitim verisi ve 124M  parametreler yapısının GPT-2'si gibi genelleşmez.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/prompt-gpt-architecture-analyzer.md`Bu tip kelimesi herhangi bir GPT 风格模型的架构选择――输入模型卡 (Model card) veya teknik rapor, parametre dağılımını çözecek, dikkat tasarımını ve küçültme kararlarını çözecek.

## 练习(Eğitimler)

1. Modelleyi 12 katından 24 katına 12 katına çevirmek, 16 katına, statistik parametreler, derinlik kat katı ve genişlik, yani yerleşik boyut, kat katı arasında ne fark var?

2. 实现 GELU 激活函数 $(\mathop{\mathrm{GELU}}(x) = x \cdot 0.5 \cdot (1 + \mathop{\mathrm{erf}}(x / \sqrt{2})))$, yerine öncü  ağdaki ReLU──分別訓練500 步,比较最終損失──

3. İlk önce yayılan ve sonra her katman K、V 张量,后续词元复用──分别在有缓存、无缓存时生成200 词元,比较实际耗时,测量加速比──

4. 实现 top-k 采样, sadece en yüksek olasılık k 个词元;以及 top-p 采样,即核采样(Nucleus sampling),考虑累计概率超过 p 的最小词元集合──在温度 0.8 下比较 top-k=50 与 top-p=0.95 的输出质量──

5. 构建训练损失曲线绘图器──训练1000步,绘画损失随步数变化的曲线──识别三个阶段:初步快速下降,学习常见字节;中期减慢,学习字节模式;最后平台期,在小语料上过拟合──不论训练 128维模型还是GPT-4,曲线形状都相同──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 自回归（Autoregressive） | “一次生成一个词” | 每个输出词元都以此前所有词元为条件，模型预测 P(token_n \| token_0, ..., token_{n-1}) |
| 因果掩码（Causal mask） | “看不到未来” | 上三角位置为负无穷的矩阵，防止训练时关注未来位置 |
| 多头注意力（Multi-head attention） | “多种注意力模式” | 将 Q、K、V 拆成并行头，例如 GPT-2 的 12 个 64 维头，各头学习不同关系类型 |
| 键值缓存（KV Cache） | “缓存提速” | 保存此前词元已计算的键和值张量，避免自回归生成中的重复计算 |
| 预填充（Prefill） | “处理提示词” | 第一推理阶段，并行处理全部提示词词元，受 GPU FLOPS 算力限制 |
| 解码（Decode） | “生成词元” | 第二推理阶段，逐个生成词元，受 GPU 内存带宽限制 |
| 权重绑定（Weight tying） | “共享嵌入” | 输入词元嵌入与输出投影头使用同一矩阵，在 GPT-2 中节省 38M 参数 |
| 残差连接（Residual connection） | “跳跃连接” | 将输入直接加到子层输出，x + sublayer(x)，使梯度能流经深层网络 |
| 层归一化（Layer normalization） | “归一化激活” | 沿特征维度归一化至均值 0、方差 1，并带可学习的缩放和偏置参数 |
| 交叉熵损失（Cross-entropy loss） | “预测错得有多厉害” | $-\log(\text{probability assigned to the correct next token})$，即正确下一词元概率的负对数，在所有位置上取平均，是标准大语言模型训练目标 |

## 延伸阅读(Daha Fazla Okumak)

- [Radford 等，2019：《语言模型是无监督多任务学习器》（GPT-2）](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)-- 介绍 124M to 1.5B 参数系列 GPT-2 论文
- [Vaswani 等，2017：《注意力就是你所需要的一切》](https://arxiv.org/abs/1706.03762)--                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- [Llama 3 技术报告](https://arxiv.org/abs/2407.21783)-- Meta  nasıl 16K 张 GPU kullanılır GPT  yapı genişletilir 405B 参数
- [Pope 等，2022：《高效扩展 Transformer 推理》](https://arxiv.org/abs/2211.05102)-- KV 缓存分析 预填充、解码和 KV 缓存分析 预填码和解码和 KV 缓存分析 缓存分析
