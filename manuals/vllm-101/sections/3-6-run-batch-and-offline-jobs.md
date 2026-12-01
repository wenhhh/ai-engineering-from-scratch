# 运行批处理与离线推理任务

> 当没人盯着首 token 延迟时，就把并发往上推，直到总吞吐量不再增长为止。

你需要连夜处理一大批提示词。学完本节后，你将能够在不关心单条延迟的情况下榨取最高的每秒输出 token 数。

**我们的实测结果：** 在 L4 上运行 Qwen3-8B 时，总输出吞吐在 32 并发处停止增长，峰值在每秒 274 个 token 左右。

## 选择离线类还是在线服务器 {#s-run-batch-and-offline-jobs-pick-the-offline-class-or-the-server}

如果手头是一份固定的提示词列表，离线 `LLM` 类可以直接在你的 Python 进程中拉起引擎，省去 HTTP 网络层和客户端调优：

```python
from vllm import LLM, SamplingParams

prompts = ["Summarize the history of Lisbon in three sentences.", "Write a haiku about the sea."]
llm = LLM(model="Qwen/Qwen3-8B")
params = SamplingParams(temperature=0.7, max_tokens=256)
outputs = llm.generate(prompts, params)
for out in outputs:
    print(out.outputs[0].text)
```

在一次调用中传入整份列表。引擎会自动调度所有提示词，始终让批处理保持满载。

如果输入是一份 OpenAI 请求格式的 JSONL 文件，可以使用批处理命令：

```bash
vllm run-batch -i requests.jsonl -o results.jsonl --model Qwen/Qwen3-8B
```

当任务需要由其他服务动态提交，或者批处理必须与在线实时流量共享同一张 GPU 时，再使用在线服务器。

## 找出吞吐量停止增长的拐点 {#s-run-batch-and-offline-jobs-find-where-throughput-stops-growing}

只要没人等首 token，唯一重要的就是总输出吞吐。不断调高并发，直到总输出不再上涨为止。

2026-10-17，我们在 L4 的[全速时钟会话](#l4-sessions)中用 `Qwen/Qwen3-8B` 跑了 512-token 提示词测试：输出吞吐从单用户的 13.5 tok/s 一路涨到 32 用户的 273.9 tok/s；但到了 64 用户时跌回 241.4 tok/s，因为缓冲池已满且 GPU 触发了降频。2026-10-18 的另一组以每秒 4 条固定速率发请求的测试则跑出了 286.6 tok/s（对应 1,245 MHz 对比 1,275 MHz）。可见在这张卡上，产出最高点就在大约 32 个并发请求左右；继续加并发只会让每条请求等得更久。

你实际环境的吞吐天花板取决于模型、提示词与回答长度以及缓冲池大小。请用你自己的长度配置跑一遍[基准压测流程](#s-benchmark-your-server-in-15-minutes)来定位拐点。

## 为批处理任务调高上限 {#s-run-batch-and-offline-jobs-raise-the-limits-for-a-batch-job}

有两个上限控制着批处理规模，它们的默认值取决于 GPU 显存以及你运行 vLLM 的方式：

- `--max-num-seqs` 限制同时运行的请求数量。
- `--max-num-batched-tokens` 限制单步处理的 token 总数。离线 `LLM` 类的默认值高于在线服务器；vLLM 官方文档建议在追求吞吐时将其设到 8,192 以上，尤其是在大显存 GPU 上运行小模型时。

各档 GPU 对应的默认值见[别让长提示词卡住短请求](#s-keep-long-prompts-from-stalling-short-ones)。

更大的 token 预算能让长提示词用更少的调度步完成 prefill；虽然活跃生成流在单步中拿到的占比会下降，但离线批处理根本不在乎这一点。

我们在 DGX Spark 上实测过预算调优：低请求速率下 16,384 会拉长输出 token 间隔，具体数据见[长提示词调优页](#s-keep-long-prompts-from-stalling-short-ones)。不过我们尚未针对纯批处理作业专门测试这一参数。

## 检查运行状态 {#s-run-batch-and-offline-jobs-check-the-run}

盯紧 `vllm:num_requests_running` 和 `vllm:kv_cache_usage_perc`。如果缓存使用率长期贴近 1 且仍有请求排队，说明瓶颈在缓冲池容量，可通过开启 FP8 KV cache 或缩短最大上下文长度来扩容；如果运行请求数已经顶到 `--max-num-seqs` 上限而缓存还有富裕，则直接调高序列上限。

```takeaways
- 面对固定提示词列表时使用离线 LLM 类，并一次性传入整个列表。
- 逐步提高并发度直到总输出停止增长；在我们的 L4 上拐点大约是 32 个并发用户。
- 为批处理任务调高 token 预算，因为离线场景无需顾虑首 token 变慢的代价。
```

Sources: capture/gpu/summary/l4.json (load.vllm, rate.vllm), vLLM v0.31.0 官方文档 (docs/configuration/optimization.md), vLLM v0.31.0 源码 (vllm/entrypoints/llm.py, vllm/entrypoints/cli/).
