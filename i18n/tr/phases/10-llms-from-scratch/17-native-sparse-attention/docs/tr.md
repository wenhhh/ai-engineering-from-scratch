# Doğal Çekilme Dikkat,DepSeek NSA)

> 64k 词元时,注意占解码延迟的 70-80%──每一个开放模型实验室都有解决方案──DeepSeek'in NSA(ACL 2025) 留存:三个并行注意分支,分别处理压缩的粗粒度词元、选择性保留的细粒度词元,以及提供局部下文上的滑动窗口,再通过学习式门控组合──它适应硬件、内核好,原生训练,即预训时就在使用,而非推时外挂──在 64k 解码下方 FlashAttention 更快,质量持平或优质的注意力在端到端构建的三个分支,并为为稀疏的端到端导航──

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 7 第 12 课（键值缓存、FlashAttention）、阶段 7 第 15 课（注意力变体）、阶段 10 第 16 课（差分注意力）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- NSA'nın üç dikkat bölümü ve onların neyi yakaladığını açıklayın.
- NSA'nın neden aboriginal training  olduğunu açıklayın, ve genellikle nadir dikkat yöntemi sadece düşünce için kullanılır.
- Basınçlı blok büyüklüğü ve seçme üst-k için değişim, hesaplama NSA 64k yukarı aşağıdaki göre tam dikkat tasarrufu hesaplama miktarı:.
- Python 標準庫 kullanılarak kısa bir yapım dizisinde üç parça birleştirme, testleme ve kontrolleme işlemleri gerçekleştirmek için kullanılır.

## 问题(Problem)

序列长度为 N 时, 完整注意每层需要 `O(N^2)`时间与 `O(N)`キー値缓存──64k 词元时,计算和内存带宽需求极大──NSA 论文 给出的实测理论估计是:64k 时,注意占占总解码延迟的 70-80%──下游的首词元时间(TTFT)、每秒词元数和每百万词元成本,都由注意成本主导──

稀疏注意力(Sparse Attention) açıkça görülebilir bir cevapdır. Önceki deneyler iki kategoriye ayrılmıştır. Sık sık sabit modüller (rârık) 滑动窗口、跨步、块局部) bilgiyi atır, uzak mesafede bir geri çağırma görevine başarısız olur.

Doğal Kısıtlı Dikkat, NSA, Yuan, etc.,DeepSeek、北京大学、华盛顿大学,ACL 2025 最佳论文,arXiv:2502.11089)兼顾两者:模型在预训期间学习稀疏模式,再以适应内核的算法实现,在推理时真正节省计算――

## 概念(Konsep)

### Üç paralel dal)

Her soruya üç kez dikkat edilmesi gereken üç video çalışması:

1. **压缩分支（Compressed Branch）。**词元按大小 `l`Bölümler, genellikle 32 veya 64 olarak kullanılır. Her bölüm küçük öğrenilenebilir MLP ile bir özet kelimesine sıkıştırılır.

2. **选择分支（Selected Branch）。**Sıkıştırma bölümü dikkat oranını kullanarak, mevcut sorgu ile en ilgili üst-k blokları tanımlamak. Bu bloklardaki küçük parçacıkları, tüm kelimelere hesaplama dikkatini kullanmak.

3. **滑动窗口分支（Sliding-window Branch）。**查询关注最近 `W`个词元, genellikle 512 olarak kullanılır.

Üç bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölümden bir bölüm

```math
\text{out} = g_{\text{cmp}} \cdot \text{out}_{\text{cmp}} + g_{\text{sel}} \cdot \text{out}_{\text{sel}} + g_{\text{win}} \cdot \text{out}_{\text{win}}
```

`g_cmp, g_sel, g_win`Bu, giriş için sorgulamak için küçük MLP'lerin çıkış kontrolü ağırlığıdır.

### Neden bu "doğal olarak eğitimli"

选择 top-k 块是离散步骤,离散操作会中断梯度流 (Gradient Flow) ⋅往往稀疏注意研究 (E往稀疏注意研究) ⋅往往往稀疏注意研究 (E往稀疏注意研究) ⋅往往往稀疏注意研究 (E往稀疏注意研究) ⋅往往往稀疏的散散 (Selection Operations) ⋅往往往反向传播 (Selection Operations) ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅                                                                                                                                                                         

NSA bu sorunu atladı: basınç bölümü kendisi tam bir dizine yöneliktir  Küçük kaba parçacık dikkatı Top-k  Sadece basınç bölümü içindeki en yüksek dikkat bölümü ile tekrar kullanılır, hangi küçük parçacık bloklarını yüklemek seçilir  Sıcaklık bölümü kendi çıkışını basınç bölümü bölümüne aktarır, blok seçimi üzerinden değil  Blok seçimi  Geçmiş  Seçilen blok içinde, seçilen anahtar ve değerlere odaklanma sıradan dikkatdir, bu nedenle son çıkış katkısına da aynı şekilde küçüktür.`top_k`索引选择本身没有梯度:它只控制内存载入的哪些块──

Bu nedenle NSA'nın sonuna kadar hazırlık yapması için kullanılabilmesi gerekir.

### 硬件适配内核 (Hardware-aligned kernel)

NSA 内核针对现代GPU内存层次设计――外层循环根据GQA 组载入查询,内层循环为每组获取对应稀疏KV块,再在静态随机存储存储器中计算注意――Static Random-access Memory,SRAM).

Rapor: Triton 内核在 64k 解码时比FlashAttention 快9倍,且加速随序列长度增长──前向与反向内核均已提供──

### 计算预算 (Büjeti)

Yapmak`N`Çeviri uzunluğu,`l`- Büyük bir blok için.`k`Çekilme sayısı,`w`Çekilen pencereler,`b`Seçilen blok büyüklüğü, genellikle `l`- Evet.

- 压缩分支: 每查询 `O(N/l)`个键,总计 `O(N * N / l)`- Evet.
- Seçim: Her soru`O(k * b)`个键,总计 `O(N * k * b)`- Evet.
- 滑动分支: her sorgu`O(w)`个键,总计 `O(N * w)`- Evet.

总计:`O(N * (N/l + k*b + w))`- Evet.

- Evet .`N = 64k, l = 64, k = 16, b = 64, w = 512`, her sorgu maliyeti için`1000 + 1024 + 512 = 2536 keys`, 完整注意力为`64000 keys`, hesaplama miktarı 25 kat azalıyor.

- Evet .`N = 128k, l = 64, k = 16, b = 64, w = 512`, her sorgu maliyeti için`2000 + 1024 + 512 = 3536 keys`, 完整注意力为`128000 keys`, 36 katı azaltmak, kazançlar sırada uzunluk artışıyla birlikte, bu da temel amaç.

### Diğer yöntemlerle karşılaştırıldığında nasıl karşılaştırılır?

| 方法 | 可微 | 真实推理加速 | 远距离召回 |
|--------|---------------|----------------------|-------------------|
| 仅滑动窗口 | 是 | 是 | 失败 |
| 跨步 / 块稀疏 | 是 | 是 | 部分 |
| KV 剪枝（H2O、StreamingLLM） | 不适用，推理时方法 | 是 | 部分 |
| MoBA（Moonshot） | 部分 | 是 | 良好 |
| NSA | 是，原生可微 | 是，64k 时 9 倍 | 与完整注意力相当 |

Aynı dönem yayınlanan MoBA(Moonshot,arXiv:2502.13189) benzer üç yol üstün bir yol düşüncesi, MoE ilkelerini dikkat blokları için kullanılacak olarak kullanır.

```figure
sliding-window-attention
```

## 动手实现(Build It)

`code/main.py`Kısa bir yapım dizisinde üç bölümü gerçekleştirmek ve göstermek:

- 压缩 MLP:为教学清晰,使用简单平均值池化(Mean Pooling)基线;真实 NSA 使用可学习 MLP。
- Top-k blok seçimi tarafından basınçlı bölge sayısı tarafından yönlendirilir.
- Son zamanlarda`w`个词元上的滑动窗口注意力──
- - Kontrolü...
- Tam dikkatle karşılaştırıldığında hesaplama çapı..

### 第 1 步:将词元压缩为块(Adım 1: tokenleri bloklara sıkıştır)

```python
def compress(K, l):
    n = len(K)
    n_blocks = (n + l - 1) // l
    out = []
    for b in range(n_blocks):
        start, end = b * l, min((b + 1) * l, n)
        block = K[start:end]
        summary = [sum(row[d] for row in block) / len(block) for d in range(len(K[0]))]
        out.append(summary)
    return out
```

### 第 2 步: 压缩分支注意力(Adım 2: sıkıştırılmış dal dikkat)

Sorgu ve basınç anahtarı için çalışın softmax dikkat.

### 第 3 步:top-k 块选择(Adım 3:top-k blok seçimi)

选择分数最高的  seçimi`k`个压缩块的索引,载入其原始未压缩词元,再计算注意力──

### 第4 步:滑动窗口注意力(Adım 4: kaydırıcı- pencerenin dikkat)

取最近 `w`个词元, onlara çalışma standart dikkat.

### 第 5 步:门控与组合(Adım 5: kapı + kombinasyon)

Sorgu için giriş için küçük MLP üretmek üç kapı kontrol ağırlığı, son olarak çıkış üç bölük çıkış ve güç olarak oluşturulur.

### 第 6 步:计算量计数(Adım 6: hesap sayımı)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `N`Bıqqın.1024 词元合成序列,`l = 32, k = 4, w = 128`时,NSA                                                                  `32 + 128 + 128 = 288`个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个键, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 个, 

## 实际应用(Use It)

NSA 已用于DeepSeek 自身长上下文预训流水线──截至2026年4月,公开推理集成状态为:

- **DeepSeek 内部**:原生支持,公开权重使用 NSA 或后继 DeepSeek 稀疏注意力(Deepseek Sparse Attention,DSA)
- **vLLM**DeepSeek-V3.x için 权重开发实验性 NSA 支持──
- **SGLang**: NSA'nın 基准, üretim yolları vLLM'ye kadar yayımlandı.
- **llama.cpp / CPU**: desteklenmiyor; CPU'nun toplama hacmi ile,内核分断开销不值得──

NSA'nın kullanımına uygun durum:

- 目標上下文超過64k,且計算預備訓練或持續訓練的预算充足的訓練或持續訓練──
- 部署 DeepSeek 自身长上下文检查点,其权重原生支持 NSA。

Uygunsuz durum:

- 部署 zaten 密注意力预训模型, sürekli eğitim olmadan NSA'yı değiştiremez.
- Ünlü yazılar 16k'ten az, üç bölümde satış tasarruf miktarından fazla.
- Batch-1 交互聊天──延迟敏感解码会受益, ancak yalnızca长上下文时才成立──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-nsa-integrator.md`◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊                                                                                                                                                                                                                              

## 练习(Eğitimler)

1. 1024 词元合成序列上运行 `code/main.py`❖ kullanımı `(l, k, w)`, print calculation quantity;; her sorgu anahtarının en az sayısını bul, aynı zamanda büyük denizde tıklama testinde %95 召回率 预设を保持する

2. Ortalama değerli bir hücreli kompresörü küçük öğrenilebilir MLP, iki katlılık ∞ gizli boyut 32 olarak değiştirmek.

3. 实现门控 MLP,以查询为输入,输出三个标量――展示合理行为:随机查询时近似均加权,命中远远块时主要加权选择分支――

4. 計算支持 NSA'nın 70B 模型在 128k 上下文的键值缓存预算,8 KV 头、头维度 128、BF16──与完整注意与MLA相比,第10 阶段第14 课已显示MLA 数值──找出 NSA 细粒度 分支键值缓存等于完整注意时序列长度──

5. 阅读 NSA 论文(arXiv:2502.11089) 第4 节, neden top-k 选择 yapmak için basınçlı 分支注意力分数 ile tekrar kullanıldığını, yalnızca hesaplama yoluyla 分数 değil, üç cümle ile açıklamak için cevap:

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 压缩分支（Compressed Branch） | “粗粒度视图” | 对块平均键计算注意力，每查询 $O(N/l)$ 个键，提供全局上下文 |
| 选择分支（Selected Branch） | “Top-k 块” | 对压缩分支分数最高的 `k` 个块进行细粒度注意力 |
| 滑动窗口（Sliding Window） | “局部上下文” | 对最近 `W` 个词元计算注意力，捕获短程模式 |
| 原生可训练性（Native Trainability） | “开着稀疏做预训练” | 稀疏模式在预训练中学习，而非推理时外挂 |
| 压缩块大小 l（Compression Block Size l） | “粗粒度视图的组大小” | 合成一个摘要的词元数，通常 32-64 |
| Top-k | “保留哪些块” | 读取原始词元的压缩块数量，通常 16 |
| 滑动窗口 W（Sliding Window W） | “局部注意力半径” | 通常 512，更短损害局部连贯性，更长浪费计算 |
| 分支门控（Branch Gate） | “如何混合三路” | 逐位置 MLP 输出，为三个分支贡献加权 |
| 硬件适配（Hardware Alignment） | “内核友好的稀疏” | 选择使实际 GPU 内核能兑现理论加速的稀疏模式 |
| DeepSeek 稀疏注意力（DSA） | “NSA 后继” | Deepseek Sparse Attention，DeepSeek 技术谱系中 NSA 之后的架构 |

## 延伸阅读(Daha Fazla Okumak)

- [Yuan 等：《原生稀疏注意力：适配硬件且可原生训练的稀疏注意力》（arXiv:2502.11089，ACL 2025 最佳论文）](https://arxiv.org/abs/2502.11089):原论文
- [《DeepSeek-V3 技术报告》（arXiv:2412.19437）](https://arxiv.org/abs/2412.19437)NSA 面向的架构家族
- [Moonshot AI：《MoBA：面向长上下文大语言模型的混合块注意力》（arXiv:2502.13189）](https://arxiv.org/abs/2502.13189)Aynı dönem araştırma, blok uygulama MoE 式 dikkat
- [Beltagy 等：《Longformer：长文档 Transformer》（arXiv:2004.05150）](https://arxiv.org/abs/2004.05150)Çekilme penceresi
- [Xiao 等：《StreamingLLM：使用注意力汇聚点的高效流式语言模型》（arXiv:2309.17453）](https://arxiv.org/abs/2309.17453)NSA 改进的推理时稀疏基线
- [Dao 等：《FlashAttention-2》（arXiv:2307.08691）](https://arxiv.org/abs/2307.08691)NSA'nın nükleer enerji gücü 64k'dan fazla.
