# 服务长上下文与混合架构模型

> 长上下文和混合架构模型都会改变 vLLM 计算显存的方式，两者也都会因为错误信息没有明说的原因在启动阶段报错退出。

你需要支持比默认值更长的上下文，或者你要部署同时包含注意力层与滑动窗口（sliding-window）或状态空间（state-space）层的混合模型。学完本节后，你将能够有意识地设置最大上下文长度，并看懂缓存如何管理各类不同结构层。

编写本手册时我们没有实测长上下文或混合架构模型。本节内容基于 vLLM 0.31.0 官方文档、源码及版本发布说明整理。

## 有意识地设置最大长度 {#s-serve-long-contexts-and-hybrid-models-set-the-maximum-length-on-purpose}

如果不手动传入 `--max-model-len`，vLLM 会直接采用模型配置文件里的默认最大长度。对于 `Qwen/Qwen3-8B`，这个数字是 40,960 个 token；按每 token 144 KiB 计算，单条占满该长度的请求就需要 5.6 GiB KV cache。在一张 24 GB 显存的卡上，扣除 16.4 GB 模型权重后留下的空间可能连一条这样的请求都放不下，启动就会直接失败。

请将 `--max-model-len` 设为业务中最长“提示词 + 回答”的总长度。它不会改变 KV 缓冲池的物理总大小，但能防止单条超长请求把整个池子占满的假定卡死启动检查，从而顺利通过启动校验。

## 升级后核对推导出的上下文长度 {#s-serve-long-contexts-and-hybrid-models-check-the-length-after-an-upgrade}

部分模型借助 YaRN 等缩放方法扩展上下文窗口。在 0.30.0 版本中，vLLM 调整了 YaRN 处理逻辑，使之与 Hugging Face Transformers 库保持一致。对于某些模型，vLLM 根据配置推导出来的默认最大长度因此变短了；发布说明中提到有模型从 131,072 个 token 降到了 32,768 个 token。

每次升级 vLLM 后，都检查一遍启动日志里推导出的最大长度。如果发现数值变了，请手动设置 `--max-model-len`，或确认模型是否依然支持更长的上下文。

## 了解混合模型如何使用缓存 {#s-serve-long-contexts-and-hybrid-models-know-how-a-hybrid-model-uses-the-cache}

混合架构模型不止一种类型的层。vLLM 会为每种类型的层分别划出独立的 KV cache 分组（group），各组规则如下表所示：

| 层类型 | 缓存保留内容 | 前缀缓存什么时候算命中 |
|---|---|---|
| 全注意力（Full attention） | 每个 token 的键和值 | 该前缀的每一个块都还留在缓存中 |
| 滑动窗口（Sliding window） | 最近一个窗口内 token 的键和值 | 该最新窗口内的所有块都还留在缓存中 |
| 状态空间（State space，如 Mamba） | 每条请求只保留一个状态，而非按 token 保留 | 提示词的对应位置必须恰好存有已保存状态，且不同版本的保存规则有所变化 |

这种分组设计让同一个显存池能统一服务多种层类型。同时它也意味着：用完全相同的提示词去测，混合模型的前缀缓存命中率也会与纯全注意力模型不同。

## 避开已移除或已重命名的标志 {#s-serve-long-contexts-and-hybrid-models-avoid-the-removed-and-renamed-flags}

混合模型的相关支持迭代很快。从 0.29 到 0.32 之间的三处变更尤其需要注意：

- Mamba 缓存的 `all` 模式在 0.30 中已被弃用（当时开启它会让 vLLM 退回旧版模型运行器），并在 0.32 中彻底移除。
- 0.31 版本将 `--enable-mamba-fine-grained-prefix-cache` 重命名为 `--enable-mamba-shared-prefix-checkpoint`。
- 移除 `all` 模式后，一条尚在开启状态的 Issue 报告称 `--mamba-block-size` 实际上不再产生任何效果。

如果升级后发现混合模型启动变慢或显存占用升高，先排查这几个标志。可以用 `--disable-hybrid-kv-cache-manager` 关闭分组管理，借此验证问题是否出在分组管理器上。

## 检查配置是否就绪 {#s-serve-long-contexts-and-hybrid-models-check-the-setup}

启动服务器并查看缓冲池日志行，它会打印出你所设置最大长度下的最大并发数：

```bash
grep "GPU KV cache size" server.log
```

只有启动成功时才会打印这一行。如果因 KV cache 放不下单条最大长度请求而报错退出，请逐步下调 `--max-model-len`，直到缓冲池日志行顺利打印出来，然后对照日志给出的最大并发数与你的预期峰值用户数。

```takeaways
- 将最大模型长度设为业务中最长请求的实际长度，而不是模型理论极限。
- 每次升级版本后，重新核对日志推导出的默认上下文长度。
- 做好混合模型前缀缓存命中率与常规模型不同的心理准备，并在自己的提示词上实测。
```

Sources: vLLM v0.31.0 官方文档 (docs/design/hybrid_kv_cache_manager.md, docs/configuration/optimization.md), vLLM v0.31.0 源码 (vllm/config/scheduler.py, vllm/config/cache.py), v0.30.0 / v0.31.0 / v0.32.0 发布说明, vLLM issue 60838, Qwen/Qwen3-8B 模型配置.
