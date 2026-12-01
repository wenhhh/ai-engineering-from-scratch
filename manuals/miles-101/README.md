# Miles 101

使用 Miles 进行语言模型强化学习：从单卡 GPU 上的一次 GRPO 运行，到真正可信赖的训练任务。本手册先带你把任务跑起来，再说明如何规划容量、检验正确性，以及在失败时定位根因。网页版位于 [aiengineeringfromscratch.com/manual-miles-101.html](https://aiengineeringfromscratch.com/manual-miles-101.html)，课程每次发布时均随附 PDF 版本 `aiefs-manual-miles-101.pdf`。

## 内容概览

- 共 8 个部分 34 节正文，外加 5 节参考手册。第 1 部分在单卡 GPU 上运行 GRPO、配置守护脚本并解读前十步；第 2 部分规划容量；第 3 部分给出任务配方；第 4 部分探讨速度与稳定性；第 5 部分核验运行正确性；第 6 部分介绍多卡扩展；第 7 部分按症状排查故障；第 8 部分解析 Miles 的内部工作机制。
- 所有实测数据均来自单台 DGX Spark 上的真实运行记录，每页都会注明结果的适用边界。单张 GPU 无法实测的内容，则会明确标出仅来自源码阅读的结论。
- 包含 1 张封面图版与 18 张基于实测运行和源码绘制的插图。
- `capture/` 中提供无需 GPU 即可校验已存档输出的采集验证工具包。
- `capture/gpu/` 中提供用于在 DGX Spark 上发起实测运行的 GPU 工具脚本。

## 目录结构

| 路径 | 内容说明 |
|---|---|
| `manual.json` | 手册清单：版本锁定、部分划分、配色说明、资料来源、封面图版 |
| `front.md`、`sections/` | 手册正文，每节对应一个文件 |
| `figures/src/` | 插图源码，用于生成 `figures/*.svg` |
| `capture/run.py` | 采集验证脚本：`--check` 比对已存档输出，直接运行则根据原始运行日志重建汇总数据 |
| `capture/gpu/` | GPU 脚本集：`miles_grpo.py` 启动训练，`watchdog.sh` 在引擎死亡时中止任务，`heat-guard.sh` 在 GPU 过热时暂停容器，`summarize_miles.py` 生成汇总 |
| `capture/gpu/out-gb10/`、`capture/gpu/out-l4/` | 代码清单截取所依据的原始日志与检查输出 |
| `capture/gpu/summary/miles-gb10-lab.json` | 供表格和图表读取的逐步骤数据与中位数 |

## 版本锁定

| 项目 | 数值 |
|---|---|
| 镜像 | `radixark/miles@sha256:c64fa344e3a86715f03c0a1b6a422c474e0035355591a2f6da87bf52a74c52da`, arm64 |
| 镜像内 Miles 版本 | main `08752a1283`, 2026-10-15 |
| 镜像内 SGLang 版本 | `0.5.22.dev46+g7b6993a` |
| 核验日期 | 2026-10-22 |

## 实测录制的宿主机环境

| 项目 | 配置详情 |
|---|---|
| 硬件机器 | NVIDIA DGX Spark，单颗 GB10 GPU，CPU 与 GPU 共享 128 GB 统一内存 |
| 模型 | 除非运行名称另有标注，否则均为 `Qwen/Qwen3-0.6B` |
| 数据集 | GSM8K 提示词搭配二值数学奖励 |
| 训练器 | 单张 GPU 上的 FSDP，与 SGLang 引擎同卡共置（Colocated） |

GB10 在连续数小时高负载下容易过热，因此我们在 84 °C 时使用温控守护脚本暂停容器。计时数据取自未受暂停影响的干净步（Clean step），或取自添加温控守护之前完成的运行。另有两项 logprob 检查运行在搭载 SGLang 0.5.22（位于 Miles 镜像之外）的 NVIDIA L4 上，对应文件已明确标注。

## 阅读方式

请先阅读卷首导言“如何使用本手册”。它列出了首次运行的五条命令以及改变你操作方式的五项关键结论，并定义了三个核心术语：温控守护（heat guard）、暂停（pause）与干净步（clean step）。运行 1.1 节命令时，务必在第二个终端同步启动 1.2 节的守护脚本，因为 rollout 引擎死亡后训练任务不会自行停止。可随时通过[实验记录](https://aiengineeringfromscratch.com/manual-miles-101.html#s-ref-lab-notes)核对数据或复现实验。

## 运行工具包

```bash
cd manuals/miles-101
python3 capture/run.py --check
```

该检查无需 GPU 与网络。它会在 16-answer 运行的已记录错误时间戳上重放守护脚本规则，依据暂停日志标记所有暂停窗口，并从已存档的步骤中重算全部中位数，随后核对正文中引用的每个数值是否仍与其来源文件一致。原始运行日志保存在 DGX Spark 本地；缺失原始日志时，检查会跳过重新汇总步骤打印 `skipped`，仅比对已存档的输出。若将 `MILES_LAB_RUNS` 指向包含 `status.txt` 的运行目录，则会同时重建汇总并执行比对。在该目录下直接运行 `python3 capture/run.py` 会覆盖更新已存档的汇总文件与暂停日志。

## 构建与检查

在仓库根目录执行以下命令：

```bash
node manuals/_shared/figkit.js build manuals/miles-101
node site/build-manuals.js
node scripts/audit_manuals.js --manual miles-101
```

审计脚本会一并运行采集检查，且最终输出必须为 `TOTAL 0`。相关契约规范请参见 [manuals/AUTHORING.md](../AUTHORING.md)。
