# 信息来源

> 本手册所依据的各类来源，按权威优先级从高到低排列。

当两处来源发生冲突时，以排名更靠前者为准，对应页面也会明确说明。

## 1. 我们的实测运行 {#s-ref-sources-1-our-runs}

凡标注为实测的数值，均来自我们于 2026-10-17 至 2026-10-22 在一台配备 GB10 GPU 的 NVIDIA DGX Spark 上录制保存的运行记录。[实验说明](#s-ref-lab-notes)列出了全部运行编号、镜像摘要以及计时筛选规则。

## 2. 我们实际运行的 Miles 代码 {#s-ref-sources-2-the-miles-code-we-ran}

页面中提及的每一个参数标志与默认值，均核对自我们运行容器内的 Miles 源码：2026-10-15 的 Miles main 分支。凡页面依赖的核心逻辑，我们还对照 2026-10-20 的 Miles main 分支做过复核。

## 3. Miles 官方文档与发布说明 {#s-ref-sources-3-miles-documentation-and-release-notes}

已成文的预期行为来自 Miles 文档以及 v0.1.0、v0.1.1、v0.1.2 的发布说明。当文档与源码实现不一致时，以源码为准——例如自定义奖励标志的帮助文本展示的是普通同步函数，而实际代码要求使用异步函数。

## 4. Miles 问题追踪（Issue Tracker） {#s-ref-sources-4-the-miles-issue-tracker}

我们未在本地复现的故障排查条目均来自 Miles 问题追踪中的社区报告；每一条都明确标注为社区报告，而非我们的实测结果。

## 5. 论文与技术文章 {#s-ref-sources-5-papers-and-posts}

- Miles v0.1 技术报告，arXiv 2609.08368，2026 年 9 月。
- 《Rollout Routing Replay》，arXiv 2510.11370。
- 《Score Centering Stabilizes Off-policy Reinforcement Learning》，arXiv 2609.20807。
- RadixArk 团队的首篇 Miles 公开文章（2025 年 11 月）与 Miles v0.1 发布文章（2026 年 8 月）。
- slime 代码仓库及其 README，用于追溯项目历史。
- 《Defeating the Training-Inference Mismatch via FP16》，arXiv 2510.26788，2025 年 10 月。
- 《Deterministic Inference across Tensor Parallel Sizes That Eliminates Training-Inference Mismatch》，arXiv 2511.17826，2025 年 11 月。
- 《Jet-RL, on-policy FP8 reinforcement learning》，arXiv 2601.14243，2026 年 1 月。
- 《Scaling Laws for Collapse in Asynchronous GRPO》，arXiv 2607.01083，2026 年 7 月。
- 《Unified FP8 for MoE RL》，Miles 团队及合作者发表于 LMSYS 博客，2025 年 11 月。
- vime 公告，vLLM 团队博客文章，2026 年 6 月。
- SGLang pull request 42408：使用 Miles 在 GB300 上运行 DeepSeek-V4.1，2026 年 10 月。
- SGLang 投机解码（speculative decoding）官方文档。
- SkyRL 量化 rollout 文档，2026 年。
- TRL issue 6789：截断采样带来的重要性采样偏差，2026 年 8 月。

其他团队测得的结果出现在页面中时，均会明确标注团队名称及其使用的硬件型号。

Sources: 见 manual.json。
