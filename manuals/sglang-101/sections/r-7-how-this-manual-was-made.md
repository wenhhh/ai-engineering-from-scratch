# 本手册是如何编写的

> 本页记录了手册中每一项事实与数字背后的版本、来源、测试机器和采集套件。

## 版本锚定 {#s-ref-how-this-manual-was-made-the-version}

本手册锚定 SGLang 0.5.22，打标于 2026-10-13，提交哈希为 `baa9befa381511cd4d56f83980951e5a45fffc6d`，各项事实核实于 2026-10-16。SGLang 大约每三周发布一个版本，仅 0.5.20 到 0.5.22 之间就有多项默认值发生变化。针对旧版本编写的配置指南在当前版本中可能失效，各节会在相应位置指明差异。

## 按权威性排序的来源 {#s-ref-how-this-manual-was-made-the-sources-ranked}

所有事实均来自七类来源，按权威性排序。当两类来源冲突时，以权威性更高者为准，并在正文中予以说明。

| 优先级 | 来源 | 手册从中采信的内容 | 引用标记 |
|---|---|---|---|
| 1 | 锚定标签 `baa9befa` 的 SGLang 源码 | 每一项默认值与底层机制 | 各节末尾 Sources 行列出的文件列表 |
| 2 | 在 [Mac 上](manuals/sglang-101/capture/out)和 [GPU 上](manuals/sglang-101/capture/gpu)采集的实测运行记录 | 每一段日志清单与标明实测的数值 | 采集文件名 |
| 3 | SGLang issue 与 pull request | 生产故障及各特性的演进历史 | `issue` 及其编号 |
| 4 | 学术论文 | RadixAttention 的原始设计与 SGLang 实现的方法 | `paper` 与论文标题 |
| 5 | 锚定标签对应的 SGLang 文档 | 文档记载的行为（已逐项对照源码核验） | `docs` 与小节标题 |
| 6 | 独立的一线工程报告 | 本手册无法复现的 GPU 规模与环境（如单机多卡） | `field`、作者及月份 |
| 7 | SGLang 团队与硬件厂商报告 | 各方宣称的结果，始终标注为作者声明 | `team` 或厂商名称及月份 |

文档优先级有意排在源码之后。在 0.5.22 中，官方文档仍列出了两个已被源码移除的注意力后端，且给出的 HiCache 预取超时时间也与源码不符。正文中提到“默认值”时，均指源码中设定的值。

## 四类证据 {#s-ref-how-this-manual-was-made-four-kinds-of-evidence}

手册中的每个数字在正文中都带有以下四类标注之一。

**我们实测：**数值来自我们在 [Mac 上](manuals/sglang-101/capture/out)或 [GPU 上](manuals/sglang-101/capture/gpu)的实际运行记录，测试机器见下表。你可以自行运行采集套件并复现相同事实。

**源码表明：**默认值或实现机制直接来自锚定标签处的 SGLang 源码，Sources 行列出了对应文件。

**一线工程报告：**SGLang 团队之外的工程师或公司运行 SGLang 并公开发布的结果。正文会写明报告方、月份、其声明的版本号以及所做的调优。

**团队报告**或**厂商报告：**SGLang 团队、RadixArk 或硬件厂商发布的数字。我们将其作为对方声明引用，并在存在独立测试时予以对照。

跨多张 GPU 运行 DeepEP 与 prefill-decode 分离部署需要我们当时不具备的硬件条件。因此在这两节中，论证主要由源码与一线工程报告支撑，正文中均已明确标注。

## 采集套件 {#s-ref-how-this-manual-was-made-the-capture-kit}

[采集套件](manuals/sglang-101/capture)在 Apple 芯片上通过 MLX 后端启动真实的 SGLang 服务端，发送请求、运行官方基准测试，并将观测结果写入[输出目录](manuals/sglang-101/capture/out)。运行 `python3 capture/run.py` 会记录全部输出；运行 `python3 capture/run.py --check` 则会在临时目录中重新采集，并比对那些不得变化的事实——包括温度为 0 时的生成文本、token 与缓存命中 token 计数、请求计数，以及每 token 的 KV 字节数和指标名称。

由于每次运行的耗时必然波动，该检查不比对时间数值。

该套件需要在 Apple 芯片上安装带 MLX 扩展的 SGLang 0.5.22，因此无法在仓库 CI 中运行；若缺少该环境，`--check` 会打印 `skipped` 及原因并以退出码 0 结束。Mac 端的全部运行记录均采集自以下同一台机器：

| 项目 | 配置值 |
|---|---|
| 主机 | Apple 芯片笔记本，macOS 26.2，build 25C56，arm64 |
| SGLang | 0.5.22，从锚定标签配合 `srt_mps` 扩展安装 |
| 框架 | PyTorch 2.13.0，MLX 0.32.4，Python 3.12.12 |
| 模型 | `mlx-community/Qwen3-0.6B-4bit` |
| 服务端参数 | `SGLANG_USE_MLX=1`, `--disable-cuda-graph`, `--enable-cache-report`, `--enable-metrics`, `--mem-fraction-static 0.4` |
| 录制日期 | 2026-10-16 |

该套件共启动四个服务端：默认配置、关闭基数缓存、关闭重叠调度器，以及 4,096 token 的小 KV 池配置。在 0.5.22 中，关闭重叠调度器的服务端在首个真实批处理上发生崩溃，套件有意记录了这次崩溃，[第 2.4 节](#s-the-overlap-scheduler)对此做了解读。

## GPU 套件 {#s-ref-how-this-manual-was-made-the-gpu-kit}

[GPU 套件](manuals/sglang-101/capture/gpu)在 NVIDIA GPU 上沿用了相同的思路。[运行脚本](manuals/sglang-101/capture/gpu/run.py)启动八组服务端配置，并写入 [GB10 运行日志](manuals/sglang-101/capture/gpu/out-gb10)。[扫描脚本](manuals/sglang-101/capture/gpu/sweep.py)使用三个随机种子重复每个基准测试点，并记录每次运行的 GPU 时钟频率与温度。[汇总脚本](manuals/sglang-101/capture/gpu/summarize.py)为每台机器生成一份汇总文件：[GB10 汇总数据](manuals/sglang-101/capture/gpu/summary/gb10.json)、[L4 汇总数据](manuals/sglang-101/capture/gpu/summary/l4.json)以及[降频 L4 汇总数据](manuals/sglang-101/capture/gpu/summary/l4-throttled.json)。[Miles 汇总脚本](manuals/sglang-101/capture/gpu/summarize_miles.py)则生成 [Miles 汇总数据](manuals/sglang-101/capture/gpu/summary/miles-gb10.json)。文中图表均直接读取这四份文件。

下表每一行对应 GPU 套件的一次扫描，链接指向对应的汇总文件；各节正文会说明所用运行记录的日期与时钟频率。

```lab-runs
```

GB10 的全部运行日志与汇总数据均采集自以下同一台机器：

| 项目 | 配置值 |
|---|---|
| 主机 | NVIDIA DGX Spark，Ubuntu 24.04，aarch64 |
| GPU | NVIDIA GB10，计算能力 12.1，与 CPU 共享 121.7 GiB 内存 |
| SGLang | 来自 PyPI 的 0.5.22，sglang-kernel 0.4.9，flashinfer 0.7.1 |
| 框架 | PyTorch 2.14.1+cu130，CUDA 13.0，驱动 580.159.03，Python 3.12.3 |
| 模型 | `Qwen/Qwen3-30B-A3B-Instruct-2507`、其 FP8 检查点，以及 EAGLE-3 草稿模型 `lmsys/SGLang-EAGLE3-Qwen3-30B-A3B-Instruct-2507-SpecForge-Nex` |
| 服务端参数 | `--enable-cache-report`, `--enable-metrics`, `--mem-fraction-static 0.7` |
| 录制日期 | 2026-10-16 |

该套件还包含针对 NVIDIA L4 上 Qwen3-8B 的 `l4` 配置档案，生成了 [L4 运行日志](manuals/sglang-101/capture/gpu/out-l4)和 [L4 汇总数据](manuals/sglang-101/capture/gpu/summary/l4.json)。第一部分中的日志清单即采自该 L4 服务端。我们首次执行 L4 扫描时显卡过热降频，[第 5.1 节](#s-sglang-benchmark-serving)将其作为一次故障案例进行了分析。随后我们在每次运行前增加冷却至 72°C 的等待阶段并重新测试。[第 4.3 节](#s-quantization)、[第 4.4 节](#s-speculative-decoding)和第 5.1 节使用了这些冷却后的运行数据，且第 5.1 节还展示了即便先冷却，显卡在长时间负载下仍会主动降频。

## 编写约定 {#s-ref-how-this-manual-was-made-conventions}

所有命令均使用 `sglang serve` 启动服务端。旧命令 `python -m sglang.launch_server` 在 0.5.22 中仍可用，但会打印弃用警告。默认端口为 `30000`。实测输出中的 `~` 代表主目录。

引用均标明具体出处：`{{issue #35129}}` 指 SGLang 仓库中的 issue；`{{field Jarvislabs 2026-05}}` 按作者与月份标注一线工程报告，并在正文中附带链接。某节参考的 SGLang 源码文件只在其末尾的 Sources 行列出一次。日志清单直接复制自采集文件，未作篡改，省略之处以 `…` 标出并在备注中说明。

网页版中的图表带有动画效果，点击 Replay 按钮可重播步骤；打印版与开启减弱动态效果模式时则直接显示最终帧。

Sources: 本节参考来源：manual.json; capture/README.md; capture/run.py; capture/gpu/run.py, capture/gpu/sweep.py, capture/gpu/summarize.py, capture/gpu/summarize_miles.py, capture/gpu/out-gb10/environment.json, capture/gpu/out-l4/environment.json; capture/out/environment.json, server-no-overlap.log.
