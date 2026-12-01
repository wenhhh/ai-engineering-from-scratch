# 如何使用本手册

> 本手册帮助你用 vLLM 部署、规划、调优与排查开源模型服务，并为每项决策提供实测数据支撑。

vLLM 官方文档告诉你每个参数标志的作用，而本手册告诉你对于你的 GPU 和业务流量而言哪些标志真正重要，以及调整它们后的真实表现。

## 从这里开始 {#s-front-start-here}

运行以下五条命令即可拉起一个推理服务：

```bash
uv venv --python 3.12 --seed
source .venv/bin/activate
uv pip install vllm==0.31.0 --torch-backend=auto
vllm serve Qwen/Qwen3-0.6B --reasoning-parser qwen3 2>&1 | tee server.log
curl http://localhost:8000/v1/models
```

在第二个终端中运行 `curl` 命令。[第 1 部分](#s-install-vllm-and-serve-your-first-model)将逐条拆解每条命令以及应当看到的输出。

## 读完本手册后你能做什么 {#s-front-what-you-can-do-after-this-manual}

- 安装 vLLM、启动模型服务，并读懂决定绝大多数性能表现的启动日志行。
- 预测你的 GPU 可容纳多少并发用户，并修复启动阶段的显存溢出故障。
- 选出对你的业务流量真正起作用的一两个参数标志，其余均保留默认值。
- 依据实测数据判断开启投机解码、FP8 或某个编译级别是否划算。
- 根据观察到的现象定位并排查变慢或异常的推理服务。

## 本手册的目标读者 {#s-front-who-this-manual-is-for}

你已经通过 API 调用过语言模型，现在希望自己部署提供开源模型服务。你了解什么是 token 和 GPU，但你尚未读过推理引擎源码，也不需要先去读它。

## 各部分的编排方式 {#s-front-how-the-parts-are-ordered}

第 1 至 7 部分遵循你的实际工作顺序依次展开：启动服务、规划容量、面向流量调优、引入加速特性、压测评估、多卡扩展，以及生产运维与排障。每节都聚焦回答一个问题，并在结尾给出验证改动有效的核查手段。

第 8 部分深入剖析 vLLM 的内部实现，当某个默认行为令你困惑时可以随时查阅。参考页面则汇总了参数表、监控指标、事故索引和实验记录。

```parts
```

## 我们的测试环境 {#s-front-what-we-tested-on}

我们在 NVIDIA L4 与 DGX Spark 上对 vLLM 0.31.0 进行了测试。L4 运行 Qwen3-8B，DGX Spark 运行 Qwen3-30B-A3B。本手册中的每一项实测数值均标明了所属机器。[实验记录](#s-ref-lab-notes)提供了随机种子、GPU 时钟频率以及完整数据表。

### 四个 L4 测试时段 {#l4-sessions}

L4 并未始终以单一固定频率运行。其 SM 时钟频率会随GPU温度以及节点上其他作业的负载而变化，因此同一份 Qwen3-8B 负载在不同时段下测得的耗时各不相同。本手册中的每张 L4 数据表都标明了其所属时段，请仅在同一时段内横向比较两个数值。

| 测试时段 | 日期 | SM 频率中位数 | 单用户 TPOT 中位数 | 32 用户输出 tok/s |
|---|---|---|---|---|
| 满频，每次运行前先降温 | 2026-10-17 至 2026-10-21 | 1,000 至 1,560 MHz | 60.4 ms | 273.9 至 275.1 |
| 降频限速（Throttled） | 2026-10-22 | 单用户 210 MHz，32 用户 450 MHz | 104.1 ms | 186.7 |
| 锁定 900 MHz | 2026-10-22 | 881 至 900 MHz（单用户基线为 210 MHz） | 99.0 ms | 208.8 |
| 共享 GPU，2,928-token 块池 | 2026-10-22 | 368 至 450 MHz | 241.7 ms | 未运行 |

降频的 GPU 之所以低于满频运行，是因为温度过高或与其他任务共享功耗预算。使用 `nvidia-smi -lgc` 锁频只能设定频率上限，无法阻止过热的 GPU 进一步降频。

Sources: vLLM v0.31.0 文档（docs/getting_started/quickstart.md, docs/features/reasoning_outputs.md）, capture/gpu/summary/l4.json, capture/gpu/summary/l4-gpu1.json, capture/gpu/summary/gb10.json.
