# 块池如何管理 KV 显存

> 本节解释基于哈希索引的 KV 块、缓存淘汰机制，以及面向混合模型的 KV 分组。

vLLM 最初源于一篇围绕单一核心思想的论文：像操作系统用内存页管理物理内存一样，将 KV 缓存切分为固定大小的块来管理。读完本节后，你可以讲清楚 vLLM 如何在遇到重复前缀时重新找到对应的块，也能判断哪一块会最先被淘汰。

## 使用块而非为每条请求分配整块缓冲区 {#s-how-the-block-pool-manages-kv-memory-blocks-not-one-buffer-for-each-request}

启动时，vLLM 会将 KV 缓存划分为每块 16 个词元的块，并统一保存在同一个块池（Block pool）中。请求随着序列增长每次按需申请一个块，这些块在物理显存中并不需要连续存放，而是由一张小型块表（Block table）把请求内的词元位置映射到物理块编号。

这消除了“为每条请求预分配整块缓冲区”带来的两类浪费：既不会为请求永远用不到的最大长度预先闲置显存，也不会因请求长短不一而在彼此之间留下显存碎片空洞。原始论文将这一技术命名为 PagedAttention。

## 再次命中重复前缀 {#s-how-the-block-pool-manages-kv-memory-finding-a-prefix-again}

当一个块被写满 16 个词元时，vLLM 会将块内词元与前一个块的哈希值一起计算出一个新哈希。这种链式结构意味着单个哈希标识的是整段前缀，而不只是这 16 个词元。哈希输入还会涵盖其他会影响 Key 和 Value 的因素，包括 LoRA 适配器、提示词中的图像以及可选的请求级盐值（Salt）。

当新请求到来时，引擎会沿其提示词计算同样的哈希链，并在映射表中逐块查找，直到遇到第一个未命中的块为止。未命中之前的每一个块都算作命中，其对应词元无需重新计算。由于只有写满的块才会被缓存，提示词末尾不足 16 个词元的部分总是需要重新计算。

自 v0.11 版本起，默认哈希算法为 SHA-256。vLLM 也提供了更快的哈希作为可选项，但文档警告称，一旦发生哈希碰撞，可能返回错误的缓存条目，甚至导致不同租户之间的数据泄露。

```figure
id: fig-8-3
kind: structure
title: 块池结构
claim: KV 缓存是一个由 16 词元块构成的统一池，请求按任意顺序按需领取，并通过各自的块表完成映射。
caption: 彩色块属于对应颜色的请求，虚线块为空闲块。依据 vLLM v0.31.0 源码绘制。
```

## 缓存淘汰 {#s-how-the-block-pool-manages-kv-memory-eviction}

没有任何请求在使用的块会被放入空闲列表（Free list），但它仍保留原有的哈希值。随后带有相同前缀的请求依然可以直接复用它。只有当 vLLM 需要分配新块时，才会从空闲列表头部取出最久未被使用的那个块——直到此时，旧内容才真正被覆盖清除。

因此，前缀缓存就是块池本身，并不存在一块单独划出来的缓存显存；并发越繁忙的服务器，能保留下来的旧前缀就越少。

## 混合模型使用独立的 KV 分组 {#s-how-the-block-pool-manages-kv-memory-hybrid-models-get-groups}

包含滑动窗口注意力层或状态空间层（State-space layer）的模型，并不会在每一层都为每个词元保存一条 KV 记录。引擎会将每一类层放入各自独立的分组（Group），每个分组拥有自己的页大小和缓存命中规则——例如滑动窗口层只需要保留最近窗口内的块。所有分组共享同一个底层显存池。这些机制对配置参数的影响见[长上下文与混合模型页](#s-serve-long-contexts-and-hybrid-models)。

```takeaways
- KV 缓存是一个由 16 词元块组成的统一显存池，请求随长度增长按需领取。
- 通过链式哈希，引擎逐块比对并定位可复用的重复前缀。
- 最久未使用的块排在淘汰队列最前，但只有真正需要新块时才会被覆写。
```

Sources: vLLM v0.31.0 源码（vllm/v1/core/kv_cache_manager.py、vllm/v1/core/block_pool.py、vllm/v1/core/kv_cache_utils.py、vllm/config/cache.py）、vLLM v0.31.0 文档（docs/design/prefix_caching.md、docs/design/hybrid_kv_cache_manager.md）、PagedAttention 论文（SOSP 2023）。
