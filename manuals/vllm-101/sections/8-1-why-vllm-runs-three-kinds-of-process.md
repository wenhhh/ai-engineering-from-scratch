# 为什么 vLLM 要运行三种进程

> 本节解释 API 服务器、引擎核心（Engine core）和工作进程（Worker）各自的职责，以及为什么要将它们拆分为独立进程。

在单张 GPU 上执行 `vllm serve` 会启动三个进程，每增加一张 GPU 进程数还会继续增长。读完本节后，你可以说出每个进程的名称、它负责的职责，并能预测各种并行配置下的进程总数。

## 争夺同一个 CPU 的三项工作 {#s-why-vllm-runs-three-kinds-of-process-three-jobs-that-compete-for-one-cpu}

一个推理服务引擎承担着三类工作：处理 HTTP 请求并在文本与词元之间做转换、决定下一步调度哪些请求，以及在 GPU 上实际执行模型推理。

在单个 Python 进程里，这三项工作会轮流争抢同一个全局解释器锁（GIL）。当服务器正在对一条长提示词做分词时，调度器只能干等，而 GPU 也得等着调度器发来任务。在高速 GPU 上，一次解码步只需几毫秒。步与步之间只要出现几毫秒的 Python 处理开销，就会让 GPU 在相当长的时间比例里处于空闲状态。

因此，vLLM 为每项工作分配了独立进程：

| 进程 | 负责内容 | 进程数量 |
|---|---|---|
| API 服务器 | HTTP 服务、OpenAI 路由、分词、多模态输入处理，以及向客户端推流 | 默认 1 个，或在数据并行下每个 rank 配 1 个 |
| 引擎核心（Engine core） | 调度器、KV 缓存管理器，以及向工作进程派发任务的循环 | 每个数据并行 rank 配 1 个 |
| GPU 工作进程（GPU worker） | 模型权重以及单张 GPU 上的前向传播计算 | 每张 GPU 配 1 个，即每个引擎核心下为张量并行度乘以流水线并行度 |

API 服务器与引擎核心之间通过 ZeroMQ 套接字通信，引擎核心与其工作进程之间则通过共享内存队列通信。在数据并行配置下，还会额外增加一个协调器进程，用来保持各个 rank 步调一致。

## 计算进程总数 {#s-why-vllm-runs-three-kinds-of-process-count-the-processes}

vLLM 设计文档给出了进程数量的计算公式：将 API 服务器数量、数据并行引擎核心数量与 GPU 工作进程数量相加，若启用数据并行则再加 1 个协调器。例如，以 `-tp 4` 启动的服务会运行 1 个 API 服务器、1 个引擎核心和 4 个工作进程，共 6 个进程。

排查故障时这一点至关重要：工作进程崩溃会反映在引擎核心日志中，而分词器慢则表现为 GPU 空闲但首词元耗时很长。阅读日志时，第一步永远是确认那一行日志是由哪个进程输出的。

```figure
id: fig-8-1
kind: tree
title: 四张 GPU 对应的六个进程
claim: 张量并行度为 4 的服务器会运行六个进程：一个 API 服务器、一个引擎核心和四个 GPU 工作进程。
caption: 自上而下阅读，每个工作进程独占一张 GPU。依据 vLLM v0.31.0 设计文档绘制。
```

## 为什么不用线程 {#s-why-vllm-runs-three-kinds-of-process-why-not-threads}

同一个 Python 进程内的线程依然共享全局解释器锁，因此无法消除等待。使用独立进程还让 vLLM 能够单独重启或替换其中某个组件。例如仓库中就包含一个用 Rust 编写的实验性前端，它可以替换 Python API 服务器，并通过相同的套接字与同一个引擎核心通信。

多进程也有代价：每个请求和每次输出都要跨越进程边界拷贝。不过与一次模型计算步相比，这点拷贝开销微乎其微，因此设计上选择了接受这一代价。环境变量 `VLLM_ENABLE_V1_MULTIPROCESSING=0` 可以改为让引擎核心直接运行在 API 服务器进程内。可复现性指南在离线推理时就利用了这一开关，因为单进程能让调度顺序完全可重复。

```takeaways
- API 服务器、引擎核心和 GPU 工作进程各自运行在独立进程中。
- 进程总数等于 API 服务器数 + 引擎核心数 + GPU 工作进程数（数据并行时另加 1 个协调器）。
- 阅读日志行之前，先看清楚是哪个进程打出来的。
```

Sources: vLLM v0.31.0 源码（vllm/v1/engine/core.py、vllm/v1/engine/core_client.py、vllm/v1/executor/multiproc_executor.py、vllm/envs.py、rust/README.md）、vLLM v0.31.0 文档（docs/design/arch_overview.md、docs/usage/reproducibility.md）。
