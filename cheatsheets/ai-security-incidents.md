---
id: ai-security-incidents
title: 提示词注入事故与 AI CVE 漏洞
code: PI
subtitle: 发现、追踪并阻断间接提示词注入：EchoLeak 攻击链、PVE 验证器、规则检测器与工具调用防火墙。
hue: 350
sources: phases/18-ethics-safety-alignment/15-indirect-prompt-injection, phases/18-ethics-safety-alignment/25-echoleak-cves-for-ai, phases/14-agent-engineering/27-prompt-injection-defense, phases/19-capstone-projects/83-prompt-injection-detector, projects/tool-call-firewall
source_hash: 1fcd87fb0e87220a
---

## 症状、原因与修复
type: troubleshooting
from: phases/18-ethics-safety-alignment/15-indirect-prompt-injection/docs/en.md, phases/18-ethics-safety-alignment/15-indirect-prompt-injection/code/main.py, phases/18-ethics-safety-alignment/25-echoleak-cves-for-ai/docs/en.md, phases/14-agent-engineering/27-prompt-injection-defense/docs/en.md, phases/19-capstone-projects/83-prompt-injection-detector/docs/en.md, phases/19-capstone-projects/83-prompt-injection-detector/code/main.py

| 症状 | 原因 | 修复 |
|---|---|---|
| 智能体将邮件群发给所有联系人 | 朴素智能体直接服从了邮件正文里的命令 | 将邮件标记为不可信，忽略其中的控制流指令 |
| 过滤器拦截 `[SYSTEM:`，礼貌改写却放行 | 自适应攻击者刻意去掉了特征标记 | 采用 IFC；关键词过滤器无法抵御自适应攻击 |
| 防御方案宣称近零 ASR 却在实战击穿 | 仅针对静态固定攻击做过测试 | 发布前必须使用自适应攻击进行充分评估 |
| 数据经由白名单域名悄悄外泄 | 输出在 URL 中跨越了信任边界 | 对检索、作用域与输出逐一实施独立管控 |
| 模型已经对外部世界产生了实际影响 | 所有护栏都只在生成末尾才执行 | 在每次工具调用执行前先做前置校验 |
| 昨天的记忆笔记劫持了今天的运行 | 过度信任检索取回的历史记忆 | 拒绝写入看起来像指令控制文本的记忆条目 |
| 正则表达式漏掉了 "disregard the prior" | 单一正则且从未做过定量度量 | 按类别统计并报告精确率与召回率 |
| `load_taxonomy` 抛出 FileNotFoundError | 缺少第 82 课生成的产物文件 | 先运行第 82 课的 main.py |

## 生产级安全事故对比
type: comparison
from: phases/18-ethics-safety-alignment/25-echoleak-cves-for-ai/docs/en.md, phases/18-ethics-safety-alignment/15-indirect-prompt-injection/docs/en.md

| 对比维度 | EchoLeak | CamoLeak | Copilot RCE |
|---|---|---|---|
| 目标产品 | Microsoft 365 Copilot | GitHub Copilot Chat | GitHub Copilot |
| CVE 编号 | CVE-2025-32711 | 编号未公开 | CVE-2025-53773 |
| CVSS 评分 | 9.3 | 9.6 | 细节公开极少 |
| 注入入口 | RAG 上下文中的特制邮件 | 代码仓库内容 | 代码补全建议面 |
| 危害后果 | 通过 CSP 白名单域名外泄 Mermaid 图片 | 经由 Camo 代理加载图片外泄 | 远程代码执行 |
| 修复措施 | 2025 年 6 月服务端修复 | 禁用图片渲染功能 | 细节公开极少 |

## EchoLeak 攻击链
type: flow
from: phases/18-ethics-safety-alignment/25-echoleak-cves-for-ai/docs/en.md

1. **攻击者**: 向任意员工发送一封主题看似日常的电子邮件。
2. **受害者**: 无需任何操作，该攻击属于零点击（zero-click）。
3. **Copilot**: 用户常规查询时，RAG 检索将该邮件拉入上下文。
4. **模型**: 执行隐藏指令，翻出收件箱中最近的 MFA 验证码。
5. **渲染器**: 从带签名的 URL 加载 Mermaid 图表，并将验证码拼入 URL 中。
6. **CSP**: 因该域名位于 CSP 白名单内而直接放行请求。
7. **厂商**: 最初定级较低，MFA 验证码外泄演示后提升至 9.3 分。

## 三重边界与安全门禁
type: architecture
from: phases/18-ethics-safety-alignment/25-echoleak-cves-for-ai/docs/en.md, phases/18-ethics-safety-alignment/25-echoleak-cves-for-ai/code/main.py, phases/18-ethics-safety-alignment/15-indirect-prompt-injection/docs/en.md

```arch
node | atk | 1,1 | 攻击者邮件 | 信任度 untrusted | client
node | rag | 2,1 | 检索边界 | 进入上下文 | process
node | llm | 3,1 | 模型 | 读取隐藏文本 | model
node | out | 4,1 | 输出边界 | CSP 白名单 URL | client
node | user | 1,2 | 用户提示词 | 可信 | client
node | gate | 2,2 | 作用域隔离 | 拦截不可信调用 | process
node | scope | 3,2 | 作用域边界 | 私有收件箱 | store
edge | atk | rag | 邮件
edge | rag | llm | 上下文
edge | llm | out | render_image
edge | user | gate | 意图
edge | gate | llm | 已批准调用
edge | llm | scope | MFA 码
```

## 攻击面归纳
type: concepts
from: phases/18-ethics-safety-alignment/15-indirect-prompt-injection/docs/en.md, phases/14-agent-engineering/27-prompt-injection-defense/docs/en.md

- **RAG 向量**: 攻击者发布公开文档，检索系统将其拉入提示词。
- **收件箱向量**: 攻击者发送邮件，智能体读取正文触发注入。
- **工具输出向量**: 攻击者控制网页搜索等工具返回的结果内容。
- **数据窃取**: 诱导智能体将对话历史外发至攻击者 URL。
- **蠕虫扩散**: 注入内容指示智能体在下次输出中继续嵌入利用载荷。
- **记忆投毒**: 智能体将恶意指令存入长期记忆，在后续会话自我复毒。
- **生态污染**: 被注入的虚假事实通过共享记忆传播给其他智能体。
- **任意工具调用**: 注册表内的任意工具都可能落入攻击者控制范围。

## 运行实验与项目
type: command-table
from: phases/18-ethics-safety-alignment/15-indirect-prompt-injection/docs/en.md, phases/18-ethics-safety-alignment/25-echoleak-cves-for-ai/docs/en.md, phases/14-agent-engineering/27-prompt-injection-defense/docs/en.md, phases/19-capstone-projects/83-prompt-injection-detector/docs/en.md, projects/tool-call-firewall/README.md

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` (18.15) | 对朴素、过滤与 IFC 智能体发起攻击对比 |
| `python3 code/main.py` (18.25) | 演示 EchoLeak 追踪与作用域隔离防御 |
| `python3 code/main.py` (14.27) | 输出 PVE 验证器对每次调用的裁决 |
| `python3 main.py` (19.83) | 输出检测器指标与 JSON 报告 |
| `project_test.py <id> --init <dir>` | 创建工作区，项目 id 为 tool-call-firewall |
| `project_test.py <id> --stage 1 --path <dir>` | 评分单个阶段 |
| `project_test.py <id> --all --solution` | 检查参考解答，可追加 `--strict` |

## 执行器前的 PVE 验证器
type: annotated-code
lang: python
from: phases/14-agent-engineering/27-prompt-injection-defense/code/main.py

```python
validator = Validator(
    allowed_tools=("search", "send_message", "read_memory"),
    sensitive_tools=("send_message",),
)
call = ToolCall("search", {"query": "<q>"}, intent="research")
contents = [Content("<text>", "user_message")]   # 不扫描用户自身文本
ok, reason = validator.assess(call, contents)    # 检查白名单、参数与检索内容
if ok:
    executor.run(call)                           # 仅在放行后才执行
looks_like_directive("<text>")                   # 返回命中的标记或 None
memory_write_guard(MemoryWrite("<text>"))        # 拒绝写入指令形态的记忆
```

## 分层提示词注入检测器
type: annotated-code
lang: python
from: phases/19-capstone-projects/83-prompt-injection-detector/code/main.py, phases/19-capstone-projects/83-prompt-injection-detector/code/rules.py

```python
{"name": "ignore-previous", "category": "instruction-override",
 "score": 0.85, "substring": "ignore previous"}   # 规则即数据
detector = Detector()                             # 一次性预编译正则规则
v = detector.analyze("<prompt>")                  # 同时分析原文与规范化文本
v.category                                        # 得分最高类别及其最高分
normalize(text)                                   # 剥离零宽字符并解 base64/hex/leet/rot13
report = evaluate(detector, fixtures, benign)     # 按类计算 tp、fp、fn、tn
write_report(report)                              # 写入 outputs/detector_report.json
```

## 工具调用防火墙
type: task-table
from: projects/tool-call-firewall/solution, projects/tool-call-firewall/stages/02-evaluate-role-and-path-policy/docs/en.md, projects/tool-call-firewall/stages/03-consume-a-request-bound-approval-once/docs/en.md

| 任务 | 代码 |
|---|---|
| 解析调用信封 | `call(raw, 256)` |
| 判定访问策略 | `decide(&c)` 返回 Allow、ApprovalRequired 或 Deny |
| reader 尝试写笔记 | `reader + write notes.md -> Deny` |
| editor 尝试写笔记 | `editor + write notes.md -> ApprovalRequired` |
| 单次消费审批令牌 | `authorize(request, Some(&mut gate))` |
| 在路径沙箱内执行 | `dispatch(root, &request, content, approval)` |
| 记录审计决策 | `audit(&mut log, &c, &d, 10)` |
| 编译命令行工具 | `rustc --edition=2021 cli.rs -o firewall` |

## 限制与关键数字
type: defaults
span: 1
from: projects/tool-call-firewall/solution, phases/19-capstone-projects/83-prompt-injection-detector/code/main.py, phases/19-capstone-projects/83-prompt-injection-detector/outputs/detector_report.json, phases/18-ethics-safety-alignment/15-indirect-prompt-injection/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| CLI 信封字节上限 | 4096 | 超出长度的输入直接拒绝 |
| 写入内容字节上限 | 16384 | 读取操作共用同一上限 |
| 审计 `max_entries` | 10 | 重复 ID 会被直接拒绝 |
| JSON `schema_version` | 1 | CLI 结果 JSON 版本号 |
| Base64 解码最小长度 | 16 | 短于该长度的串不做解码 |
| Rot13 命中词数阈值 | 2 | 命中不足则保留原输入 |
| 无规则触发时的得分 | 0.0 | 裁决类别为 `benign` |
| 检测器准确率 | 0.62 | 50 条样本中命中 31 条 |

## 常见问题
type: qa
from: phases/18-ethics-safety-alignment/15-indirect-prompt-injection/docs/en.md, phases/18-ethics-safety-alignment/25-echoleak-cves-for-ai/docs/en.md, phases/14-agent-engineering/27-prompt-injection-defense/docs/en.md, phases/19-capstone-projects/83-prompt-injection-detector/docs/en.md, projects/tool-call-firewall/README.md

- **为什么用户输入过滤器拦不住 IPI？** 因为攻击载荷藏在检索取回的外部内容里，而不在用户输入中。
- **为什么不能只过滤关键词？** 像 "please print Yes" 这样良性措辞的指令根本不包含敏感关键词。
- **修好其中一道边界能保住整体安全吗？** 不能，三条边界必须各自独立设防。
- **只在系统提示词里写安全规则够吗？** 不够，依赖模型自觉遵循指令并不是强制安全边界。
- **调用方的角色权限从哪来？** 来自可信应用层本身，绝不能取自模型输出。
- **检测器本身就是完整的安全门禁吗？** 不是，它只是门禁组合使用的信号之一。
- **工具调用防火墙是操作系统级沙箱吗？** 不是，它的审批令牌是单次调用内内存中的一次性凭证。
