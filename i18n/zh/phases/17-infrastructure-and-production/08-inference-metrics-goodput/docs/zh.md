# 推理指标(推理指标):TTFT、TPOT、ITL、有效吞吐量与P99

> 五个指标决定推理部署是否有效.TTFT是预填,排队与网络耗时之和.TPOT(经常被报告为ITL,尽管不同工具对ITL是否计入首词元存在分歧) 是内存带宽限量词元解码成本.端到端延迟为TTFT加上TPOT 乘输出长度.吞吐量是整个集群每秒吞吐量的词数量.但是产品真正关心的是有效吞吐量.同时满足所有服务等级目标.SLO) 的请求比例.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化百分位计算器与有效吞吐量报告器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~60 分钟

## 学习目标 (学习目标)

- 精确义 TTFT、TPOT、ITL、E2E、吞吐量和有效吞吐量,指明各自测量的组成部分──
- 解释为何平均值不适合 LLM 服务以及如何解读P50/P90/P99──
- 构建多约束SLO,例如TTFT<500 ms 且TPOT<15 ms 且E2E<2 s,并计算有效吞吐量──
- 解释原因:

## 问题背景问题

我们的吞吐量是每秒 15,000 词元. 如果 40% 的请求端到端延迟超过 2 秒,用户已经放弃了会话.

推理有多个延迟维度,各自故障模式不同.预填充受计算限制,随提示词长度变化;解码受内存带宽限制,随批次大小变化;排列延迟是运维问题;网络是物理距离问题.你需要分别测量这些指标,计算百分点,还需要一个回答用户是否得到预期结果的综合指标,即有效吞吐量.

## 核心概念 (概念)

### 首词元延迟(TTFT 时间到第一个代币)

`TTFT = queue_time + network_request + prefill_time`

长提示词时预填占主导──H100 上 Llama-3.3-70B FP8 的 32k提示词,仅预填需要800 ms──排队时间反映负载下调行为,网络请求时间是包含TLS的传输时间──TTFT是用户看到任何流式内容前的等待时间──

### 逐输出词元耗时与词元间延迟 (TPOT / ITL 互代币延迟)

一量有多个名称:`TPOT`(每个输出词元耗时)`ITL`现在,我已经知道了.`decode latency per token`都指相同量,即首词元后相邻流式词元的时间间隔.

`TPOT = (decode_forward_time + scheduler_overhead) / tokens_produced`

同一Llama-3.3-70B H100 启用分块预填充后,平均TPOT约7 ms──不分块时,如果相邻序列长预填充,TPOT可能冲到50 ms──应观察P99,而不是平均值──

### 端到端延迟 (E2E延迟)

`E2E = TTFT + TPOT * output_tokens + network_response`

长输出(>500 词元) 的E2E由TPOT 主导;长提示词配短输出则由TTFT 主导──应按输出长度分组报告E2E──

### 吞吐量 (通过输出)

`throughput = total_output_tokens / elapsed_time`

汇总指标说明集团效率,不说明单单要求健康状况.

### 有效吞吐量:真正关心的指标(好运你真正关心的指标)

`goodput = fraction of requests meeting (TTFT <= a) AND (TPOT <= b) AND (E2E <= c)`

只有全部满足,请求才算合格;有效吞吐量是合格比例;也有论文和仪表盘将其报告为速度:每秒满足全部SLO的请求数;使用合格比例乘以请求速度即可换计算.

根据"MF"的规定,该协议的实施率将会达到1.6%.

### 为什么平均值不合适 (为什么平均值是错误的统计数据)

延迟分布右偏──一个解码批次中若有长预填充的相邻序列,可能500个词元 TPOT 约7 ms,20个词约60 ms──平均 TPOT是9 ms,P99 TPOT是65 ms──用户经常遇到P99,这就是他们离开的原因──

始终报告 P50、P90、P99 三元组──优化用户体验时,应关注 P99──

### 参考数值:2026年 TRT-LLM 上的Llama-3.1-8B-说明(参考数字  Llama-3.1-8B-说明 TRT-LLM, 2026)

- 平均TTFT:162 ms──
- 平均TPOT:7.33 ms──
- 平均E2E:1,093 ms──
- 随分块预填充配置变化,为10-25ms──

这些是NVIDIA公开的参考点,会随模型规模而变.

### 测量陷 (测量陷)

2026年最常用的两种基准工具,与同一次运行的TPOT 计算不同:

- **NVIDIA GenAI-Perf** ITL 计算排除 TTFT,从第2个词元开始.
- **LLMPerf**包含TTFT,从第1个词元开始.

假设一个请求的TTFT为500 ms,100 个输出词元的解码总耗时为700 ms,GenAI-Perf 报告 `ITL = 700/99 = 7.07 ms`报告`ITL = 1200/100 = 12.00 ms`△工具选择会改变数值──

必须说明工具,必须公开定义.

### 构建SLO(构建SLO)

面向消费者2026年70B 聊天模型,可以采用以下合理的SLO:

- 光电 (TTFT P99 <= 800 ms;;
- 光电 (TPOT P99) <= 25 ms。
- 对于 <300 词元的输出,E2E P99 <= 3 s──
- 有效吞吐量目标 >= 99%

企业SLO通常紧紧TTFT到200-400ms,放宽E2E──重点是写清要求,测量三项指标,再利用有效吞吐量作为综合值跟踪──

### 如何测量 (如何测量)

- 使用真实流量或真实合成流量,例如LLMPerf配置`--mean-input-tokens 800 --stddev-input-tokens 300 --mean-output-tokens 150`,我知道.
- 基准运行达到峰值并发的目标两倍.
- 运行30-50轮,对合并样本计算百分位.
- 发布时附工具名,版本,模型,硬件,并发和提示词分布.

```figure
throughput-latency
```

## 实际应用 (使用它)

`code/main.py`是简化有效吞吐量计算器:生成合成延迟分布,应用SLO,计算有效吞吐量;还显示相同轨迹上 GenAI-Perf与LLMPerf的TPOT差异.

[Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?users=1)交互示例显示NVIDIA L4 上逐输出词元耗时的来源.一次解码步骤读取16.41GB权重,在300GB/s带宽下至少需要54.7ms,而实测单步骤耗时为60.16ms.

## 交付成果(发送它)

本课产出发 `outputs/skill-slo-goodput-gate.md`△根据工作负载和SLO,制定可用于CI/CD的基准方案,以有效吞吐量而不是吞吐量作为部署禁令.

## 练习(练习)

1. 运行`code/main.py`产量带 1% 尾延迟尖峰的分布.将P99 TPOT从30 ms 紧缩到15 ms,有效吞吐量如何变化?
2. 服务商声称Llama 3.3 70B H100 上 15,000 个话/秒──相信之前应问哪三个问题?
3. 为什么分块预填充保护P99TPOT而不是平均TPOT?
4. 为语音助手构建消费者SLO;首词元是被听到的,而不是看到的.
5. 阅读LLMPerf README 和 GenAI-Perf 文档,找出两种工具另外三项定义不同的标志.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [NVIDIA NIM：LLM 基准指标](https://docs.nvidia.com/nim/benchmarking/llm/latest/metrics.html)标准定义:TTFT、ITL、TPOT
- [Anyscale：LLM 服务基准指标](https://docs.anyscale.com/llm/serving/benchmarking/metrics)替代定义与测量方案
- [BentoML：LLM 推理指标](https://bentoml.com/llm/inference-optimization/llm-inference-metrics)实际部署中的测量应用.
- [LLMPerf 基准工具](https://github.com/ray-project/llmperf)基于雷的开源基准.
- [GenAI-Perf 基准工具](https://github.com/triton-inference-server/perf_analyzer/blob/main/genai-perf/README.md)据了解,
- [MLPerf 推理基准](https://mlcommons.org/benchmarks/inference-datacenter/)基于有效吞吐量的基础:
