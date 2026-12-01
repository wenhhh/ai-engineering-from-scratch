# vLLM 101

vLLM 0.31.0 全程实战指南：从部署首个推理服务，到能够完成容量规划、性能调优与故障排查的生产系统，且每项决策均有实测数据支撑。官方文档告诉你每个参数标志的作用，而本手册告诉你对于你的 GPU 和业务流量而言哪些参数真正关键，以及修改它们后的真实表现。网页版位于 [aiengineeringfromscratch.com/manual-vllm-101.html](https://aiengineeringfromscratch.com/manual-vllm-101.html)，课程每次发布时均随附 PDF 版本 `aiefs-manual-vllm-101.pdf`。

## 内容概览

- 共 8 个部分 44 节正文，外加 8 节参考手册。第 1 至 7 部分按实际工程工作流依次展开：启动服务、规划容量、针对流量调优、启用加速特性，进而开展压测评估、多卡扩展与运维排障。第 8 部分则深入解析 vLLM 的内部工作原理，供你在默认行为出乎意料时查阅。
- 每一页聚焦解答一个具体问题，并在末尾附上验证改动生效的核查方法。
- 每一个实测数值均标明所用机器、测试日期、GPU 时钟频率与随机种子数量；未能实测的页面也会明确说明。
- 包含 1 张封面图版与 26 张使用绘图工具包绘制的插图，其中性能图表直接基于 GPU 实测数据生成。
- 参考部分汇总了参数表、指标定义、本手册引用的 GitHub 议题索引，以及版本锁定、术语表、资料来源和附带完整数据表的实验记录。

## 目录结构

| 路径 | 内容说明 |
|---|---|
| `manual.json` | 手册清单：版本锁定、部分划分、配色说明、资料来源、封面图版 |
| `front.md`、`sections/` | 手册正文，每节对应一个文件 |
| `figures/src/` | 插图源码，用于生成 `figures/*.svg` |
| `capture/gpu/summary/` | 供表格和图表读取的 GPU 扫描测试汇总：`l4.json`、`l4-gpu1.json`、`gb10.json` |
| `capture/gpu/out-l4/`、`capture/gpu/out-gb10/` | 代码清单截取所依据的服务日志与实时检查输出 |
| `capture/gpu/incidents/` | 故障排查页面展示的真实报错日志 |

## 版本锁定

| 项目 | 数值 |
|---|---|
| vLLM | 0.31.0，提交 `db9527a46873454610df6dbedf79a36d6bf1a7f6`，发布于 2026-10-05 |
| CUDA wheel 依赖的 PyTorch 版本 | 2.13.0 |
| 核验日期 | 2026-10-22 |

## 实测录制的宿主机环境

| 项目 | NVIDIA L4 | DGX Spark |
|---|---|---|
| GPU | NVIDIA L4，计算能力 8.9，24 GB 显存 | NVIDIA GB10，计算能力 12.1，128 GB 统一内存 |
| CPU 架构 | x86_64 | aarch64 |
| 驱动版本 | 615.71.09 | 580.159.03 |
| vLLM 运行方式 | 虚拟环境中的 pip wheel | 容器镜像 `vllm/vllm-openai:v0.31.0` |
| 模型 | `Qwen/Qwen3-8B`、其 FP8 检查点及 EAGLE3 草稿模型 `Tengyunw/qwen3_8b_eagle3` | `Qwen/Qwen3-30B-A3B-Instruct-2507` |

L4 的频率会随温度及同节点上的其他负载变化，因此卷首导言将 L4 的运行拆分为四个时段（Session）。请仅在同一时段内横向对比两个 L4 数据。

## 阅读方式

请先阅读卷首导言“如何使用本手册”。它给出了启动服务的五条命令，随后说明各部分的编排顺序以及四个 L4 测试时段。建议完整通读第 1 部分一遍，之后直接跳转至解答你当前问题的页面即可。可随时查阅[实验记录](https://aiengineeringfromscratch.com/manual-vllm-101.html#s-ref-lab-notes)来核对数值或复现实验。

## 重新运行扫描测试

GPU 实测数据来自 SGLang 101 的压测扫描工具 `manuals/sglang-101/capture/gpu/sweep.py`。其中包含针对每台机器的配置档案以及对应每张数据表的 vLLM 参数组合，运行需具备 NVIDIA GPU、vLLM 0.31.0 与 SGLang 0.5.22 压测客户端。[实验记录](https://aiengineeringfromscratch.com/manual-vllm-101.html#s-ref-lab-notes)列出了随机种子、服务端参数、块池大小与频率控制规则；[基准测试页](https://aiengineeringfromscratch.com/manual-vllm-101.html#s-benchmark-your-server-in-15-minutes)则打印了完整的客户端命令。

本手册没有离线采集校验脚本。`capture/gpu/` 下存档的日志与汇总数据即为权威记录，审计脚本会逐一校验正文中的每个代码清单是否与之相符。

## 构建与检查

在仓库根目录执行以下命令：

```bash
node manuals/_shared/figkit.js build manuals/vllm-101
node site/build-manuals.js
node scripts/audit_manuals.js --manual vllm-101
```

审计输出结果必须为 `TOTAL 0`。相关契约规范请参见 [manuals/AUTHORING.md](../AUTHORING.md)。
