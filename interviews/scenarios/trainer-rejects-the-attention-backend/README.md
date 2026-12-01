---
id: trainer-rejects-the-attention-backend
title: 训练器拒绝注意力后端名称
card: scenarios
kind: incident
level: 1
roles: [inference-engineer, ai-evaluation-reliability-engineer]
rounds: [screen, debugging]
tags: [rl, attention-backend, trainer, true-on-policy, miles]
minutes: 15
lessons: []
manuals: [miles-101#s-troubleshoot-by-symptom, miles-101#s-know-the-true-on-policy-limits, sglang-101#s-sglang-as-an-rl-rollout-engine]
practice: []
cheatsheet: []
related: [scenarios/dead-engine-and-watchdog]
updated: 2026-11-03
system:
  version: Miles main 08752a12 with its own SGLang 0.5.22 build
  model: Qwen/Qwen3-0.6B
  hardware: one GB10 with 128 GB of unified memory
source:
  - manuals/sglang-101/capture/gpu/out-miles/true-on-policy-error.log
  - manuals/miles-101/sections/7-1-troubleshoot-by-symptom.md
  - manuals/miles-101/sections/4-6-know-the-true-on-policy-limits.md
  - manuals/sglang-101/sections/7-2-sglang-as-an-rl-rollout-engine.md
---

## Situation

一名工程师想缩小推理引擎（Rollout engine）与训练器（Trainer）之间的对数概率差。由于推理引擎运行的是 Triton 注意力后端，她从一份示例里抄了个名称，把训练器的注意力实现也设成了 `triton`，希望两边使用同名计算核后数值能更加一致。

启动器打出第一行日志大约一分钟后，任务便终止了。训练器抛出一个 `ValueError`，容错层随即打印出一行提示，称训练器初始化失败。她询问是不是容器镜像坏了，需不需要重新拉取别的标签版本。

## Evidence

- [启动器日志行、训练器报错以及初始化失败记录](evidence/the-error.txt)
- [该报错对应的排障条目](evidence/manual-entry.txt)
- [该参数值的来历，以及两侧都接受的唯一组合](evidence/why-the-value-was-wrong.txt)
- [真正同策略（True on-policy）契约：模型范围、内核与两项检查](evidence/the-contract.txt)

## Questions

1. 是哪个进程抛出了错误，报错信息里打印出了哪一份列表？
2. 这种失败与推理引擎在启动时挂掉有什么区别？
3. 为什么推理引擎能接受的名称，传到训练器那里却成了非法值？
4. 在当前这台机器上，是否存在一组能让两边跑同一个计算核的配置？
5. 需要修改什么，下一份日志中的哪一行能表明运行处于健康状态？

## Walkthrough

1. **先读报错信息。** 训练器抛出了 `ValueError: Specified attn_implementation="triton" is not supported`，同时列出了它真正支持的名称：`eager`、`flash_attention_2`、`flash_attention_3`、`flash_attention_4`、`sdpa`、`flex_attention` 及其分页形式。紧接着来自训练器控制器的下一行在 0.7 s 后记录了 `fn=init` 的 `phase=fail`。训练器根本没有拉起来，任务如实报错并立即停止，启动器首行和失败行之间相隔仅一分钟。相比之下，如果是推理引擎死在启动阶段，任务会拖着 HTTP 503 报错空跑一整小时。
2. **对照手册排障条目。** 排障页明确收录了这一症状：给训练器指定了已安装的 transformers 库不接受的注意力名称（例如 `triton`）。检查依据就是列出支持清单的 `ValueError`，修复方法是改选清单里的某一个名称。手册自己的示例运行则直接保留了训练器的默认值。
3. **追查这个名称的来源。** 推理引擎和训练器各自维护着不同的支持清单。在 FSDP actor 中，只有当构建环境检测到 AMD GPU 时，才会启用通往引擎 Triton 注意力的桥接路径。而在 NVIDIA GPU 上，这个配置值会原封不动传给 transformers 库，而该库里根本没有名为 `triton` 的注意力实现。工程师照抄的那份示例其实是针对另一类 GPU 的。
4. **核对同策略契约。** Miles 只有一组能让两侧运行同一计算核的搭配：引擎使用 `fa3` 后端，训练器使用 `flash_attention_3`，适用范围限定在契约列出的 Qwen3 稠密模型上，且该计算核要求 GPU 计算能力在 8.0 到 9.0 之间。GB10 并不在这个区间内，因此在这台机器上没有任何配置能让两侧使用同一个计算核。手册在契约之外的建议是：盯紧概率差，并压低其中由采样器引起的这部分差距。

## Resolution

去掉训练器侧的注意力参数，或将其改为报错清单里支持的名称，推理引擎侧则保持原有后端不变。两边的支持清单本来就不相同，而且唯一能让两边实现比特级一致的组合需要 Hopper 架构 GPU，这台机器并不满足。改完后的健康运行会在几分钟内打印出 `rollout 0` 行，并且在当前机器和模型（不启用 top-p 或 top-k）下，第 0 步的对数概率差会落在 0.0136 到 0.0164 的健康区间内。

## Wrong turns

- "镜像坏了，重新拉取另一个版本标签。" 这个报错是训练器依赖库对照自身支持清单做的值校验。手册使用完全相同的镜像和默认参数就顺利跑完了全流程。
- "给推理引擎也设成和训练器一样的名称，让两边保持一致。" 推理引擎认识 `triton`，但训练器不认识。硬凑相同的名字换不来相同的计算核，训练器依然会拒绝启动。
- "直接用契约里的组合，两边都开 FlashAttention 3。" 引擎的 FA3 后端在启动时就会因为计算能力范围不符而拒绝 GB10，接着整个训练任务会在一个死掉的引擎上空转一小时。

## Generalize

两个组件就算读取同一个配置词，理解的含义也未必相同。每个组件都会拿配置去对照自己的支持清单，而能直接把支持清单打出来的报错，就是你能拿到的最快修复线索。读懂那份清单并从中挑选，不要指望同名参数就能买来相同的数值行为。服务进程与训练进程之间的比特级一致，靠的是受模型清单和硬件区间约束的严格契约，而不是一个开关参数。

## Taught in

Miles 手册在[按症状排障表](../../../manuals/miles-101/sections/7-1-troubleshoot-by-symptom.md)收录了该报错，在[理解真同策略边界页](../../../manuals/miles-101/sections/4-6-know-the-true-on-policy-limits.md)列出了双方必须满足的契约，而 SGLang 手册则在 [RL 推理引擎页](../../../manuals/sglang-101/sections/7-2-sglang-as-an-rl-rollout-engine.md)展示了同一次运行及该参数值的来源。
