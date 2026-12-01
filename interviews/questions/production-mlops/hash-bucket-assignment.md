---
id: hash-bucket-assignment
title: 解读提示词路由器的实验分流代码
card: production-mlops
kind: code-reading
level: 2
roles: [ai-evaluation-reliability-engineer, applied-ai-engineer, ai-data-engineer]
rounds: [coding, debugging]
tags: [ab-testing, assignment, hashing, prompt-versions]
minutes: 8
lessons: [phases/11-llm-engineering/13-production-app]
manuals: []
practice: []
cheatsheet: [production-llm-app, progressive-delivery]
related: [production-mlops/split-ratio-mismatch, production-mlops/evals-or-ab-test]
updated: 2026-11-03
---

这段来自生产应用的代码为请求选择提示词版本。请解释它的作用、为什么把用户 ID 和实验名称拼接起来做哈希，以及实验配置里的数字 10 对单个用户在一周内的体验意味着什么。

```python
AB_EXPERIMENTS = {
    "general_chat_v2_test": {
        "template": "general_chat",
        "control": "v1",
        "variant": "v2",
        "traffic_pct": 10,
    },
}


def select_prompt(template_name, user_id, variables):
    versions = PROMPT_TEMPLATES.get(template_name)
    if not versions:
        raise ValueError(f"Unknown template: {template_name}")
    version = "v1"
    for exp_name, exp in AB_EXPERIMENTS.items():
        if exp["template"] == template_name:
            bucket = int(hashlib.md5(f"{user_id}:{exp_name}".encode()).hexdigest(), 16) % 100
            if bucket < exp["traffic_pct"]:
                version = exp["variant"]
            else:
                version = exp["control"]
            break
    template = versions.get(version, versions["v1"])
    return template, template.template.format(**variables)
```

## Short answer

这段代码把用户 ID 与实验名称拼接后计算哈希，对 100 取模，将分桶号小于流量百分比的用户路由到实验组（variant）。该哈希是确定性的，因此同一用户在整个实验周期内的每次请求都会落入同一个分组。在哈希键中加入实验名称可以保持两场实验的分桶彼此独立，使上一场测试中见到实验组的用户不会原封不动地成为下一场测试的实验组。当流量百分比设为 10 时，大约十分之一的用户整周内每次请求都会看到实验组版本，而其余用户始终不会看到。

## Full answer

### 逐行解析

1. 默认版本为 `v1`，因此未配置实验的模板总能正常解析。
2. 循环查找当前模板对应的实验，并在命中第一条时立即跳出。同一时间每个模板只运行一个实验。
3. 分桶号通过对 `user_id:exp_name` 计算哈希、转为整数再对 100 取模得到，取值范围为 0 到 99。
4. 桶号小于 `traffic_pct` 的进入实验组，其余全部进入对照组。
5. 使用请求参数渲染所选模板。

### 为什么哈希必须是确定性的

本课明确强调：按用户 ID 做哈希分桶，绝不能随机抽样。按请求随机抽取会让同一个用户在两套提示词之间来回跳变，导致用户看到前后矛盾的行为，并把单个用户指标混入两个分组中。按用户固定分组还能让曝光计数准确代表独立用户数，而这正是实验统计分析的前提。

### 为什么键里要包含实验名称

如果不加实验名称，同一个用户在每场实验中的桶号都完全相同，于是永远是同一批十分之一的用户落入实验组。这会让多场实验之间产生相关性，前一场实验的残留效应会带入下一场。实验名称起到了加盐（salt）的作用，为每场实验提供独立切分。

### 需要留意的细节

- 对 100 取模决定了最小调整步长为一百分点。若要更细粒度的比例，需要增大模数。
- 课程演示向选择器传入了 1000 个合成用户 ID 并打印对照组与实验组占比。这是一种低成本的样本比例检查，应当纳入自动化测试。
- 代码中的 `break` 意味着同一模板下配置的第二个实验永远不会运行。虽然配置结构体现了这一点，但代码没有任何告警提示。

## Follow-ups

- **Level 2:** 为什么同一用户在多次请求中会始终留在同一个分组？ Expected: 因为对相同的用户 ID 和实验名称做哈希每次都会得到完全相同的分桶号。
- **Level 2:** 为同一个模板配置了两个实验，会发生什么？ Expected: 循环在命中第一个实验后就执行 `break` 退出，因此第二个实验永远不会分流到任何人。
- **Level 3:** 为什么不单独对用户 ID 做哈希？ Expected: 否则同一批用户会进入每场实验的实验组，导致实验结果彼此关联，产生跨实验的残留混杂效应。
- **Level 3:** 演示脚本是如何检查分流比例的，线上还应补充什么？ Expected: 脚本将 1000 个合成 ID 传入选择器并打印两边占比。线上还应当对真实曝光日志执行同样检查，作为样本比例失衡（SRM）校验。

## Wrong answers

- "在百分比下方做随机抽取更简单，效果也一样。" 随机抽取按请求生效，会导致同一用户在对照组和实验组之间来回切换、看到两套提示词。
- "这里用的哈希函数不够强，所以分流有漏洞。" 这里的哈希不是安全控制，只需要具备确定性且分布均匀即可。
- "这个百分比代表请求占比。" 它代表的是用户占比，因为分桶按用户计算且保持固定。

## Taught in

[生产级应用课程](../../../phases/11-llm-engineering/13-production-app/)构建了这个基于哈希实验分流的提示词路由器，并在演示中校验了分流比例。
