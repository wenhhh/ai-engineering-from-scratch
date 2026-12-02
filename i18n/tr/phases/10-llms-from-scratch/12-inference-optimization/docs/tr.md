# 推理优化(Inference Optimization)

> Büyük dil modelli bir sürüm için iki aşama oluşturulur. Önbölüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm için bir sürüm sürüm sürümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümümüm

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-08 课（Transformer 架构、注意力）
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- 实现键值缓存(Key-value Cache,KV Cache), kendini geri dönüş sözcüğü oluşturma sürecinin重复计算
- 解释大语言模型推理的预填充和解码阶段,以及两者为什么有不同瓶(计算限制与内存限制)
- 实现连续批处理 (Bütünü devamlı bir serileme) 与分页注意力 (PageAtention) 概念,在并发请求下最大化GPU利用率
- Bireysel optimization tekniklerini (Keyvalue缓存、推测解码、FlashAttention) ve onun toplama ve gecikme ağırlığını

## 问题(Problem)

Llama 3 70B'yi dağıtmak için 4 张 A100 GPU'da çalışıyorsunuz. Tek kullanıcı saniyede yaklaşık 50 kelime alır, çok hızlı görünüyor.

1 kullanıcıdan 100 kullanıcıya kadar, modelin kendisi değişmedi: ağırlık, yapı ve matematik işlemleri aynıdır. Değişiklik çalışma düzenlemesi biçimidir. Basit bir görüşme, kullanılabilir GPU  hesaplama gücünün %90'ından fazlasını harcamaktadır. 47'inci sözcük kullanıcılarının tüm satır alanını ele geçirmesini beklerken, GPU'nun iç kayda toplamı, bir düzine çarpma arasında yerleştirilir.

Bu genişleme değil, düzenleme sorunu. Bu ders başlatılmasının anahtar değerleri, depolama, sürekli toplama, paylaşılan dikkat, hesaplama ve önümüzdeki depolama teknolojileri, aynı akışta hizmet verildiğinde, aylık hesaplama hesaplarını belirler.$25k 还是 $5k.

vLLM 4 张 A100-80GB 上部署 Llama 3 70B,低并发时每秒大约50个词元; Perpetual批处理与PagedAttention,在100 个并发请求下仍能维持每秒15-25个词元的用户;TPS) ⋅ none of these optimizations, the same hardware in this并发量 only can provide per user 5 TPS;; aynı GPU ⋅ aynı model,吞吐量却差4倍──

## 概念(Konsep)

### 预填充与解码 (Öncelme vs. Çözme)

Her büyük dil modelinin iki farklı aşaması vardır.

**预填充（Prefill）**处理完整输入提示词――所有词元都已知,因此可以在整个序列上并行计算注意力――这是大型矩阵乘法,GPU 核心保持忙碌――瓶是计算:硬件每秒能提供多少浮点运算(浮点运算 per Second,FLOPS) ・A100'ün BF16 算力为 312 TFLOPS――在单张A100上,70B 模型处理 4,096 词元提示词的预充需要400ms――

**解码（Decode）**Bir kez bir çıkış kelime oluşturur. Her yeni kelime tüm önceki kelimeyi takip eder, ancak her kez bir kelime üretir. Vektür matronun büyüklüğü, bir önceki doldurma ile aynıdır. Tek bir vektör ile çarpıktır.

```mermaid
graph LR
    subgraph "预填充（Prefill，计算受限）"
        P1["全部提示词词元"] --> P2["并行注意力"]
        P2 --> P3["充分利用矩阵乘法"]
    end

    subgraph "解码（Decode，内存受限）"
        D1["一次一个词元"] --> D2["串行生成"]
        D2 --> D3["等待内存读取"]
    end

    P3 --> D1
```

**运算字节比（Ops:byte Ratio）**Ayrıca adı da kalktır: 算术强度 (算术强度) (Artmetic Intensity), 體现这种权衡──它衡量从内存载入每字节后执行多少运算──

```
ops:byte ratio = FLOPs per token / bytes read from memory
```

预填一批 4,096 个词元时,每载入一个权重,约执行 4,096次乘加运算,比例高,因此受计算限制──批大小为 1 的解码中,每载入一个权重,约执行 1次运算,比例低,因此受内存限制──

核心认识是:*解码受内存限制,因为生成单单词元需要读取整个模型*──以下每项优化,要么减少读取量,要么增加每次读取所处理的词元批量,要么完全避免读取──

### 键值缓存(KV Cache)

dikkatli hesaplama sırasında, her kelime için sorgular(Küro) tüm önceki kelime için anahtarı dikkatle kontrol etmesi içinKey) ve değer) ısıı için.

键值缓存保存所有前词元的键值投投影──生成第 N 个词元时,只计算第 N 个词元的键和值,再与第 1 到 N-1 个词元的缓存 K/V 拼接──

```mermaid
graph TD
    subgraph "不使用键值缓存（KV Cache）"
        A1["词元 5：重算词元 1-4 的 K,V"]
        A2["词元 6：重算词元 1-5 的 K,V"]
        A3["词元 7：重算词元 1-6 的 K,V"]
    end

    subgraph "使用键值缓存（KV Cache）"
        B1["词元 5：计算 K5,V5，从缓存读取 K1-4,V1-4"]
        B2["词元 6：计算 K6,V6，从缓存读取 K1-5,V1-5"]
        B3["词元 7：计算 K7,V7，从缓存读取 K1-6,V1-6"]
    end
```

**键值缓存的内存公式（Memory Formula for KV Cache）：**

```
KV cache size = 2 * num_layers * num_kv_heads * head_dim * seq_len * bytes_per_param
```

Llama 3 70B  80 层 için, GQA'nın 8 个键值头,head_dim=128,BF16):

```
每词元（Per Token）: 2 * 80 * 8 * 128 * 2 bytes = 327,680 bytes = 320 KB
4,096 词元时: 320 KB * 4,096 = 1.28 GB
128K 词元时: 320 KB * 131,072 = 40 GB
```

Llama 3 70B'nin tek kez 128K'i kullanması 40 GB anahtar değerli depo tüketimini oluşturuyor. Bu, bir A100'in iç kaydının yarısını oluşturuyor.

### 连续批处理(Daima serileme)

静态批处理(Static Batching) N 个请求到齐等,再一起处理,并在*全部*完成后才接收新请求――如果一个请求需要500个词元,另一个只需要10个词元,那么短请求完成后,它的槽位还需要置490个解码步骤――

连续批处理也称代级批处理(Iteration-level Batching), bir istek tamamlandıktan sonra hemen yeni bir istek içeriyor.

```mermaid
sequenceDiagram
    participant GPU
    participant R1 as 请求 1（50 词元）
    participant R2 as 请求 2（10 词元）
    participant R3 as 请求 3（30 词元）
    participant R4 as 请求 4（等待中）

    Note over GPU: 静态批处理（Static Batching）
    GPU->>R1: 处理批次 [R1, R2, R3]
    Note over R2: R2 在第 10 步完成
    Note over R2: 浪费 40 步……
    Note over R3: R3 在第 30 步完成
    Note over R3: 浪费 20 步……
    GPU->>R4: 第 50 步终于开始 R4

    Note over GPU: 连续批处理（Continuous Batching）
    GPU->>R1: 处理批次 [R1, R2, R3]
    Note over R2: R2 在第 10 步完成
    GPU->>R4: 第 11 步插入 R4
    Note over R3: R3 在第 30 步完成
```

吞吐量 iyileştirilmesi, çıkış uzunluk farkından bağlıdır.                                                                                                                                                                                                                                                       

### 分页注意力(PageAttention)

Her istek için bir anahtar değerli arıza bir blok devamlı kaydıdır. Arızaya ulaşmakla sona ererken, kaydı parçalanmaya başlar, tıpkı işletim sistemindeki RAM parçaları gibi. 4K kelimelerinin araması 1.28 GB'nin devamlı olması gerekir.

VLLM'nin PagedAttention'u işletim sisteminin virtual内存 olarak kullanır. Virtual Memory'ı anahtar değerli depolamalara uyguluyor. Her bir talebin için bir blok bölüştürülüyor.

```mermaid
graph TD
    subgraph "连续分配（Contiguous Allocation）"
        C1["请求 A：2GB 块"]
        C2["[空闲：0.5GB]"]
        C3["请求 B：1GB 块"]
        C4["[空闲：1.5GB，但已碎片化]"]
    end

    subgraph "PagedAttention"
        P1["页池：256 页，每页 16 个词元"]
        P2["请求 A：页 3,7,12,45,88..."]
        P3["请求 B：页 1,4,9,22,67..."]
        P4["无碎片、无浪费"]
    end
```

PagedAttention ayrıca paylaşım öncesini destekler**写时复制（Copy-on-write）**❖ Eğer 50 istek aynı sistem mesajı paylaşırsa, bu mesajın anahtar değerleri yalnızca bir kez, tüm 50 istek mesajı tarafından geçerlidir.

vLLM  rapor, PayedAttention'ın kaydedilen kayıplar %4'e yakın, %60'dan %80'e kadar.

### 推测解码(Spekülatör Çözümleme)

解码慢是因为它串行执行:生成一个词元,反进去,再生成下一个――但是如果能低成本猜出后续五个词元,再一次验证它们吗?

推测解码用小而快的**草稿模型（Draft Model）**生成 K 个候选词元,再由大型**目标模型（Target Model）**Bir kez önde doğru yayımlanarak tüm K 个候选的处理中, this is similar to prefill:并行、计算受限且高效──如果目标模型认同草稿预测,就在一次目标模型前向传播的时间内接受全部 K 个词元──如果在位置 j 不一致,就接受第 1 到 j-1 个词元,丢弃剩余词元──

```mermaid
graph LR
    D["草稿模型（Draft Model，1B）"] -->|"生成 5 个词元<br/>~5ms"| C["候选词元： the cat sat on the"]
    C --> T["目标模型（Target Model，70B）"]
    T -->|"一次验证全部 5 个<br/>~70ms"| V{"匹配？"}
    V -->|"5 个中 4 个匹配"| A["75ms 接受 4 个词元<br/>串行需 280ms"]
    V -->|"第 5 个位置不匹配"| R["拒绝词元 5<br/>从目标模型重新采样"]
```

Süresi belirlenir**接受率（Acceptance Rate）**Llama 3 8B Llama 3 70B 生成草稿 sırasında, doğal dil görevlerinin tipik kabul oranı %70-85'dir, karşı karşı 2-3 倍解码加速──

推测解码的三种方法:

| 方法 | 草稿来源 | 接受率 | 开销 |
|--------|-------------|-----------------|----------|
| 草稿与目标（Draft-target，Leviathan 等） | 独立小模型 | 70-85% | 草稿模型内存 |
| EAGLE（Li 等） | 目标模型上的轻量头 | 75-90% | 约 1% 额外参数 |
| n 元语法查找（N-gram Lookup） | 词元 n 元语法表 | 40-60% | 可忽略 |

**EAGLE**Önemli modellerin gizli durumunda küçük bir kendi kendine geri dönüş başını eğitmek için, hedef modellerin ikinci katı özellikleri tahmin edilmektedir.

**n 元语法推测解码（N-gram Speculative Decoding）**维护一张来自当前上下文或预建语料的 n 元语法续接表―― eğer taslak aynı önceki konuşmaların içeriğine uygunsa, örneğin tekrarlama modeli, kod veya yapılandırılmış çıkış gibi, sıfır sinir ağlarında satış altında canlı bir şekilde gerçekleşebilir.

推测解码在*数学精确*,输出分布与目标模型分布完全相同,并非近似──验证步骤确保每个被接受词的概率,恰好等于目标模型原分的概率──

### Önceden Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıtlı Kayıt

很多请求共享相同前,例如聊天机器人的系统提示词、检索增强生成(RAG) 之上下文块、少样本示例集──没有前缓存时,每个请求都必须从零重新计算这些共享词元的关键值缓存──

Önceki bekleme kaydetme, önceki anahtar değerleri kaydetme,并跨请求复用──带有已知前的新请求到来时,系统复制或引用已存储的键值条目,只计算独有后的键值──

Eğer tüm istekler 2000 词元 のシステム提示词,前缓存は各要求省の400ms 预填充に相当する.

SGLang'ın RadixAttention kullanmak için temel sayı ağaç ((Radix Tree, ayrıca Trie olarak da adlandırılır) ön缓存, sözcük içeriği indeksi ön──匹配已存前'ın istekleri gereksiz hesaplama即可获得相应键值缓存──树还支持部分前匹配: Eğer bir 2000 词元前'de 1500 词元 bulunsa, bu 1,500 条目 ile aynı缓存条目, hemen tekrar kullanın, sadece kalan 500 个重算 کنید──

### 推理引擎(Inference Motorları)

生产大语言模型服务 öncelikle üç motor tarafından yönlendirilir:

| 引擎 | 关键创新 | 最适合 |
|--------|---------------|----------|
| vLLM | PagedAttention、连续批处理 | 通用服务、最高兼容性 |
| SGLang | RadixAttention（前缀缓存）、结构化生成 | 多轮聊天机器人、约束解码 |
| TensorRT-LLM | NVIDIA 内核融合、FP8 量化 | NVIDIA 硬件上的最大单 GPU 吞吐量 |

**vLLM**Yapılan çalışmalarda, bu uygulama, her türlü üreticinin GPU'sunu destekler. NVIDIA, AMD, Intel, PagedAttention ve sürekli toplama ile güçlü bir ağızlılık elde eder.

**SGLang**VLLM ile benzer bir temel üzerine kurulu, ileriye kaydedilen RadxAttention'a, ayrıca yapılandırılmış büyük dil model programlarının alanında özel dillere (Domain-specific Language, DSL) ⋅ eğer çalışma yükü çok döngü konuşmayı, araç kullanımı veya kısıtlama çözümü ile ilgilidirse JSON 输出、正则表达式引导生成),SGLang 往往可通过前复用获得高于vLLM 2-5 倍的性能──

**TensorRT-LLM**NVIDIA GPU 内核に変換します. Bu işlevi birleştirir, dikkatini H100'de FP8 kullanarak, H100'de birleştirir ve NVIDIA Triton Inference Server'ı üretim için yerleştirir. NVIDIA 硬件'de en yüksek tek GPU 吞吐量 elde eder, ancak konfigürasyon işleri daha fazla, ve sadece NVIDIA GPU'da kullanılabilir.

Llama 3 70B 的实际数值(4 张 A100-80GB,BF16):

| 指标 | vLLM | SGLang | TensorRT-LLM |
|--------|------|--------|---------------|
| 吞吐量（1 个用户） | ~50 TPS | ~55 TPS | ~65 TPS |
| 吞吐量（100 个用户） | 总计 ~2,500 TPS | 总计 ~3,200 TPS | 总计 ~3,000 TPS |
| 首词元时间 | ~400ms | ~300ms（前缀命中） | ~350ms |
| 最大上下文 | 128K | 128K | 128K |

### 运算字节比框架(The Ops:Byte Framework)

没有测量,就无法优化――运算字节比告诉你当前受计算限制还是受内存限制,从而决定哪些优化有效――

```
计算上限（Compute Roof）：GPU 峰值 FLOPS
内存上限（Memory Roof）：peak bandwidth * ops:byte ratio
```

运算字节比较低 (解码、小批次) 时,会触及内存带宽上限. 运算能力增加,例如提高频率或核心数量,没有帮助.

运算字节比较高 (预填充、大批次) 时,会触及计算上限──优化内存带宽无助──你需要更快的GPU、内核融合 (内核融合) 或降低精度,以获得更多的FLOPS──

| 场景 | ops:byte | 瓶颈 | 优化手段 |
|----------|----------|-------|---------------|
| 预填充，batch=1 | ~4,096 | 计算 | 内核融合、FP8 |
| 解码，batch=1 | ~1 | 内存 | 量化、键值压缩 |
| 解码，batch=32 | ~32 | 内存 | 更大批次、连续批处理 |
| 解码，batch=256 | ~256 | 过渡中 | 两者都重要 |
| 解码，batch=1024 | ~1,024 | 计算 | 内核融合、张量并行（Tensor Parallelism） |

A100'in交叉点约为 ops:byte = 156(312 TFLOPS / 2 TB/s) ⋅ 156 时受内存限制,高于 156 时受计算限制──连续批处理通过每次代装入更多词元,使解码接近这个交叉点──

```figure
context-window-slide
```

## 动手实现(Build It)

### 第 1 步: from零实现键值缓存(Adım 1: KV Cache from Scratch)

构建多头键值缓存,按层、按头储存键值投影,并展示内存增长规律──

```python
import numpy as np

class KVCache:
    def __init__(self, num_layers, num_heads, head_dim, max_seq_len, dtype=np.float16):
        self.num_layers = num_layers
        self.num_heads = num_heads
        self.head_dim = head_dim
        self.max_seq_len = max_seq_len
        self.dtype = dtype

        self.k_cache = np.zeros(
            (num_layers, num_heads, max_seq_len, head_dim), dtype=dtype
        )
        self.v_cache = np.zeros(
            (num_layers, num_heads, max_seq_len, head_dim), dtype=dtype
        )
        self.seq_len = 0

    def update(self, layer_idx, new_keys, new_values):
        num_new = new_keys.shape[1]
        end = self.seq_len + num_new
        self.k_cache[layer_idx, :, self.seq_len:end, :] = new_keys
        self.v_cache[layer_idx, :, self.seq_len:end, :] = new_values
        return (
            self.k_cache[layer_idx, :, :end, :],
            self.v_cache[layer_idx, :, :end, :]
        )

    def advance(self, num_tokens):
        self.seq_len += num_tokens

    def memory_bytes(self):
        return self.k_cache.nbytes + self.v_cache.nbytes

    def used_bytes(self):
        per_token = 2 * self.num_layers * self.num_heads * self.head_dim * np.dtype(self.dtype).itemsize
        return per_token * self.seq_len
```

### 第 2 步:带键值缓存的注意力(Adım 2: KV Cache ile dikkat)

Bir basitleştirilmiş çok yönlü dikkat, çözme adımlarında anahtar değerleri depolamak kullanmak.

```python
def scaled_dot_product_attention(query, keys, values):
    head_dim = query.shape[-1]
    scores = np.matmul(query, keys.transpose(0, 1, 3, 2)) / np.sqrt(head_dim)
    seq_len_q = scores.shape[-2]
    seq_len_k = scores.shape[-1]
    if seq_len_q > 1:
        mask = np.triu(np.ones((seq_len_q, seq_len_k), dtype=np.float32), k=seq_len_k - seq_len_q + 1)
        scores = scores + mask * (-1e9)
    max_scores = np.max(scores, axis=-1, keepdims=True)
    exp_scores = np.exp(scores - max_scores)
    attn_weights = exp_scores / np.sum(exp_scores, axis=-1, keepdims=True)
    return np.matmul(attn_weights, values)


class MultiHeadAttention:
    def __init__(self, d_model, num_heads):
        self.num_heads = num_heads
        self.head_dim = d_model // num_heads
        scale = np.sqrt(2.0 / d_model)
        self.W_q = np.random.randn(d_model, d_model).astype(np.float32) * scale
        self.W_k = np.random.randn(d_model, d_model).astype(np.float32) * scale
        self.W_v = np.random.randn(d_model, d_model).astype(np.float32) * scale
        self.W_o = np.random.randn(d_model, d_model).astype(np.float32) * scale

    def forward(self, x, kv_cache=None, layer_idx=0):
        batch, seq_len, d_model = x.shape
        Q = np.matmul(x, self.W_q).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        K = np.matmul(x, self.W_k).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        V = np.matmul(x, self.W_v).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)

        if kv_cache is not None:
            K_full, V_full = kv_cache.update(layer_idx, K[0], V[0])
            K = K_full[np.newaxis, :, :, :]
            V = V_full[np.newaxis, :, :, :]
            if seq_len == 1:
                kv_cache.advance(1)

        attn_out = scaled_dot_product_attention(Q, K, V)
        attn_out = attn_out.transpose(0, 2, 1, 3).reshape(batch, -1, d_model)
        return np.matmul(attn_out, self.W_o)
```

### 第 3 步:连续批处理模拟器(Adım 3: Sürekli Batching Simulator)

模拟静态批处理与连续批处理的调度差异──

```python
import heapq

class Request:
    def __init__(self, request_id, prompt_tokens, output_tokens, arrival_step):
        self.request_id = request_id
        self.prompt_tokens = prompt_tokens
        self.output_tokens = output_tokens
        self.arrival_step = arrival_step
        self.tokens_generated = 0
        self.start_step = None
        self.end_step = None

    def is_done(self):
        return self.tokens_generated >= self.output_tokens


def simulate_static_batching(requests, batch_size):
    step = 0
    completed = []
    queue = list(requests)
    queue.sort(key=lambda r: r.arrival_step)

    while queue:
        batch = []
        while queue and len(batch) < batch_size:
            r = queue.pop(0)
            r.start_step = max(step, r.arrival_step)
            batch.append(r)

        if batch:
            step = max(step, max(r.start_step for r in batch))
            max_output = max(r.output_tokens for r in batch)
            for r in batch:
                r.tokens_generated = r.output_tokens
                r.end_step = step + max_output
            step += max_output
            completed.extend(batch)

    return completed


def simulate_continuous_batching(requests, batch_size):
    step = 0
    completed = []
    queue = sorted(requests, key=lambda r: r.arrival_step)
    queue_idx = 0
    active = []
    waiting = []

    while queue_idx < len(queue) or active or waiting:
        while queue_idx < len(queue) and queue[queue_idx].arrival_step <= step:
            waiting.append(queue[queue_idx])
            queue_idx += 1

        while waiting and len(active) < batch_size:
            r = waiting.pop(0)
            r.start_step = step
            active.append(r)

        if not active:
            if waiting:
                step += 1
                continue
            elif queue_idx < len(queue):
                step = queue[queue_idx].arrival_step
                continue
            else:
                break

        for r in active:
            r.tokens_generated += 1

        done = [r for r in active if r.is_done()]
        for r in done:
            r.end_step = step + 1
            completed.append(r)
        active = [r for r in active if not r.is_done()]

        step += 1

    return completed


def batching_stats(completed):
    latencies = [r.end_step - r.arrival_step for r in completed]
    total_time = max(r.end_step for r in completed) - min(r.arrival_step for r in completed)
    total_tokens = sum(r.output_tokens for r in completed)
    return {
        "avg_latency": np.mean(latencies),
        "p50_latency": np.median(latencies),
        "p99_latency": np.percentile(latencies, 99),
        "total_time": total_time,
        "throughput": total_tokens / total_time if total_time > 0 else 0,
    }
```

### 第 4 步:前缓存(Adım 4: Önbelleği Kaş)

基于字典树 (字典树) の前缓存, 共享前存储键值条目〜

```python
class TrieNode:
    def __init__(self):
        self.children = {}
        self.kv_data = None
        self.hit_count = 0


class PrefixCache:
    def __init__(self, max_entries=1000):
        self.root = TrieNode()
        self.max_entries = max_entries
        self.total_entries = 0
        self.hits = 0
        self.misses = 0

    def _walk(self, token_ids):
        node = self.root
        depth = 0
        for tid in token_ids:
            if tid not in node.children:
                break
            node = node.children[tid]
            depth += 1
        return node, depth

    def lookup(self, token_ids):
        node, depth = self._walk(token_ids)
        if depth > 0:
            self.hits += 1
            current = self.root
            for tid in token_ids[:depth]:
                current = current.children[tid]
                current.hit_count += 1
            kv_entries = []
            current = self.root
            for tid in token_ids[:depth]:
                current = current.children[tid]
                if current.kv_data is not None:
                    kv_entries.append(current.kv_data)
            return depth, kv_entries
        self.misses += 1
        return 0, []

    def insert(self, token_ids, kv_per_token):
        node = self.root
        for i, tid in enumerate(token_ids):
            if tid not in node.children:
                if self.total_entries >= self.max_entries:
                    return i
                node.children[tid] = TrieNode()
                self.total_entries += 1
            node = node.children[tid]
            if i < len(kv_per_token):
                node.kv_data = kv_per_token[i]
        return len(token_ids)

    def hit_rate(self):
        total = self.hits + self.misses
        return self.hits / total if total > 0 else 0.0
```

### 第 5 步:推测解码模拟器(Adım 5: Speküel Çözüm Simülatörü)

E-configuration acceptance rate (İKK)

```python
class DraftModel:
    def __init__(self, vocab_size, acceptance_rate=0.8):
        self.vocab_size = vocab_size
        self.acceptance_rate = acceptance_rate

    def generate(self, context, num_tokens):
        tokens = np.random.randint(0, self.vocab_size, size=num_tokens)
        return tokens

    def get_probs(self, context, token):
        probs = np.random.dirichlet(np.ones(self.vocab_size))
        return probs


class TargetModel:
    def __init__(self, vocab_size):
        self.vocab_size = vocab_size

    def get_probs(self, context, tokens=None):
        if tokens is not None:
            return [np.random.dirichlet(np.ones(self.vocab_size)) for _ in tokens]
        return np.random.dirichlet(np.ones(self.vocab_size))


def speculative_decode(draft_model, target_model, context, num_speculative=5,
                       draft_cost=1.0, target_cost=10.0, verify_cost=12.0):
    total_tokens = 0
    total_cost = 0.0
    accepted_counts = []
    context = list(context)

    max_tokens = 100

    while total_tokens < max_tokens:
        draft_tokens = draft_model.generate(context, num_speculative)
        total_cost += draft_cost * num_speculative

        target_probs = target_model.get_probs(context, draft_tokens)
        total_cost += verify_cost

        accepted = 0
        for i, token in enumerate(draft_tokens):
            draft_p = draft_model.get_probs(context + list(draft_tokens[:i]), token)
            target_p = target_probs[i]

            r = np.random.random()
            acceptance_prob = min(1.0, target_p[token] / (draft_p[token] + 1e-10))

            if r < draft_model.acceptance_rate:
                accepted += 1
                context.append(token)
                total_tokens += 1
            else:
                new_token = np.random.choice(draft_model.vocab_size, p=target_p)
                context.append(new_token)
                total_tokens += 1
                break

        accepted_counts.append(accepted)

        if accepted == num_speculative:
            bonus_probs = target_model.get_probs(context)
            bonus_token = np.random.choice(draft_model.vocab_size, p=bonus_probs)
            context.append(bonus_token)
            total_tokens += 1

    sequential_cost = total_tokens * target_cost
    return {
        "total_tokens": total_tokens,
        "speculative_cost": total_cost,
        "sequential_cost": sequential_cost,
        "speedup": sequential_cost / total_cost if total_cost > 0 else 1.0,
        "avg_accepted": np.mean(accepted_counts),
        "acceptance_rate": np.mean(accepted_counts) / num_speculative,
    }


def compare_speculation_strategies(vocab_size=1000, num_trials=20):
    results = {}

    for name, acceptance_rate, spec_tokens in [
        ("Draft-target (8B->70B)", 0.78, 5),
        ("EAGLE", 0.85, 6),
        ("N-gram", 0.50, 4),
        ("No speculation", 0.0, 0),
    ]:
        if spec_tokens == 0:
            results[name] = {
                "speedup": 1.0,
                "acceptance_rate": 0.0,
                "avg_accepted": 0.0,
            }
            continue

        trial_results = []
        for _ in range(num_trials):
            draft = DraftModel(vocab_size, acceptance_rate=acceptance_rate)
            target = TargetModel(vocab_size)
            context = list(np.random.randint(0, vocab_size, size=10))
            result = speculative_decode(draft, target, context, num_speculative=spec_tokens)
            trial_results.append(result)

        results[name] = {
            "speedup": np.mean([r["speedup"] for r in trial_results]),
            "acceptance_rate": np.mean([r["acceptance_rate"] for r in trial_results]),
            "avg_accepted": np.mean([r["avg_accepted"] for r in trial_results]),
        }

    return results
```

### 第 6 步:键值缓存内存分析器(Adım 6: KV Cache Memory Profiler)

計算真实模型配置的关键值缓存内存需求──

```python
MODEL_CONFIGS = {
    "Llama-3-8B": {
        "num_layers": 32, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 8, "gqa": True,
    },
    "Llama-3-70B": {
        "num_layers": 80, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 70, "gqa": True,
    },
    "Llama-3-405B": {
        "num_layers": 126, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 405, "gqa": True,
    },
    "Mistral-7B": {
        "num_layers": 32, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 7, "gqa": True,
    },
    "GPT-4-est": {
        "num_layers": 120, "num_kv_heads": 96, "head_dim": 128,
        "model_params_b": 1800, "gqa": False,
    },
}


def kv_cache_memory(config, seq_len, dtype_bytes=2):
    per_token = 2 * config["num_layers"] * config["num_kv_heads"] * config["head_dim"] * dtype_bytes
    total = per_token * seq_len
    return {
        "per_token_bytes": per_token,
        "per_token_kb": per_token / 1024,
        "total_bytes": total,
        "total_mb": total / (1024 ** 2),
        "total_gb": total / (1024 ** 3),
    }


def memory_budget(config, gpu_memory_gb, model_dtype_bytes=2, kv_dtype_bytes=2):
    model_memory_gb = config["model_params_b"] * 1e9 * model_dtype_bytes / (1024 ** 3)
    overhead_gb = gpu_memory_gb * 0.1
    available_for_kv = gpu_memory_gb - model_memory_gb - overhead_gb

    if available_for_kv <= 0:
        return {"error": "Model does not fit in GPU memory", "model_memory_gb": model_memory_gb}

    per_token = 2 * config["num_layers"] * config["num_kv_heads"] * config["head_dim"] * kv_dtype_bytes
    max_tokens = int(available_for_kv * (1024 ** 3) / per_token)

    return {
        "gpu_memory_gb": gpu_memory_gb,
        "model_memory_gb": round(model_memory_gb, 1),
        "overhead_gb": round(overhead_gb, 1),
        "available_for_kv_gb": round(available_for_kv, 1),
        "max_total_tokens": max_tokens,
        "max_users_at_2k": max_tokens // 2048,
        "max_users_at_4k": max_tokens // 4096,
        "max_users_at_32k": max_tokens // 32768,
    }
```

## 实际应用(Use It)

VLLM kullan:

```python
from vllm import LLM, SamplingParams

llm = LLM(
    model="meta-llama/Meta-Llama-3-70B-Instruct",
    tensor_parallel_size=4,
    enable_prefix_caching=True,
    max_model_len=8192,
    gpu_memory_utilization=0.9,
)

params = SamplingParams(temperature=0.7, max_tokens=256)
outputs = llm.generate(["Explain inference optimization in one paragraph."], params)
```

SGLang kullanılarak önümüzdeki kaydetme ve yapılandırılmış çıkışları gerçekleştirmek:

```python
import sglang as sgl

@sgl.function
def classify(s, text):
    s += sgl.system("You are a classifier. Output JSON only.")
    s += sgl.user(f"Classify this text: {text}")
    s += sgl.assistant(sgl.gen("result", regex=r'\{"label": "(positive|negative|neutral)"\}'))

runtime = sgl.Runtime(model_path="meta-llama/Meta-Llama-3-70B-Instruct", tp_size=4)
sgl.set_default_backend(runtime)

results = classify.run_batch([
    {"text": "This product is amazing!"},
    {"text": "Terrible experience."},
    {"text": "It was okay I guess."},
])
```

TensorRT-LLM kullan:

```python
import tensorrt_llm
from tensorrt_llm.runtime import ModelRunner

runner = ModelRunner.from_dir("./llama-70b-trt-engine/", rank=0)

outputs = runner.generate(
    batch_input_ids=[tokenizer.encode("Explain KV caching.")],
    max_new_tokens=256,
    temperature=0.7,
)
```

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/skill-inference-optimization.md`: Diagnostik ve Optimization için büyük dil model düşünce hizmet becerileri

## 练习(Eğitimler)

1. 修改键值缓存分析器, FP16、FP8 和 INT4 键值缓存量化──针对 4K 上下文的Llama 3 70B,计算三种精度在 4张 A100-80GB 上最大发发用户数──INT4 键值化应大致增加用户容量至4倍──

2. 扩展连续批处理模拟器,跟踪 GPU利用率,即每步已填充的批槽位的比例──使用输出长度服从帕累托分布,帕雷托分布,shape=1.5、scale=20) 参数分布,图形静态与连续批处理的利用率随时变曲线──连续批处理的利用率应保持80%以上的利用率──

3. 实现分组查询注意力(Groupped-query Attention,GQA) versiones de key value缓存,使 `num_kv_heads < num_query_heads`❖ Lama 3 70B 64 sorgu başlığı vardır, ancak sadece 8 anahtar değer başlığı vardır.

4. 构建使用最近最少使用(Last Recently Used,LRU) 淘汰的前缓存──将最大_entries 设为500,生成 1,000 个请求,其中60% 共享 5 个常见前之一──测量命中率,并与无限缓存比较──良好的淘汰策略应任务中率保持在 55% 以上──

5. 扩展推测解码模拟器, EAGLE-2 风格的树式推测──不再生成 K 个草稿词元的单链,而是生成候选树,例如 3层、每个层 2个分支,共 8个叶候选──比较每轮验证接受总词元数与线性推测的差异──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 预填充（Prefill） | “处理提示词” | 并行计算所有输入词元的注意力；完整矩阵乘法使 GPU 核心忙碌，因此受计算限制 |
| 解码（Decode） | “生成词元” | 每次前向传播产生一个词元，每次读取完整模型权重；计算先于下一批权重到达而结束，因此受内存限制 |
| 键值缓存（KV Cache） | “缓存注意力状态” | 存储所有先前词元的键值投影，避免每个解码步骤重算，以内存换计算 |
| 连续批处理（Continuous Batching） | “动态批处理” | 任一请求完成后立即向运行批中插入新请求，每次解码迭代评估，而不等待整批完成 |
| 分页注意力（PagedAttention） | “键值缓存的虚拟内存” | 以固定大小页而非连续块分配键值缓存，消除内存碎片，并支持共享前缀的写时复制 |
| 推测解码（Speculative Decoding） | “起草并验证” | 快速草稿模型提出多个词元，再由目标模型一次前向传播验证；数学精确，可提速 2-3 倍 |
| EAGLE | “自推测解码” | 在目标模型自身隐藏状态上训练轻量头的推测解码变体，接受率高于独立草稿模型 |
| 前缀缓存（Prefix Caching） | “复用系统提示词键值” | 保存常见前缀（系统提示词、少样本示例）的已算键值条目，跨请求复用以跳过冗余预填充 |
| 运算字节比（Ops:byte Ratio） | “算术强度” | 计算运算数与内存读取字节数之比，决定工作负载受计算限制（高比值）还是内存限制（低比值） |
| 首词元时间（Time to First Token，TTFT） | “TTFT” | 从接收请求到产生首个输出词元的延迟，长提示词时主要由预填充时间决定 |

## 延伸阅读(Daha Fazla Okumak)

- Kwon 等, PagedAttention kullanmak 高效管理大语言模型服务的内存(2023):vLLM 论文,引入分页键值缓存管理,如今已成为推理服务的行业标准
- Leviathan等,通过推测解码实现Transformer 快速推理(2023):奠基论文,证明草稿与验证推测能在获得2-3倍加速的同时,保持精确的目标模型分布
- Li 等,EAGLE:推测采样需要重新思考特征不确定性(2024): hedef modelin kendi özelliklerine eğitim başı, bağımsız taslak modeli kullanmak yerine, böylece kabul oranını artırmak için
- Zheng 等,SGLang:高效执行结构化语言模型程序(2024): RadxAttention'ın önde gelen kaydedilen kaydının, ayrıca birçok büyük dil modeliyi kullanan programlama modelinin girişimi
- Williams et, Roofline: Façavre towards multi-nuclear architecture's intuitive可视化性能模型(2009): ilk 屋顶线模型论文, çalışma biçiminde analiz hesaplama ve内存瓶                                                                                                                                                                                                                                   
