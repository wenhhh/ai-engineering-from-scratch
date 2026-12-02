# 生产量化(İsmin Kvantisi):AWQ、GPTQ、GGUF K-kvantları、FP8、MXFP4/NVFP4

> 量化 biçimi, hardware, servis motor ve çalışma yüküne bağlı olarak genel bir cevap yoktur. GGUF Q4_K_M veya Q5_K_M 通过 llama.cpp 和 Ollama 主导 CPU 与边缘部署──在 vLLM 上需要同一基础模型承载多个LoRA 时,GPTQ 占优──AWQ 搭配Marlin-AWQ 内核, 7B级模型上达到约741 tok/s,且INT4 Pass@1 最好,是2026年数据中心默认选择──FP8在Hopper、Ada、Blackwell 上仍折方案,接近无损的支持广泛──NVFP4 和MXFP4 是Blackwell 微缩微微微微微分化) 格格,相比,常规进进试验中VQ 配备组──两个数据集团:

**Type:** Learn
**Languages:** Python, TypeScript (标准库，不同格式的显存与吞吐量简化比较)
**Prerequisites:** 阶段 10 · 13（量化基础，Quantization foundations）、阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 6 çeşit üretim miktarlandırma biçimi ve 2026 yılının avantajları.
- 根据硬件(CPU/GPU、Hopper/Blackwell)、引擎(vLLM、TRT-LLM、llama.cpp) 和负载(常规聊天、推理过程、多 LoRA) 选择格式──
- 計算所選式省の权重显存,以及未影響のKV 缓存──
- Bölge akımının ölçümsel modellerin bozulmasına yol açan bir kurumlama verisi tuzağından söz eder.

## 问题背景 (Problem)

量化(quantization) azaltılmış 显存与HBM 带宽消耗,正好满足解码需求──FP16'ın 70B 模型权重为140 GB,量化到INT4(AWQ或GPTQ) 后为35 GB,能装入单块H100并留出KV 缓存空间──这很重要,因为128并发序列、2k 上下文时,只有KV 缓存就有20-30 GB──

Ancak, ölçüm ücretsizdir. Yüksek ölçüm, kaliteyi, özellikle de düşünme sürecinin yoğun görevlerini zarar verecektir.

## 核心概念(Köncept)

### 六种格式 (Altı biçim)

| 格式 | 位数 | 优势场景 | 引擎 |
|--------|------|-----------|---------|
| GGUF Q4_K_M / Q5_K_M | 4-5 | CPU、边缘设备、笔记本 | llama.cpp, Ollama |
| GPTQ | 4-8 | vLLM 上的多 LoRA | vLLM, TGI |
| AWQ | 4 | 数据中心 GPU 生产服务 | vLLM (Marlin-AWQ), TGI |
| FP8 | 8 | Hopper/Ada/Blackwell 数据中心 | vLLM, TRT-LLM, SGLang |
| MXFP4 | 4 | Blackwell 多用户服务 | TRT-LLM |
| NVFP4 | 4 | Blackwell 多用户服务 | TRT-LLM |

### GGUF:CPU 与边缘默认选择(GGUF  CPU/edge öntanımlı)

GGUF aslında dosya biçiminde, ölçümsel olmayan bir çözümle, K-quant 变体 Q2_K、Q3_K_M、Q4_K_M、Q5_K_M、Q6_K、Q8_0 封装在同一容器中中.

VLLM'de bir toplama hızı var: 7B yaklaşık 93 tok/s, çünkü biçim GPU'ya yönelik değildir.

### GPTQ:vLLM 上的多 LoRA(GPTQ  vLLM'de çoklu LORA)

GPTQ, eğitim sonrası ölçüm algoritmasıdır.

Özel avantajı ise GPTQ-Int4 vLLM  destek LoRA 适配器── if basic model on service 10-50 个微调变体,每个作为 LoRA,GPTQ 就是合适路径──截至2026年初,NVFP4 尚不支持 LoRA──

### AWQ:数据中心 GPU 默认选择(AWQ  veri merkezi GPU'sı varsayılan)

激活感知权重化 (Activation-aware Weight Quantization) 激活感知权重化 (Activation-aware Weight Quantization) 激活感知权重化 (Activation-aware Weight Quantization) 激活感知权重化) 激活感知权重化 (Activation-aware Weight Quantization) 激活感知权重化 (Activation-aware Weight Quantization) 激活感知权重化 (Activation-aware Weight Quantization) 激活感知权重化) 激活感知权重化 (Activation-aware Weight Quantization) 激活量化期间保护约1% 最显的权重──量化期间保护约1% 最显的权重── Marlin-AWQ 内核比朴素方案快 10.9倍;7B 约 741 tok/s,在INT4 格式中 Pass@1 最佳──

Yeni GPU  servis seçmeli AWQ, ancak çok fazla LoRA gerekmezse, veya Blackwell FP4 için uyarılmalıdır.

### FP8:可靠的折中方案 ((FP8  güvenilir orta)

8 位浮点,接近无损且支持广泛──Hopper Tensor Core 原生加速 FP8,Blackwell 继承此能力──质量不能妥协的推理过程、医疗、代码生成任务,FP8 是 2026年安全默认选择──显存储省是INT4 的一半,但质量风险低得多──

### MXFP4 / NVFP4:激进的Blackwell 格式(MXFP4 / NVFP4  Blackwell agresif)

微缩放 FP4 为每个权重块设置独立缩放因子──虽然激进,但有黑威尔电芯硬件加速──相比FP8,每词元字节数减半,即阶段 17 · 07 的经济性收益──

Dikkat:
- 2026 yılının başlarında尚无 LoRA 支持──
- 推理 süreci yoğun yükleme oluşur görülebilir kalite düşüşü.
- 必須でモデルに自己評価集検証を図る

### 校准陷(Kalibrasyon tuzağı)

AWQ ve GPTQ 校准数据集 (Calibration dataset), genellikle C4 veya WikiText──代码、医疗、法律等 alanlarda model kullanılırsa, algoritma hangi hakları korumak için yanlış karar verir,HumanEval'ın Pass@1

Düzeltme yöntemleri, kullanım alanındaki veri kalibrasyonudur, genellikle yüzlerce alan örneği yeterlidir.

### KV 缓存陷(KV cache tuzağı)

AWQ'nın ağırlığı 4 bit olarak azaltılacak, ancak KV 缓存独立, FP16/FP8─70B AWQ 模型'ın bütçesine kalmaktadır:

- 权重: yaklaşık 35 GB, 140 GB 量化为 INT4──
- 128 并发 × 2k 上下文的 KV 缓存: yaklaşık 20 GB──
- 激活: Yaklaşık 5 GB
- 総計: 60 GB, H100 80 GB 装装できる

 Modelle quantification sonrası sadece 4 GB  bu basit bir ifade başka 30-50 GB  HBM bütçesi bütünüyle düşünülmelidir

Ayrıca, KV 缓存量化 (FP8 KV veya INT8 KV) bağımsız seçimdir, kendi ağırlığını vardır, dikkat doğruluğuna doğrudan etkiler,并非无代价收益──

### AWQ INT4 için düşünme süreci risklidir.

Düşünce zinciri、 matematik、长上下文代码生成都都会明显受到激进量化影响──AWQ INT4 MATH'de kayıp yaklaşık 3-5 百分点──推理过程密集负载应交付 FP8 veya BF16,并接受显存成本──

### 2026 yıl seçimi tipleri (Yüzetici)

- CPU/边缘服务:GGUF Q4_K_M, doğrudan seçmek
- GPU servis, düzenli sohbet, hiç bir şey yok.
- - GPTQ Marlin ile birlikte.
- 推理过程负载:FP8。
- Blackwell'in veri merkezi ve kalite doğrulanmıştır: NVFP4 + FP8 KV
- 无法确定:每种候选形式运行 1,000 样本评估──

```figure
gpu-memory-breakdown
```

## 实际应用(Use It)

`code/main.py`Farklı model boyutlarına göre, altı biçimdeki belirgin depolama kullanımı (piloz + KV + aktif) ve nispeten yıkım) ile, KV 缓存 yönlendirmesi, piloz ağırlığı sıkıştırma tasarımı ve FP8'nin güvenli seçimi nasıl olduğunu göstermek için kullanılır.

[Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?dtype=fp8&users=64)交互例 gösterdi NVIDIA L4 上的 FP8 表现──权重从15.28 GB 降至8.81 GB,KV 池从24.094 增长至142.369 词元,64 并发用户下实测输出吞吐量从250.85 提升至735.91 词元/秒──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-quantization-picker.md`❖ Hardware, model boyutu, yük tipi ve kalite toleransına göre biçim seçin ve bir kurum/testleme planı oluşturun.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`△70B 模型在 128 并发、2k 上下文下,各格式总HBM是多少?
2. Eğer bir 7B kod modeli varsa, seç biçimi ve teorisi var. Eğer bir kalite toleransı yanlış anlaşıldıysa, geri dönüş yolu nedir?
3. 計算醫學領域模型 AWQ 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校准 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校 校
4. 阅读 Marlin-AWQ 内核论文或发行说明,用三句话解释为何 7B 上 AWQ 达到 741 tok/s,而原始 GPTQ 约 712──
5. WHATS RECOMPORATION AWQ 权重与 FP8 KV 缓存, WHATS RECOMPORATION BF16 KV?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| GGUF | “llama.cpp 格式” | 封装 K-quant 变体的文件格式，CPU/边缘默认 |
| Q4_K_M | “Q4 K M” | 4 位 K-quant 中等方案，生产 GGUF 默认 |
| GPTQ | “按字母读 GPTQ” | 带校准的训练后 INT4，vLLM 中支持 LoRA |
| AWQ | “按字母读 AWQ” | 激活感知 INT4，Marlin 内核，INT4 下最佳 Pass@1 |
| Marlin 内核（Marlin kernels） | “快速 INT4 内核” | Hopper 上的定制 INT4 CUDA 内核，加速 10 倍 |
| FP8 | “八位浮点” | Hopper/Ada/Blackwell 上的安全精度默认值 |
| MXFP4 / NVFP4 | “四位微缩放” | Blackwell 的 4 位浮点，逐块缩放因子 |
| 校准数据集（Calibration dataset） | “校准数据” | 用于选择量化参数的输入文本，必须匹配领域 |
| KV 缓存量化（KV cache quantization） | “KV INT8” | 与权重量化独立，影响注意力准确性 |

## 延伸阅读(Daha Fazla Okumak)

- [VRLA Tech：2026 年 LLM 量化](https://vrlatech.com/llm-quantization-explained-int4-int8-fp8-awq-and-gptq-in-2026/):Kıııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııı
- [Jarvis Labs：vLLM 量化完整指南](https://jarvislabs.ai/blog/vllm-quantization-complete-guide-benchmarks): biçimsel olarak bölünmüş olan toplama sayısı değeri
- [PremAI：2026 年 GGUF、AWQ、GPTQ 与 bitsandbytes 对比](https://blog.premai.io/llm-quantization-guide-gguf-vs-awq-vs-gptq-vs-bitsandbytes-compared-2026/):逐格式选型──
- [vLLM 文档：量化](https://docs.vllm.ai/en/latest/features/quantization/index.html):支持格式和参数──
- [AWQ 论文（arXiv:2306.00978）](https://arxiv.org/abs/2306.00978):原始 AWQ 形式化描述。
- [GPTQ 论文（arXiv:2210.17323）](https://arxiv.org/abs/2210.17323):原始 GPTQ 形式化描述。
