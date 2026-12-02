# 硬件专用推理编译(Hardware-Specialized Inference Compilation):Blackwell 上的 FP8 与 NVFP4

> 硬件专用推理编译以可移植性换吞吐量──仅支持 NVIDIA、针对Blackwell 调优的TensorRT-LLM,这是该权衡获得回报的鲜明例──2026 yılının Q1-Q2,SemiAnalysis InferenceX 在Dynamo 编排的GB200 NVL72 上测得:120B 模型每百万词元成本为$0.012，而 H100 + vLLM 为 $0.09/M, ekonomik fark 7 倍──技术将两种浮点格式与两种服务技术叠加组合:FP8 仍是KV 缓存和注意内核的关键,因为它们需要其动态范围;NVFP4 4 微缩,微缩) 处理权重与激活;多词元预测;多词元预测;MTP) 和预充/解码分离再带来 2-3 收益.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化 FP8/NVFP4 显存与成本计算器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 10 · 13（量化，Quantization）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 解释为什么权重使用 NVFP4 时,FP8对KV 缓存和注意仍然关键──
- 計算前沿模型在BF16、FP8、NVFP4 下的HBM 占用,分析节省来自哪里──
- TRT-LLM kullanımı hakkında bilgi almak için Blackwell'in özel fonksiyonu:
- 判断何时值得接受TRT-LLM'in NVIDIA 锁定, Hopper 上 vLLM'in karşılaştırıldığında 7 katlık maliyet farkını elde etmek için.

## 问题背景 (Problem)

2026 yılında tahmin ekonomik ön kenarında sorun  dolar için ne kadar sözcük üretilebilir ── cevap dört katlı seçime bağlıdır:硬件代际: HOPPER H100/H200 veya Blackwell B200/GB200) ✓精度(BF16 → FP8 → NVFP4) ✓ servis motorları(vLLM、SGLang、TRT-LLM), yanı sıra编排方式(普通、分离式、Dynamo) 

Hopper 加 vLLM 上,120B 混合专家(Mixure of Experts,MoE)模型 per million词元约 $0.09；Blackwell 加 TRT-LLM + Dynamo 上，同一模型约 $0.012,便宜 7 倍──差部分来自硬件:Blackwell 单 GPU LLM 吞吐量为 Hopper 的 11-15 倍;部分来自技术:FP4 权重、MTP 草稿、预填充/解码分离,以及用于 MoE 专家通信的 NVLink 5 全互联通信(All-to-all)

Bu avantajlar NVIDIA teknolojisinden başka bir şekilde kopyalanamaz. Bu, taşınabilirlik ve ekonomik değişimlerin ağırlığıdır.

## 核心概念(Köncept)

### Neden FP8  hala KV 缓存的最低精度(Neden FP8 hala KV cache için zemin)

2026 yılının yaygın hatası NVFP4'in tüm yerlere uygulanacağını düşünmekti, aslında böyle değildi. KV 缓存 ihtiyacı FP8, yani 8 位浮点数, çünkü dikkat anahtarı ve değeri hareketli aralığı geniş. KV 量化 FP4'e katastrofik kesinlik kaybına neden olur: dağılımın sonucu kaybedildi, dikkat oranı çöktü. FP8'in göstergesi KV 缓存 gereksinimli aralığı sağladı.

NVFP4 ((2025-2026) ağırlık ve aktivasyon için uygundur. Her ağırlık bloku için küçük küçültme bağımsız küçültme faktörünü sağlar, küçük bloku farklı hareketlilik alanını kapsar, ng miktarı boyunca birleşik küçültme kaybını önler.

典型 Blackwell 配置:

- 权重:NVFP4,4 位微缩放──
- 激活:NVFP4──
- KV 缓存:FP8。
- dikkat:FP32, garanti yumuşaklık  sabitlik 

### TRT-LLM 使用的 Blackwell 专属原语(Blackwell özel ilkeler TRT-LLM kullanır)

- **首日 FP4 权重（Day-0 FP4 weights）**Model servisciler doğrudan yayın FP4 权重,TRT-LLM 无需训练后转换即可载;FP4 不需要 AWQ / GPTQ 步骤。
- **多词元预测（MTP）**Bu, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir de bir deyişle, bir deyişle, bir de bir şekilde, bir deyişle, bir deyişle, bir de, bir deyişle, bir şekilde, bir de, bir deyişle, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, de, de, de, bir de, de, bir de, bir de, de, bir de, de, de, de, de, bir de, de, de, de, bir de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de
- **分离式服务（Disaggregated serving）**Önü doldurma ve çözümü bağımsız GPU 池, NVLink veya InfiniBand yoluyla 传输 KV 缓存,与Dynamo(阶段 17 · 20)理念相同──
- **全互连通信原语（All-to-all communication primitives）**NVLink 5'in MoE 专家通信延迟降至Hopper'ın üçte birinde,TRT-LLM'in MoE 内核为此调优──
- **NVFP4 + MXFP8 微缩放（Microscaling）**Blackwell Tensor Core Hardware hızlandırma ve işlem faktörleri ile

### 应记住的数值 (Hedeflenmesi gereken sayılar)

- HGX B200  TRT-LLM 运行 GPT-OSS-120B: $0.02/M 词元。
- GB200 NVL72 通过 Dynamo 编排 TRT-LLM: $0.012/M 词元。
- H100 + vLLM: yaklaşık 0.09 $ / M 词元。
- 2026 yılının üç ayının TRT-LLM  yeniliği 2.8 katı 吞吐量 getirir.
- Blackwell 单 GPU LLM 吞吐量为Hopper'ın 11-15 倍──
- MLPerf Inference v6.0(2026 yıl 4 月):Blackwell 在每项提交任务中占优──

### FP4 实际付出的质量代价(FP4'in aslında kalitede ne maliyeti var)

NVFP4  çok aktif. Düşünme sürecinin yoğun iş yükünde, örneğin düşünce zinciri, matematik, uzun süre aşağıdaki kod üretimi, FFP4  ağırlıktan kaynaklanan görünür geri dönüşe neden olur.

规则是: NVFP4 权重前, kendi değerlendirme kitlesinde görev kalitesini doğrultmak zorunda

### Neden bu NVIDIA 锁定决策(Neden bu bir NVIDIA-bloka karar)

TRT-LLM C++ + CUDA + 闭源内核, model belirli GPU SKU 编译――支持不 AMD、Intel 或 ARM―― eğer altyapı stratejisi birden fazla tedarikçi gerektiriyorsa, TRT-LLM 服务层就不可行;

### 2026 yıl pratik programı (2026 pratik tarifi)

Yıllık hesaplama sayısı 100 milyon dolarlık bir hesaba ulaştığında, Hopper + vLLM'yi kullanmaya devam et 7-10 倍 kazanç.

### Bölünme bonusu)

阶段 17 · 20 深入介绍 TRT-LLM'nin ayrımlı hizmetleri, yani bağımsız önceden doldurma池 ve çözme池──Blackwell 上收益叠加:FP4 权重 × MTP 加速 × ayrımlı yerleştirme × 缓存感知路由──7 倍数值假设使用这套完整技术──

```figure
pipeline-parallel
```

## 实际应用(Use It)

`code/main.py`計算模型在三套技术上 HBM 占用、内存带宽限时的解码吞吐量和每百万词元美元成本:H100 + BF16 + vLLM、H100 + FP8 + vLLM、B200 + NVFP4/FP8 + TRT-LLM──运行它,查看叠加效应及每项变化对差距的贡献──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-trtllm-blackwell-advisor.md` Yük ölçüsüne ve yıllık sözcük miktarına göre, Blackwell + TRT-LLM'in NVIDIA'yı kabul etmeye değer olup olmadığını belirleyin.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py` H100 BF16、H100 FP8、B200 NVFP4/FP8'in %30'u aktif parametreler için %20'lik MoE'yi hesaplayın.
2. 客户每年在H100 + vLLM 上花$M$S. 假设经济性相差 7倍,为12个月内摊销TRT-LLM 迁移成本,Blackwell GPU 块多少块的购买需要达到亏平衡?
3. NVFP4  Vücut değişiminden sonra, MATH 准确率下降3 个百分点──给出两条恢复路径:质量优先保留FP8 权重,成本优先领域内数据校准──
4. MLPerf v6.0'u okuyun. Blackwell'in hangi görevi?
5. 計算 405B 模型在 NVFP4 权重、FP8 KV 缓存、128k 上下文下需要的HBM──单个 GB200 NVL72 节点能否容纳?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| FP8 | “八位浮点” | 8 位浮点，因动态范围用于 KV 缓存和注意力 |
| NVFP4 | “四位微缩放” | NVIDIA 的 4 位微缩放浮点格式，用于 Blackwell 权重和激活 |
| MXFP8 | “MX 八位” | 微缩放 FP8 变体，由 Blackwell Tensor Core 硬件加速 |
| 首日 FP4（Day-0 FP4） | “直接交付 FP4 权重” | 模型服务商发布的权重已是 FP4，无训练后转换 |
| 多词元预测（MTP） | “一次预测多个词元” | TRT-LLM 集成的推测解码草稿（阶段 17 · 05） |
| 分离式服务（Disaggregated serving） | “拆开预填充与解码” | 两者使用独立 GPU 池，通过 NVLink/IB 传输 KV |
| 全互连通信（All-to-all） | “MoE 专家通信” | 将词元路由到专家 GPU 的通信模式，NVLink 5 延迟降至三分之一 |
| InferenceX | “SemiAnalysis 推理基准” | 2026 年行业认可的单词元成本基准 |

## 延伸阅读(Daha Fazla Okumak)

- [NVIDIA：Blackwell Ultra MLPerf Inference v6.0](https://developer.nvidia.com/blog/nvidia-blackwell-ultra-sets-new-inference-records-in-mlperf-debut/):2026 yıl 4 月 MLPerf 结果──
- [NVIDIA：Blackwell 上的 MoE 推理](https://developer.nvidia.com/blog/delivering-massive-performance-leaps-for-mixture-of-experts-inference-on-nvidia-blackwell/)NVLink 5 - MoE 内核と 全互连通信
- [TensorRT-LLM 概览](https://nvidia.github.io/TensorRT-LLM/overview.html): resmi motorlar arşivı
- [NVIDIA：Dynamo 简介](https://developer.nvidia.com/blog/introducing-nvidia-dynamo-a-low-latency-distributed-inference-framework-for-scaling-reasoning-ai-models/):TRT-LLM üst katı ayrılıksız düzenleme
- [MLPerf 推理基准](https://mlcommons.org/benchmarks/inference-datacenter/): Blackwell Numeral Değerleri için bir temel kitle yayınlamak
