---
id: request-400-max-tokens
title: 长回答触发了 HTTP 400
card: scenarios
kind: incident
level: 1
roles: [applied-ai-engineer, forward-deployed-ai-engineer, inference-engineer]
rounds: [screen, debugging]
tags: [http-400, max-tokens, max-model-len, kv-pool, support]
minutes: 15
lessons: []
manuals: [vllm-101#s-troubleshoot-by-symptom, vllm-101#s-count-the-memory-before-you-pick-a-gpu, vllm-101#s-fix-out-of-memory-at-startup]
practice: []
cheatsheet: []
related: [scenarios/startup-oom-shared-gpu]
updated: 2026-11-03
system:
  version: vLLM 0.31.0
  model: Qwen/Qwen3-0.6B
  hardware: the shared second L4 of a two-GPU node, with another user's processes on it
source:
  - manuals/vllm-101/capture/gpu/out-l4/livecheck-2026-10-22.txt
  - manuals/vllm-101/sections/7-1-troubleshoot-by-symptom.md
  - manuals/vllm-101/sections/2-1-count-the-memory-before-you-pick-a-gpu.md
  - manuals/vllm-101/sections/2-2-fix-out-of-memory-at-startup.md
---

## Situation

一个产品团队用单台 vLLM 服务运行 `Qwen/Qwen3-0.6B`，支撑内部写作工具。他们收到一张支持工单：“API 拒绝长回答”。原来客户端为了不让模型把回答截断，将 `max_tokens` 设成了 50000，结果所有这类请求都在任何词元流式返回之前立刻收到 HTTP 400。较短的请求则一切正常。

工单要求平台团队“把限制关掉”。你带着错误响应体、服务端启动日志以及手册接手了这张工单。

## Evidence

- [客户端收到的错误响应](evidence/the-error.txt)
- [服务端启动时的 KV 池大小与最大序列长度](evidence/the-pool-at-startup.txt)
- [被服务端在自身上限处截断的一次请求](evidence/a-cut-answer.txt)
- [针对该状态码的故障排查条目](evidence/the-troubleshooting-entry.txt)
- [当池中容纳的用户数过少时的四种选择](evidence/four-ways-to-fit-more.txt)

## Questions

1. 阅读错误响应体。它比较了哪两个数字，又点出了哪个参数？
2. 服务端从哪里得到第二个数字，它和 KV 池有什么关系？
3. 工单要求关闭限制。真正合理且诚实的两个修复方案是什么，各自应由谁去改？
4. 另一张工单报告了同样的状态码，但报错消息点名的是提示词长度。两者的区别在哪里，该如何修复？

## Walkthrough

1. **查看响应体。** 错误消息写明 `max_tokens=50000` 不能大于 `max_model_len=40960`，且 `param` 字段点名了 `max_tokens`。服务端在调度任何计算之前就会先校验请求里的数值，因此 400 会立即返回，一个词元也不会生成。客户端申请的输出额度超出了单次请求允许携带的上限。
2. **查看启动日志。** 服务端从模型配置推导出单条请求最长为 40,960 个词元，并依据 9.02 GiB 的 KV 缓存内存算出了 84,480 个词元的池容量。第二行紧接着指出，这个池子同时能容纳 2.06 个满长度请求。最大长度是单次请求的预算上限，而 KV 池是所有人的总预算。申请 50,000 个输出词元的请求，就算在空载服务器上也会超出第一道预算。
3. **看看被截断的回答长什么样。** 在同一轮核查会话中跑过一个 `max_tokens` 为 64 的请求，服务端以完成原因 `length` 结束了它。客户端本就该通过这种方式得知回答被截断：流在结束时返回 `length` 而非 `stop`。把 `max_tokens` 设成一个天文数字并不是防止截断的正道，检查完成原因才是识别截断的方法。
4. **看清这种报错的两种形态。** 故障排查条目列出了两种情况。当提示词词元数加上 `max_tokens` 超过上限时，报错会点名模型最大上下文长度并给出实际计数；而当 `max_tokens` 自身单独超过上限时，报错就如本工单所示。两种情况下的修复方式都是同一对选择：要么在客户端缩短提示词或减小 `max_tokens`，要么在 KV 池允许的前提下在服务端调高最大长度。
5. **确认服务端调整项的优先级顺序。** 当 KV 池容纳不下足够用户时，手册按代价从低到高列出了四种手段，排在第一的恰恰是把最大长度下调到用户实际发送的最长上下文。这张工单却反其道而行之：调高上限会让单条请求占据更大比例的池子。启动日志早就写明池子里本来就只放得下约两个满长度请求。放大上限意味着满长度下的并发用户数更少，因此必须经过测量评估再决策，不能为了关工单就随手调大。

## Resolution

这个限制是预算保护，而不是缺陷。客户端在单请求上限为 40,960 词元的服务器上请求 50,000 个输出词元，服务端在开展任何工作前就拒绝了它。客户端的修复是按产品真实需要设置一个远低于上限的 `max_tokens`，同时检查完成原因，让回答被截断的情况对用户可见；那个 64 词元的检查就演示了这一点：服务端在截断时会明确报告 `length`。

服务端侧虽然也存在修改余地，但带有严格前提。只有在实测过用户实际发送的“最长提示词加回答”之后，且确认单条该长度请求加上其他并发用户依然放得进 KV 池时，才能调大 `--max-model-len`。在 84,480 词元的池子里，上限每往上提一截，能同时容纳的满长度请求数量就会从启动日志显示的 2.06 继续往下掉。启动检查从反方向强制执行了同一条规则：一旦池子连一条满长度请求都放不下，服务就会拒绝启动，正如手册中共享 GPU 在只有 2,912 词元空间却要求 2,928 词元时直接启动失败那样。

## Wrong turns

- "在服务端把这个限制关掉。" 最大长度限定了单次请求最多能占用多少 KV 缓存，整个池子也是按它来规划并发余量的。没有这个上限，一条请求就能吃掉大半个池子，把其他用户全饿死。
- "把 max_tokens 设成刚好等于这个上限。" 那样一旦加上提示词，总和还是会超过上下文长度，服务端依然会返回同一类 400 错误的另一种形态，点名提示词词元超限。
- "一直调高最大长度，直到工单不再出现。" 上限越长，同时能容下的请求就越少。必须先测出真实的最长请求，再核算池子放不放得下。
- "直接重试请求。" 400 是在校验请求体里的数字，原封不动重发只会得到完全一样的拒绝结果。

## Generalize

来自模型服务端的 HTTP 400 通常是运维人员有意设下的预算边界。读出报错消息里的两个数字，搞清每一侧分别归谁控制，然后去改真正出错的那一侧：客户端的请求参数，或者服务端经过测量校准的上限。永远不要为了消掉工单而拆掉限制，并且要教会客户端去检查完成原因，而不是索要没有边界的输出长度。

## Taught in

vLLM 手册在[故障排查章节](../../../manuals/vllm-101/sections/7-1-troubleshoot-by-symptom.md#a-request-returns-http-400-about-the-maximum-context-length)列出了该状态码的两种形态，在[内存核算章节](../../../manuals/vllm-101/sections/2-1-count-the-memory-before-you-pick-a-gpu.md#decide-what-to-change)排定了服务端调整手段的顺序，并在[启动 OOM 修复章节](../../../manuals/vllm-101/sections/2-2-fix-out-of-memory-at-startup.md#fix-a-shared-gpu)展示了启动阶段对同一预算规则的校验。
