---
id: disaggregated-benchmark-false-success
title: 把失败计作成功的分离式基准测试
card: scenarios
kind: incident
level: 3
roles: [inference-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, design-review]
tags: [disaggregation, benchmark, kv-transfer, retokenized, false-success, router]
minutes: 20
lessons: [phases/17-infrastructure-and-production/22-load-testing-llm-apis]
manuals: [sglang-101#s-prefill-decode-disaggregation, sglang-101#s-sglang-benchmark-serving, sglang-101#s-sgl-model-gateway, vllm-101#s-split-prefill-and-decode]
practice: []
cheatsheet: [async-disaggregated-inference, inference-load-testing]
related: [scenarios/prefix-cache-inflated-benchmark]
updated: 2026-11-03
system:
  version: SGLang 0.5.22 with the mooncake_tcp transfer backend
  model: Qwen/Qwen3-8B
  hardware: two L4s in one node, the second shared with another team
source:
  - manuals/sglang-101/capture/gpu/incidents/l4-pd-mooncake-tcp-queue.txt
  - manuals/sglang-101/capture/gpu/incidents/l4-pd-summary-lines.txt
  - manuals/sglang-101/capture/gpu/out-l4/bench-pd-swap.txt
  - manuals/sglang-101/sections/6-3-prefill-decode-disaggregation.md
---

## Situation

某团队希望避免长提示词阻塞其他用户的流式输出，于是将 `Qwen/Qwen3-8B` 拆分为第一张 L4 上的预填充（prefill）服务和第二张 L4 上的解码（decode）服务，并挂在网关路由器之后。两张显卡之间没有 RDMA，因此 KV 缓存通过 TCP 传输；同时第二张卡上还运行着另一个团队的容器。

团队通过路由器运行固定速率压测扫描。在每秒 8 个请求的固定速率下，汇总报告打印出 240 个请求中 240 个成功、输出吞吐达到每秒 751.85 个词元，超过了他们在同速率下最佳单服务实例的 728.61。汇报幻灯片已经做好，但审阅者再次核对汇总表时在某一行停了下来：平均首字延迟（mean TTFT）为 0.00 ms。

## Evidence

- [启动时的传输后端与两个 KV 缓存池](evidence/two-pools.txt)
- [解码服务等待、传输队列填满以及会话终止的日志](evidence/queue-fills.txt)
- [每秒 8 个请求时的传输失败计数与虚假的基准汇总](evidence/the-summary-that-lied.txt)
- [预填充独占整卡、解码位于共享卡时的扫描汇总行](evidence/sweep-summary-lines.txt)
- [角色互换后的同一组参数扫描结果](evidence/the-swap.txt)

## Questions

1. 阅读两行内存池配置日志。它们体现出怎样的容量不对称，这对跨卡预填充与解码的请求会产生什么影响？
2. 解码端日志显示有 2 个正在运行的请求和 19 个预分配请求。解码服务在等什么，此时预填充侧会积压什么？
3. 会话失败之后，后续每个请求竟然仍被记为成功。路由器怎么会返回没有文本内容的 200，哪两个汇总数字直接暴露了这一假象？
4. 角色互换后的拆分方案在 8 用户以内正常，但从 16 用户开始丢失输出文本。这说明小内存池究竟在哪个环节产生瓶颈？
5. 请写出基准测试套件在打印吞吐量结果之前必须执行的校验规则。
6. 什么时候预填充-解码分离架构才值得承担它引入的新故障模式，保留分离前必须先取得哪项实测数据？

## Walkthrough

先看两个内存池。预填充服务分配了可容纳 24,094 个词元的 KV 缓存，而位于共享卡上的解码服务只分配了 2,925 个词元。请求在大池子上完成预填充后，必须去小池子上腾出解码空间。解码池最多同时容纳约四个当前长度的请求，因此预填充侧刚算完的几乎每个请求都得排队等解码显存。

第二份清单展示了这种等待。解码服务运行着 2 个请求，另有 19 个请求处于预分配并等待显存的状态。预填充侧仍在源源不断地生成 KV 缓存，通往解码侧的 TCP 传输通道随即被填满：日志记下了 4,096 次队列已满拒绝。压测开始约三分钟后，传输会话彻底失败。此后的每次传输都双向失败：预填充无法发送 KV 分片，解码侧也认为预填充实例已经宕机而无法拉取缓存，会话再未恢复。

第三份清单才是最危险的部分。预填充日志记录了 2,902 次传输失败，而基准测试工具在该速率下仍把 240 个请求全部记为成功，并统计出 30,720 个生成词元。有两个数字戳穿了它：重分词（retokenized）词元数为 0，说明客户端根本没有收到任何可统计的文本；平均首字延迟为 0.00 ms，说明连第一个词元都从未到达。路由器为解码从未执行成功的请求返回了 200，而压测客户端把“请求期望的输出长度”直接当成了“实际生成的词元数”。这就是一台什么文本都没吐出的服务如何跑出 751.85 吞吐量的全过程。

汇总行清单表明该拆分方案在各种负载下都会早早失效。在 2 并发用户时，2,048 个生成词元中只有 512 个以文本形式返回；到了 4 并发用户时返回的文本归零，打印吞吐却飙升到 2,516.97。固定速率扫描从每秒 0.5 个请求起就丢失了大部分输出文本。角色互换后（解码独占整卡、预填充放在共享卡），1 到 8 并发用户时每个词元都能正常重分词；但到了 16 用户时 8,192 个词元只有 2,048 个文本返回，到 32 用户时再次归零，而打印吞吐量仍赫然写着 333.41。可见小内存池无论放在哪一侧都会击穿分离架构，只是放在预填充侧时崩溃出现得更晚一些。

## Resolution

在这组显卡配置上，分离架构在高负载下根本没有可采信的实测成绩，团队绝对不能宣称存在性能提升。两侧服务在不对等内存池下发生传输会话失败且未能恢复，而路由器随后将空响应统计成了成功请求。

由此落地三项修复。第一，只要运行中所有请求的首字延迟全为 0，基准测试套件直接判为失败拒收，并在每份汇总报告中把 `Total generated tokens (retokenized)` 并排显示在生成计数旁。第二，预填充-解码分离要求两侧内存池容量都能匹配目标流量，共享卡无法满足这一前提；同时运行期间指标 `sglang:num_transfer_failed_reqs_total` 与 `sglang:num_bootstrap_failed_reqs_total` 必须保持平稳不涨。第三，团队退回单实例部署，专门测量长提示词到达时的词元间延迟（ITL），只有实测证明存在单实例无法隔离的预填充干扰、且网关后的数据并行副本也无法消除时，才重新考虑分离方案。

## Wrong turns

- "分离方案跑出了每秒 751.85 个词元，比单实例还要快。" 重分词后的有效词元数为 0。这个吞吐量统计的是客户端请求的输出长度，而不是服务端真实返回的内容。
- "240 个请求全部成功，说明路由器和两台服务都健康。" 路由器为传输已失败的请求返回了 200。只有重分词计数和首字延迟揭示了响应文本为空。
- "扩大传输队列大小，好让传输通道不再拒收。" 通道塞满是因为解码侧 2,925 词元的内存池同时只能兜住两三个请求。加大队列只是把同样的崩溃延后一点发生。
- "把整张卡让给解码侧，分离就能跑通。" 互换角色后从 16 用户开始丢失文本，到 32 用户全部丢失。小内存池在任何一侧都会击垮分离架构，只是触发阈值不同。
- "先交幻灯片，第五项检查以后再补。" 从零文本输出里算出来的吞吐量不是“来不及校验”，而是彻底的错误结论。准入校验规则必须在制作第一页幻灯片之前就放进测试套件。

## Generalize

由两个服务组成的流水线可能在真实工作完全没执行的情况下于边界层报出成功，因为负责响应客户端的组件并不一定是发生故障的组件。每份基准测试汇总都必须核验真实输出是否存在，而不仅仅是检查请求是否返回成功；任何分离式架构在宣称有效之前，都必须具备单服务基准线以及传输失败计数器的监控。

## Taught in

SGLang 手册在[分离部署章节](../../../manuals/sglang-101/sections/6-3-prefill-decode-disaggregation.md)记录了这两组拆分实验，在[基准测试章节](../../../manuals/sglang-101/sections/5-1-sglang-benchmark-serving.md)与[网关章节](../../../manuals/sglang-101/sections/6-4-sgl-model-gateway.md)分别给出了压测客户端与路由器机制，vLLM 手册在[预填充与解码拆分章节](../../../manuals/vllm-101/sections/6-3-split-prefill-and-decode.md)讨论了相同架构，而[负载测试课程](../../../phases/17-infrastructure-and-production/22-load-testing-llm-apis/docs/en.md)则解释了客户端指标为什么会说谎。
