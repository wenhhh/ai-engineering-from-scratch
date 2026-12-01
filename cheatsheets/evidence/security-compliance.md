# Evidence: cheatsheets/security-compliance.md

缩写: L25 = phases/17-infrastructure-and-production/25-security-secrets-audit. L26 = phases/17-infrastructure-and-production/26-compliance-frameworks. R24 = phases/18-ethics-safety-alignment/24-regulatory-frameworks-eu-us-uk-korea. SWI = projects/signed-webhook-inbox.

## 运行实验 (task-table)
- L25 code/main.py 脱敏器与审计日志: L25/docs/en.md:112
- L26 code/main.py 控制项映射: L26/docs/en.md:107
- python3 code/main.py 法规时间线: R24/code/main.py:8
- go run . --mode demo 状态码 202、200、401: SWI/README.md:26, 29
- go build -o /tmp/webhook-inbox .: SWI/README.md:34

## 网关从密钥库拉取密钥 (architecture)
- 应用经网关到提供方，网关从密钥库拉取密钥: L25/docs/en.md:3
- 使用 IAM 角色而非静态密钥: L25/docs/en.md:33
- 请求时按需拉取 OPENAI_API_KEY: L25/docs/en.md:35
- 输入与输出护栏: L25/docs/en.md:70-72
- 出口白名单、白名单 DNS 解析器、api.openai.com: L25/docs/en.md:77-79
- 每次调用写入不可变审计日志: L25/docs/en.md:83

## 安全默认值与周期 (defaults)
- 密钥、根令牌与 CI/CD 轮换周期 ≤ 90 天: L25/docs/en.md:37-39
- 短期令牌按小时而非按天: L25/docs/en.md:54
- SOC 2 审计保留 1 年: L25/docs/en.md:93
- HIPAA 审计保留 6 年: L25/docs/en.md:93
- 5*time.Minute 双向时钟偏移: SWI/solution/main.go:250, 68
- 1..65536 字节负载限制: SWI/solution/main.go:51-52
- WEBHOOK_SECRET 至少 16 字节: SWI/README.md:31, SWI/solution/main.go:63
- --seconds 默认 60，范围 1..600: SWI/solution/main.go:323, 358-359, SWI/README.md:35

## 审计日志条目 (annotated-code)
- AuditEntry 字段与取值: L25/code/main.py:104-115
- print(audit_log_call(entry)) 与 json.dumps 输出: L25/code/main.py:116, 60-72
- 存提示词哈希而非原文，记录模型与版本: L25/docs/en.md:86-87

## PII 脱敏原则 (concepts)
- 顺序：NER、遮蔽、一致分词、逆向映射: L25/docs/en.md:61-64
- SSN、EMAIL、PHONE 与 scrubber.scrub: L25/code/main.py:17-19, 35-38, 88
- 同一值映射相同占位符: L25/code/main.py:27-33, L25/docs/en.md:63
- 正则与 NER 并用: L25/docs/en.md:66
- 在调用 LLM 前脱敏，事后处理不可辩护: L26/docs/en.md:50-52
- 仅存脱敏稿与授权原始样本: L26/docs/en.md:54
- 输出正则扫描泄露 API 密钥: L25/docs/en.md:72

## Webhook 接收路径 (flow)
- POST、合法 X-Delivery-ID、规范整数 X-Timestamp，否则 400: SWI/solution/main.go:33-45, 245-248
- 时间戳窗口校验 401: SWI/solution/main.go:68-69, 250-251
- 时间戳、ID、请求体的 v1= HMAC-SHA256 与 hmac.Equal: SWI/solution/main.go:56-60, 74-76
- fsync + 原子硬链接，新投递 202: SWI/solution/main.go:112, 128, 137, 264-267, SWI/README.md:45
- 同体重试返回 200: SWI/solution/main.go:188-196, 264
- 异体冲突返回 409: SWI/solution/main.go:24, 193-194, 257-258
- --run 重放，二次重放复用回执: SWI/README.md:29, 38

## Webhook 收件箱命令 (command-table)
- serve --dir --listen 127.0.0.1:8141 --seconds 120: SWI/README.md:35
- sign --id delivery-1 --timestamp --body fixtures/event.json 与请求头: SWI/README.md:36, 41
- inspect 查看命令: SWI/README.md:37
- replay --run review-1 命令: SWI/README.md:38

## 合规框架与 LLM 义务 (concepts)
- SOC 2 Type II 考察 6–12 个月: L26/docs/en.md:29, 65
- HIPAA BAA 协议要求: L26/docs/en.md:30, 60
- GDPR 实时脱敏、主体权利与第 30 条: L26/docs/en.md:31
- PCI-DSS 配置与合同: L26/docs/en.md:32
- EU AI Act 风险分级、合格评定与日志: L26/docs/en.md:33
- Colorado 影响评估、申诉权与 2026 年 6 月 30 日: L26/docs/en.md:34, 99
- ISO 42001 与 ISO 27001 配套: L26/docs/en.md:35

## 跨框架控制项映射 (command-table)
- access logging 控制项: L26/code/main.py:11
- encryption in transit 控制项: L26/code/main.py:13
- secrets management 控制项: L26/code/main.py:14
- audit log retention 控制项: L26/code/main.py:16
- PII redaction (inference-time) 控制项: L26/code/main.py:15
- impact assessment 控制项: L26/code/main.py:18
- BAA signed 控制项: L26/code/main.py:20

## 欧盟 AI 法案日期与罚则 (concepts)
- 2024 年 8 月 1 日生效: R24/docs/en.md:25
- 2025 年 2 月 2 日禁止项与素养: R24/docs/en.md:33
- 2025 年 8 月 2 日 GPAI 与治理: R24/docs/en.md:34
- 2026 年 8 月 2 日全面适用、第 50 条与罚则: R24/docs/en.md:35
- 2027 年 8 月 2 日存量 GPAI 与嵌入式高风险: R24/docs/en.md:36
- 第 99(4) 条 €15M / 3%: L26/docs/en.md:46
- 第 99(3) 条 €35M / 7%: L26/docs/en.md:46

## 四大司法辖区对比 (comparison)
- 监管姿态（EU 严格、US 鼓励创新、UK 聚焦安全、韩国 MSIT 主导）: R24/docs/en.md:75-78
- 监管机构（AI Office、NIST CAISI、AI Security Institute、MSIT AISI）: R24/docs/en.md:48, 60, 54-56, 66
- 关键日期（2024/08、2025/06、2025/02、2026/01）: R24/docs/en.md:114, 118, 117, 119
- 核心义务（风险分级与日志、标准支持、前沿安全、本地代表）: R24/docs/en.md:28, 60, 56, 67

## 故障排查 (troubleshooting)
- 提交 .env 致密钥残留历史，须扫描全提交: L25/docs/en.md:19, 47
- DNS 外泄，Pod 需出口与解析器白名单: L25/docs/en.md:23, 77-79
- SSN 未脱敏直接转发: L25/docs/en.md:21, 59
- 签名不匹配返回 401: SWI/solution/main.go:76, 251, SWI/README.md:41
- 时间戳超出接收窗口，须用当前 Unix 时间戳: SWI/solution/main.go:69, SWI/README.md:41
- 同 ID 异体返回 409: SWI/solution/main.go:24, 258
- serve 报错缺 16 字节 WEBHOOK_SECRET: SWI/solution/main.go:358-359, SWI/README.md:31

## 常见问答 (qa)
- CI/CD 凭据按生产等价对待: L25/docs/en.md:97
- Type I 为起点，Type II 为准入门槛: L26/docs/en.md:67
- 202 表示已持久接收: SWI/README.md:41
- 最严格规则为欧盟 AI 法案: R24/docs/en.md:80
- 系统性风险 GPAI 算力阈值 >1e25 FLOP: R24/docs/en.md:29
