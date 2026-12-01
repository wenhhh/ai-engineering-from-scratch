# 关键字: 关键字: 关键字: 关键字: 关键字: 关键字: 关键字: 关键字:

> 网关位于应用和模型提供商之间,核心功能包括提供商路由,回退,重试,限流,关键引用,可观测性和防护.2026年市场格局如下:**LiteLLM**采用MIT许可的开源软件,支持100多家提供商,兼容OpenAI,但在2000 RPS左右出现故障,公开基准内存占用8GB,并发生联网故障;最适合Python,500 RPS以下的开发和原型场景.**Portkey**定位为控制平面,提供防护,PII 脱敏,越狱检查和审计轨迹;2026年3月根据Apache 2.0开源,延迟开销为2040ms,生产档位为每月$49。**Kong AI Gateway** 基于 Kong Gateway，Kong 自身在相同 12 个 CPU 上的基准表明，它比 Portkey 快 228%，比 LiteLLM 快 859%；价格为每模型每月 $已使用的企业适合采用.**Bifrost**支持可配置退避的自动重试,OpenAI 返回 429 时可以返回人类.**Cloudflare / Vercel AI Gateway**提供基本重试. 数据留存要求驱动自托管是否决策.

**Type:** Learn
**Languages:** Python（标准库，简化的网关路由模拟器）
**Prerequisites:** 阶段 17 · 01（托管 LLM 平台），阶段 17 · 16（模型路由）
**Time:** ~60 分钟

## 学习目标 (学习目标)

- 列出七个关键功能:路由,回退,重试,限流,密钥,可观测性和防护.
- 博平台将在2026年与其规模上限和使用场景相应.
- 引用 Kong 基准:相比Portkey 快 228%,相比LiteLLM 快 859%,并解释为什么这对500 RPS以上的场景很重要.
- 根据数据驻留要求和运营预算, 根据自托管和托管之间做出选择.

## 问题问题问题

你的产品调用OpenAI、Anthropic 和自托管Llama──各供应商的SDK、错误模型、限流及认证机制不同──你希望实现故障转移,例如OpenAI 返回429 时尝试Anthropic,同时使用统一的凭据存储、统一可观测性和按租户限流──

在应用层重复实现这些能力,将使每个服务都与每个提供商合在一起.

## 概念:概念

### 七项核心功能 (七个核心功能)

1. **提供商路由（provider routing）**它们将将OpenAI、人类、双子、自托管模型等放在同一API后面.
2. **回退（fallback）**遇到429、5xx 或质量失败时,换一个目标重试.
3. **重试（retries）**没有限制尝试次数.
4. **限流（rate limits）**根据租户,密钥和模型限制流量.
5. **密钥引用（secret references）**运行时从保险库获取证书,绝对不被应用中.
6. **可观测性（observability）**其他类型: 机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器人机器
7. **防护（guardrails）**,我不想让你.

### 微软:MIT 开源,使用Python(LiteLLM  MIT OSS,Python)

- 支持100多家提供商,兼容OpenAI,提供路由器配置,回归和基本可观测性.
- 在Kong基准中,约2000 RPS 出现故障;内存占用8GB,持续负载下出现级联故障.
- 最适合Python应用,低于500 RPS的场景,开发或预发布网关,以及实验性路由.
- 费用:开源版 $0;云端有免费档位.

### 门钥匙:控制平面定位

- 自2026年3月起,根据Apache 2.0开源,提供防护,PII脱敏,越狱检查和审计轨迹.
- 每个请求延迟开销为20~40ms.
- 带数据保留和SLA的生产档次为每月49美元.
- 最适合需要整合防护和可观测性受监管行业.

### 香港AI门户:面向规模化(香港AI门户 规模游戏)

- 基于Kong Gateway,后者是成熟的API 网关产品,采用lua + OpenResty──
- 香港本身在等效率12个CPU上基准显示,比Portkey快228%,比LiteLLM快859%.
- 定价为每个模型每月100美元,加上档位最多5个模型.
- 已使用Kong的团队最适合,超过1000个RPS,并且愿意支付购买许可.

### 双 (最大的AI)

- 支持自动重试和可配置退避.
- 开放AI 返回429. 时回归人类,是典型的配置方案.
- 较新的商业产品.

### 托管边缘网关(Cloudflare AI门户/Vercel AI门户)

- 托管,无需运维,提供基本重试和可观测性.
- 最适合Cloudflare/Vercel 上提供边缘服务的JavaScript应用.
- 防护与流量能力相比,港口有限制.

### 自托管与托管 (自主托管与管理)

数据留在决定性约束.医疗和金融通常默认选择自托管,如LiteLLM、Portkey 开源版或 Kong。消费产品通常默认选择托管方案,如Cloudflare AI门户,或中档位的Portkey 托管版──也可采用混合方案:受监管租户自托管,其他租户使用托管服务────

### 延迟预算

- 果: 果: 果: 果: 果:
- 开销 2040ms.
- 香港:开销38ms
- 云/维尔塞尔:开销13ms,得益于边缘部署.

网关延迟直接叠加到首词元延迟(TTFT) ――若 SLA 要求 TTFT P99 <100ms,选择 Kong 或 Cloudflare;若 P99 <500ms,则任一种都可以──

### 限流语义很重要 (限速限制语义问题)

简单令牌桶(代币桶) 适用于中等规模的多租户需要滑动窗口(滑动窗口) 突发额度和按租户分档的.

### 网关、可观测性与路由可以组合(Gateway +可观测性 +路由组合)

阶段 17 · 13(可观测性) 、16(模型路由) 和 19(网关) 在生产环境中属于同一层次.

### 应记住的数字 (你应该记住的数字)

- 机:约2000 RPS 出现故障,内存占用8 GB.
- 关键:开销 2040ms;自2026年 3 月起使用Apache 2.0
- 港口比利特莱姆快85%
- 定价:每个模型每月100美元,加上档位最多5个.
- 云/维尔塞尔:边缘开销13ms

```figure
mx-gateway-fallback
```

## 动手使用(使用它)

`code/main.py`在注入429/5xx 错误时,模拟跨3家提供商的网关路由和回归,报告延迟、重试率和回归命中率──

## 交付成果(发送它)

本课产出发 `outputs/skill-gateway-picker.md`△根据规模,运维条件,合规要求和延迟预算选择网关.

## 练习(练习)

1. 运行`code/main.py`配置OpenAI→Anthropic→自托管的回归链──提供商错误率为5%时,预期命中率是多少?
2. 您的SLA 要求TTFT P99 <320ms,而模型本身在 P99 下实测延迟已经达到300ms.
3. 医疗客户要求自托管、PII 脱敏和审计──选择Portkey 开源版或 Kong──
4. 与LiteLLM与Kong相比:团队应在实现什么 RPS上限时迁移?
5. 包装的SaaS设计有限流程策略,包括免费档,试用档和付费档.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 网关（Gateway） | “API 代理” | 位于应用和提供商之间的进程 |
| LiteLLM | “MIT 许可的那个” | Python 开源产品，支持 100 多家提供商，2K RPS 时出现故障 |
| Portkey | “防护网关” | 控制平面与可观测性，Apache 2.0 |
| Kong AI Gateway | “适合大规模的那个” | 基于 Kong Gateway，在基准中领先 |
| Bifrost | “Maxim 的网关” | 重试及 Anthropic 回退方案 |
| Cloudflare AI Gateway | “边缘托管” | 部署在边缘的托管网关，无需运维 |
| PII 脱敏（PII redaction） | “数据清洗” | 发给模型前，用正则表达式与命名实体识别（NER）遮蔽信息 |
| 越狱检测（Jailbreak detection） | “提示词注入防护” | 对用户输入运行分类器 |
| 审计轨迹（Audit trail） | “合规日志” | 每次 LLM 调用的不可变记录 |
| 令牌桶（Token-bucket） | “简单限流” | 通过补充令牌控制速率 |
| 滑动窗口（Sliding-window） | “精确限流” | 基于时间窗口的限流器，公平性更好 |

## 延伸阅读(进一步阅读)

- [Kong AI Gateway 基准测试](https://konghq.com/blog/engineering/ai-gateway-benchmark-kong-ai-gateway-portkey-litellm)
- [TrueFoundry：2026 年 AI 网关对比](https://www.truefoundry.com/blog/a-definitive-guide-to-ai-gateways-in-2026-competitive-landscape-comparison)
- [Techsy：2026 年主流 LLM 网关工具](https://techsy.io/en/blog/best-llm-gateway-tools)
- [LiteLLM 的 GitHub 仓库](https://github.com/BerriAI/litellm)
- [Portkey 的 GitHub 仓库](https://github.com/Portkey-AI/gateway)
- [Kong AI Gateway 文档](https://docs.konghq.com/gateway/latest/ai-gateway/)
