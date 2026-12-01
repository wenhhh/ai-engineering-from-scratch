# 推理指标(उपयोग मेट्रिक्स):TTFT、TPOT、ITL、有效吞吐量与P99

> 五项指标决定推理部署是否有效──TTFT是预填充、排队与网络耗时之和──TPOT(经常被报告为ITL,不过不同工具对ITL是否计入首词元存在分歧) 是内存带宽限逐词元解码成本──内存带宽限词元解码成本──端到端延迟为TTFT加上TPOT 乘输出长度──吞吐量是整个集团的每秒汇总词数──但产品真正关心的是有效吞吐量──put:同时满足全部服务等级目标的SLO) 要求比例──好吐量高、有效吐量低,意味着您处理的词元无法及时交换的用户数──2026年TRT-值M 上 L-3.1B-Instructure 参考:TTFT 平均吞吐量为 162 ms,TTFT 平均吞吐量为 7.33 ms,TTFT 平均值为 7.9 ms,TTFT 平均值为 1,09 ms,TTFT 平均值为 1,09 ms,TTFT 平均值为 1,09 ms,TTFT 平均值为 1,90 ms,TTFT 平均值为 1,00 ms,TTFT 平均值为 1,00 ms,TTFT 平均值为 1,00 ms,TTFT 平均值为 1,TTFT 平均值为 1,00 ms;TTFT 平均值为 1,00 ms;TTFTP 平均值为 1,00 ms;TTFTTP 平均值为 1,T;

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化百分位计算器与有效吞吐量报告器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~60 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 精确定义 TTFT、TPOT、ITL、E2E、吞吐量 एवं有效吞吐量, निर्दिष्ट करते हुए प्रत्येक माप के घटक
- 解释为何平均值不适合 LLM 服务,以及如何解读 P50/P90/P99──
- 构建多约束 SLO, उदाहरण के लिए TTFT<500 ms 且TPOT<15 ms 且E2E<2 s,并计算有效吞吐量──
- एक ही समय में चल रहे TPOT में असंगत दो आधारभूत उपकरण,并解释原因──

## 问题背景 (प्रश्न)

 हमारी टोटोटो मात्रा प्रति सेकंड 15,000 शब्द है 那又怎么样? यदि 40% अनुरोध के अंत तक 2 सेकंड से अधिक देरी से, उपयोगकर्ता ने बैठक छोड़ दी है 

推理有多个延迟维度,各自故障模式不同──预填受计算限制,随提示词长度变化;解码受内存带宽限制,随批次大小变化;排列延迟是运维问题;网络是物理距离问题──你需要分别测量这些指标、计算百分位,还需要一个回答用户是否得到预期结果的综合指标,即有效吞吐量──

## 核心概念 (कन्सेप्ट)

### 首词元延迟(TTFT  समय पहले टोकन के लिए)

`TTFT = queue_time + network_request + prefill_time`

长提示词时预填占主导──H100 上 Llama-3.3-70B FP8 का 32k提示词, केवल पूर्व填写需要800 ms──排队时间反映负载下调度行为,网络请求时间是包含 TLS的传输时间──TTFT是用户看到任何流式内容前的等待时间──

### 逐输出词元耗时与词元间延迟(TPOT / ITL  अंतर-टोकन विलंबता)

एक मात्रा में कई नाम हैंः`TPOT`(प्रत्येक आउटपुट शब्द वेंटाई)`ITL`(词元间延迟)`decode latency per token`                                                                                                                                                                                                                                                              

`TPOT = (decode_forward_time + scheduler_overhead) / tokens_produced`

समान Llama-3.3-70B H100  प्रवर्तन के बाद, औसत TPOT  7 ms──不分块时, यदि आसन्न क्रम लंबा पूर्वभरण कर रहा है, TPOT हो सकता है 50 ms──应观察 P99, बजाय औसत मूल्य──

### 端到端延迟(E2E विलंबता)

`E2E = TTFT + TPOT * output_tokens + network_response`

长输出(>500 词元) का E2E द्वारा TPOT 主导;长提示词配短输出则由 TTFT 主导──应按输出长度分组报告 E2E──

### 吞吐量(थ्रूपुट)

`throughput = total_output_tokens / elapsed_time`

यह एक सामान्य संकेतक है, जो समूह की दक्षता का वर्णन करता है, केवल एक अनुरोध स्वास्थ्य स्थिति का वर्णन नहीं करता है।

### 有效吞吐量:真正关心的指标(Goodput  मीट्रिक आप वास्तव में परवाह करते हैं)

`goodput = fraction of requests meeting (TTFT <= a) AND (TPOT <= b) AND (E2E <= c)`

SLO 包含多项约束──只有全部满足,请求才算合格;有效吞吐量是合格比例──也有论文和仪表盘将其报告为速度:每秒满足全部 SLO 请求数;合格比例乘以请求速度即可换计算──高吞吐量配额60% 有效吞吐量是失败,低吞吐量配额99% 有效吞吐量才是目标──

2026 साल,MLPerf इन्फरेंस v6.0  प्रस्तुत परिणाम और AI 平台服务商内部 SLA 跟踪都采用有效吞吐量──

### क्यों औसत मूल्य गलत आंकड़ा है

LLM 延迟分布右偏── एक解码批次中若有长预填充的相邻序列,可能500 个词元 TPOT 约7 ms,20 个词元 TPOT 约60 ms── औसत TPOT 9 ms,P99 TPOT 65 ms── उपयोगकर्ता अक्सर P99 से मिलता है, यही कारण है कि वे छोड़ देते हैं──

始终报告 P50、P90、P99 三元组──优化用户体验时,应关注 P99──

### 参考数值:2026 साल TRT-LLM 上的 Llama-3.1-8B-Instruct(रिफरेंस नंबर  Llama-3.1-8B-Instruct on TRT-LLM, 2026)

- 平均 TTFT:162 ms──
- औसत TPOT:7.33 ms。
- 平均 E2E:1,093 ms。
- P99 TPOT:随分块预填充配置变化,为10-25 ms──

ये NVIDIA के सार्वजनिक संदर्भ बिंदु हैं, मॉडल के आकार के साथ-साथ होंगे।

### 测量陷(माप जाल)

2026 के दौरान एक ही बार में चल रहे TPOT के लिए दो सबसे आम तौर पर इस्तेमाल किए जाने वाले आधारभूत उपकरण अलग-अलग हैंः

- **NVIDIA GenAI-Perf**:ITL 计算排除 TTFT, से第 2 个词元开始──
- **LLMPerf**: समाहित TTFT, से第 1 个词元开始──

假设一个请求 TTFT为500 ms,100 个输出词元的解码总耗时为700 ms,GenAI-Perf 报告 `ITL = 700/99 = 7.07 ms`,LLMPerf  रिपोर्ट `ITL = 1200/100 = 12.00 ms`工具选择会改变数值──

必須説明工具,必須公開定義──

### 构建 SLO(एक SLO का निर्माण)

उपभोक्ताओं के लिए 2026 साल के 70B 聊天模型, निम्नलिखित तर्कसंगत SLO का उपयोग किया जा सकता हैः

- TTFT P99 <= 800 ms。
- TPOT P99 <= 25 ms。
- <300 词元的输出,E2E P99 <= 3 s---
- प्रभावी उपज लक्ष्य >= 99%

企业 SLO आमतौर पर TTFT को 200-400 ms तक tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight tight

### 如何测量(क्यों मापने के लिए)

- वास्तविक प्रवाह या वास्तविक संश्लेषित प्रवाह का उपयोग करें, उदाहरण के लिए LLMPerf  कॉन्फ़िगरेशन `--mean-input-tokens 800 --stddev-input-tokens 300 --mean-output-tokens 150`
- 基准运行以峰值并发的2倍为目标──
- 运行 30-50 轮,对合并样本计算百分位──
- 发布时附工具名、版本、模型、硬件、并发和提示词分布──

```figure
throughput-latency
```

## 实际应用(इसे उपयोग करें)

`code/main.py` सरल प्रभावी संचय गणना मशीन: उत्पन्न संश्लेषण देरी वितरण, लागू SLO, गणना प्रभावी संचय; भी प्रदर्शित एक ही पटरियों पर GenAI-Perf और LLMPerf के TPOT 差异

[Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?users=1)交互 उदाहरण NVIDIA L4 ऊपर से बाहर शब्द व वें खपत समय की उत्पत्ति दिखाया गया है। एक बार एक डिस्कलोड चरण 16.41 GB 权重, 300 GB / s 带宽 के तहत कम से कम 54.7 ms की आवश्यकता होती है, जबकि वास्तविकता में एक चरण 60.16 ms का समय लेता है।

## 交付成果(जहाज यह)

本课产 出 `outputs/skill-slo-goodput-gate.md`. कार्यभार तथा एसएलओ के आधार पर, प्रभावी संचलन के लिए सीआई/सीडी के लिए एक आधारभूत योजना विकसित की जाए, जिसमें नॉन-टोनट्यूशन को तैनात करने के लिए प्रतिबंधित किया जाए

## 练习(अनुশীলन)

1. 运行 `code/main.py`, उत्पादन के साथ 1% 尾延迟尖峰的分布──将P99 TPOT 30 ms 收紧到 15 ms,有效吞吐量如何变化?
2. 服务商声称Llama 3.3 70B H100 上 15,000 tok/s──相信之前应问哪三个问题?
3. औसत टीपीओटी के बजाय पी 99 टीपीओटी को क्यों संरक्षित किया जाए?
4. 语音助手构建消费者 SLO;首词元是被听到,而不是看到── कौन सा सूचक सबसे अधिक उपयोगकर्ता द्वारा महसूस किया जा सकता है?
5. 阅读LLMPerf README 和 GenAI-Perf 文档, ढूंढना दो औजार और तीन अलग अलग परिभाषाएँ

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [NVIDIA NIM：LLM 基准指标](https://docs.nvidia.com/nim/benchmarking/llm/latest/metrics.html):TTFT、ITL、TPOT के मानक परिभाषा
- [Anyscale：LLM 服务基准指标](https://docs.anyscale.com/llm/serving/benchmarking/metrics):替代定义与测量方案──
- [BentoML：LLM 推理指标](https://bentoml.com/llm/inference-optimization/llm-inference-metrics): वास्तविक तैनाती में माप अनुप्रयोग
- [LLMPerf 基准工具](https://github.com/ray-project/llmperf): रे के आधार पर खुला स्रोत आधार
- [GenAI-Perf 基准工具](https://github.com/triton-inference-server/perf_analyzer/blob/main/genai-perf/README.md):NVIDIA का मूलभूत उपकरण
- [MLPerf 推理基准](https://mlcommons.org/benchmarks/inference-datacenter/)उद्योग द्वारा मान्यता प्राप्त प्रभावी संचलन के आधार पर
