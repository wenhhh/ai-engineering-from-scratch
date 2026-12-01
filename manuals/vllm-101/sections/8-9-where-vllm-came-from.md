# vLLM 的演进历程

> 本节介绍加州大学伯克利分校的起步项目、V0 到 V1 的架构重写，以及项目的社区治理。

你今天安装的 vLLM 其实是沿用同一个名字的第二代引擎。读完本节后，你可以说出这个项目源自何处、为什么要重写引擎，以及如今是谁在主导它的发展方向。

## 源自伯克利的一个核心构想 {#s-where-vllm-came-from-a-berkeley-project-with-one-idea}

vLLM 代码仓库创建于 2023-02-09，诞生于加州大学伯克利分校，最初的提交由 Woosuk Kwon 完成。首个公开版本 v0.1.0 发布于 2023-06-20，并伴随一篇介绍 PagedAttention 的博客文章；同主题论文随后发表于 SOSP 2023。

其核心构想是像操作系统以内存页管理内存那样，将 KV 缓存存放在固定大小的块中。这样一来，单张 GPU 就能同时容纳更多请求，请求之间也能共享缓存块。早期用户包括 LMSYS 团队用于支撑 Chatbot Arena 和 Vicuna 演示服务。

## 第一代引擎的特性演进 {#s-where-vllm-came-from-features-in-the-first-engine}

2023 至 2025 年间，第一代引擎陆续加入了本手册涵盖的绝大多数特性：

| 版本 | 日期 | 新增内容 |
|---|---|---|
| v0.3.0 | 2024-01-31 | 实验性多 LoRA、实验性前缀缓存以及 FP8 KV 缓存 |
| v0.4.0 | 2024-03-30 | 自动前缀缓存，以及早期分块预填充和投机解码 |
| v0.6.0 | 2024-09-04 | 默认配置下吞吐量约为 v0.5.3 的两倍，引入异步输出处理器与可选的多步调度器 |

我们的理解是：每个新特性都被塞进了一个当初并未为其预留空间的旧设计中，导致代码库越来越难以演进。

## 彻底重写 {#s-where-vllm-came-from-the-rewrite}

开发团队随后打造了第二代引擎，命名为 V1。其目标是构建简洁模块化的代码库、将 CPU 开销降至几乎为零，并默认开启各项核心优化。V1 于 2025-01-27 随 v0.7.0 首次提供测试（默认开启 torch.compile），并在 2025-03-18 发布的 v0.8.0 中成为默认引擎；2025-10-02 发布的 v0.11.0 彻底移除了旧版引擎。

第 8 部分其余各节介绍的思想正是源自这次重写：单一词元预算取代了分开的预填充与解码路径；分块预填充和前缀缓存成为默认行为；多进程拆分将调度器隔离到独立进程；此后 Model Runner V2 又重构了此前团队坦言存在设计失误的模型运行器。

## 如今的发布节奏 {#s-where-vllm-came-from-releases-now}

在 v0.11 之前，次版本大约每 1 到 5 个月发布一次；自 2025 年 12 月的 v0.12.0 起，大约每两周就会发布一个新的次版本。截至 2026-10-18，该项目已在 GitHub 上发布了 108 个版本。每次发布都可能修改默认值或移除已弃用标志，因此几个月前的调优配方今天可能已经失效——这正是本手册锁定 0.31.0 版本的原因。

## 项目由谁运作 {#s-where-vllm-came-from-who-runs-it}

vLLM 于 2024 年 7 月进入 LF AI and Data Foundation 孵化流程，并于 2025-05-07 正式成为 PyTorch Foundation 托管项目。目前由 5 位核心维护者和 55 位活跃提交者共同评审代码变更。多家公司向项目投入专职工程师，其中 Red Hat 在 2025 年 1 月收购 Neural Magic 后，也将该团队纳入其中。

高速迭代也带来了社区公开讨论的代价：2026 年 9 月和 10 月的两份 RFC 指出，代码评审速度已跟不上 Pull Request 的涌入速度。一份 RFC 提议增设专门的评审员（Reviewer）角色；另一份则提议要求贡献者在自己的 GPU 上运行评测与基准测试，让每个 PR 都附带实测证据。

```takeaways
- vLLM 于 2023 年诞生于伯克利，核心创新是采用分页式 KV 缓存的 PagedAttention。
- 在 v0.7.0 至 v0.11.0 之间，V1 引擎逐步并最终完全取代了第一代引擎。
- 目前约每两周发布一个次版本，因此务必锁定你测试通过的版本号。
```

Sources: vllm-project/vllm 的 GitHub 发布列表（抓取于 2026-10-22）、vllm-project/vllm 的提交历史（2023-02-09）、vLLM 首发博客《vLLM: Easy, Fast, and Cheap LLM Serving with PagedAttention》（2023-06-20）、PagedAttention 论文《Efficient Memory Management for Large Language Model Serving with PagedAttention》（arXiv 2309.06180，SOSP 2023）、v0.1.0、v0.3.0、v0.4.0、v0.6.0、v0.7.0、v0.8.0、v0.11.0 与 v0.12.0 发行说明、vLLM 博客《vLLM V1: A Major Upgrade to vLLM's Core Architecture》（2025-01-27）、vLLM 博客《vLLM's Open Governance and Performance Roadmap》（2024-07-25）、PyTorch Foundation 公告《PyTorch Foundation Welcomes vLLM as a Hosted Project》（2025-05-07）、Red Hat 新闻稿《Red Hat Completes Acquisition of Neural Magic to Fuel Optimized Generative AI Innovation Across the Hybrid Cloud》（2025-01-13）、vLLM v0.31.0 文档（docs/governance/process.md、docs/governance/committers.md、docs/design/model_runner_v2.md）、vLLM Issues 58253 与 61698。
