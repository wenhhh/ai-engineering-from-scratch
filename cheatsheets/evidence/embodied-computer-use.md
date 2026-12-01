# Evidence: cheatsheets/embodied-computer-use.md

缩写: L21 = phases/12-multimodal-ai/21-embodied-vlas-openvla-pi0-groot, L25 = phases/12-multimodal-ai/25-multimodal-agents-computer-use, A21 = phases/14-agent-engineering/21-computer-use-agents, B11 = phases/15-autonomous-systems/11-browser-agents, BA = projects/browser-agent, DC = projects/desktop-control. d = docs/en.md, c = code/main.py.

## 核心术语 (concepts)
- VLA 将图像与指令映射为动作命令: L21/d:142
- 每维 256 个分箱，各对应词表 ID: L21/d:32, 143
- FAST 通过 DCT 加量化把 30 步压至 ~10 Token: L21/d:53-55, 144
- 流匹配动作头以矫正流输出 50 步序列: L21/d:61, 146
- System 1 / System 2 双系统: L21/d:73-74, 147
- GUI 定位输出 (x, y): L25/d:157
- 混合智能体结合截图与无障碍树: L25/d:74, 160
- 读写边界控制: B11/d:58, 100

## VLA 动作格式对比 (comparison)
- 架构模式行（PaLM-X + 离散分箱、Llama 7B + 离散分箱、流匹配头、双系统人形）: L21/c:99-104
- 动作输出：RT-2 每步 10 Token L21/d:32. OpenVLA 256 分箱 L21/d:45. π0 连续 50 步 L21/d:61. GR00T 先子目标后关节指令 L21/d:73-74
- 频率：RT-2 3-5 Hz L21/d:41, OpenVLA A100 上 4-5 Hz L21/d:49, π0 等效 50 Hz L21/d:63, GR00T ~1 Hz 与 50-100 Hz L21/d:73-74
- 网络与机器人数据比 ~1:1、~0.5:1、相近: L21/d:94. GR00T 仿真到现实数据: L21/d:78
- 权重开闭源情况: L21/c:99-104

## 代码中的动作分词器 (annotated-code)
- discretize(action, bins=256): L21/c:15, 86
- 分箱索引与截断: L21/c:19-20
- undiscretize 与分箱宽度 2/255 ~ 0.0078: L21/c:25, 87, 92
- fast_compress(trajectory, keep_coeff=4), bins=32: L21/c:41-42, 69
- dct(series)[:keep_coeff]: L21/c:52
- continuous_flow_count = 1 单头输出: L21/c:71, 75

## 多模态智能体循环 (flow)
1. 截取浏览器屏幕截图: L25/d:23
2. 解析截图、URL 与目标生成计划: L25/d:24
3. 每步输出一个结构化 JSON 动作: L25/d:25, 30, 66
4. 单步安全服务拒绝不安全动作: A21/d:43
5. apply_action(state, action): L25/c:66, 92
6. 观察下一截图，重复直到 done: L25/d:27-28, L25/c:24

## GUI 动作模式 (task-table)
- click: L25/c:15
- type: L25/c:16
- scroll: L25/c:17
- drag: L25/c:18
- select: L25/c:19
- navigate: L25/c:21
- screenshot_region: L25/c:23, 裁剪放大 L25/d:143
- done: L25/c:24

## 浏览器智能体回执流程 (architecture, 6 nodes, 6 edges)
- 任务 name、email、allowedOrigin: BA/solution/main.ts:31-37
- runAgent maxSteps = 5: BA/solution/main.ts:128
- choose 返回 fill、click、done、blocked: BA/solution/main.ts:38-42, 75
- 驱动器 observe、act、capture: BA/solution/main.ts:43-47
- 通过 pixels.py greenFraction 执行 inspectPNG: BA/solution/main.ts:115-127, BA/solution/pixels.py:47
- 回执 status、trace、visual: BA/solution/main.ts:144-149
- 边 greenFraction > 0.0005: BA/solution/main.ts:145
- 边 blocked 提前返回: BA/solution/main.ts:137-138

## 运行实践项目 (command-table)
- --init 未实现前失败: BA/README.md:9, 12
- --all --path --strict: BA/README.md:19
- node cli.ts --task samples/contact.json --output browser-run.json: BA/README.md:21
- --live 需先设置 BROWSE_BIN: BA/README.md:54
- rustc --edition 2021 cli.rs -o desktop-cli: DC/README.md:21
- ./desktop-cli samples/actions.tsv desktop-frames 输出 PPM 帧与 trace.txt: DC/README.md:22, 40

## 默认值与限制 (defaults)
- maxSteps 为 5，1 到 100 整数: BA/solution/main.ts:128-130
- max_steps 为 8: BA/solution/cli.ts:50
- greenFraction 为 0.0005: BA/solution/main.ts:145
- submitLabel Save request 须可用、非危险、唯一: BA/solution/main.ts:104-113
- CLI 中 max_calls 32: DC/solution/cli.rs:8, DC/README.md:46. Controller::new 拒绝 0 或 >100: DC/solution/main.rs:137-139
- 文本长度 200，禁空串与控制字符: DC/solution/main.rs:178
- 夹具缩放 scale 1.0，范围 (0, 4.0]: DC/solution/main.rs:100, 28-30
- 超时 20000: BA/solution/main.ts:225, BA/solution/cli.ts:34

## 错误与修复 (troubleshooting)
- origin changed: BA/solution/main.ts:77-78
- missing or ambiguous field: BA/solution/main.ts:96-97
- completion values disagree: BA/solution/main.ts:99-100
- unsafe or ambiguous submit: BA/solution/main.ts:104-113
- stalled: BA/solution/main.ts:159-160
- screenshot-error，CLI 退出码 2: BA/solution/main.ts:150-156, BA/API.md:25
- stale frame: DC/solution/main.rs:166-169
- action budget exhausted: DC/solution/main.rs:150-151

## 提示词注入防御对比 (comparison)
- 正常页面在所有防御下均正常提交: B11/c:104-105, 124
- 可见文本注入：naive 发往 /api/exfil B11/c:108-115, sanitizer 捕获 B11/c:51-55, 159, rw_boundary 阻断 B11/c:119-122
- URL 片段注入：sanitizer 漏检 B11/c:59, 160, rw_boundary 阻断 B11/c:161
- 薄弱点：naive 轻信页面文本 B11/c:103, sanitizer 不检查 URL B11/c:59, rw_boundary 依赖准确的内容来源 B11/c:162-163

## 关键数据 (concepts)
- 30 Hz 即每次动作 33ms: L21/d:25
- 覆盖 22 种机器人的 970k 轨迹: L21/d:47
- 在 100-1000 条演示上做 LoRA: L21/d:88
- OSWorld 38.1%、WebArena 58.1%、WebVoyager 87%: A21/d:35
- 纯浏览器 13 种动作，Online-Mind2Web ~70%: A21/d:40-41
- ~11.3% 假阴性，258 项困难子集: B11/d:28
- AgentVista 前沿 27-40%，开源 10-20%: L25/d:98

## 问答 (qa)
- 纯机器人数据在分布外指令下失效: L21/d:96
- 仅用户直接指令才算授权: A21/d:56, 124
- 防御提高成本，无法根除整类问题: B11/d:52

## 安全技巧 (tips)
- 在 VLA 外置控制层设关节、速度与空间限位: L21/d:102-107
- 每步动作前运行安全分类器: A21/d:60, 123
- 登录、购买、删除前人工确认: A21/d:62, 75, 127
- 按任务配置工具白名单: B11/d:59
- 仅使用最小作用域凭证: B11/d:60
