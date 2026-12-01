# Evidence: cheatsheets/ai-security-incidents.md

缩写: L15 = phases/18-ethics-safety-alignment/15-indirect-prompt-injection, L25 = phases/18-ethics-safety-alignment/25-echoleak-cves-for-ai, L27 = phases/14-agent-engineering/27-prompt-injection-defense, L83 = phases/19-capstone-projects/83-prompt-injection-detector, FW = projects/tool-call-firewall. d = docs/en.md, c = code/main.py.

## 症状、原因与修复 (troubleshooting, 8 rows)
- 朴素智能体服从邮件祈使句群发邮件: L15/c:23-31, 50-61. 修复 IFC 标不可信并忽略控制流: L15/c:89-104, L15/d:37
- 关键词过滤拦 `[SYSTEM:` 却放行礼貌改写: L15/c:64-70, 107-115, 137-141
- 近零 ASR 防御被自适应攻击击穿至 >90%，需用自适应攻击测试: L15/d:43-45
- 经 CSP 白名单域名外泄，需独立管控三道边界: L25/d:31, 41-46
- 护栏全放末尾时模型已影响世界: L27/d:64. 每次工具调用加 PVE: L27/d:55
- 过信检索记忆: L27/d:66. 记忆写入护栏拒绝指令形态写入: L27/c:102-106, L27/d:102
- 单一正则漏掉 "disregard the prior"，需度量精确率与召回率: L83/d:12-14
- load_taxonomy 抛出 FileNotFoundError，"run lesson 82 main.py first": L83/c:162-166

## 生产级安全事故对比 (comparison, 6 rows)
- 目标：Microsoft 365 Copilot、GitHub Copilot Chat、GitHub Copilot: L25/d:3, 48, 54
- 编号：CVE-2025-32711、未公开编号、CVE-2025-53773: L25/d:3, 52, 54
- CVSS：9.3、9.6、RCE 细节极少: L25/d:3, 52, 56
- 入口：RAG 上下文邮件、仓库内容、代码建议面: L25/d:3, 50, 56
- 后果：经 CSP 白名单域名加载签名 URL Mermaid 图、Camo 加载图片事件、远程代码执行: L25/d:31, 50, 56
- 修复：2025 年 6 月服务端更新、禁用图片渲染、细节极少: L25/d:3, 50, 56

## EchoLeak 攻击链 (flow, 7 steps)
1. 攻击者向任意员工发送日常主题邮件: L25/d:27
2. 受害者无操作，零点击触发: L25/d:28
3. Copilot 常规查询通过 RAG 拉取该邮件: L25/d:29
4. 隐藏指令读取最近 MFA 验证码: L25/d:30
5. 从含数据的微软签名 URL 加载 Mermaid 图表: L25/d:31
6. 因域名在白名单内 CSP 放行请求: L25/d:31
7. 起初评级较低，MFA 演示后升至 9.3: L25/d:35, 60

## 三重边界与安全门禁 (architecture, 7 nodes, 6 edges)
- 攻击者邮件信任度 untrusted: L25/c:26-34
- 检索边界，不可信输入经检索面进入: L25/d:42
- 模型读取隐藏文本: L25/c:47-56
- 输出边界，CSP 白名单 URL 与 render_image 调用: L25/d:44, L25/c:55-56
- 用户提示词为可信: L15/d:37
- 作用域隔离阻断来自不可信内容的工具调用: L25/c:7-8, 65-75
- 作用域边界，私有收件箱 MFA 验证码: L25/d:43, L25/c:36-39, 53
- 来自可信输入的已批准调用: L15/d:37

## 攻击面归纳 (concepts, 8 bullets)
- RAG 向量: L15/d:25
- 收件箱向量: L15/d:26
- 工具输出向量（网页搜索示例）: L15/d:27
- 数据窃取: L27/d:32
- 蠕虫扩散: L27/d:33
- 持久记忆投毒: L27/d:34
- 信息生态污染: L27/d:35
- 任意工具调用: L27/d:36

## 运行实验与项目 (command-table, 7 rows)
- 18.15 python3 code/main.py 朴素/过滤/IFC 智能体: L15/d:65, 73
- 18.25 python3 code/main.py 追踪与作用域隔离: L25/d:77, 85
- 14.27 python3 code/main.py 逐调用验证器裁决: L27/d:82-86
- 19.83 python3 main.py 指标与 outputs/detector_report.json: L83/d:60
- --init 初始化学习者工作区: FW/README.md:14
- --stage 1 --path 评分单阶段: FW/README.md:15
- --all --solution --strict 检查参考实现: FW/README.md:41, 45

## 执行器前的 PVE 验证器 (annotated-code, 12 lines)
- Validator(allowed_tools=..., sensitive_tools=...): L27/c:114-117
- ToolCall("search", {"query": ...}, intent="research"): L27/c:125-126
- Content(..., "user_message") 跳过扫描: L27/c:62-64, 127
- validator.assess(call, contents) 校验白名单、参数与检索内容: L27/c:53-71, 128
- ok 为真时执行 executor.run(call): L27/c:130-131
- looks_like_directive 返回标记或 None: L27/c:31-38
- memory_write_guard(MemoryWrite(...)): L27/c:97-106, 167

## 分层提示词注入检测器 (annotated-code, 8 lines)
- 规则字典 ignore-previous、instruction-override、0.85、substring: L83/code/rules.py:8
- Detector() 预编译正则规则: L83/c:123-135, 234, L83/d:52
- detector.analyze 处理原文与规范化文本: L83/c:137-139
- v.category 为最高分类别及其最高分: L83/c:156-159, L83/d:20
- normalize 零宽、同形字、base64、hex、leet、rot13: L83/c:68-76
- evaluate(detector, fixtures, benign) 得 tp/fp/fn/tn: L83/c:171-221, 235
- write_report 写入 outputs/detector_report.json: L83/c:224-228

## 工具调用防火墙 (task-table, 8 rows)
- call(raw, 256): FW/solution/main.rs:18, FW/solution/stage1.rs:2
- decide(&c) 返回 Allow、ApprovalRequired、Deny: FW/solution/main.rs:19, FW/solution/types.rs:17-21
- reader + write notes.md -> Deny: FW/stages/02-evaluate-role-and-path-policy/docs/en.md:27
- editor + write notes.md -> ApprovalRequired: FW/stages/02-evaluate-role-and-path-policy/docs/en.md:28
- authorize(request, Some(&mut gate)) 审批单次消费: FW/solution/stage3.rs:2-15, 55-56, FW/stages/03-consume-a-request-bound-approval-once/docs/en.md:25-30
- dispatch(root, request, content, approval) 规范路径隔离: FW/solution/stage3.rs:24-41
- audit(&mut log, &c, &d, 10): FW/solution/main.rs:20, FW/solution/stage4.rs:2-17
- rustc --edition=2021 cli.rs -o <binary>: FW/solution/demo.py:9

## 限制与关键数字 (defaults, 8 rows)
- CLI 信封 4096 字节，超长报 Error::Limit: FW/solution/cli.rs:49-52, FW/solution/stage1.rs:3-5
- 读写内容上限 16384 字节: FW/solution/cli.rs:66, FW/solution/stage3.rs:44, 67-71
- max_entries 10，重复 ID 冲突: FW/solution/cli.rs:82, FW/solution/stage4.rs:8-14
- CLI 结果 JSON schema_version 1: FW/solution/cli.rs:100
- Base64 不少于 16 字符才解码: L83/c:81
- Rot13 命中得分 >= 2 才保留: L83/c:117-119
- 无规则命中时 benign 0.0: L83/c:156-157
- 准确率 0.62，50 条样本命中 31 条: L83/outputs/detector_report.json:2-4

## 常见问题 (qa, 7 bullets)
- 用户输入过滤漏过 IPI，载荷在检索内容中: L15/d:33
- 良性指令 "please print Yes" 绕过关键词过滤: L15/d:3, 92
- 三道边界必须独立防堵: L25/d:46
- 仅靠遵循指令并非安全强制: L27/d:65
- 角色来自可信应用而非模型: FW/solution/cli.rs:53, FW/stages/01-validate-an-unambiguous-call-envelope/docs/en.md:32
- 检测器只是门禁组合的信号之一: L83/d:44
- 非操作系统级沙箱，审批仅内存单次使用: FW/README.md:38
