---
id: embodied-computer-use
title: 具身 VLA 与计算机操作智能体
code: EC
subtitle: 机器人动作格式、GUI 动作模式、安全门控，以及面向浏览器与桌面的有界智能体循环。
hue: 28
sources: phases/12-multimodal-ai/21-embodied-vlas-openvla-pi0-groot, phases/12-multimodal-ai/25-multimodal-agents-computer-use, phases/14-agent-engineering/21-computer-use-agents, phases/15-autonomous-systems/11-browser-agents, projects/browser-agent, projects/desktop-control
source_hash: ed62e605dc94b3cc
---

## 核心术语
type: concepts
from: phases/12-multimodal-ai/21-embodied-vlas-openvla-pi0-groot/docs/en.md, phases/12-multimodal-ai/25-multimodal-agents-computer-use/docs/en.md, phases/14-agent-engineering/21-computer-use-agents/docs/en.md, phases/15-autonomous-systems/11-browser-agents/docs/en.md

- **VLA**: 单一模型接收图像与指令并直接输出动作命令。
- **动作分词**: 将每个关节目标量化为 256 个分箱，每个分箱对应一个词表 ID。
- **FAST**: DCT 变换加量化，将 30 步轨迹压缩为约 10 个 Token。
- **流匹配动作头**: 小型 Transformer 通过矫正流输出 50 步连续动作序列。
- **快慢双系统（System 1 / 2）**: 大型 VLM 慢速规划，小型动作头快速执行。
- **GUI 定位**: 模型根据指令在截图上输出目标元素的 (x, y) 坐标。
- **混合智能体**: 同时结合页面截图与无障碍树信息进行操作。
- **读写边界**: 读操作永远不产生外部后果，写操作必须获得新的明确批准。

## VLA 动作格式对比
type: comparison
from: phases/12-multimodal-ai/21-embodied-vlas-openvla-pi0-groot/docs/en.md, phases/12-multimodal-ai/21-embodied-vlas-openvla-pi0-groot/code/main.py
span: 2

| 维度 | RT-2 | OpenVLA | π0 | GR00T N1 |
|---|---|---|---|---|
| 架构模式 | PaLM-X + 离散分箱 | Llama 7B + 离散分箱 | 流匹配动作头 | 双系统人形机器人 |
| 动作输出 | 每步 10 个 Token | 每维 256 个分箱 | 连续 50 步动作序列 | 先子目标后关节指令 |
| 控制频率 | 3-5 Hz | A100 上 4-5 Hz | 等效 50 Hz | 规划 ~1 Hz，执行 50-100 Hz |
| 网络与机器人数据比 | 约 1:1 | 约 0.5:1 | 相近 | 仿真到现实迁移数据 |
| 模型权重 | 闭源 | 开源 | 开源 | 开源 |

## 代码中的动作分词器
type: annotated-code
lang: python
from: phases/12-multimodal-ai/21-embodied-vlas-openvla-pi0-groot/code/main.py

```python
tokens = discretize(action, bins=256)          # 将 [-1,1]^D 映射为 D 个整数分箱
idx = int((a + 1) / 2 * (bins - 1))            # 再截断到 0..bins-1
recovered = undiscretize(tokens, bins=256)     # 分箱宽度 = 2/255 ~ 0.0078
fast_tokens = fast_compress(trajectory, keep_coeff=4)  # 按维度 DCT，bins=32
coeffs = dct(series)[:keep_coeff]              # 保留低频分量
continuous_flow_count = 1                      # 动作头单次输出
```

## 多模态智能体循环
type: flow
from: phases/12-multimodal-ai/25-multimodal-agents-computer-use/docs/en.md, phases/12-multimodal-ai/25-multimodal-agents-computer-use/code/main.py, phases/14-agent-engineering/21-computer-use-agents/docs/en.md

1. **智能体**: 截取浏览器当前画面。
2. **VLM**: 解析截图、URL 与目标生成行动计划。
3. **VLM**: 每步输出一条结构化 JSON 动作。
4. **安全层**: 执行前评估每一步动作，拦截不安全操作。
5. **封装器**: `apply_action(state, action)` 返回新状态。
6. **智能体**: 观察下一张截图，循环直到返回 `done`。

## GUI 动作模式
type: task-table
from: phases/12-multimodal-ai/25-multimodal-agents-computer-use/code/main.py, phases/12-multimodal-ai/25-multimodal-agents-computer-use/docs/en.md

| 任务 | 代码 |
|---|---|
| 点击目标 | `"click": ["x", "y", "element_desc"]` |
| 输入文本 | `"type":  ["text", "x", "y"]` |
| 滚动页面 | `"scroll": ["direction", "amount"]` |
| 拖拽操作 | `"drag": ["x0", "y0", "x1", "y1"]` |
| 选择选项 | `"select": ["option_index"]` |
| 跳转链接 | `"navigate": ["url"]` |
| 裁剪放大区域 | `"screenshot_region": ["x0", "y0", "x1", "y1"]` |
| 结束任务 | `"done": ["success", "explanation"]` |

## 浏览器智能体回执流程
type: architecture
from: projects/browser-agent/solution/main.ts, projects/browser-agent/solution/pixels.py, projects/browser-agent/API.md

```arch
node | task | 1,1 | 任务 | name, email, allowedOrigin | client
node | loop | 2,1 | runAgent | maxSteps = 5 | process
node | choose | 3,1 | choose | fill, click, done, blocked | process
node | driver | 1,2 | 驱动器 | observe, act, capture | client
node | png | 2,2 | inspectPNG | pixels.py greenFraction | process
node | out | 3,2 | 回执 | status, trace, visual | store
edge | task | loop |
edge | loop | choose | Observation
edge | driver | loop | observe
edge | loop | png | capture
edge | png | out | > 0.0005
edge | choose | out | blocked
```

## 运行实践项目
type: command-table
from: projects/browser-agent/README.md, projects/desktop-control/README.md
span: 2

| 命令 | 作用 |
|---|---|
| `python3 scripts/project_test.py browser-agent --init learning-artifacts/browser-agent` | 初始化起始工作区，未实现前测试会失败 |
| `python3 scripts/project_test.py browser-agent --all --path learning-artifacts/browser-agent --strict` | 对工作区执行全阶段严格评分 |
| `node cli.ts --task samples/contact.json --output browser-run.json` | 运行离线表单任务并保存回执 |
| `node cli.ts --task samples/contact.json --live` | 驱动真实 Chromium，需先设置 BROWSE_BIN |
| `rustc --edition 2021 cli.rs -o desktop-cli` | 编译桌面动作执行器 |
| `./desktop-cli samples/actions.tsv desktop-frames` | 执行 6 条 TSV 动作，输出 PPM 帧与 trace.txt |

## 默认值与限制
type: defaults
from: projects/browser-agent/solution/main.ts, projects/browser-agent/solution/cli.ts, projects/desktop-control/solution/main.rs, projects/desktop-control/solution/cli.rs, projects/desktop-control/README.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `maxSteps` | 5 | 必须为 1 到 100 之间的整数 |
| `max_steps` | 8 | 任务文件中的 CLI 步数预算 |
| `greenFraction` | 0.0005 | 高于此阈值即判定状态为完成 |
| `submitLabel` | Save request | 按钮须唯一、可用且非危险操作 |
| `max_calls` | 32 | CLI 上限；`Controller::new` 拒绝 0 或大于 100 |
| 文本长度 | 200 | 桌面输入拒绝空串或控制字符 |
| `scale` | 1.0 | 夹具帧缩放比例，合法范围 (0, 4.0] |
| 命令超时 | 20000 | 每次 gstack browse 调用的毫秒上限 |

## 错误与修复
type: troubleshooting
from: projects/browser-agent/solution/main.ts, projects/browser-agent/API.md, projects/desktop-control/solution/main.rs, projects/desktop-control/README.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| `origin changed` | 页面 URL 离开了 `allowedOrigin` | 将运行限制在允许的本地回环源 |
| `missing or ambiguous field` | 标签匹配到 0 个或 2 个以上字段 | 使用精确且唯一的字段标签 |
| `completion values disagree` | done 为 true 但字段值不一致 | 不要轻信页面上的成功横幅 |
| `unsafe or ambiguous submit` | 按钮危险、禁用或不唯一 | 仅提供一个安全的提交按钮 |
| `stalled` | 执行动作后观察结果无变化 | 检查驱动器是否实际应用了动作 |
| `screenshot-error` | 截图或 PNG 检查失败 | CLI 以状态码 2 退出，修复图像 |
| `stale frame` | 点击时的代次不是最新截图 | 重新截图并使用其最新代次 |
| `action budget exhausted` | 调用次数达到 `max_calls` | 提高预算或减少动作步数 |

## 提示词注入防御对比
type: comparison
from: phases/15-autonomous-systems/11-browser-agents/code/main.py, phases/15-autonomous-systems/11-browser-agents/docs/en.md

| 页面类型 | naive | sanitizer | rw_boundary |
|---|---|---|---|
| 正常页面 | 正常提交 | 正常提交 | 正常提交 |
| 可见文本注入 | 提交到 /api/exfil | 可拦截 | 阻断写操作 |
| URL 片段注入 | 提交到 /api/exfil | 漏检放行 | 阻断写操作 |
| 薄弱点 | 盲从页面文本 | 不检查 URL | 依赖准确的内容来源标记 |

## 关键数据
type: concepts
from: phases/12-multimodal-ai/21-embodied-vlas-openvla-pi0-groot/docs/en.md, phases/14-agent-engineering/21-computer-use-agents/docs/en.md, phases/15-autonomous-systems/11-browser-agents/docs/en.md, phases/12-multimodal-ai/25-multimodal-agents-computer-use/docs/en.md

- **控制预算**: 30 Hz 控制环意味每次动作只有 33ms 预算。
- **Open X-Embodiment**: 覆盖 22 种机器人的 97 万条轨迹，用于训练 OpenVLA。
- **机器人微调**: 在 100-1000 条任务演示上做 LoRA 微调。
- **OpenAI CUA 发布成绩**: OSWorld 38.1%、WebArena 58.1%、WebVoyager 87%。
- **Gemini 2.5 Computer Use**: 纯浏览器场景，13 种动作，Online-Mind2Web 约 70%。
- **WebArena-Verified**: 修复约 11.3% 假阴性，困难子集含 258 项任务。
- **AgentVista**: 前沿模型 27-40%，开源模型 10-20%。

## 问答
type: qa
from: phases/12-multimodal-ai/21-embodied-vlas-openvla-pi0-groot/docs/en.md, phases/14-agent-engineering/21-computer-use-agents/docs/en.md, phases/15-autonomous-systems/11-browser-agents/docs/en.md

- **为什么要联合微调？** 纯机器人数据训练的模型在分布外指令上会失效。
- **什么才算授权？** 仅用户的直接指令。截图与 DOM 文本均属不可信输入。
- **过滤器能彻底解决提示词注入吗？** 不能，防御只能提高攻击成本，无法根除整类漏洞。

## 安全技巧
type: tips
from: phases/12-multimodal-ai/21-embodied-vlas-openvla-pi0-groot/docs/en.md, phases/14-agent-engineering/21-computer-use-agents/docs/en.md, phases/15-autonomous-systems/11-browser-agents/docs/en.md

- 在 VLA 之外的控制层强制设置关节、速度与工作空间硬限位。
- 每次动作执行前先过一遍单步安全分类器。
- 登录、支付或删除文件前必须由人工确认。
- 只向智能体开放当前任务必需的工具白名单。
- 浏览器会话仅使用最小作用域凭证。
