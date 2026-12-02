# 量化:让模型装得下(Kvantisa: Modellerin Uygunlaşması)

> Bir 70B  model FP16  140GB gerektirir, sadece权重就占用两张 A100──量化(Kantizasyon) FP8:一张 80GB GPU;量化为INT4:一台 MacBook──

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 01-10 课（从零构建大语言模型，LLMs from Scratch）
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- 实现FP16'dan INT8 和 INT4'in 称量化 (Simetrik Kvantizasyon) ile 非对称量化 (Asimetrik Kvantizasyon) arasında, her 张量 ve her geçideki küçültücüyü içerir
- 計算量化省内存, 計算量化省内存, 計算量化省内存, 計算量化省内存, 計算量化省内存, 計算量化省内存, 計算量化省内存, 計算量化省内存, 計算量化省内存, 計算量化省内存, 計算量化省内存, 計算量化省内存, 計算量化省内存, 計算量存, 計算量存容量, 計算量内存, 計算量内存, 計算量内存, 計算量内存, 計算量内存, 計算量内存, 計算精度
- 解释训练后量化 (POST-training Quantization,PTQ) ve量化感知 (Quantization-aware Training,QAT) arasındaki fark
- GPTQ veya AWQ kullanarak gerçek modelleri ölçerek, doğruluk ve kayda arasındaki tartıyı ölçmek için bir temel test yapılır.

## 问题(Problem)

Llama 3 70B 700 milyar parametre, her parametre 16 bit浮点, toplam 140 GB, toplam 1400 milyar byte, yani 140.0 GB.

Ancak her bir parametre 16 bit kullanımı bir harcama biçimidir. Neural ağlardaki çoğunluk ağırlıklarının yoğunlaşması neredeyse hiç bitmez.

量化用低精度数值替代高精度数值──FP16 转 FP8内存减半,FP16 转 INT4将其降至四分之一──140GB 模型变成35GB,可装进单张消费级 GPU──进一步采用2位量化(激进、有损,但可用于某些任务),同一模型就能在16GB 笔记本电脑上运行──

代価は正確性──1 kişilik düşüş, tüm bilgi kayboluyor── sorunun ne kadar doğru olduğunu kaybetmek, ayrıca hangi yönlerden kayıplar olmasıdır── iyi ölçümlü INT4 modelinin çoğu temel üzerinde orijinal modelin kalitesi %95-99'u korunabilmesi, basit INT4 ölçümlerinin ise tamamen modelleri yok etmesi olabilir── fark teknik yöntemlerde vardır──

社区 GPTQ ile Llama 3'ü INT4'e boyutlandırır, WikiText'te 1-2 约损失困惑度点──Mistral Mixtral 8x22B'nin FP8 kontrol noktasını yayınladı, MMLU'da ölçülebilir bir kalite kaybı yok──GGUF biçimi llama.cpp'e dayanır, böylece 70B modeli M serisi çipleri MacBook'un üzerinde çalışabilmektedir── boyutlandırma hak değil, her bir 7B modelinin standart uygulama yolu olarak görülür──

## 概念(Konsep)

### 数值格式: 每一位做什么(Sıcaklık biçimleri: Her Bit Ne yapar)

Her bir浮点数 üç bölümüne sahiptir:符号(Sign) 、指数(Exponent) 和尾数(Mantissa, ayrıca geçerli sayı Değerlendirici olarak da adlandırılır) ・・・符号占一位,指数决定范围,即数值可以有多大或多小;尾数决定精度,即能保留多少十进制位──

```
FP32:  [1 符号] [8 指数] [23 尾数]  = 32 位
FP16:  [1 符号] [5 指数] [10 尾数]  = 16 位
BF16:  [1 符号] [8 指数] [7  尾数]  = 16 位
FP8:   [1 符号] [4 指数] [3  尾数]  = 8  位 (E4M3)
FP8:   [1 符号] [5 指数] [2  尾数]  = 8  位 (E5M2)
INT8:  [1 符号] [7 数值]            = 8  位（等间距）
INT4:  [1 符号] [3 数值]            = 4  位（共 16 个等级）
```

**FP32**Evet tam doğruluk. 23 位尾数 △ 7 位十进制有效数字, △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △  △ △    △ △            △                △                                                                                                                                                                           $1.2 \times 10^{-38}$- Ne ?$3.4 \times 10^{38}$△ geçmiş eğitimlerin tümü FP32──累加(矩阵乘法中的持续求和) Şimdi hala kullanıyor.

**FP16**Bu, toplamda sıfırın yakınında bulunan ağırlık için sorun değildir, ancak antrenman sırasında etkin değerin en yüksek seviyede oluşması mümkündür.

**BF16**(Brain Float 16) FP32'nin 8 puanlı indeksini koruyor, ama son sayı 7 puan olarak azaltılıyor. FP32'ye benzer bir boyut, FP16'dan daha düşük bir doğruluk vardır. Google bunu derin öğrenme için tasarladı.$10^{-20}$BF16'da 0.07342'in ağırlığı 0.0734, yeterince yakınlaşıyor.

**FP8**E4M3 (E4M3 (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3))) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E4M3) (E)) (E4M) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E) (E

**INT8**Bu sayıların sayısı -128'den 127'e kadar olan 256'e kadardır. Bu sayıların sayısı -128'den 127'e kadar. Bu sayıların sayısı -128'e kadar. Bu sayıların sayısı -128'e kadar. Bu sayıların sayısı -128'e kadar. Bu sayıların sayısı -128'e kadar. Bu sayıların sayısı -128'e kadar. Bu sayıların sayısı -128'e kadar. Bu sayıların sayısı -128'e kadar. Bu sayıların sayısı -128'e kadar. Bu sayıların sayısı -128'e kadar. Bu sayıların sayısı -128'e kadar. Bu sayıların sayısı -128'e kadar. Bu sayıların sayısı -128'e kadar. Bu sayıların sayısı -128'e kadar. Bu sayıların sayısı -128'e kadar. Bu sayıların sayısı -124'e kadar. Bu sayıların sayısı -124'e kadar. Bu sayıların sayısı -124'e kadar. Bu sayıların sayısı -124'e kadar. Bu sayıların sayısı -124'e kadar. Bu sayıların sayısı -124'e kadar. Bu sayıların sayısı -12'e kadar. Bu sayıların sayısı -12'da -12'e kadar.

**INT4**Daha da fazlası, sadece 16 olası sayısal değer, küçültme faktörü önemli bir rol oynar. Kalite tamamen küçültme faktörünü nasıl seçileceğine ve hangi ağırlıkları ölçüleceğine bağlıdır. En gelişmiş INT4 yöntemi (GPTQ、AWQ) orijinal modelin %95'den fazla kaliteli tutmayı başarır.

```mermaid
graph LR
    subgraph Formats["数值格式全景（Number Format Landscape）"]
        direction TB
        FP32["FP32\n32 位\n4 字节/参数\n训练金标准"]
        BF16["BF16\n16 位\n2 字节/参数\n训练默认格式"]
        FP16["FP16\n16 位\n2 字节/参数\n推理基线"]
        FP8["FP8\n8 位\n1 字节/参数\n提速 30-50%"]
        INT8["INT8\n8 位\n1 字节/参数\n2 倍吞吐量"]
        INT4["INT4\n4 位\n0.5 字节/参数\n4 倍压缩"]
    end

    FP32 -->|"训练"| BF16
    BF16 -->|"推理"| FP16
    FP16 -->|"H100 原生支持"| FP8
    FP16 -->|"服务器部署"| INT8
    FP16 -->|"边缘设备/笔记本"| INT4

    style FP32 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style BF16 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style FP16 fill:#1a1a2e,stroke:#ffa500,color:#fff
    style FP8 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style INT8 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style INT4 fill:#1a1a2e,stroke:#e94560,color:#fff
```

### 量化如何工作(Kvantisalizasyon Nasıl Çalışır)

核心操作很简单: get a浮点张量(Tensor), find encule 因子, encule 后舍入近数整数,然后存储整数与缩小因子──

**量化（Quantize）：**
```
scale = max(abs(tensor)) / max_int_value
quantized = round(tensor / scale)
```

**反量化（Dequantize）：**
```
reconstructed = quantized * scale
```

对于对称范围(-127 to 127) nın INT8:
```
scale = max(abs(tensor)) / 127
quantized = clamp(round(tensor / scale), -128, 127)
```

差来自舍入──每个值最偏离 `scale / 2`❖ Tüm düzeyde genel hata, ağırlık miktarına ve modelin bu ağırlıklara karşı hassasiyetine bağlıdır.

**逐张量与逐通道量化（Per-tensor vs Per-channel Quantization）。**张量化对整权矩阵使用一个缩小因子,简单但有损: eğer bir列数值大而另列数值小,小值将失去大部分精度──重量矩阵的每行或每列,单独缩小因子──开销更大,储存 N 缩小因子而不是 1 个,但质量明显更好──所有生产量化方法均采用单通或更细粒度──

**非对称量化（Asymmetric Quantization）**增加零点 (Zero-point)偏移:`quantized = round(tensor / scale) + zero_point`◊ bu, sıfır merkezli bir dağılımla işlemede kullanılabilir. Örneğin, RELU  aktiv değerleri daima negatif değildir.

### 敏感性层次(Sensitivity Hierarşi)

Modelin her bir kısmı ölçümselleşmeye karşı hoşgörü derecesi aynı değildir, tersine açık bir seviye vardır.

**权重（Weights，最稳健）。**模型重量在训练中缓慢变化,近似服从以零附近中心的高斯分布 (Gaussian Distribution) ), çok uygun boyutlandırma──INT8 重量几乎无损──INT4 需要更复杂的方法,但也可行──

**激活值（Activations，中等敏感）。** Activity value is the mean value of the network flowing in the network, which is larger than the powerweight dynamic range, and contains the离群 value.  Activity value is the mean value of the network.  Activity value is the mean value of the network flowing in the network.  Activity value is the mean value of the network.  Activity value is the mean value of the network flowing in the network.  Activity value is the mean value of the network.  Activity value is the mean value of the network flowing in the network.  Activity value is the mean value of the network.  Activity value is the mean value of the network flowing in the network.  Activity value is the mean value of the network.  Activity value is the mean value of the network.  Activity value is the mean value of the network.  Activity value is the mean value of the network.  Activity value is the mean value of the network.  Activity value is the mean value of the network.  Activity value is the mean value of the network is the mean value of the network.  Activity value is the value of the network is the value of the value of the network is the value of the value of the network.  Activity value is the solution is the solution is the solution is the solution is the solution is the solution. 

**键值缓存（Key-value Cache，KV Cache，高敏感）。**键值缓存存储 tüm önceki kelimelerin dikkat durumu。长上下文时,键值缓存主导内存占用。70B 模型在 32K 上下文下, sadece FP16 键值缓存占用 40GB。量化至FP8 或 INT8 可节省大量内存,但差差会在未来所有注意计算中累积。质量影响随序列长度增加──

**注意力逻辑值（Attention Logits，最敏感）。**Dikkat gücündeki yumuşaklıklılık, girişlerin küçük değişikliklerine karşı çok hassasdır. İlk mantıksal değerden yumuşaklıklılık 0.01'in ölçümsel hatası, dikkat dağılımını önemli ölçüde değiştirebilir. Bu nedenle, diğer tüm ölçümsel kısımlar bile, çoğu ölçümsel program dikkat hesaplama işleminin daha yüksek hassasiyetli olmasını sağlar.

```mermaid
graph TD
    subgraph Sensitivity["量化敏感性（Quantization Sensitivity，从低到高）"]
        direction LR
        W["权重（Weights）\n高斯分布、接近零\nINT4 效果良好"]
        A["激活值（Activations）\n范围更宽、有离群值\n谨慎采用 INT8"]
        KV["键值缓存（KV Cache）\n误差累积\nFP8 或 INT8"]
        ATT["注意力逻辑值（Attention Logits）\nSoftmax 放大误差\n保持 FP16"]
    end

    W -->|"安全"| A
    A -->|"谨慎"| KV
    KV -->|"危险"| ATT

    style W fill:#1a1a2e,stroke:#51cf66,color:#fff
    style A fill:#1a1a2e,stroke:#ffa500,color:#fff
    style KV fill:#1a1a2e,stroke:#e94560,color:#fff
    style ATT fill:#1a1a2e,stroke:#ff0000,color:#fff
```

### 訓練後量化与量化感知訓練(PTQ vs QAT)

**训练后量化（Post-Training Quantization，PTQ）**量化已训练好的模型,无需重新训练――获得FP16 权重,计算缩放因子、舍进,然后部署――速度快(数分钟到数小时) 成本低,适用于INT8 和FP8──但对INT4而言,朴素PTQ 往往因舍进差累积而严重失效──高级PTQ 方法(GPTQ、AWQ) 使用校准数据(校准数据) 量化数据) 最小化量化差──

**量化感知训练（Quantization-Aware Training，QAT）**Eğitim ön yönünde yayılan sahte ölçümlere yerleştirmek, sahte kuantitasyon işlemlerine, model öğrencilerinin ağırlığını daha küçük bir yanlışlığa yerleştirmelerine izin verin.

| 方面 | PTQ | QAT |
|--------|-----|-----|
| 成本 | 数分钟到数小时 | 一次完整训练 |
| INT8 质量 | 优秀（损失 < 0.1%） | 优秀 |
| INT4 质量 | GPTQ/AWQ 效果良好（损失 1-3%） | 更好（损失 < 1%） |
| INT2 质量 | 差 | 对部分任务可用 |
| 校准数据 | 128-1024 个样本 | 完整训练数据集 |
| 使用时机 | 部署、迭代 | 在低位宽下追求最高质量 |

### GPTQ, AWQ, GGUF

**GPT 量化（GPT Quantization，GPTQ）**Bu yöntem, genellikle 128 个样本 (Hessian) olarak kullanılır. Bu yöntem, her türlü ağırlığa duyarlılık derecesinin ikinci aşamasında bir miktarda bilgi üretmek anlamına gelir.

**激活感知权重量化（Activation-Aware Weight Quantization，AWQ）**发现,少部分权重 (約1%) 由于较大的激活值相乘而特别重要──AWQ 用校准数据识别这些显著权重 (Salient Weights),在量化前将其放大,再将相应激活值缩小──这使重要权重处在INT4 量化更准确的范围──AWQ'ın kalitesi genellikle GPTQ'den eşit veya biraz daha iyi, uygulama hızı ise hızlı 1.5-2 倍──

**GPT 生成统一格式（GPT-Generated Unified Format，GGUF）**Llama.cpp  ve onun ekolojik kullanımında dosya biçimi. İlk ve son katman, yani yerleştirme (Embedding) ve çıkış başı (Output Head), genellikle daha yüksek hassasiyetli kalır. Orta katman, INT4 veya INT3 olarak kullanılır. GGUF dosyaları kendi içi, ağırlık, 分词器, tokenizer) ve veri bir dosyada bulunmaktadır. Bu biçim, Apple Silicon ile birlikte CPU'ya yönelmiş olarak tasarlanmıştır. Standart çalışma biçimi, tüm modelleri içe kaydediyor, sonra CPU veya Metal GPU'da uygulanır.

```mermaid
graph TD
    subgraph Methods["量化方法（Quantization Methods）"]
        direction TB
        GPTQ_["GPTQ\n海森矩阵引导\n逐层优化\n流行于 HuggingFace"]
        AWQ_["AWQ\n激活感知\n显著权重缩放\n比 GPTQ 快 1.5-2 倍"]
        GGUF_["GGUF\n混合精度\n为 CPU + Metal 优化\nllama.cpp 生态"]
    end

    subgraph Use["最适用场景（Best For）"]
        GPU["GPU 推理\n(CUDA, ROCm)"]
        EDGE["边缘设备 / 笔记本\n(CPU, Metal)"]
    end

    GPTQ_ --> GPU
    AWQ_ --> GPU
    GGUF_ --> EDGE

    style GPTQ_ fill:#1a1a2e,stroke:#ffa500,color:#fff
    style AWQ_ fill:#1a1a2e,stroke:#51cf66,color:#fff
    style GGUF_ fill:#1a1a2e,stroke:#0f3460,color:#fff
```

### 质量测量(Keylik Ölçümü)

Küçükleşmiş modelin hala iyi performans gösterdiğini nasıl bilebiliriz?

**困惑度（Perplexity）。**En sık kullanılan gösterge,越低越好──在留出数据集 (通常WikiText-2) 上分别计算原模型和量化模型的困惑度,差值表示量化失去了多少信息──体验规则:差值 <0.5 为优秀,0.5-1.0 为好,1.0-2.0 对于大多数任务可接受,> 2.0 解释出问题──

**任务专用基准测试（Task-specific Benchmarks）。**MMLU、HumanEval、GSM8K veya kendi kendini değerlendirmek kitinde çalıştırılan ölçümsel model, orijinal modelle karşılaştırıldığında, ölçümsellik farklı yeteneklere etkisi eşit değildir.

**输出比较（Output Comparison）。**让两个模型对相同提示词生成回答并比较. 第十课 大语言模型裁判 (LLM-as-judge) 很适用. 计算胜率:量化模型在多少比例的提示词上持平或优于原模型?

**延迟与吞吐量（Latency and Throughput）。**量化 amacı, modelin daha hızlı olmasıdır 量化后后比原模型更慢,不仅无用,反而有害──

| 模型 | 格式 | 大小 | 困惑度（WikiText-2） | MMLU | 词元/秒（A100） |
|-------|--------|------|------------------------|------|-------------------|
| Llama 3 70B | FP16 | 140GB | 3.12 | 79.5% | 38 |
| Llama 3 70B | FP8 | 70GB | 3.14 | 79.3% | 55 |
| Llama 3 70B | GPTQ INT4 | 35GB | 4.32 | 77.8% | 72 |
| Llama 3 70B | AWQ INT4 | 35GB | 4.18 | 78.1% | 75 |
| Llama 3 70B | GGUF Q4_K_M | 40GB | 4.25 | 77.9% | 28 (CPU) |

规律是:FP8 几乎没有质量成本──INT4 损失 1-2 MMLU 分,却让吞吐量翻倍、内存降至四分之一──对几乎所有部署,这个权衡都值──

### 实际数值(Gerçek Sayılar)

H100 上 FP16 转 FP8: 推理提速 30-50%,质量损失 < 0.1%──这是无需犹的量化选择,每个H100 部署都应采用──

FP16 转 INT8(LLM.int8()):内存降至1/2,质量损失 < 0.5%──这种混合精度(混合精度) yöntem FP16,其余全部量化为 INT8──

FP16 转 INT4(GPTQ/AWQ):内存降至1/4,质量损失因模型和方法而异,为1-3%──使70B 模型能够运行在单张48GB GPU 上──

FP16 转 INT4(GGUF Q4_K_M):内存缩小3.5倍,质量损失1-2%, CPU 推理优化──70B 模型采用 Q4_K_M 约占40GB,在64GB 的 M3 Max 上达到每秒 10-15 词元──

FP16 转 INT2:内存降至1/8,质量损失5-15%── yalnızca dayanıklı geri dönüşü belirli dar görevler için uygundur── araştırma öncü bir alanına ait, henüz genel üretim şöylesinin gerekliliklerine ulaşmamıştır──

```figure
quantization
```

## 动手实现(Build It)

### 第 1 步:数值格式表示(Adım 1: Sayı biçimi Temsilcilikleri)

 yapılandırmak, farklı biçimlerde bir sıralama göstergesi,                                                                                                                                                                                                                                                       

```python
import numpy as np


def float_to_fp32_bits(value):
    bits = np.float32(value).view(np.uint32)
    sign = (bits >> 31) & 1
    exponent = (bits >> 23) & 0xFF
    mantissa = bits & 0x7FFFFF
    return {"sign": int(sign), "exponent": int(exponent), "mantissa": int(mantissa),
            "exponent_bits": format(int(exponent), '08b'),
            "mantissa_bits": format(int(mantissa), '023b'),
            "value": float(value),
            "actual_exponent": int(exponent) - 127}


def float_to_fp16_bits(value):
    fp16 = np.float16(value)
    bits = fp16.view(np.uint16)
    sign = (bits >> 15) & 1
    exponent = (bits >> 10) & 0x1F
    mantissa = bits & 0x3FF
    return {"sign": int(sign), "exponent": int(exponent), "mantissa": int(mantissa),
            "exponent_bits": format(int(exponent), '05b'),
            "mantissa_bits": format(int(mantissa), '010b'),
            "value": float(fp16),
            "actual_exponent": int(exponent) - 15}


def float_to_bf16_bits(value):
    fp32_bits = np.float32(value).view(np.uint32)
    bf16_bits = (fp32_bits >> 16).astype(np.uint16)
    sign = (bf16_bits >> 15) & 1
    exponent = (bf16_bits >> 7) & 0xFF
    mantissa = bf16_bits & 0x7F
    reconstructed = np.uint32(bf16_bits.astype(np.uint32) << 16).view(np.float32)
    return {"sign": int(sign), "exponent": int(exponent), "mantissa": int(mantissa),
            "exponent_bits": format(int(exponent), '08b'),
            "mantissa_bits": format(int(mantissa), '07b'),
            "value": float(reconstructed),
            "actual_exponent": int(exponent) - 127}


def simulate_fp8_e4m3(value):
    sign = 1 if value < 0 else 0
    abs_val = abs(value)
    max_val = 448.0
    abs_val = min(abs_val, max_val)
    if abs_val == 0:
        return {"sign": sign, "exponent": 0, "mantissa": 0, "value": 0.0,
                "exponent_bits": "0000", "mantissa_bits": "000"}
    exp = int(np.floor(np.log2(abs_val)))
    exp = max(-6, min(8, exp))
    mantissa_val = abs_val / (2.0 ** exp) - 1.0
    mantissa_quant = round(mantissa_val * 8) / 8
    mantissa_quant = max(0, min(0.875, mantissa_quant))
    reconstructed = (1.0 + mantissa_quant) * (2.0 ** exp)
    if sign:
        reconstructed = -reconstructed
    mantissa_int = int(round(mantissa_quant * 8))
    return {"sign": sign, "exponent": exp + 7, "mantissa": mantissa_int,
            "exponent_bits": format(exp + 7, '04b'),
            "mantissa_bits": format(mantissa_int, '03b'),
            "value": float(reconstructed),
            "actual_exponent": exp}


def display_format_comparison(value):
    fp32 = float_to_fp32_bits(value)
    fp16 = float_to_fp16_bits(value)
    bf16 = float_to_bf16_bits(value)
    fp8 = simulate_fp8_e4m3(value)

    print(f"\n  Value: {value}")
    print(f"  {'Format':<8} {'Stored Value':>14} {'Error':>12} {'Sign':>5} {'Exp Bits':>10} {'Man Bits':>25}")
    print(f"  {'-'*76}")
    print(f"  {'FP32':<8} {fp32['value']:>14.6f} {abs(fp32['value'] - value):>12.8f} {fp32['sign']:>5} {fp32['exponent_bits']:>10} {fp32['mantissa_bits']:>25}")
    print(f"  {'FP16':<8} {fp16['value']:>14.6f} {abs(fp16['value'] - value):>12.8f} {fp16['sign']:>5} {fp16['exponent_bits']:>10} {fp16['mantissa_bits']:>25}")
    print(f"  {'BF16':<8} {bf16['value']:>14.6f} {abs(bf16['value'] - value):>12.8f} {bf16['sign']:>5} {bf16['exponent_bits']:>10} {bf16['mantissa_bits']:>25}")
    print(f"  {'FP8e4m3':<8} {fp8['value']:>14.6f} {abs(fp8['value'] - value):>12.8f} {fp8['sign']:>5} {fp8['exponent_bits']:>10} {fp8['mantissa_bits']:>25}")
```

### 第 2 步:对称量化,逐张量与逐通道(Adım 2: Simetrik Kvantizasyon (Tensör ve Kanal başına))

实现基本量化操作──逐张量对整个矩阵使用一个缩小因子,逐通道则为每行或每列使用一个缩小因子──

```python
def quantize_symmetric(tensor, num_bits=8):
    qmin = -(2 ** (num_bits - 1))
    qmax = 2 ** (num_bits - 1) - 1
    abs_max = np.max(np.abs(tensor))
    if abs_max == 0:
        return np.zeros_like(tensor, dtype=np.int32), 1.0
    scale = abs_max / qmax
    quantized = np.clip(np.round(tensor / scale), qmin, qmax).astype(np.int32)
    return quantized, float(scale)


def dequantize_symmetric(quantized, scale):
    return quantized.astype(np.float64) * scale


def quantize_per_channel(tensor, num_bits=8, axis=0):
    qmin = -(2 ** (num_bits - 1))
    qmax = 2 ** (num_bits - 1) - 1

    if axis == 0:
        abs_max = np.max(np.abs(tensor), axis=1, keepdims=True)
    else:
        abs_max = np.max(np.abs(tensor), axis=0, keepdims=True)

    abs_max = np.where(abs_max == 0, 1.0, abs_max)
    scales = abs_max / qmax
    quantized = np.clip(np.round(tensor / scales), qmin, qmax).astype(np.int32)
    return quantized, scales.squeeze()


def dequantize_per_channel(quantized, scales, axis=0):
    if axis == 0:
        return quantized.astype(np.float64) * scales.reshape(-1, 1)
    else:
        return quantized.astype(np.float64) * scales.reshape(1, -1)


def quantize_asymmetric(tensor, num_bits=8):
    qmin = 0
    qmax = 2 ** num_bits - 1
    t_min = np.min(tensor)
    t_max = np.max(tensor)
    if t_max == t_min:
        return np.zeros_like(tensor, dtype=np.int32), 1.0, 0
    scale = (t_max - t_min) / (qmax - qmin)
    zero_point = int(np.round(qmin - t_min / scale))
    zero_point = max(qmin, min(qmax, zero_point))
    quantized = np.clip(np.round(tensor / scale + zero_point), qmin, qmax).astype(np.int32)
    return quantized, float(scale), int(zero_point)


def dequantize_asymmetric(quantized, scale, zero_point):
    return (quantized.astype(np.float64) - zero_point) * scale
```

### 第 3 步:质量测量(Adım 3: Kalite Ölçümü)

衡量化丢失多少信息:计算原张量与重建张量之间的均方差(Mean Square Error,MSE)、信噪比(Signal-to-noise Ratio,SNR) 和余弦相似度(Cosine Similarity)。

```python
def quantization_error(original, reconstructed):
    diff = original - reconstructed
    mse = float(np.mean(diff ** 2))
    rmse = float(np.sqrt(mse))
    max_error = float(np.max(np.abs(diff)))
    signal_power = float(np.mean(original ** 2))
    snr_db = 10 * np.log10(signal_power / max(mse, 1e-20))

    orig_flat = original.flatten()
    recon_flat = reconstructed.flatten()
    norm_orig = np.linalg.norm(orig_flat)
    norm_recon = np.linalg.norm(recon_flat)
    if norm_orig == 0 or norm_recon == 0:
        cosine_sim = 0.0
    else:
        cosine_sim = float(np.dot(orig_flat, recon_flat) / (norm_orig * norm_recon))

    return {"mse": mse, "rmse": rmse, "max_error": max_error,
            "snr_db": float(snr_db), "cosine_similarity": cosine_sim}


def compare_quantization_methods(tensor, num_bits=8):
    q_pt, s_pt = quantize_symmetric(tensor, num_bits)
    recon_pt = dequantize_symmetric(q_pt, s_pt)
    err_pt = quantization_error(tensor, recon_pt)

    q_pc, s_pc = quantize_per_channel(tensor, num_bits, axis=0)
    recon_pc = dequantize_per_channel(q_pc, s_pc, axis=0)
    err_pc = quantization_error(tensor, recon_pc)

    q_asym, s_asym, zp = quantize_asymmetric(tensor, num_bits)
    recon_asym = dequantize_asymmetric(q_asym, s_asym, zp)
    err_asym = quantization_error(tensor, recon_asym)

    print(f"\n  Quantization Comparison ({num_bits}-bit, tensor shape {tensor.shape}):")
    print(f"  {'Method':<20} {'MSE':>12} {'SNR (dB)':>10} {'Cosine Sim':>12} {'Max Error':>12}")
    print(f"  {'-'*68}")
    print(f"  {'Per-tensor sym':<20} {err_pt['mse']:>12.8f} {err_pt['snr_db']:>10.2f} {err_pt['cosine_similarity']:>12.8f} {err_pt['max_error']:>12.8f}")
    print(f"  {'Per-channel sym':<20} {err_pc['mse']:>12.8f} {err_pc['snr_db']:>10.2f} {err_pc['cosine_similarity']:>12.8f} {err_pc['max_error']:>12.8f}")
    print(f"  {'Asymmetric':<20} {err_asym['mse']:>12.8f} {err_asym['snr_db']:>10.2f} {err_asym['cosine_similarity']:>12.8f} {err_asym['max_error']:>12.8f}")

    return {"per_tensor": err_pt, "per_channel": err_pc, "asymmetric": err_asym}
```

### 第 4 步:扫描位宽(Adım 4: Bit-Width Sweep)

İki, üç, dört, sekiz, altı) aynı miktarı ölçerek her derecenin kalitesini ölçerek, kalitenin düşüşünün yerini belirlemek üzere.

```python
def bit_width_sweep(tensor):
    print(f"\n  Bit-Width Sweep (tensor shape {tensor.shape}):")
    print(f"  {'Bits':>6} {'Levels':>8} {'MSE':>14} {'SNR (dB)':>10} {'Cosine Sim':>12} {'Compression':>12}")
    print(f"  {'-'*64}")

    results = []
    for bits in [2, 3, 4, 8, 16]:
        q, s = quantize_per_channel(tensor, bits, axis=0)
        recon = dequantize_per_channel(q, s, axis=0)
        err = quantization_error(tensor, recon)
        levels = 2 ** bits
        compression = 32.0 / bits

        print(f"  {bits:>6} {levels:>8} {err['mse']:>14.8f} {err['snr_db']:>10.2f} {err['cosine_similarity']:>12.8f} {compression:>11.1f}x")
        results.append({"bits": bits, "levels": levels, "error": err, "compression": compression})

    return results
```

### 第5 步: sensitiv性实验 (Düşünçlilik deneyi)

模拟量化 Transformer'ın farklı bölümleri, hangi bileşenlerin en hassas olduğunu ölçmek için.

```python
def simulate_transformer_layer(input_data, weights, kv_scale=1.0):
    hidden = input_data @ weights["qkv"]
    seq_len = hidden.shape[1]
    d_model = weights["qkv"].shape[1] // 3
    q, k, v = hidden[:, :, :d_model], hidden[:, :, d_model:2*d_model], hidden[:, :, 2*d_model:]

    attn_scores = (q @ k.transpose(0, 2, 1)) / np.sqrt(d_model) * kv_scale
    attn_max = np.max(attn_scores, axis=-1, keepdims=True)
    attn_exp = np.exp(attn_scores - attn_max)
    attn_weights = attn_exp / np.sum(attn_exp, axis=-1, keepdims=True)

    attn_output = attn_weights @ v
    output = attn_output @ weights["out"]
    return output, {"q": q, "k": k, "v": v, "attn_scores": attn_scores,
                    "attn_weights": attn_weights, "attn_output": attn_output}


def sensitivity_experiment(batch_size=2, seq_len=16, d_model=64, num_bits=8):
    np.random.seed(42)
    input_data = np.random.randn(batch_size, seq_len, d_model) * 0.1

    weights = {
        "qkv": np.random.randn(d_model, 3 * d_model) * (2.0 / d_model) ** 0.5,
        "out": np.random.randn(d_model, d_model) * (2.0 / d_model) ** 0.5,
    }

    baseline_output, baseline_internals = simulate_transformer_layer(input_data, weights)

    experiments = {}

    q_qkv, s_qkv = quantize_per_channel(weights["qkv"], num_bits, axis=0)
    q_out, s_out = quantize_per_channel(weights["out"], num_bits, axis=0)
    quantized_weights = {
        "qkv": dequantize_per_channel(q_qkv, s_qkv, axis=0),
        "out": dequantize_per_channel(q_out, s_out, axis=0),
    }
    weight_quant_output, _ = simulate_transformer_layer(input_data, quantized_weights)
    experiments["Weights only"] = quantization_error(baseline_output, weight_quant_output)

    _, fresh_internals = simulate_transformer_layer(input_data, weights)
    q_act, s_act = quantize_per_channel(
        fresh_internals["attn_output"].reshape(-1, d_model), num_bits, axis=0
    )
    quant_attn_out = dequantize_per_channel(q_act, s_act, axis=0).reshape(batch_size, seq_len, d_model)
    act_quant_output = quant_attn_out @ weights["out"]
    experiments["Activations only"] = quantization_error(baseline_output, act_quant_output)

    q_k, s_k = quantize_per_channel(fresh_internals["k"].reshape(-1, d_model), num_bits, axis=0)
    q_v, s_v = quantize_per_channel(fresh_internals["v"].reshape(-1, d_model), num_bits, axis=0)
    quant_k = dequantize_per_channel(q_k, s_k, axis=0).reshape(batch_size, seq_len, d_model)
    quant_v = dequantize_per_channel(q_v, s_v, axis=0).reshape(batch_size, seq_len, d_model)
    attn_scores_kv = (fresh_internals["q"] @ quant_k.transpose(0, 2, 1)) / np.sqrt(d_model)
    attn_max_kv = np.max(attn_scores_kv, axis=-1, keepdims=True)
    attn_exp_kv = np.exp(attn_scores_kv - attn_max_kv)
    attn_weights_kv = attn_exp_kv / np.sum(attn_exp_kv, axis=-1, keepdims=True)
    kv_quant_output = (attn_weights_kv @ quant_v) @ weights["out"]
    experiments["KV cache only"] = quantization_error(baseline_output, kv_quant_output)

    noise_scale = np.std(fresh_internals["attn_scores"]) * 0.05
    noisy_scores = fresh_internals["attn_scores"] + np.random.randn(*fresh_internals["attn_scores"].shape) * noise_scale
    noisy_max = np.max(noisy_scores, axis=-1, keepdims=True)
    noisy_exp = np.exp(noisy_scores - noisy_max)
    noisy_weights = noisy_exp / np.sum(noisy_exp, axis=-1, keepdims=True)
    attn_quant_output = (noisy_weights @ fresh_internals["v"]) @ weights["out"]
    experiments["Attention logits (5% noise)"] = quantization_error(baseline_output, attn_quant_output)

    print(f"\n  Sensitivity Experiment ({num_bits}-bit quantization):")
    print(f"  {'Component':<30} {'MSE':>14} {'SNR (dB)':>10} {'Cosine Sim':>12}")
    print(f"  {'-'*68}")
    for name, err in sorted(experiments.items(), key=lambda x: x[1]["mse"]):
        print(f"  {name:<30} {err['mse']:>14.8f} {err['snr_db']:>10.2f} {err['cosine_similarity']:>12.8f}")

    return experiments
```

### 第 6 步:模拟 GPTQ(Adım 6: Simülasyon GPTQ)

GPTQ Her kez bir sırada ölçüm yaparak, deniz matçının nasıl bir hata olarak paylaşılacağını belirlemesini kullanıyor.

```python
def simulated_gptq(weight_matrix, calibration_inputs, num_bits=4):
    n_in, n_out = weight_matrix.shape
    qmin = -(2 ** (num_bits - 1))
    qmax = 2 ** (num_bits - 1) - 1

    H = np.zeros((n_in, n_in))
    for x in calibration_inputs:
        x = x.reshape(-1, 1) if x.ndim == 1 else x
        for row in range(x.shape[0]):
            xi = x[row].reshape(-1, 1)
            H += xi @ xi.T
    H /= len(calibration_inputs)
    H += np.eye(n_in) * 1e-4

    weight_importance = np.diag(H)

    quantized = np.zeros_like(weight_matrix, dtype=np.int32)
    scales = np.zeros(n_out)
    errors = np.zeros(n_out)

    W = weight_matrix.copy()

    for col in range(n_out):
        w_col = W[:, col]
        abs_max = np.max(np.abs(w_col))
        if abs_max == 0:
            scales[col] = 1.0
            continue
        scale = abs_max / qmax
        scales[col] = scale

        q_col = np.clip(np.round(w_col / scale), qmin, qmax).astype(np.int32)
        quantized[:, col] = q_col

        quant_error = w_col - q_col * scale
        errors[col] = np.sqrt(np.mean(quant_error ** 2))

        if col < n_out - 1:
            importance_weights = weight_importance / (np.max(weight_importance) + 1e-10)
            for next_col in range(col + 1, min(col + 4, n_out)):
                compensation = quant_error * importance_weights * 0.1
                W[:, next_col] += compensation

    return quantized, scales, {"column_errors": errors,
                               "mean_error": float(np.mean(errors)),
                               "max_error": float(np.max(errors))}


def dequantize_gptq(quantized, scales):
    result = np.zeros_like(quantized, dtype=np.float64)
    for col in range(quantized.shape[1]):
        result[:, col] = quantized[:, col] * scales[col]
    return result
```

### 第7 步:模拟 AWQ(Adım 7: AWQ Simülasyon)

AWQ                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

```python
def simulated_awq(weight_matrix, calibration_inputs, num_bits=4, salient_fraction=0.01):
    n_in, n_out = weight_matrix.shape
    qmin = -(2 ** (num_bits - 1))
    qmax = 2 ** (num_bits - 1) - 1

    activation_magnitudes = np.zeros(n_in)
    for x in calibration_inputs:
        if x.ndim == 1:
            activation_magnitudes += np.abs(x)
        else:
            activation_magnitudes += np.mean(np.abs(x), axis=0)
    activation_magnitudes /= len(calibration_inputs)

    n_salient = max(1, int(n_in * salient_fraction))
    salient_indices = np.argsort(activation_magnitudes)[-n_salient:]

    scale_factors = np.ones(n_in)
    for idx in salient_indices:
        col_max = np.max(np.abs(weight_matrix[idx, :]))
        if col_max > 0:
            scale_factors[idx] = min(4.0, 1.0 / (col_max + 1e-8) * np.mean(np.abs(weight_matrix)))

    scaled_weights = weight_matrix * scale_factors.reshape(-1, 1)

    quantized, scales = quantize_per_channel(scaled_weights, num_bits, axis=0)
    dequantized = dequantize_per_channel(quantized, scales, axis=0)

    result = dequantized / scale_factors.reshape(-1, 1)

    err = quantization_error(weight_matrix, result)

    return result, {"salient_indices": salient_indices,
                    "scale_factors": scale_factors[salient_indices],
                    "error": err,
                    "n_salient": n_salient}
```

### 第8 步:完整流水线(Adım 8: Tam boru hattı)

                                                                                                                                                                                                                                                              

```python
def full_quantization_comparison(d_in=256, d_out=512, num_bits=4, n_calibration=32):
    np.random.seed(42)

    weight = np.random.randn(d_in, d_out) * 0.02
    outlier_rows = np.random.choice(d_in, size=5, replace=False)
    weight[outlier_rows] *= 10

    calibration = [np.random.randn(8, d_in) * 0.1 for _ in range(n_calibration)]

    q_naive, s_naive = quantize_symmetric(weight, num_bits)
    recon_naive = dequantize_symmetric(q_naive, s_naive)
    err_naive = quantization_error(weight, recon_naive)

    q_pc, s_pc = quantize_per_channel(weight, num_bits, axis=0)
    recon_pc = dequantize_per_channel(q_pc, s_pc, axis=0)
    err_pc = quantization_error(weight, recon_pc)

    q_gptq, s_gptq, gptq_info = simulated_gptq(weight, calibration, num_bits)
    recon_gptq = dequantize_gptq(q_gptq, s_gptq)
    err_gptq = quantization_error(weight, recon_gptq)

    recon_awq, awq_info = simulated_awq(weight, calibration, num_bits)
    err_awq = awq_info["error"]

    print(f"\n  Full Quantization Comparison ({num_bits}-bit, {d_in}x{d_out} matrix)")
    print(f"  Matrix has {len(outlier_rows)} outlier rows (10x scale)")
    print()
    print(f"  {'Method':<20} {'MSE':>14} {'SNR (dB)':>10} {'Cosine Sim':>12}")
    print(f"  {'-'*58}")
    print(f"  {'Naive per-tensor':<20} {err_naive['mse']:>14.8f} {err_naive['snr_db']:>10.2f} {err_naive['cosine_similarity']:>12.8f}")
    print(f"  {'Per-channel':<20} {err_pc['mse']:>14.8f} {err_pc['snr_db']:>10.2f} {err_pc['cosine_similarity']:>12.8f}")
    print(f"  {'Simulated GPTQ':<20} {err_gptq['mse']:>14.8f} {err_gptq['snr_db']:>10.2f} {err_gptq['cosine_similarity']:>12.8f}")
    print(f"  {'Simulated AWQ':<20} {err_awq['mse']:>14.8f} {err_awq['snr_db']:>10.2f} {err_awq['cosine_similarity']:>12.8f}")

    test_input = np.random.randn(4, d_in) * 0.1
    baseline = test_input @ weight
    output_naive = test_input @ recon_naive
    output_pc = test_input @ recon_pc
    output_gptq = test_input @ recon_gptq
    output_awq = test_input @ recon_awq

    print(f"\n  End-to-End Output Error (matmul with test input):")
    print(f"  {'Method':<20} {'Output MSE':>14} {'Output Cosine':>14}")
    print(f"  {'-'*50}")
    for name, output in [("Naive", output_naive), ("Per-channel", output_pc),
                          ("GPTQ", output_gptq), ("AWQ", output_awq)]:
        out_err = quantization_error(baseline, output)
        print(f"  {name:<20} {out_err['mse']:>14.8f} {out_err['cosine_similarity']:>14.8f}")

    return {"naive": err_naive, "per_channel": err_pc, "gptq": err_gptq, "awq": err_awq}


def memory_calculator(num_params_billions, bits_per_param):
    bytes_per_param = bits_per_param / 8
    total_bytes = num_params_billions * 1e9 * bytes_per_param
    total_gb = total_bytes / (1024 ** 3)
    return total_gb


def print_memory_table():
    print("\n  Memory Requirements by Model and Precision:")
    print(f"  {'Model':<15} {'FP32':>8} {'FP16':>8} {'FP8':>8} {'INT8':>8} {'INT4':>8} {'INT2':>8}")
    print(f"  {'-'*64}")
    for name, params in [("7B", 7), ("13B", 13), ("34B", 34), ("70B", 70), ("405B", 405)]:
        fp32 = memory_calculator(params, 32)
        fp16 = memory_calculator(params, 16)
        fp8 = memory_calculator(params, 8)
        int8 = memory_calculator(params, 8)
        int4 = memory_calculator(params, 4)
        int2 = memory_calculator(params, 2)
        print(f"  {name:<15} {fp32:>7.1f}G {fp16:>7.1f}G {fp8:>7.1f}G {int8:>7.1f}G {int4:>7.1f}G {int2:>7.1f}G")


if __name__ == "__main__":
    np.random.seed(42)

    print("=" * 70)
    print("QUANTIZATION: MAKING MODELS FIT")
    print("=" * 70)

    print("\nSTEP 1: Number Format Comparison")
    print("-" * 50)
    for val in [0.1, 3.14159, -0.00073, 42.5, 0.0000012]:
        display_format_comparison(val)

    print("\n\nSTEP 2: Memory Requirements")
    print("-" * 50)
    print_memory_table()

    print("\n\nSTEP 3: Quantization Methods Comparison")
    print("-" * 50)
    weight_matrix = np.random.randn(128, 256) * 0.02
    weight_matrix[0] *= 15
    weight_matrix[42] *= 8
    compare_quantization_methods(weight_matrix, num_bits=8)
    compare_quantization_methods(weight_matrix, num_bits=4)

    print("\n\nSTEP 4: Bit-Width Sweep")
    print("-" * 50)
    sweep_tensor = np.random.randn(64, 128) * 0.05
    bit_width_sweep(sweep_tensor)

    print("\n\nSTEP 5: Sensitivity Experiment")
    print("-" * 50)
    print("\n  INT8:")
    sensitivity_experiment(num_bits=8)
    print("\n  INT4:")
    sensitivity_experiment(num_bits=4)

    print("\n\nSTEP 6: GPTQ vs AWQ vs Naive (INT4)")
    print("-" * 50)
    full_quantization_comparison(d_in=256, d_out=512, num_bits=4)

    print("\n\nSTEP 7: Distribution Analysis")
    print("-" * 50)
    np.random.seed(0)
    simulated_weights = np.random.randn(1000) * 0.02
    abs_vals = np.abs(simulated_weights)
    pct_in_range = np.mean(abs_vals < 0.1) * 100
    print(f"\n  Simulated weight distribution (1000 params, std=0.02):")
    print(f"  Weights in [-0.1, 0.1]: {pct_in_range:.1f}%")
    print(f"  Weights in [-0.05, 0.05]: {np.mean(abs_vals < 0.05) * 100:.1f}%")
    print(f"  Weights in [-0.01, 0.01]: {np.mean(abs_vals < 0.01) * 100:.1f}%")
    print(f"  Max absolute value: {np.max(abs_vals):.6f}")
    print(f"  Mean absolute value: {np.mean(abs_vals):.6f}")

    histogram = np.histogram(simulated_weights, bins=20)
    print(f"\n  Weight histogram:")
    max_count = max(histogram[0])
    for i in range(len(histogram[0])):
        bar_len = int(histogram[0][i] / max_count * 40)
        lo = histogram[1][i]
        hi = histogram[1][i + 1]
        print(f"  [{lo:>7.4f}, {hi:>7.4f}] {'#' * bar_len} ({histogram[0][i]})")

    print("\n\n" + "=" * 70)
    print("DONE")
    print("=" * 70)
```

## 实际应用(Use It)

### GPTQModel 量化 kullan

```python
# pip install gptqmodel
# from gptqmodel import GPTQConfig, GPTQModel
#
# model_id = "meta-llama/Llama-3.1-8B"
# quant_config = GPTQConfig(bits=4, group_size=128)
#
# model = GPTQModel.load(model_id, quant_config)
# model.quantize(calibration_texts[:128], batch_size=1)
# model.save("llama-8b-gptq-int4")
```

### LLM Kompresörü kullan 量化为 AWQ 格式

```python
# pip install llmcompressor
# from transformers import AutoModelForCausalLM, AutoTokenizer
# from llmcompressor import oneshot
# from llmcompressor.modifiers.quantization import QuantizationModifier
# from llmcompressor.modifiers.transform.awq import AWQModifier
#
# model_id = "meta-llama/Llama-3.1-8B"
# model = AutoModelForCausalLM.from_pretrained(model_id)
# tokenizer = AutoTokenizer.from_pretrained(model_id)
#
# recipe = [
#     AWQModifier(duo_scaling="both"),
#     QuantizationModifier(ignore=["lm_head"], scheme="W4A16_ASYM", targets=["Linear"]),
# ]
# oneshot(
#     model=model,
#     dataset="perfectblend",
#     splits="train[:512]",
#     recipe=recipe,
#     max_seq_length=512,
#     num_calibration_samples=256,
# )
# model.save_pretrained("llama-8b-awq-int4", save_compressed=True)
# tokenizer.save_pretrained("llama-8b-awq-int4")
```

Bu iki yöntemin başlangıçta kullanılan araçları AutoGPTQ ve AutoAWQ  dosyalanmıştır; GPTQModel ve LLM Kompresörü hala bakımdaki sonraki araçlardır.

### 转换为 GGUF(GGUF'a dönüştürülmek)

```bash
# git clone https://github.com/ggml-org/llama.cpp
# cmake -S llama.cpp -B llama.cpp/build && cmake --build llama.cpp/build --config Release
# pip install -r llama.cpp/requirements.txt
# hf download meta-llama/Llama-3.1-8B --local-dir Llama-3.1-8B
# python llama.cpp/convert_hf_to_gguf.py Llama-3.1-8B --outtype f16 --outfile llama-8b-f16.gguf
# llama.cpp/build/bin/llama-quantize llama-8b-f16.gguf llama-8b-q4km.gguf Q4_K_M
# llama.cpp/build/bin/llama-server -m llama-8b-q4km.gguf -c 4096 -ngl 99
```

转换器不提供 K-quant 输出(`--outtype` Kabul et`f32`- Evet.`f16`- Evet.`bf16`- Evet.`q8_0`- Evet.`tq1_0`- Evet.`tq2_0`Ya da`auto`Bu nedenle kullanılması gerekiyor.`llama-quantize`生成 Q4_K_M 文件。

### 部署量化模型服务 (Kvantistik modeller sunuyor)

```python
# pip install vllm
# vllm serve llama-8b-awq-int4 --max-model-len 8192
```

vLLM 原生支持 AWQ 和 GPTQ 模型,并从检查点配置中读取量化方法,因此无需传输 `--quantization`参数── H100 üzerinde FP8 kullanıldığında, ekle `--quantization fp8_per_tensor`, yüklenme sırasında 16 nokta kontrol noktasının ağırlığını ölçmek için kullanılabilir.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-quantization.md`Bu, uygun ölçüm stratejisi için bir karar çerçevesidir. Verilen model büyüklüğü, hedef donanım ve kalite gereksinimleri, hangi biçimleri, yöntemleri ve doğrulama adımlarını kullanmanız gerektiğini size söyler. İçeriği, akış bütçesinin hesaplanması, her bileşenin hassaslığı önerileri, ve vLLM、 llama.cpp ve TensorRT-LLM'nin dağıtım süsü­püsü içerir.

## 练习(Eğitimler)

1. 实现分组量化 (分组量化) ∼ Grup Kvantizasyonu) ∼ her yol bir küçültme faktörünü kullanmıyor, ancak yol içindeki her 128 权重组成一组, her bir küçültme faktörü kullanıyor.

2. 混精度量化器──多层网络的第一层和最后层量化为INT8,中层量化为INT4──与统一INT4 和统一INT8比较端到端输出质量,并测量比较全INT8的内存节省──

3. Kütleci algılama eğitimi, geri dönüş görevlerinin basit iki katlı ağının ön yönüyle yayılmasına eklenmiş sahte ölçüm ve anti-kütlecilik operasyonlarına yöneliktir.

4. 参考 LLM.int8() 构建离群值感知量化器──检测激活幅度超过平均值 6倍通道,使这些通道保持FP16,其余量化为INT8──第五步的变压器层上,使用不同离群值(3 倍、6 倍、10 倍) 测量端到端质量──

5. 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 量化質儀表板── 化儀表圖, 量化質量圖, 化質量差分布── 量化圖,量化質量差分布── 量化圖,量化量化質量差分布── 量化量化量差分布── 量化量化量差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差差

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| FP16 | “半精度（Half Precision）” | 16 位浮点数，5 位指数、10 位尾数，最大值 65,504，标准推理格式 |
| BF16 | “Brain 浮点数” | 16 位浮点数，8 位指数（范围与 FP32 相同）、7 位尾数，由 Google 为训练设计 |
| FP8 | “8 位浮点数” | 两个变体：E4M3（推理，精度更高）与 E5M2（训练，范围更大），H100 原生支持 |
| INT8 | “8 位整数” | 从 -128 到 127 的 256 个等间距值，需要缩放因子从浮点数映射 |
| INT4 | “4 位整数” | 共 16 个等级，需要复杂方法（GPTQ、AWQ）维持质量 |
| 逐通道量化（Per-channel Quantization） | “每行一个缩放因子” | 每个输出通道单独使用缩放因子，而非整个张量共用一个，大幅降低误差 |
| GPTQ | “海森矩阵方法” | 利用二阶信息最小化输出误差的训练后量化，一次处理一层 |
| AWQ | “激活感知” | 量化前缩放显著权重（与较大激活值相乘的权重），以保护它们 |
| GGUF | “llama.cpp 格式” | 含混合精度层的自包含模型文件，为 CPU 和 Apple Silicon 推理优化 |
| 训练后量化（PTQ） | “训练完再量化” | 无需重训，将已训练模型的权重转为低精度；速度快，但极限压缩时受限 |
| 量化感知训练（QAT） | “边训练边量化” | 在前向传播中插入伪量化，使模型学会容忍舍入，在 INT4/INT2 下更好 |
| 校准数据（Calibration Data） | “那 128 个样本” | 用于运行模型并计算激活统计的小型数据集，以设定缩放因子 |
| 缩放因子（Scale Factor） | “乘数” | 在浮点范围与整数范围间转换：`float_val = int_val * scale` |
| 困惑度差值（Perplexity Delta） | “差了多少” | 原模型与量化模型的困惑度差，< 0.5 为优秀，> 2.0 表示有问题 |

## 延伸阅读(Daha Fazla Okumak)

- [Frantar 等，2022：《GPTQ：生成式预训练 Transformer 的精确训练后量化》](https://arxiv.org/abs/2210.17323): Haysen矩阵 tarafından güçlendirilmiş ve büyük dil modelinin INT4'i ölçülü olarak kullanımı sağlanmıştır.
- [Lin 等，2023：《AWQ：用于大语言模型压缩与加速的激活感知权重量化》](https://arxiv.org/abs/2306.00978): Ölçümleme önü, kısaltma ile önemli bir ağırlık koruma, etkisi GPTQ'dan eşit veya daha iyi
- [Dettmers 等，2022：《LLM.int8()：大规模 Transformer 的 8 位矩阵乘法》](https://arxiv.org/abs/2208.07339): FP16'nın karışık hassaslığını INT8'e sahip olmak için, kalitesi kaybı olmayan INT8'yi gerçekleştirmek için
- [Xiao 等，2023：《SmoothQuant：大语言模型精确且高效的训练后量化》](https://arxiv.org/abs/2211.10438)W8A8'yi gerçekleştirmek için: Ölçümleme zorluğu etkin değerden ağırlığa aktarmak
- [Micikevicius 等，2022：《深度学习的 FP8 格式》](https://arxiv.org/abs/2209.05433)NVIDIA、ARM ve Intel  E4M3 ve E5M2 biçimleri tanımlama çalışmaları, bu biçimler bugün H100 orijinal olarak desteklenmiştir
