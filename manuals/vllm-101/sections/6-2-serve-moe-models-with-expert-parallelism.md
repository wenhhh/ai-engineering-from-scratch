# 用专家并行部署 MoE 模型

> 专家并行可将混合专家（MoE）模型的各个专家分散到多张 GPU 上；不过对于小型 MoE 模型，单张 GPU 依然能够胜任。

当你需要部署混合专家（Mixture-of-Experts, MoE）模型时，读完本节可以判断何时启用专家并行才真正有帮助。

**我们的结论：**单台 DGX Spark 未开启专家并行即成功运行了 Qwen3-30B-A3B，在 64 个并发用户下达到每秒 239 个词元。

## 了解 MoE 模型的特殊之处 {#s-serve-moe-models-with-expert-parallelism-know-what-changes-with-a-moe-model}

混合专家层包含大量专家网络，而每个词元在推理时只激活其中少数几个。以 `Qwen/Qwen3-30B-A3B-Instruct-2507` 为例，总参数量为 300 亿，但每个词元仅激活约 30 亿参数。这意味着模型需要能容纳全部权重的显存空间，但单步计算量只占其中一小部分。

## 模型放得下时优先从单卡起步 {#s-serve-moe-models-with-expert-parallelism-start-with-one-device-if-the-model-fits}

在我们的 DGX Spark 上，单颗 GB10 即可容纳完整的 BF16 模型。权重占用 56.93 GiB，服务器在 64 个用户下达到了 239.3 tok/s。单卡部署完全没有跨 GPU 通信开销。只要模型权重和 KV 缓存能放进单卡，就应当从单卡开始。

我们的读数说明：当一个批次包含大量词元时，会命中许多不同的专家，因此随着批大小增大，每次解码步需要读取的权重比例也随之增加。在显存带宽受限的设备上，这会导致单词元耗时随批大小上升。在我们的 GB10 上，单词元耗时中位数从 1 个用户时的 32 ms 升至 64 个用户时的 244 ms。

## 为大模型开启专家并行 {#s-serve-moe-models-with-expert-parallelism-add-expert-parallelism-for-large-models}

在单台配备八张 GPU 的机器上，可以将专家分散到所有卡上：

```bash
vllm serve <model> --data-parallel-size 8 --enable-expert-parallel
```

对于单机放不下的模型（例如大型 DeepSeek 模型），需要在每台机器上分别执行命令。以下示例使用两台各配八张 GPU 的机器。首先按 vLLM 专家并行指南在两台机器上安装 DeepEP 与 DeepGEMM。它们不包含在常规安装中，如果在未安装 DeepEP 的情况下选用 DeepEP 后端，服务会在启动时直接退出。第一台机器负责接收请求：

```bash
vllm serve <model> --enable-expert-parallel \
  --all2all-backend deepep_low_latency \
  --data-parallel-size 16 --data-parallel-size-local 8 \
  --data-parallel-address 192.168.1.100 --data-parallel-rpc-port 13345
```

第二台机器以无头（headless）模式运行，不启动 API 服务器。它的起始 rank 等于前面机器上的 rank 总数：

```bash
vllm serve <model> --enable-expert-parallel \
  --all2all-backend deepep_low_latency \
  --data-parallel-size 16 --data-parallel-size-local 8 \
  --data-parallel-start-rank 8 \
  --data-parallel-address 192.168.1.100 --data-parallel-rpc-port 13345 \
  --headless
```

将地址设为第一台机器的 IP，并在两台机器上使用相同的 RPC 端口。跨机场景下，vLLM 文档使用 DeepEP 内核完成词元交换。

开启专家并行后，每张 GPU 只存放部分专家，词元会被路由到对应专家所在的 GPU 计算后再传回；而注意力层则在每张 GPU 上以数据并行方式运行。这种全对全（all-to-all）的词元交换非常依赖 GPU 之间的高速互联。

在大规模部署下，还有两项特性很有用：

- **专家负载均衡。** 由于部分专家收到的词元数量远超其他专家，`--enable-eplb` 可以动态迁移高负载专家以均衡压力。
- **弹性专家并行。** 支持在运行中的部署里动态增减 GPU。v0.32 版本已为 Model Runner V2 引入该特性。

这部分未在我们的硬件上实测。我们每台测试机只有一张 GPU，因此尚未运行过专家并行。

## 检查配置效果 {#s-serve-moe-models-with-expert-parallelism-check-the-setup}

在多卡部署中，请观察单词元耗时随并发负载增长的变化曲线，并与更少 GPU 跑同一模型的结果对比。如果单词元耗时的增长速度明显快于总输出吞吐量的提升，说明 GPU 之间的数据交换已经成为计算步的瓶颈。

```takeaways
- MoE 模型需要能装下全部专家的显存，但每个词元只消耗少量专家的计算量。
- 只要单卡放得下就从单设备起步，因为单卡没有任何跨卡交换开销。
- 当模型大到单机无法容纳时，再配合高速互联启用专家并行。
```

Sources: capture/gpu/summary/gb10.json（load.vllm）、capture/gpu/out-gb10/server-load-vllm.log、vLLM v0.31.0 文档（docs/serving/expert_parallel_deployment.md）、vLLM v0.31.0 源码（vllm/config/parallel.py）、v0.32.0 发行说明。
