# 训练多轮与工具调用智能体

> 智能体 rollout 包含多轮对话与工具调用，Miles 通过你按名称指定的生成函数（generate function）来驱动整个过程。

数学题 rollout 是一问一答；而智能体 rollout 是一段连续对话：模型生成文本、调用工具、读取返回结果，然后继续生成。每一轮都会新增 token，训练器必须严格按照引擎实际生成出来的 token 序列来打分。

学完本节后，你能为智能体训练配方选定合适的起点，并掌握保持各轮 token 一致的关键设置。

我们未在 GB10 上实跑智能体配方，本页内容整理自 Miles 源码与官方示例。

## 从现有示例起步 {#s-train-an-agent-start-from-an-example}

Miles 内置了多个智能体配方，其中两个位于实验性目录中。先挑选与你的任务最接近的示例，再替换其中的工具和数据集：

| 示例 | 智能体完成的工作 |
|---|---|
| `retool_v2` | 编写 Python 代码、在沙箱中运行，并在推理过程中使用输出结果 |
| `search-r1`（实验性） | 在多轮交互中调用搜索工具 |
| `swe-agent-harbor-docker` | 在本地 Docker 沙箱中完成代码与终端任务 |
| `tau-bench`（实验性） | 通过工具调用服务模拟客户请求 |

`retool_v2` 还提供了一种模式，可通过 `--fully-async --num-gpus-per-node 1` 在单块 GPU 上运行，这是单 GPU 实验环境最直接的起点。

## 选择生成函数 {#s-train-an-agent-choose-the-generate-function}

每条样本的 rollout 都由生成函数完成。Miles 内置了三种生成函数：单轮、多轮和智能体工具调用。你也可以通过 `--custom-generate-function-path` 指定自己的函数（传入 Python 导入路径）。

生成函数接收一条样本、采样参数以及路由器地址，并负责填充样本数据：token 序列、引擎给出的对数概率以及损失掩码（loss mask）。损失掩码标出哪些 token 是模型生成的——只有这些 token 计入损失计算；工具返回的输出属于上下文，不是模型输出。

## 保持每轮 token 精确一致 {#s-train-an-agent-keep-the-tokens-of-each-turn-exact}

在多轮对话之间，智能体循环常会把 token 解码成文本，再重新分词成 token。这个来回转换可能会改变 token 切分边界，导致训练器评分的序列根本不是引擎当初生成的序列。

Miles 通过会话服务器（session server）在每一轮之间直接传递原始 token 输入与 token 输出，从而避免重新分词偏差。配合 `--use-session-server`，路由器还会把同一段对话的所有轮次固定发往同一台引擎，使每一轮都能直接复用前面几轮的 KV 缓存。

[第 4.2 节](#s-handle-long-responses)介绍的部分 rollout（partial rollout）无法与这些配方配合使用：会话服务器以及多轮/智能体生成函数都会明确拒绝它。

## 需要关注的指标 {#s-train-an-agent-what-to-watch}

- 模型生成的 token 与工具返回的 token 比例。如果大部分 token 都来自工具输出，模型每一步能学到的内容就很少。
- 训练器与引擎之间的对数概率差（见[第 5.2 节](#s-check-the-first-step)）。如果差值远高于单轮任务的正常区间，往往意味着轮次之间发生了 token 不一致。
- 单步耗时。工具执行会增加挂钟时间，在此期间 GPU 处于等待状态。

```takeaways
- 从最接近你任务的 Miles 智能体示例起步。
- 为工具输出加上损失掩码，确保只对模型生成的 token 计算损失。
- 开启会话服务器，保持每轮 token 精确一致并复用 KV 缓存。
```

Sources: Miles 示例（retool_v2, search-r1, swe-agent-harbor-docker, tau-bench）、生成函数中心、会话服务器与路由器参数（main 08752a12）; Miles 全异步训练文档。
