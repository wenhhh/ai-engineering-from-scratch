# 推理指标(Inference Metrics):TTFT、TPOT、ITL、有效吞吐量与P99

> TTPT'nin kullanımı için kullanılan 5 gösterge, bunun için geçerli olup olmadığını belirler. TTPT'nin kullanımı için kullanılan 5 gösterge, TTFT'nin kullanımı için kullanılan 5 gösterge, TTFT'nin kullanımı için kullanılan 5 gösterge, TTFT'nin kullanımı için kullanılabilir olup olmadığını belirler. TTFT'nin kullanımı için kullanılan 5 gösterge, TTFT'nin kullanımı için kullanılabilir olup olmadığını belirler. TTFT'nin kullanımı için kullanılan 5 gösterge, TTFT'nin kullanımı için kullanılabilir olup olmadığını belirler. TTFT'nin kullanımı için kullanılan 5 gösterge, TTFT'nin kullanımı için kullanılabilir olup olmadığını belirler. TTFT'nin kullanımı için kullanılan 5 gösterge, TTFT'nin kullanımı için kullanılabilir olup olmadığını belirler. TTFT'in kullanımı için kullanılan 5 gösterge, TTFT'in kullanımı için kullanılabilir olup olmadığını belirler. TTFT'in kullanımı için kullanılan 5 gösterge, TTFT'in kullanımı için kullanılabilir olup olmadığını belirler. TTFT'in kullanımı için kullanılan 5 gösterge, TTFT'in kullanımı için kullanılabilir olup olmadığını belirler. TTFTTFT'in kullanımı için kullanılan 5 gösterilen bir gösterge, TTFTTFT'in kullanımı için kullanılan 5 gösterilen bir gösterge, TTFT'in kullanımı için kullanılan TTFT'in kullanımı için kullanılabilir.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化百分位计算器与有效吞吐量报告器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 精确定义 TTFT、TPOT、ITL、E2E、吞吐量和有效吞吐量, kendi ölçümlerinin bileşenlerini belirleyen
- 解释为何平均值不适合 LLM 服务,以及如何解读 P50/P90/P99──
- 构建多约束 SLO, örneğin TTFT<500 ms 且TPOT<15 ms 且E2E<2 s,并计算有效吞吐量──
- Aynı seferde yürütülen TPOT'de uyumsuz iki temel araç olduğunu belirtmek, nedenini açıklamak.

## 问题背景 (Problem)

 Bizim toplama hacmi saniyede 15.000 词元. 那又怎么? Eğer talebin %40'ı sonuna kadar 2 saniye geç kalırsa, kullanıcı konuşmayı terk etmiş olur.

推理有多延迟维度,各自故障模式不同──预填受计算限制,随提示词长度变化;解码受内存带宽限制,随批次大小变化;排队延迟是运维问题;网络是物理距离问题──你需要分别测量这些指标、计算百分位,还需要一个回答用户是否得到预期结果的综合指标,即有效吞吐量──

## 核心概念(Köncept)

### 首词元延迟(TTFT  ilk simgeye zaman)

`TTFT = queue_time + network_request + prefill_time`

长提示词时预填充占主导──H100 上 Llama-3.3-70B FP8'in 32k提示词,仅预填充需要约800 ms──排队时间反映负载下调行为,网络请求时间是包含 TLS 的传输时间──TTFT 是用户看到任何流式内容前的等待时间──

### 逐输出词元耗时与词元间延迟(TPOT / ITL  token arası gecikme)

Bir miktarda isimler vardır:`TPOT`(Her çıkış sözcüğü tüketimi zaman)`ITL`(词元间延迟)`decode latency per token`Tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfıfı, tıfıfı, tıfıfı, tıfıfı, tıfıfı, tıfıfı, tıfıfı, tıfıfı, tıfıfı, tıfı, tıfıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tıfı, tı, tıfı, tıfı, tı, tıfı, tı, tı, tıfı, tı, tı, tı, tıfı, tı, tı, tı, tı, tı, tı, tı, tı, tı, tı, tı, tı, tı, tı, tı, tı, tı, tı, tı, tı, tı, tı, tı, tı, tı, tı, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t

`TPOT = (decode_forward_time + scheduler_overhead) / tokens_produced`

Aynı Llama-3.3-70B H100  açılan bölük önceden doldurulduğunda, ortalama TPOT yaklaşık 7 ms。不分块时, eğer yakın bir dizi uzun önceden dolduruluyorsa, TPOT 50 ms─de yükselmelidir.

### 端到端延迟(E2E gecikme)

`E2E = TTFT + TPOT * output_tokens + network_response`

长输出(>500 词元) 的 E2E 由 TPOT 主导;长提示词配短输出则由 TTFT 主导──应按输出长度分组报告 E2E──

### 吞吐量(Troughput)

`throughput = total_output_tokens / elapsed_time`

Bu, toplam bir gösterge, grup verimliliğini gösterir, tek bir sağlık durumu belirtmez.

### 有效吞吐量:真正关心的指标(Goodput  gerçekten önemsediğin metrik)

`goodput = fraction of requests meeting (TTFT <= a) AND (TPOT <= b) AND (E2E <= c)`

SLO 包含多项约束──只有全部满足,请求才算合格;有效吞吐量是合格比例──也有论文和仪表盘将其报告为速率:每秒满足全部SLO 请求数;合格比例乘以请求速率即可换计算──高吞吐量配额60% 有效吞吐量是失败,低吞吐量配额99% 有效吞吐量才是目标──

2026 yıl,MLPerf Inference v6.0  Yükleme sonuçları ve AI 平台服务商内部 SLA 跟踪都采用有效吞吐量──

### Neden ortalama değer uygun değil?

LLM 延迟分布右偏──一个解码批次中若有长预填充的相邻序列,可能500个词元 TPOT 约7 ms,20个个个约60 ms──平均 TPOT 9 ms,P99 TPOT 65 ms──用户经常遇到P99,这就是他们离开的原因──

始终报告 P50、P90、P99 三元组──优化用户体验时,应关注 P99──

### 参考数值:2026年 TRT-LLM 上的 Llama-3.1-8B-Instruct(Referans numaraları  Llama-3.1-8B-Instruct on TRT-LLM, 2026)

- Ortalama TTFT:162 ms¬
- Ortalama TPOT: 7.33 ms¬
- 平均 E2E:1,093 ms。
- P99 TPOT:随分块预填配置变化,为 10-25 ms──

Bunlar NVIDIA açık referans noktasıdır, model boyutuna göre gerçekleşir.

### 测量陷( Ölçüm tuzağı)

2026 yılında en sık kullanılan iki temel araç, aynı seferde çalıştırılan TPOT'ye göre farklıdır:

- **NVIDIA GenAI-Perf**ITL 计算排除 TTFT, from第2个词元开始──
- **LLMPerf**: içerir TTFT, from第 1 个词元开始──

假设一个请求 TTFT为500 ms,100 个输出词元的解码总耗时间为700 ms,GenAI-Perf 报告 `ITL = 700/99 = 7.07 ms`,LLMPerf  rapor `ITL = 1200/100 = 12.00 ms`❖ araç seçimi değişim değerini oluşturur.

必須説明ツール,必須公開定義──

### 构建 SLO(SLO'yu oluşturmak)

2026 yılın tüketicilere yönelik 70B 聊天模型, aşağıdaki mantıklı SLO'yu kullanabilirsiniz:

- TTFT P99 <= 800 ms¬
- TPOT P99 <= 25 ms¬
- <300 词元的输出,E2E P99 <= 3 s⋅
- Etkili tüketim hedefi >= 99%

企业 SLO genellikle TTFT'yi 200-400 ms'e kadar sıkı tutarak, E2E'yi genişletmek için, önemli olan, üç göstergeyi ölçmek, etkin bir şekilde toplam değer takip etmek için yeniden kullanmak.

### 如何测量(Ne kadar ölçmek)

- Gerçek akım veya gerçek yapım akım kullanın, örneğin LLMPerf  konfigürasyon`--mean-input-tokens 800 --stddev-input-tokens 300 --mean-output-tokens 150`- Evet.
- 基准运行以峰值并发的2倍为目标──
- 运行 30-50 轮,对合并样本计算百分位──
- 发布时附工具名、版本、模型、硬件、并发和提示词分布──

```figure
throughput-latency
```

## 实际应用(Use It)

`code/main.py`Yapılan işlemler, SLO'yu uygulamak ve etkin bir şekilde üretmek için kullanılan bir işlem olarak, aynı yol üzerinde GenAI-Perf ile LLMPerf'in TPOT  farkını göstermektedir.

[Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?users=1)交互例 NVIDIA L4 上逐输出元耗时的来源を示しています. Bir kez çözümü aşamasında 16.41 GB 权重, 300 GB / s 带宽 altında en az 54.7 ms gerektirir, gerçekte tek aşamasında ise 60.16 ms ⋅

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-slo-goodput-gate.md` İş yükü ve SLO'ya göre, CI/CD'nin kullanılabilecek bir temel programı oluşturmak, etkin bir toplama ve toplama değil, toplama olarak görevlendirme yasaklaması olarak kullanılmalıdır.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`%1 尾延迟尖峰分布── P99 TPOT'nin 30 ms 收紧 to 15 ms'den nasıl değişeceğini
2. 服务商声称Llama 3.3 70B H100 上 15,000 tok/s──相信之前应问哪三个问题?
3. Neden ortalama TPOT yerine P99 TPOT'yi korumak için bir blok önceden doldurulmalı?
4. Çıktırma ve kullanma için kullanılan bir ifade, kullanıcının en iyi algılandığı bir ifade olarak kullanılır.
5. 阅读LLMPerf README 和 GenAI-Perf 文档,找出两工具另外三项定义不同的标志──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 首词元延迟（TTFT） | “第一个词元多久到” | 排队 + 网络 + 预填充，长提示词下由预填充主导 |
| 逐输出词元耗时（TPOT） | “每个输出词元耗时” | 首词元后，受内存带宽限制的逐词元解码成本 |
| 词元间延迟（ITL） | “词元间隔” | 多数工具中等同 TPOT，但并非全部，见 GenAI-Perf |
| 端到端延迟（E2E） | “从开始到结束” | TTFT + TPOT * output_len，再加响应侧网络耗时 |
| 吞吐量（Throughput） | “tok/s” | 集群效率，没有延迟百分位就没有意义 |
| 有效吞吐量（Goodput） | “SLO 达标率” | 同时满足每项 SLO 约束的请求比例 |
| 第 99 百分位（P99） | “尾部” | 每 100 次中 1 次的最差延迟水平，反映用户体验 |
| 多约束 SLO（SLO multi-constraint） | “联合约束” | 三个延迟界限取 AND，任一违反即失败 |
| GenAI-Perf 与 LLMPerf | “工具陷阱” | 两工具对 ITL 是否包含 TTFT 意见不同 |

## 延伸阅读(Daha Fazla Okumak)

- [NVIDIA NIM：LLM 基准指标](https://docs.nvidia.com/nim/benchmarking/llm/latest/metrics.html):TTFT、ITL、TPOT standart tanımı。
- [Anyscale：LLM 服务基准指标](https://docs.anyscale.com/llm/serving/benchmarking/metrics): Alternative definition与测量方案──
- [BentoML：LLM 推理指标](https://bentoml.com/llm/inference-optimization/llm-inference-metrics):真实部署中的测量应用──
- [LLMPerf 基准工具](https://github.com/ray-project/llmperf)Ray'in açık kaynaklı kuruluşuna dayanıyor.
- [GenAI-Perf 基准工具](https://github.com/triton-inference-server/perf_analyzer/blob/main/genai-perf/README.md)NVIDIA'nın temel hazırlık araçları:
- [MLPerf 推理基准](https://mlcommons.org/benchmarks/inference-datacenter/)Endüstri tarafından kabul edilen geçerli toplama miktarına dayanan temel
