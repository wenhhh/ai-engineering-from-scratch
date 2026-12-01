# 负载测试:为什么k6 和虫会误导你(负载测试

> 传统负载测试工具并不是为流式响应、可变输出长度、词元级指标或GPU 和设计的──大多数团队会遇到两个陷──GL陷:在Python GIL 下执行分词,高并发时与请求生成争端;分词积压升高报告的词元间延迟,瓶其实是客户端,不是服务端──提示词单一化陷:循环使用相同的提示词,只测试词元分布中的一个点;真实流量长度和合情况不同──MPerf 用`--mean-input-tokens`其他`--stddev-input-tokens`解决这个问题──2026年的工具选择如下:LLM 专用工具 GenAI-Perf、LLMPerf、LLM-Locust、指导**k6 v2026.1.0**其他**k6 Operator 1.0 GA（2025 年 9 月）**支持流式响应,通过TestRun/PrivateLoadZone CRD实现Kubernetes原生分布式测试,最适合CI/CD 门禁;Vegeta 是 Go实现恒定速率和测试工具;Locust 2.43.3 只有搭配LLM-Locust 扩展才适合流式测试――负载模式包括稳态、爬升、尖峰(测试自动扩展) 和浸泡检测(内存泄漏)

**Type:** Build
**Languages:** Python, TypeScript（标准库，简化的真实提示词生成器与延迟采集器）
**Prerequisites:** 阶段 17 · 08（推理指标），阶段 17 · 03（GPU 自动扩缩）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 解释两种让通用负载工具误报 LLM API 性能的反模式:GIL 陷和提示词单一化陷──
- 按目标选择工具:LLMPerf 用于基准运行,k6 加流式扩展用于CI 门禁,guidellm 用于大规模合成测试,GenAI-Perf 用于NVIDIA 参考测试――
- 设计四种负载模式:稳态,爬升,尖峰,浸泡,并指出各自能发现的失效模式.
- 使用输入词元数量的平均值与标准差,而不是固定长度,构建真实提示词分布.

## 问题问题问题

您使用了500个并发用户下测试 LLM端点,服务住了,于是发布了.

发生了两件事――首先,k6发送了500个相同提示词,请求合并和前缓存让你看起来处理了500个并发解码,实际上只处理一个――第二,k6不会按照用户感知流式输出方式跟踪词元间延迟;它看到的是一个HTTP连接,而不是不同间隔到达的500个词元――

士学位负载测试是一项独立的工程实践.

## 概念:概念

### ,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,

报告的词元间延迟包含客户端分词积压――你以为服务端慢,实际上慢的是测试框架――

修复方式:使用LLM-Locust 扩展将分词移至独立进程,或使用编译型语言测试框架,例如 k6,或使用tokenizers.rs的LLMPerf。

### 提示词单一化陷 (即时-统一陷)

所有已知负载测试工具都允许配置一个提示词――在循环的测试中,每次发送完全相同的提示词――服务端每次看到相同的提示词――,前缓存命运率接近100%,吞吐量看起来很好――

修复方式:从提示词分布抽样――LLMPerf 使用 `--mean-input-tokens 500 --stddev-input-tokens 150`让长度和内容都多样化.

### 四种负载模式 (四种负载模式)

1. **稳态（steady-state）**恒定RPS运行3060分钟,发现基准性能退化.
2. **爬升（ramp）**升到目标,发现容量转折点和预热异常.
3. **尖峰（spike）**                                                                                                                                                                                                                                                              
4. **浸泡（soak）**                                                                                                                                                                                                                                                              

### 2026 年工具选型(2026 年工具映射)

**LLMPerf**(Anyscale):使用Python,但分词由Rust支──支持提示词平均值与标准差、流式响应,是性能测试的最佳默认选择──

**NVIDIA GenAI-Perf**参考工具,使用Triton 客户端,指标覆盖全面. 注意其ITL不包含TTFT,而LLMPerf的包含.

**LLM-Locust**修复 GIL 陷的虫 扩展,提供熟悉的虫DSL 和流式指标──

**guidellm**用于大规模合成基准测试.

**k6 v2026.1.0**其他**k6 Operator 1.0 GA（2025 年 9 月）**其他:
- 没有GIL,并增加流式感知标志.
- k6 运营商 使用 TestRun / PrivateLoadZone CRD,提供 Kubernetes 原生分布式测试──
- 最适合的CI/CD 门禁和SLA 测试.

**Vegeta**通过:使用Go比 k6 更简单,执行恒定速率HTTP 和测试――不感知LLM 语义,但适合网关和限流测试――

**原版 Locust 2.43.3**只有可以搭配LLM-Locust 扩展使用.

### 关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭关闭

在公关上运行 k6:

- 每组按基准 RPS 运行 3050次代。
- 门禁:P50/P95 TTFT、5xx <5%、TPOT 低于值──
- 违规时让构建失败.

### 真实提示词分布 (真实提示词分布)

如果有真实流量样本,就以其构建分布;否则使用公开分布,例如聊天用 ShareGPT 提示词、代码用 HumanEval──将平均值与标准差传给LLMPerf──必避免循环发送单个提示词──

### 应记住的数字 (你应该记住的数字)

- 运营商 1.0 GA:2025 年 9 月。
- 支持流式感知指标.
- 典型的 LLMPerf 运行:并发 X 下执行1001000个请求
- 典型的CI 门禁:每一个公关运行3050次代。
- 升,峰,浸泡.

```figure
load-pattern-waves
```

## 动手使用(使用它)

`code/main.py`模拟使用真实提示词分布的负载测试,测量有效的TPOT,并展示单一提示词陷──

## 交付成果(发送它)

本课产出发 `outputs/skill-load-test-plan.md`△根据工作负载和SLA 选择工具,设计四种负载模式.

## 练习(练习)

1. 运行`code/main.py`△与单一分布和真实分布相比,差距在哪里?
2. 编写用于CI 门禁的 k6 脚本:100 并发下 TTFT P95 <800ms,运行 5 分钟.
3. 浸泡测试显示内存每小时增长50MB.列出了三种原因,以及区分它们所需的观测手段.
4. 升至100PS. 如果已配置卡宾特+VLLM生产堆 (阶段17 · 03 + 18) 预期恢复时间是多少?
5. 同一服务器上,GenAI-Perf 报告TPOT=6ms,LLMPerf 报告TPOT=11ms──解释原因──

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| LLMPerf | “LLM 测试框架” | Anyscale 基准工具，支持流式响应 |
| GenAI-Perf | “NVIDIA 工具” | NVIDIA 参考测试框架 |
| LLM-Locust | “LLM 版 Locust” | 修复 GIL 陷阱的 Locust 扩展 |
| guidellm | “合成基准” | 大规模合成测试工具 |
| k6 Operator | “K8s k6” | 基于 CRD 的分布式 k6 |
| GIL 陷阱（GIL trap） | “Python 客户端开销” | 分词积压抬高报告延迟 |
| 提示词单一化陷阱（Prompt-uniformity trap） | “单提示词假象” | 相同提示词循环命中缓存，抬高吞吐量 |
| 稳态（Steady-state） | “恒定负载” | 保持固定 RPS，运行 N 分钟 |
| 爬升（Ramp） | “线性增加” | 在指定时间内从 0 增加到目标 |
| 尖峰（Spike） | “突发测试” | 突然增加数倍，然后恢复 |
| 浸泡（Soak） | “长时间测试” | 运行数小时以检测泄漏 |

## 延伸阅读(进一步阅读)

- [TianPan：LLM 应用负载测试](https://tianpan.co/blog/2026-03-19-load-testing-llm-applications)
- [PremAI：2026 年 LLM 负载测试](https://blog.premai.io/load-testing-llms-tools-metrics-realistic-traffic-simulation-2026/)
- [NVIDIA NIM：LLM 推理基准测试简介](https://docs.nvidia.com/nim/large-language-models/1.0.0/benchmarking.html)
- [TrueFoundry：LLM-Locust](https://www.truefoundry.com/blog/llm-locust-a-tool-for-benchmarking-llm-performance)
- [LLMPerf 仓库](https://github.com/ray-project/llmperf)
- [k6 Operator 仓库](https://github.com/grafana/k6-operator)
