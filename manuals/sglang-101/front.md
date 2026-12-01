# 如何阅读本手册

> 安装 SGLang、部署你的模型，然后对照我们在调整参数时实测到的数字，搞清楚究竟哪少数几个配置真正影响你的业务流量。

本手册写给本周就想在自己的 GPU 上部署一个开源模型的工程师。全书从“让服务端成功答复第一个请求”起步，最终带你搭建出一套可测量、可稳定运行的推理集群。

下面几条命令可以创建环境、安装 SGLang、启动服务端并向它发送一次请求：

```bash
uv venv --python 3.12
source .venv/bin/activate
uv pip install --prerelease=allow "sglang==0.5.22"
sglang serve --model-path Qwen/Qwen3-8B --host 127.0.0.1 --port 30000 \
  --enable-cache-report --enable-metrics --mem-fraction-static 0.85
curl -s http://127.0.0.1:30000/generate -H 'Content-Type: application/json' \
  -d '{"text": "The capital of France is", "sampling_params": {"max_new_tokens": 12, "temperature": 0}}'
```

[第 1.1 节](#s-install-sglang-and-serve-your-first-model)会逐步执行这些命令，并给出每一步的预期输出以及常见报错的解决方法。我们在搭载 SGLang 0.5.22 的 NVIDIA L4 上实际运行了上述 uv 安装与服务端启动命令；Apple silicon 相关步骤来自我们在 Mac 上的实机运行，Docker 命令则遵循 SGLang 官方安装文档。本手册中每一组实测数字均会指明来源机器：NVIDIA L4、NVIDIA DGX Spark 或 Mac。

## 读完本手册后你可以做到 {#s-front-what-you-can-do-after-this-manual}

- 安装 SGLang、部署模型，并在约十分钟内从其两套 API 获得首次响应。
- 为你的 GPU 规划 KV 缓存池大小，并修复发生显存溢出（OOM）的服务端。
- 针对业务流量特征调优服务端：共享提示词、长文档、高并发用户或 FP8 量化。
- 对自己的服务端执行基准测试，并通过运行指标在生产环境中持续观测。
- 决定如何扩展到多张 GPU，并在采信他人发布的基准测试前做出独立判断。

## 读者对象 {#s-front-who-this-manual-is-for}

你已经通过 API 调用过模型，现在希望亲手自建开源模型服务。你了解词元（token）与 GPU 的基本概念，但此前尚未调优过推理服务引擎，希望在为算力付费前先弄清哪些配置真正起作用。

在 0.5.22 版本中，`sglang serve --help` 会列出 535 个选项，而 SGLang 官方文档逐一解释了它们的含义。本手册会告诉你第一天上线应该改动哪些参数、哪些默认值实际上假设了一台你并不拥有的机器，以及每一项改动在我们的 GPU 上产生了什么效果。

## 章节编排 {#s-front-how-the-parts-are-ordered}

第 1 部分启动服务端并做健康检查。第 2 部分跟踪单次请求穿过三个进程与调度器的全过程。第 3 部分聚焦 KV 缓存——它决定了单张 GPU 能服务多少并发用户。

第 4 部分加速每一次前向传播，第 5 部分测量服务端性能。第 6 部分将单模型扩展到多张 GPU。第 7 部分讨论生产运维，并以强化学习收尾。参考附录汇总了速查表以及[本手册的编写方法](#s-ref-how-this-manual-was-made)：

```parts
```

每一节末尾都设有“我们的立场”小节，明确给出行动建议与简短的操作清单。当天就要解决线上问题时，可先读这一部分；想弄清背后原因时，再通读其余内容。

全书另有七节前置课程，对本手册应用的核心概念做更深入的原理拆解：[推理服务内部机制](phases/17-infrastructure-and-production/04-vllm-serving-internals)手写分页注意力与连续批处理；[推理指标与有效吞吐（Goodput）](phases/17-infrastructure-and-production/08-inference-metrics-goodput)定义各项指标；[EAGLE-3 投机解码](phases/17-infrastructure-and-production/05-eagle3-speculative-decoding)构建 EAGLE-3；[生产级量化](phases/17-infrastructure-and-production/09-production-quantization)讲解各类量化格式；[自建推理服务选型](phases/17-infrastructure-and-production/28-self-hosted-serving-selection)、[推理优化](phases/10-llms-from-scratch/12-inference-optimization)与[提示词缓存](phases/11-llm-engineering/15-prompt-caching)构成了完整拼图。而本手册自身始终聚焦于 SGLang。

## 插图配色 {#s-front-colour-in-figures}

每种颜色在全书所有插图中始终代表同一种含义：

```palette
```

[图 0.1](#fig-0-1)借助我们抓取到的真实交互，演示各种箭头样式的含义。

```figure
id: fig-0-1
kind: sequence
title: 如何读懂本手册中的时序图
claim: 每种箭头样式对应一种交互类型，且图中每个标签都取自真实录制运行的名称、消息或数字。
caption: 请按编号顺序自箭尾向箭头方向阅读每一行，标签下方的说明标出了样式名称。数据来自 capture/out/cache-experiment.txt、server-default.log 以及第 3.2 节的显存溢出运行。
```

Sources: manual.json; capture/gpu/out-l4/server-default.command.txt, capture/gpu/out-l4/generate.txt; capture/out/serve-help.txt, cache-experiment.txt, server-default.log; docs/docs/get-started/install.mdx（v0.5.22 版）
