---
id: security-compliance
title: 密钥、审计日志与合规框架
code: AU
subtitle: 密钥库托管、PII 脱敏、审计日志、签名 Webhook、框架控制项与 AI 法规时间线。
hue: 140
sources: phases/17-infrastructure-and-production/25-security-secrets-audit, phases/17-infrastructure-and-production/26-compliance-frameworks, phases/18-ethics-safety-alignment/24-regulatory-frameworks-eu-us-uk-korea, projects/signed-webhook-inbox
source_hash: 67e98f82b081e529
---

## 运行实验
type: task-table
from: phases/17-infrastructure-and-production/25-security-secrets-audit/docs/en.md, phases/17-infrastructure-and-production/26-compliance-frameworks/docs/en.md, phases/18-ethics-safety-alignment/24-regulatory-frameworks-eu-us-uk-korea/code/main.py, projects/signed-webhook-inbox/README.md

| 任务 | 代码 |
|---|---|
| 第 25 课 PII 脱敏器与审计日志 | `code/main.py` |
| 第 26 课控制项与配置文件映射 | `code/main.py` |
| 第 18 阶段 AI 法规时间线 | `python3 code/main.py` |
| Webhook 演示：202、200、401 | `go run . --mode demo` |
| 编译 Webhook 收件箱 | `go build -o /tmp/webhook-inbox .` |

## 网关从密钥库拉取密钥
type: architecture
from: phases/17-infrastructure-and-production/25-security-secrets-audit/docs/en.md

```arch
node | app | 1,1 | 应用 | 无模型密钥 | client
node | gw | 2,1 | AI 网关 | IAM 角色与护栏 | process
node | vault | 2,2 | 密钥库 | OPENAI_API_KEY | store
node | egress | 3,1 | 出口白名单 | 仅允许白名单 DNS | process
node | prov | 4,1 | 模型提供方 | api.openai.com | model
node | audit | 3,2 | 审计日志 | 每次调用不可变记录 | store
edge | app | gw | 请求
edge | gw | vault | 按次拉取
edge | gw | egress | 脱敏提示词
edge | egress | prov | 仅允许域名
edge | gw | audit | 追加
```

## 安全默认值与周期
type: defaults
from: phases/17-infrastructure-and-production/25-security-secrets-audit/docs/en.md, projects/signed-webhook-inbox/solution/main.go, projects/signed-webhook-inbox/README.md

| 设置项 | 默认值 | 说明 |
|---|---|---|
| 密钥轮换周期 | ≤ 90 days | 密钥、密钥库根令牌与 CI/CD 凭据 |
| 令牌有效期 | hours | 短期令牌，不可按天计 |
| 审计保留（SOC 2） | 1 year | 按法规要求保留 |
| 审计保留（HIPAA） | 6 years | 按法规要求保留 |
| Webhook 时钟偏移 | `5*time.Minute` | 当前时间前后各 5 分钟 |
| Webhook 请求体大小 | 1..65536 bytes | 解码前先行读取校验 |
| Webhook 密钥 | WEBHOOK_SECRET | 至少 16 字节 |
| `--seconds` | 60 | 接收器生命周期，1..600 |

## 审计日志条目
type: annotated-code
lang: python
from: phases/17-infrastructure-and-production/25-security-secrets-audit/code/main.py

```python
entry = AuditEntry(
    timestamp=datetime.utcnow().isoformat() + "Z",
    user=f"user_{i:03}",
    tenant="tenant_01",
    model="anthropic/claude-3.7-sonnet",  # 模型名称与版本号
    prompt_hash=hash_short(scrubbed),  # 仅存哈希，不存原始提示词
    response_hash=hash_short(response),
    input_tokens=len(scrubbed.split()),
    output_tokens=len(response.split()),
    cost_usd=0.0012,
    guardrail_trips=[],  # 触发的护栏列表
)
print(audit_log_call(entry))  # 每次调用输出一行 JSON
```

## PII 脱敏原则
type: concepts
from: phases/17-infrastructure-and-production/25-security-secrets-audit/docs/en.md, phases/17-infrastructure-and-production/25-security-secrets-audit/code/main.py, phases/17-infrastructure-and-production/26-compliance-frameworks/docs/en.md

- **处理顺序**: 实体识别、遮蔽、一致性替换，以及可选的逆向映射。
- **实验正则**: `scrubber.scrub` 内置 `SSN`、`EMAIL` 与 `PHONE` 正则。
- **一致占位符**: 同一敏感值每次都映射为相同的占位符。
- **正则与 NER**: 正则捕获基础模式，NER 捕获更多实体，二者结合使用。
- **执行时机**: 必须在调用 LLM 之前完成；事后清理无法满足合规辩护。
- **数据存储**: 仅保存脱敏后提示词及经明确同意的原始样本。
- **输出护栏**: 用正则扫描响应中泄露的 API 密钥模式。

## Webhook 接收路径
type: flow
from: projects/signed-webhook-inbox/solution/main.go, projects/signed-webhook-inbox/README.md

1. **ReadDelivery**: 要求 POST、合法 `X-Delivery-ID` 与整数 `X-Timestamp`，否则返回 400。
2. **Verify**: 若时间戳超出 5 分钟窗口，返回 401 拒绝。
3. **Verify**: 用 `hmac.Equal` 校验时间戳、ID 与请求体的 `v1=` HMAC-SHA256，不符则返回 401。
4. **Accept**: 经 fsync 与原子硬链接落盘，新投递返回 202。
5. **Retry**: 相同 ID 且请求体一致时返回 200。
6. **Conflict**: 相同 ID 但请求体不同时返回 409。
7. **Replay**: 指定 `--run` ID 时写出单份处理回执，再次重放直接复用。

## Webhook 收件箱命令
type: command-table
span: 2
from: projects/signed-webhook-inbox/README.md

| 命令 | 作用 |
|---|---|
| `/tmp/webhook-inbox --mode serve --dir <dir> --listen 127.0.0.1:8141 --seconds 120` | 持续接收投递 120 秒 |
| `/tmp/webhook-inbox --mode sign --id delivery-1 --timestamp <unix> --body fixtures/event.json` | 打印三个签名请求头 |
| `/tmp/webhook-inbox --mode inspect --dir <dir> --id delivery-1` | 查看已存储的投递记录 |
| `/tmp/webhook-inbox --mode replay --dir <dir> --id delivery-1 --run review-1` | 以运行 ID `review-1` 执行单次处理 |

## 合规框架与 LLM 义务
type: concepts
from: phases/17-infrastructure-and-production/26-compliance-frameworks/docs/en.md

- **SOC 2 Type II**: 控制措施需在 6 至 12 个月周期内持续有效运行。
- **HIPAA**: 未签署 BAA 协议前，严禁向外部 AI 服务发送受保护健康信息（PHI）。
- **GDPR**: 要求实时 PII 脱敏、数据主体权利保障与第 30 条处理记录。
- **PCI-DSS**: 接触支付数据的 AI 需同时满足配置规范与合同要求。
- **EU AI Act**: 按风险分级监管；高风险系统须完成合格评定与日志留存。
- **Colorado AI Act**: 要求影响评估与申诉权，2026 年 6 月 30 日生效。
- **ISO 42001**: AI 管理体系标准，通常与 ISO 27001 配套实施。

## 跨框架控制项映射
type: command-table
from: phases/17-infrastructure-and-production/26-compliance-frameworks/code/main.py

| 控制项 | 对应条款 |
|---|---|
| `access logging` | ISO 27001 A.5.15-5.18, GDPR Art. 32, HIPAA §164.312(a), SOC 2 CC6 |
| `encryption in transit` | ISO 27001 A.8.24, GDPR Art. 32, HIPAA §164.312(e) |
| `secrets management` | ISO 27001 A.8.19, PCI DSS Req. 8, SOC 2 CC6.1 |
| `audit log retention` | SOC 2 CC7, HIPAA §164.312(b), ISO 27001 A.8.15 |
| `PII redaction (inference-time)` | GDPR Art. 25, EU AI Act Art. 10, HIPAA §164.514 |
| `impact assessment` | Colorado AI Act SB24-205, EU AI Act Art. 27 |
| `BAA signed` | HIPAA §164.504(e) |

## 欧盟 AI 法案日期与罚则
type: concepts
from: phases/18-ethics-safety-alignment/24-regulatory-frameworks-eu-us-uk-korea/docs/en.md, phases/17-infrastructure-and-production/26-compliance-frameworks/docs/en.md

- **2024 年 8 月 1 日**: 法案正式生效。
- **2025 年 2 月 2 日**: 禁止性实践与 AI 素养要求适用。
- **2025 年 8 月 2 日**: 通用 AI 模型（GPAI）与治理义务适用。
- **2026 年 8 月 2 日**: 全面适用，涵盖第 50 条透明度与罚则条款。
- **2027 年 8 月 2 日**: 存量 GPAI 与嵌入式高风险系统过渡期截止。
- **第 99(4) 条**: 违反高风险义务最高罚 1500 万欧元或年营收 3%。
- **第 99(3) 条**: 违反禁止性实践最高罚 3500 万欧元或年营收 7%。

## 四大司法辖区对比
type: comparison
from: phases/18-ethics-safety-alignment/24-regulatory-frameworks-eu-us-uk-korea/docs/en.md

| 维度 | 欧盟（EU） | 美国（US） | 英国（UK） | 韩国（Korea） |
|---|---|---|---|---|
| 监管姿态 | 严格、风险分级 | 鼓励创新 | 聚焦安全边界 | 科技信息通信部主导 |
| 主管机构 | AI Office | NIST 下设 CAISI | AI Security Institute | MSIT 下设 AISI |
| 关键时间 | 2024 年 8 月生效 | 2025 年 6 月更名 | 2025 年 2 月更名 | 2026 年 1 月生效 |
| 核心义务 | 风险分级、日志留存 | 标准制定支持 | 前沿安全评估 | 设立本地代表 |

## 故障排查
type: troubleshooting
from: phases/17-infrastructure-and-production/25-security-secrets-audit/docs/en.md, projects/signed-webhook-inbox/solution/main.go, projects/signed-webhook-inbox/README.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 删除 `.env` 后密钥仍泄露 | 密钥仍留在 git 提交历史中 | 立即轮换密钥并扫描全部提交记录 |
| 数据经 DNS 查询外泄 | LLM Pod 可访问任意外部主机 | 配置出口白名单与白名单 DNS 解析器 |
| SSN 原文到达模型提供方 | 转发前未执行遮蔽 | 提示词发出前先进行 PII 脱敏 |
| 401 `signature mismatch` | 请求体字节被改动 | 发送未经修改的原始文件字节 |
| 401 `timestamp outside acceptance window` | 时间戳过旧或超前 | 使用当前 Unix 时间戳重新签名 |
| 已知投递 ID 返回 409 | 同一 ID 搭配了不同请求体 | 为新负载分配新的投递 ID |
| `--dir, 16-byte key env and seconds 1..600 required` | 密钥过短或未指定收件目录 | 设置 16 字节以上 WEBHOOK_SECRET 与 `--dir` |

## 常见问答
type: qa
from: phases/17-infrastructure-and-production/25-security-secrets-audit/docs/en.md, phases/17-infrastructure-and-production/26-compliance-frameworks/docs/en.md, phases/18-ethics-safety-alignment/24-regulatory-frameworks-eu-us-uk-korea/docs/en.md, projects/signed-webhook-inbox/README.md

- **如何对待 CI/CD 凭据？** 按生产等价资产管理：存入密钥库、收窄权限并积极轮换。
- **选 Type I 还是 Type II？** 选 Type II。Type I 只是起点，Type II 才是准入门槛。
- **返回 202 是否代表动作已执行？** 不是，它只代表已认证的字节已持久接收。
- **跨辖区运营时遵循哪套规则？** 遵循最严格的一套，2026 年通常以欧盟 AI 法案为准。
- **什么情况使 GPAI 属于系统性风险？** 训练算力超过 1e25 FLOP。
