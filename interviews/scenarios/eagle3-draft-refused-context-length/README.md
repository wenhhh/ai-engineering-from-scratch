---
id: eagle3-draft-refused-context-length
title: 声明 2,048 位置上限而被拒的草稿模型
card: scenarios
kind: incident
level: 2
roles: [inference-engineer, applied-ai-engineer]
rounds: [debugging, ml-depth]
tags: [speculative-decoding, eagle3, draft-model, context-length, startup]
minutes: 20
lessons: []
manuals: [sglang-101#s-speculative-decoding]
practice: []
cheatsheet: []
related: [scenarios/speculation-depth-vs-batch]
updated: 2026-11-03
system:
  version: SGLang 0.5.22
  model: Qwen/Qwen3-30B-A3B-Instruct-2507 with the lmsys/SGLang-EAGLE3-Qwen3-30B-A3B-Instruct-2507-SpecForge-Nex draft, and Qwen/Qwen3-8B with the Tengyunw/qwen3_8b_eagle3 draft
  hardware: one GB10 with unified memory, and one L4 as the second machine
source:
  - manuals/sglang-101/capture/gpu/out-gb10/server-eagle3-no-env.log
  - manuals/sglang-101/capture/gpu/out-gb10/server-eagle3.command.txt
  - manuals/sglang-101/capture/gpu/out-gb10/server-eagle3.log
  - manuals/sglang-101/capture/gpu/out-l4/server-eagle3-no-env.log
  - manuals/sglang-101/sections/4-4-speculative-decoding.md
---

## Situation

某团队计划在 GB10 上的混合专家（MoE）推理服务中启用 EAGLE-3 投机解码。他们照着手册配方选定了草稿模型与投机形状：三步、top-k 为一、四个草稿词元。结果服务在草稿工作进程内直接启动失败，抛出一条关于两个上下文长度的 `ValueError`，调度器子进程随后退出。

同一天早些时候，有位同事在 L4 上为稠密 8B 模型启用了相同特性（使用其专属训练的草稿模型），未改任何配置就顺利启动了。团队于是认为公开发布的 30B 草稿模型存在缺陷，准备向作者提交问题工单并索要新草稿模型。在工单发出之前，你被叫来对比查看这两份启动日志。

## Evidence

- [被拒绝启动的堆栈回溯末尾](evidence/the-refusal.txt)
- [L4 上无任何覆盖设置时加载的 8B 目标与草稿模型](evidence/l4-draft-loaded.txt)
- [L4 启动的设置日志行](evidence/l4-pool-and-context.txt)
- [成功启动所用的完整命令](evidence/the-command-that-started.txt)
- [设置环境变量后同一项长度检查的输出](evidence/override-accepted.txt)
- [目标模型与草稿模型各自的内存池日志](evidence/pool-with-draft.txt)
- [该环境变量的实际作用与局限性说明](evidence/what-the-variable-does.txt)

## Questions

1. 报错是由目标模型还是草稿模型抛出的，这项检查对比了哪两个数字？
2. L4 上的组合未做任何修改就正常启动了。两份草稿模型配置之间有什么差异？
3. 错误信息中点名了一个环境变量。设置它会改变什么，又会让什么保持原样？
4. 查看成功启动的内存池日志行。草稿模型消耗了多少显存，开启投机解码后设置了哪项请求并发上限？
5. 基准测试用的提示词只有 512 个词元。手册中的哪起事故揭示了 2,048 位置草稿模型在长输入下的表现，上线生产前你应当如何测试？

## Walkthrough

1. **从堆栈回溯底部向上读到第一个认识的栈帧。** 调用链从调度器进入 `maybe_init_draft_worker`，再进入 EAGLE 草稿工作进程，最终在模型配置的 `_derive_context_length` 中抛出错误。可见这项校验归属草稿模型配置。它把目标模型的上下文长度 262144 与自己为草稿推导出的长度 2048 做比较，由于目标长度更大而拒绝启动。报错信息的最后一句指明了绕过方式：设置 `SGLANG_ALLOW_OVERWRITE_LONGER_CONTEXT_LEN=1`。
2. **与 L4 组合对比。** 在 L4 上，目标模型加载后剩余 6.41 GB 可用显存，类型为 `LlamaForCausalLMEagle3` 的草稿模型又占用了 1.90 GB，最终内存池容纳 8,827 个词元，设置行显示 `context_len=40960`。那份草稿配置自身声明了 40,960 个位置，与它的目标模型完全匹配，所以检查自然不会拦截。是否需要这个环境变量取决于具体草稿模型配置，而不是 EAGLE-3 机制本身。手册给出的规则是：设置前先核对两份配置里的 `max_position_embeddings`。
3. **查看成功启动的记录。** 手册配方里针对这组模型的启动命令开头就带上了该环境变量。设置后，262144 与 2048 不匹配的警告仍会打印，但紧接着下一行说明变化已生效：草稿模型的 `max_position_embeddings` 被覆盖为 262144。手册对其语义给出了精确界定：这个环境变量仅仅移除了启动检查，并没有教会草稿模型去理解长提示词。
4. **评估草稿模型的显存代价。** 目标模型内存池容纳 216,775 个词元，K 和 V 各占 9.92 GB。草稿模型在 1.30 s 内加载 1.58 GB 权重后，也建了一个相同词元容量但 K 和 V 各占 0.21 GB 的缓存池。同时本次启动将 `max_running_requests` 重置为了 48，这是未手动指定时所有投机解码处理器都会强制设定的并发上限。在 L4 上，同样的草稿设计让内存池从 24,094 个词元跌至 8,827 个，可见在小显存卡上草稿模型会直接吃掉原本属于批处理的显存空间。
5. **找出被覆盖开关掩盖的真实隐患。** 手册事故列表中的 Issue #6783 记录了一个 70B 模型搭配 EAGLE-3 的案例：草稿配置声明 2,048 个位置且未配置 RoPE 缩放。结果接受长度在 1k 输入时为 3.2 个词元，到 3k 跌至 1.6，到 10k 仅剩 1.2，且在 10k 输入时开启投机的吞吐只有每秒 63.9 个词元，反而输给关闭投机时的 102.7。直到为草稿配置补上 RoPE 缩放并将位置数改为 131,072 才解决。手册里的 GB10 实验使用的是 512 词元短提示词，因此手册明确提醒该实验对长上下文毫无说明力。正确的验证方法是在你自己的最长提示词下运行服务，观察解码日志里的 `accept len`（或指标端点 `sglang:spec_accept_length`），并与同批提示词关闭投机时的单词元耗时做对比。

## Resolution

草稿模型本身并没有损坏。它的配置文件声明了 2,048 个位置，因此上下文长度校验在面对 262,144 词元的目标模型时触发了拦截。配方命令为这组搭配设置了该环境变量，随后服务顺利启动，目标池容量 216,775 词元、草稿模型占用 1.58 GB、运行请求上限 48。那份向草稿作者提缺陷的工单无需发出。

接下来团队没有把这个变量当成一劳永逸的修复，而是仅把它视作移除了前置检查。他们在最长的业务提示词上通过解码日志和指标端点实测了接受长度，并根据参数扫描中投机解码仍能胜出的并发区间手动设定 `--max-running-requests`。如果在长提示词下出现类似 Issue #6783 的接受率滑坡，后续动作应当是更换带 RoPE 缩放且位置充足的草稿配置，或对该类长流量关闭投机解码，而不是继续靠覆盖变量硬撑。

## Wrong turns

- "草稿模型坏了，向作者要一版新的。" 去掉检查后草稿模型顺利加载并正常服务。配置只声明 2,048 个位置是该草稿的设计边界，不是权重损坏。
- "在所有跑 EAGLE-3 的地方统一加上这个环境变量。" L4 上的草稿模型根本不需要这个变量，因为它的位置配置原本就和目标模型一致。只有在对比两份配置确认需要时，才针对该草稿组合开启。
- "既然覆盖变量让服务启动了，长提示词也就没问题了。" 覆盖变量仅仅屏蔽了检查。Issue #6783 中 2,048 位置的草稿在 10k 输入下接受长度跌到 1.2，导致速度比不开投机还慢。
- "把目标模型的上下文长度降到 2048 来通过检查。" 这样会把所有请求都截断在草稿模型的上限，直接放弃了选用 30B 模型所图谋的长上下文能力。应当修正草稿配置或实测其长文本表现。

## Generalize

启动阶段的拒绝本质上是两个组件之间的契约校验，最省事的绕过方式往往是关掉检查。但动手之前，务必先看清双方各自声明了什么、以及这项校验究竟在保护什么。移除检查后原本的不匹配依然存在，原本由检查代为把关的验证工作（此处即长提示词下的接受长度）也就转移成了你自己的责任。先核对双方配置，只对真正需要的组合放行检查，然后亲自实测它原本守卫的指标。

## Taught in

SGLang 101 的投机解码章节在[我们在 GB10 上的实测](../../../manuals/sglang-101/sections/4-4-speculative-decoding.md#what-we-measured-on-a-gb10)记录了这两次启动，在[无人询问的并发上限](../../../manuals/sglang-101/sections/4-4-speculative-decoding.md#the-limit-nobody-asked-for)中说明了并发限制，并在[事故记录](../../../manuals/sglang-101/sections/4-4-speculative-decoding.md#incidents)下收录了那起长提示词失效案例。
