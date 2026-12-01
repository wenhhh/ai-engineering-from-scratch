---
id: rl-custom-reward-take-home
title: 为 GRPO 编写并验证自定义奖励函数
card: post-training
kind: take-home
level: 3
roles: [applied-ai-engineer, inference-engineer]
rounds: [take-home, coding]
tags: [grpo, reward-function, custom-reward, float32, miles]
minutes: 30
lessons: []
manuals: [miles-101#s-write-a-custom-reward, miles-101#s-how-rollout-functions-plug-in, miles-101#s-troubleshoot-by-symptom, miles-101#s-keep-runs-comparable]
practice: [grpo-advantages]
cheatsheet: [miles-rl]
related: [post-training/grpo-groups-teach-nothing]
updated: 2026-11-03
---

居家作业（Take-home）。你使用的 RL 框架支持通过导入路径（import path）替换自定义的奖励函数，用以给每条采样回答打分。请为一个最终答案为数值的任务编写奖励函数，制定测试计划，并说明在启动长程训练之前，如何证明你的奖励函数不会破坏 GRPO 的优势值（advantage）计算。函数与测试计划请保持简短，确保能在五分钟内读完。

## Short answer

编写一个异步函数，接收运行参数与单个样本，分别从回答和标签中提取最后一个数值，当两者按数值相等时返回 1.0，否则返回 0.0，从而保证 142 永远不会错误匹配 42。使用人工标注好分数的十条回答对其进行测试，其中必须包含正确、错误、空字符串以及在长度上限处被截断的回答，因为空回答导致的崩溃会让整步采样停摆。随后验证优势值计算：同一组内所有回答得分相同时，每个成员的优势值必须严格为 0，而小数奖励在 float32 舍入下可能会破坏这一性质。

## Full answer

### 奖励函数实现

```python
import re


def last_number(text):
    found = re.findall(r"-?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?", text.replace(",", ""))
    return float(found[-1]) if found else None


async def custom_rm(args, sample, **kwargs):
    answer = last_number(sample.response)
    label = last_number(str(sample.label))
    return 1.0 if answer is not None and answer == label else 0.0
```

来自手册的三条规则：必须写成 `async def`，因为框架会 await 返回结果，普通函数会在第一次调用时直接报错；函数接收运行参数与单个样本，回答位于 `sample.response`，标签位于 `sample.label`；如果返回字典，需用奖励键参数指定存放分数的字段名，若启用了组级别标志，函数会收到整组列表并需返回每个样本对应的分数。

### 接入训练流程

将模块保存在挂载的实验目录中，把该目录加入 `PYTHONPATH`，并通过 `--custom-rm-path my_rewards.custom_rm` 传入导入路径。导入成功时，第一行 `rollout 0` 日志会打印出该函数产出的奖励分数。导入失败时，日志会出现 `ModuleNotFoundError`，但训练不会自动退出：手册中的测试任务曾挂起两小时、零步推进，而看门狗未触发，因为引擎只打印了 44 行错误日志。此时需手动停止容器、修好路径再重启。

### 测试计划

1. 在跑任何 GPU 任务前，先在容器内用一条手写样本调用一次：回答 "So the answer is 42." 搭配标签 "42" 必须返回 1.0。
2. 用十条人工评分的样本测试：正确、错误、不同格式的正确答案、带千分位逗号的数字、空回答、不含数字的回答、达到长度上限被截断的回答、负数标签、小数标签，以及包含两个数字且最后一个正确的回答。
3. 挂载该奖励跑一次两步试运行；读取第一步的 `rollout/raw_reward`，并抽查几条日志样本与人工打分对比。

### 证明优势值计算无误

GRPO 会从每个奖励中减去组均值，再除以组标准差。二元奖励能得到精确均值，因此同分样本组的每个成员都会严格得到 0。小数奖励却可能出错：在 float32 下，16 个 0.3 的均值并不严格等于 0.3，除以接近 0 的标准差后，舍入余数会被放大到每条回答约 0.029。如果需要引入部分得分，请选用 float32 能精确表示的值（例如 0.25 的倍数），并在长程运行前实测一组同分样本是否能得到全零优势值。

### 选用最小挂钩点

仅调整打分规则只需要替换奖励钩子。组过滤器和生成函数保持原样，从而保留原有的批处理、指标统计以及概率差检查。

## Follow-ups

- **Level 3:** 为什么要按数值比较而不是按字符串比较？ Expected: 这样可以避免末尾多余的零或千分位逗号导致正确答案被判错，也能防止 142 因包含子串而错误匹配 42。
- **Level 3:** 如果任务的答案是自由文本，需要改变什么？ Expected: 改变提取与打分方式；若内置的重叠度或选择题评分器适用，应优先选用已充分测试的内置实现，并沿用同样的十条回答测试计划。
- **Level 4:** 哪种内置奖励会对错误答案返回负一，这会改变下游的什么？ Expected: DAPO 风格奖励返回一个包含分数的字典，因此需要配合指定奖励键参数；负号只改变奖励均值，不会破坏二值奖励在同分组上的零优势性质。
- **Level 4:** 如何在不重新采样的情况下测试奖励函数的改动？ Expected: 将某次运行的采样样本保存下来，仅用训练器回放它们，这样每版候选奖励函数都在完全相同的一批样本上打分。

## Wrong answers

- "写成普通同步函数就行，参数帮助里就是这么写的。" 框架会 await 返回结果，普通函数第一次调用就会失败；必须使用异步函数（async）。
- "部分得分在 0 到 1 之间随便返回什么浮点数都可以，GRPO 都能处理。" float32 无法精确表示的小数会导致同分样本组出现非零优势值；必须四舍五入到精确值并用同分组验证。
- "不用管空回答情况，模型总会写点东西出来。" 被截断或为空的回答几乎每一步都会送进奖励函数，一旦在此崩溃就会让整步采样中断。

## Taught in

[《Miles 101》第 3.5 节](../../../manuals/miles-101/sections/3-5-write-a-custom-reward.md)给出了函数代码、导入规则与 float32 优势值检查，[第 8.5 节](../../../manuals/miles-101/sections/8-5-how-rollout-functions-plug-in.md)解释了为何奖励钩子是此类改动最小的接入点。
