# SGLang 101

SGLang 0.5.22 全书：从笔记本电脑上的单次请求一路讲到 GPU 集群，补齐参数列表未曾道出的工程取舍。官方文档告诉你 `sglang serve` 的 535 个选项分别是什么；本手册则告诉你其中哪些参数真正关键、每项特性为何存在、哪些默认值其实假设了一台并不属于你的机器，以及我们调整它们时实测到的数字变化。网页版位于 [aiengineeringfromscratch.com/manual-sglang-101.html](https://aiengineeringfromscratch.com/manual-sglang-101.html)，课程每次发布时也会随附 PDF 文件 `aiefs-manual-sglang-101.pdf`。

## 内容概览

- 共 7 个部分、29 个正文章节，外加 7 个参考章节。第 1 部分安装 SGLang、检查服务端并跟踪一次请求；第 2 部分沿三个进程与调度器剖析请求路径；第 3 部分深入 KV 缓存；第 4 部分加速每次前向传播；第 5 部分测量服务端性能；第 6 部分将单模型扩展到多张 GPU；第 7 部分讲解生产运维，并以 SGLang 作为 Miles 的强化学习采样（rollout）引擎收尾。
- 每一节都围绕同一主线展开：面临的成本、看似直观的方案为何失效、SGLang 的做法、应当测量什么、我们对默认值的立场，以及附带链接的真实线上故障案例。
- 每一组数字都标明了四类来源之一：我们实测（we measured）、源码（the code）、SGLang 团队之外工程师的一线报告（field report），或团队/厂商公开声明（claim）。
- 包含 1 幅封面图版（cover plate）、63 幅根据抓取结果与源码绘制的插图，以及基于 GPU 实测运行绘制的图表。
- `capture/` 中的抓取套件会在 Apple silicon 上通过 MLX 启动真实服务端、发送请求、运行官方基准测试，并将观测结果写入 `capture/out/`。
- `capture/gpu/` 中的 GPU 套件在一张 NVIDIA GPU 上运行了 8 组服务端配置与三轮不同随机种子的压测扫描，记录了每次运行的 GPU 频率与温度。

## 目录结构

| 路径 | 用途 |
|---|---|
| `manual.json` | 清单文件：版本锁定、部分划分、配色方案、信息来源、封面图版 |
| `front.md`, `sections/` | 正文内容，每节一个文件 |
| `figures/src/` | 插图源文件，构建生成 `figures/*.svg` |
| `capture/` | 抓取套件及其写入 `capture/out/` 的录制输出 |
| `capture/gpu/` | GPU 套件、其位于 `capture/gpu/out-gb10/` 的输出，以及位于 `capture/gpu/summary/` 的图表数据 |

## 版本锁定

| 项目 | 数值 |
|---|---|
| SGLang | 0.5.22，标签 `v0.5.22`，提交 `baa9befa381511cd4d56f83980951e5a45fffc6d`，打标于 2026-10-13 |
| Miles | v0.1.2，提交 `a22fd824`，仅用于第 7.2 节 |
| 核实日期 | 2026-10-16 |

## 录制主机环境

| 项目 | 版本 |
|---|---|
| 主机 | macOS 26.2（Apple silicon，arm64） |
| SGLang | 基于发行标签安装，启用 `srt_mps` 扩展 |
| 框架 | PyTorch 2.13.0，MLX 0.32.4，Python 3.12.12 |
| 模型 | `mlx-community/Qwen3-0.6B-4bit` |

GPU 实测运行在一台配备单张 GB10（计算能力 12.1，aarch64）的 NVIDIA DGX Spark 上完成，使用 PyPI 的 SGLang 0.5.22、PyTorch 2.14.1+cu130 与 CUDA 13.0，测试模型为 `Qwen/Qwen3-30B-A3B-Instruct-2507` 及其 FP8 检查点。`capture/README.md` 介绍了如何运行 GPU 套件。

## 运行套件

```bash
cd manuals/sglang-101
python3 capture/run.py --check
```

请在安装有 SGLang 的 Python 环境中运行该命令。检查脚本会再次启动同样的四个服务端实例，将结果录制到临时目录，并比对必须保持一致的各项事实：temperature 为 0 时的生成文本、词元与命中缓存词元计数、请求计数、每词元 KV 字节数、指标名称以及参数列表。若当前不是配备 SGLang 0.5.22 与 MLX 的 Apple silicon 环境，检查脚本会打印 `skipped` 及原因并以状态码 0 退出。完整运行耗时约 20 至 25 分钟，`capture/README.md` 列出了它写入的每个文件。

## 构建与检查

在仓库根目录执行：

```bash
node manuals/_shared/figkit.js build manuals/sglang-101
node site/build-manuals.js
node scripts/audit_manuals.js --manual sglang-101
```

在已安装抓取套件的主机上，审计命令会执行约 25 分钟的抓取校验；传入 `--skip-capture` 可跳过该步骤。审计脚本必须输出 `TOTAL 0`。相关规范契约见 [manuals/AUTHORING.md](../AUTHORING.md)。
