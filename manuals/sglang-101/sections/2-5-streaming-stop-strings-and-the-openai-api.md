# 流式输出、停止词与 OpenAI API

> SGLang 在调度器里检查停止条件、在反分词器里拼接文本，并且只有原生 /generate 端点才汇报被 OpenAI 格式省略的耗时与缓存详情。

你在聊天窗口里流式输出回复，停止词前面的最后一个词却总是慢半拍才蹦出来；或者在开启投机采样后，停止词本身竟然漏进了输出文本里；又或者客户端完全看不到 `cached_tokens`，让你无从判断 prompt 是否命中了缓存。这三个现象，全都是“文本在哪里生成”和“谁来上报什么数据”的设计结果。

学完本节后，你能分清何时该用原生 `/generate` 端点、何时用 OpenAI 端点，读懂原生响应里的每一个耗时字段，并解释流式文本有时停顿等待的原因。

## 同一台服务器上的两套 API {#s-streaming-stop-strings-and-the-openai-api-two-apis-on-one-server}

**原生 API（Native API）：** SGLang 自带的端点，核心是 `POST /generate`。它接收文本或 token id 以及 `sampling_params`，并返回包含 SGLang 内部诊断数据的 `meta_info` 对象。

**OpenAI API：** `/v1/chat/completions`、`/v1/completions` 与 `/v1/models` 端点，返回 OpenAI 客户端期望的标准格式。服务器会在分词前先替你套用聊天模板。

两套端点在内部构造的是完全相同的请求，也同样流经[第 2.1 节](#s-sglang-serve-and-the-three-processes)介绍的三个进程。唯一区别在于最终返回给调用方的内容。

## 原生响应告诉了你什么 {#s-streaming-stop-strings-and-the-openai-api-what-the-native-response-tells-you}

我们的采集套件向原生接口发送了一条要求在温度 0 下生成 12 个 token 的请求：

```listing
title: 一条原生 /generate 响应
source: capture/out/generate.txt
lang: json
note: 省略了 output_ids 列表与 weight_versions 列表。
---
{
  "text": " Paris, and the capital of Germany is Berlin. The capital",
  …
  "meta_info": {
    "id": "e272e3ffc4064bfeaa0223b86408e107",
    "finish_reason": {
      "type": "length",
      "length": 12
    },
    "prompt_tokens": 5,
    …
    "num_retractions": 0,
    …
    "queue_time": 0.0002437499351799488,
    "reasoning_tokens": 0,
    "completion_tokens": 12,
    "cached_tokens": 2,
    …
    "cached_tokens_details": {
      "device": 2,
      "host": 0
    },
    "dp_rank": null,
    "e2e_latency": 0.9496850408613682,
    …
    "first_token_latency": 0.8885334208607674,
    …
    "decode_throughput": 179.8807619469758,
    …
  }
}
```

里面每一个字段都能回答你在生产排障时会追问的问题：

- `finish_reason` 说明停止原因：这里是 `length`，因为请求要求生成 12 个 token 且刚好生成满 12 个。
- `queue_time` 为 0.24 ms，说明这条请求几乎没有排队；高负载下当请求积压时这个数字会急剧攀升。
- `first_token_latency` 为 889 ms、`e2e_latency` 为 950 ms，可见在冷启动或刚启动的服务器上绝大部分时间都花在了首 token 上。
- `num_retractions` 为 0；[第 2.3 节](#s-admission-and-retraction)解释过它一旦非零意味着什么代价。
- `cached_tokens` 显示 5 个 prompt token 中有 2 个命中，而且全部来自设备显存，没有来自主机内存。

我们套件的第一条请求就命中了 2 个 token，背后有个简洁的原因：服务器在开始接客前会先用 `The capital city of France is` 这句提示做内部预热 {{code}}，而我们的 prompt 是 `The capital of France is`，前两个 token 刚好在基数树上匹配到了预热文本——前缀缓存并不区分是谁发出的前缀。

## OpenAI 响应告诉了你什么 {#s-streaming-stop-strings-and-the-openai-api-what-the-openai-response-tells-you}

```listing
title: OpenAI 聊天接口的响应
source: capture/out/generate.txt
lang: json
note: 省略了 id、创建时间与元数据块。
---
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Ardens",
        "reasoning_content": null
      },
      "logprobs": null,
      "finish_reason": "stop",
      "matched_stop": 151645
    }
  ],
  "usage": {
    "prompt_tokens": 21,
    "total_tokens": 25,
    "completion_tokens": 4,
    "prompt_tokens_details": {
      "cached_tokens": 0
    },
    "reasoning_tokens": 0
  },
```

我们让模型用一个词说出任意一颗行星的名字，4-bit 量化的 0.6B 小模型回答了“Ardens”，但这并不是一颗真实存在的行星。用小模型评估推理引擎时务必把账算清楚：引擎本身完美完成了工作，它在遇到轮次结束 token 151645 时准确停止，并报告了 `matched_stop`。

OpenAI 的 usage 里之所以能看到 `cached_tokens`，完全是因为我们在启动服务器时加了 `--enable-cache-report`。如果不加这个标志，虽然 SGLang 依然会对每条请求计算缓存命中，但在 OpenAI 响应的 usage 中会省去缓存详情 {{code}}；而原生 `meta_info` 无论如何都会报告 `cached_tokens`。

给 Mac 读者的特别提示：在 v0.5.22 的 MLX 后端上，除非传入 `--mlx-enable-sampling`，否则 decode 一律是贪心采样，因此 `temperature`、语法掩码和输出 logprobs 都会被忽略——`sglang serve` 的帮助文本也明确写了这一点。我们的测试套件使用的是温度 0，所以两边输出一致。[第 4.6 节](#s-deterministic-inference-and-logprobs)专门讨论 GPU 上的采样与 logprobs。

## 停止词在哪里检查 {#s-streaming-stop-strings-and-the-openai-api-where-stop-strings-are-checked}

**停止条件（Stop condition）：** 终止一条请求的规则，可以是停止 token、停止字符串、正则表达式、`max_new_tokens` 上限、主动中止或语法约束结束。

SGLang 在每一步结束后在调度器内部按固定顺序检查停止条件 {{code}}，并且**停止字符串的检查排在结束符（EOS）之前**。源码注释给出了理由：投机采样在单步中可能接受多个 token，如果只按单个 token 检查就只会截掉最后一个 token，导致停止字符串的前半截泄漏到输出里。反分词器只负责把匹配到的停止文本从最终输出中裁剪掉。

```figure
id: fig-2-5
kind: sequence
title: 带停止词的单条流式请求处理时序
claim: 调度器决定请求何时停止，反分词器将 token id 转为文本，而输出流控制器会暂扣可能构成停止词前缀的尾部文本。
caption: 从上到下阅读。蓝色生命线为 SGLang 进程，橄榄绿生命线为客户端，靛蓝虚线箭头为流式分片。行为取自 v0.5.22 的 schedule_batch.py、output_streamer.py 与 detokenizer_manager.py。
```

## 为什么流式输出有时会卡顿等待 {#s-streaming-stop-strings-and-the-openai-api-why-streamed-text-waits}

有两条规则会推迟分片下发 {{code}}：

- **不完整的多字节字符。** 反分词器为每条请求维护两个偏移量来做增量解码。如果新解码文本末尾停在一个不完整的 UTF-8 字符上，它会等待下一个 token 到达再一起下发。
- **潜在的停止词前缀。** 如果当前文本的尾部恰好匹配某个停止词的开头部分，输出流控制器会暂扣这段尾部文本。如果后续 token 拼出了完整停止词，暂扣文本就永远不会发给客户端；如果没有拼出，暂扣文本会随下一个分片一并放出。

在默认的 `--stream-interval 1` 下，SGLang 每一步都会尝试推流。即使是非流式请求，在服务器内部也会每 50 个 token（`SGLANG_FORCE_STREAM_INTERVAL`）汇报一次进度，以便 TokenizerManager 追踪状态 {{code}}。

## 真实事故：永远挪不动的反分词器 {#s-streaming-stop-strings-and-the-openai-api-an-incident-the-detokenizer-that-never-moved}

当输出 token 永远无法凑成完整字符时，这条“不完整字符等待”规则就会付出高昂代价 {{issue #34740}}。只要文本结尾处于替换字符 U+FFFD，反分词器就会持续等待；那些永远拼不成完整字符的字节 token 不会推进解码偏移量，结果每多生成一步都要把整段尾部从头重新解码一遍，计算量随长度平方增长。报告者在 DeepSeek-V4-Pro 上用一个不断输出 id 100（解码为 U+FFFD）的测试配置复现了该问题；我们核查时该 issue 仍处于开启状态。

## 我们的建议 {#s-streaming-stop-strings-and-the-openai-api-our-position}

调试、压测或编写自有客户端时，优先使用原生 `/generate` 端点。它的 `meta_info` 会直接告诉你每条请求的排队时间、首 token 延迟、缓存命中数和回退次数，而 OpenAI 格式装不下其中大部分信息。

对于已经采用 OpenAI 协议的应用，直接使用 OpenAI 兼容端点，并务必在启动每台服务器时加上 `--enable-cache-report`，让客户端也能看到缓存命中率。我们未测出开启该标志带来的额外开销，而[第 3 部分](#s-prefix-friendly-prompts)会说明这个数字到底有多值钱。

```takeaways
- 调试和性能压测使用 /generate 并读取其 meta_info 字段。
- 启动服务器时加上 --enable-cache-report，让 OpenAI 客户端也能看见 cached_tokens。
- 流式文本尾部刚好撞上停止词前缀时，做好出现短暂暂扣延迟的预期。
- 用小模型测试回答出错时，要把模型能力与服务引擎表现分开评判。
```

Sources: python/sglang/srt/entrypoints/http_server.py (预热 prompt、/generate), python/sglang/srt/entrypoints/openai/serving_chat.py (enable_cache_report), python/sglang/srt/managers/schedule_batch.py (update_finish_state, check_match_stop_str_prefix), python/sglang/srt/managers/scheduler_components/output_streamer.py, python/sglang/srt/managers/detokenizer_manager.py, python/sglang/srt/environ.py (SGLANG_FORCE_STREAM_INTERVAL), python/sglang/srt/arg_groups/fields/serving.py（v0.5.22）; capture/out/generate.txt 与 capture/one_request.py; capture/out/serve-help.txt（--mlx-enable-sampling 说明）; issue https://github.com/sgl-project/sglang/issues/34740。
