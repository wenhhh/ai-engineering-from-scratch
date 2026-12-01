# Miles 的起源与演进

> Miles 于 2025 年 10 月从 slime 复制起步，此后演化出了大量自有特性，因此升级时请务必阅读 Miles 自己的发布说明。

了解 Miles 的渊源，很多设计就会豁然开朗。它最初脱胎于智谱 GLM 团队开发的强化学习框架 slime 的一份代码拷贝，至今仍与 slime 共享着大部分核心架构。

读完本节后，你将能够理清 Miles 与 slime 的渊源关系，以及这层关系在版本升级时意味着什么。

## 先有 slime {#s-where-miles-came-from-slime-first}

slime 诞生于 2025 年 6 月。它将 Megatron 训练器与 SGLang rollout 引擎连接起来，并在两者之间放置了一个用于自定义数据生成的数据缓冲区。GLM 团队从 GLM-4.5 开始，一直使用 slime 对 GLM 系列模型进行强化学习训练。

## 分叉历程 {#s-where-miles-came-from-the-split}

| 日期 | 事件 |
|---|---|
| 2025-10-05 | slime 与 Miles 共享的最后一个提交 |
| 2025-10-09 | Miles 仓库从 slime 提交历史的一份拷贝起步创建 |
| 2025-11-19 | RadixArk 团队发布关于 Miles 的首篇公开文章 |
| 2026-08-18 | Miles v0.1.0 发布 |
| 2026-09-26 | Miles v0.1.1 发布 |
| 2026-10-09 | Miles v0.1.2 与 slime v0.4.0 同日发布 |

RadixArk 是一家依托 SGLang 构建产品的公司，并承诺将持续投入。其首发文章表示，Miles 将重点聚焦新硬件适配、大规模混合专家（MoE）强化学习以及生产环境稳定性，同时也提到大多数新增能力都会回馈给 slime。

## 两者已分化出多大差异 {#s-where-miles-came-from-how-far-they-have-grown-apart}

截至 2026-10-20，Miles 已经拥有约 2,500 个 slime 所没有的提交，而 slime 也有约 1,200 个 Miles 所没有的提交。截至该日期，Miles 独有的特性包括：

- 在 Megatron 和 FSDP 之外引入了第三种训练后端 torchtitan。
- 基于 RDMA 的权重传输，以及一套由所有传输方式共用的统一更新驱动。
- 为智能体多轮交互直接传递词元输入/输出的会话服务器。
- MXFP8、NVFP4 与 INT4 低精度训练配方。
- 多 LoRA（Multi-LoRA）联合训练。
- 实验性 Kubernetes 后端，以及用于测试套件的故障注入器。

slime 同样走出了自己的路线：v0.3.0 新增了专门的智能体模块；v0.4.0 则精简到仅保留同步与全异步两种模式，并为 rollout 数据新增了自研存储层。

## 这对你意味着什么 {#s-where-miles-came-from-what-this-means-for-you}

- **阅读 Miles 的发布说明，而不是 slime 的。** slime 中存在的某个标志在 Miles 中行为可能不同，反之亦然。
- **使用镜像内置的 SGLang。** Miles 运行的是带有 RL 专用钩子的补丁版 SGLang，标准版 SGLang 并不包含全部钩子。
- **固定容器镜像摘要。** Miles 每个发布周期都会合入数百个拉取请求，`latest` 标签一直在移动，因此每次运行都要按[第 6.4 节](#s-pick-an-image)记录其摘要。

```takeaways
- Miles 于 2025 年 10 月从 slime 复制而来，如今两者在诸多特性上已明显分化。
- 务必使用 Miles 镜像内部打包的 SGLang 构建版，不要用标准发行版代替。
- 升级前请阅读 Miles 发布说明，并固定所用镜像的摘要。
```

Sources: 本节参考 Miles 与 slime 仓库及发布说明；Miles 首发公告，2025-11-19；Miles v0.1 公告，2026-08-18；slime README。
