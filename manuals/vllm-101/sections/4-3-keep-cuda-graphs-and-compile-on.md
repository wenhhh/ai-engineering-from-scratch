# 保持 CUDA graphs 与编译开启

> 默认编译级别已经适合绝大多数服务器；而改用 eager 模式只会损失百分之几的 decode 速度。

每次启动都要等好几分钟，你想让启动快一点。学完本节后，你将能够权衡各个编译级别与 eager 模式的耗时和速度代价。

**我们的实测结果：** 在充分散热的 L4 上，eager 模式让单 token 生成慢了约 2%；在降频测试中，单用户下 `-O0` 慢了约 2%，而 `-O3` 与默认配置表现一致。

## 了解编译级别与开关 {#s-keep-cuda-graphs-and-compile-on-know-the-switches}

vLLM 通过从 `-O0` 到 `-O3` 的单一级别参数同时控制编译与 CUDA graphs，默认级别为 `-O2`。各部分具体原理见[编译与 CUDA graphs 捕获原理页](#s-how-compile-and-cuda-graphs-are-captured)。

| 配置 | 编译 | CUDA graphs | 适用场景 |
|---|---|---|---|
| `-O2`（默认） | 开启 | 全图（full）与分段（piecewise） | 生产环境 |
| `-O3` | 在 0.31.0 中与 `-O2` 相同 | | 暂无额外增益 |
| `-O1` | 开启，但融合更少 | 仅分段（piecewise） | 兼顾较快启动与保持编译/图捕获开启（我们未实测） |
| `-O0` | 关闭 | 关闭 | 频繁改配置试错时追求极速启动 |
| `--enforce-eager` | 关闭 | 关闭 | 调试内核代码，因为它还会跳过内核预热 |

## 看懂启动耗时花在哪里 {#s-keep-cuda-graphs-and-compile-on-read-what-the-start-costs}

启动日志记录了每个阶段的耗时。在我们的 DGX Spark 上加载 `Qwen3-30B-A3B` 时，总共约 8 分钟的启动时间里，两次图捕获加上编译一共占了约 96 秒：

```listing
title: 启动时的图捕获与编译耗时
source: capture/gpu/out-gb10/server-load-vllm.log
lang: text
note: 前两行是两次图捕获过程，最后一行给出了整个引擎初始化耗时以及其中的编译占比。
---
(EngineCore pid=143) INFO 10-21 10:59:45 [model_runner.py:1087] Graph capturing finished in 39 secs, took 1.17 GiB
(EngineCore pid=143) INFO 10-21 11:00:51 [model_runner.py:1087] Graph capturing finished in 38 secs, took 0.31 GiB
(EngineCore pid=143) INFO 10-21 11:00:53 [core.py:373] init engine (profile, create kv cache, warmup model) took 127.54 s (compilation: 18.67 s)
```

在那次启动中，加载权重就花了约 330 秒，比编译本身久得多。之后的重启还可以复用本地编译缓存，因此编译耗时占比会更小。

## 查看我们的实测结果 {#s-keep-cuda-graphs-and-compile-on-see-what-our-runs-show}

**我们实测了** `Qwen/Qwen3-8B` 在 L4 上开启 eager 模式与默认配置的对比，测试日期为 2026-10-21，运行于[全速时钟会话](#l4-sessions)中。两组测试使用相同的缓冲池、覆盖 7 档并发度，每档 3 个随机种子，且每轮测试前先让 GPU 冷却。

```figure
id: fig-4-3
kind: chart
title: eager 模式与默认模式对比
claim: 在我们的 L4 上，各并发档位下 eager 模式的每 token 耗时比默认模式慢 1.2% 到 2.3%。
caption: 阴影带覆盖三次测试的最低到最高范围。两条曲线贴得很近，因为 8B 模型的 decode 步主要受限于显存带宽，而不是内核启动开销。来自 capture/gpu/summary/l4.json。
```

| 并发用户数（L4 全速会话） | 中位 TPOT（默认 / eager） | 中位 SM 时钟频率（默认 / eager） |
|---|---|---|
| 1 | 60.36 / 61.07 ms | 1,275 / 1,290 MHz |
| 8 | 65.75 / 66.98 ms | 1,485 / 1,515 MHz |
| 32 | 101.79 / 103.11 ms | 1,275 / 1,313 MHz |
| 64 | 129.15 / 131.42 ms | 1,005 / 1,020 MHz |

从 1 到 32 用户，两组的随机种子区间互不重叠，因此差距是真实存在的，只是幅度很小。在我们的 DGX Spark 上，eager 模式的单 token 耗时代价在 2% 到 6% 之间。

随后我们在 2026-10-22 的[降频会话](#l4-sessions)中对比了不同编译级别（1 并发和 32 并发）：默认组 3 个种子，其余两档各 2 个种子。三组测试期间 GPU 均处于降频状态：单用户中位频率为 210 MHz，32 用户为 450 到 548 MHz。

| 并发用户数（L4 降频会话） | 中位 TPOT（默认 / `-O0` / `-O3`） |
|---|---|
| 1 | 104.14 / 106.48 / 104.15 ms |
| 32 | 142.67 / 142.04 / 143.85 ms |

在单用户下，`-O0` 慢了 2.2%，且种子区间不重叠；到了 32 用户，三档的结果互相重叠。`-O3` 的表现与默认配置完全一致，符合 0.31.0 代码的实现。由于当时频率很低，请仅把这组数据当作同一会话内的横向比较，而不要当成真实业务速度。

## 如何决策 {#s-keep-cuda-graphs-and-compile-on-decide}

生产环境请保持默认级别。图捕获与编译在 DGX Spark 首次启动时大约只多花一分半钟，而且缓存建好后后续重启会更快。

如果你正在调试修改、需要频繁重启服务，可以改用 `-O0`——它会跳过编译与图捕获，在我们的测试中只损失约 2% 的 decode 速度。只有在排查内核级 Bug 时才使用 `--enforce-eager`，因为它还会跳过内核预热，导致启动后的前几条请求特别慢。

```takeaways
- 生产环境保持默认编译级别开启。
- 只是想加快开发重启速度时用 -O0，而不要随便用 eager 模式。
- 在 vLLM 0.31.0 中，-O3 的实际效果与默认配置等价。
```

Sources: capture/gpu/summary/l4.json (load.vllm-b, load.vllm-eager, load.vllm-fast-b, load.vllm-O0, load.vllm-O3), capture/gpu/summary/gb10.json (load.vllm, load.vllm-eager), capture/gpu/out-gb10/server-load-vllm.log, vLLM v0.31.0 官方文档 (docs/design/optimization_levels.md), vLLM v0.31.0 源码 (vllm/config/model.py).
