# Evidence: cheatsheets/llm-routing-gateways.md

缩写: R = phases/13-tools-and-protocols/21-llm-routing-layer, M = phases/17-infrastructure-and-production/16-model-routing, G = phases/17-infrastructure-and-production/19-ai-gateways, H = projects/hedged-request-lab. d = docs/en.md, py = code/main.py, ts = code/main.ts.

## 主流 AI 网关横向对比 (comparison)
- 实现与协议：LiteLLM MIT OSS Python G/d:35，Portkey 2026-03 起 Apache 2.0 OSS G/d:44，Kong 基于 Kong Gateway G/d:51，Cloudflare/Vercel 全托管零运维 G/d:64
- 网关延迟：5-15 ms、20-40 ms、3-8 ms、边缘 1-3 ms: G/d:74-77
- 扩展能力：LiteLLM ~2000 RPS / 8 GB 触顶 G/d:38, 91；Portkey 控制平面 G/d:42；Kong 比 Portkey 快 228% G/d:52；边缘优势 G/d:77
- 限流：令牌桶、分级、滑动窗口 G/d:83；Cloudflare 限流能力有限 G/d:66
- 安全护栏：LiteLLM 可选，Portkey 与 Kong 内置强观点护栏 R/d:66；Portkey PII 脱敏 G/d:44；Cloudflare 有限 G/d:66
- 费用：OSS $0 G/d:40，生产版 $49/月 G/d:46，$100/模型/月 Plus 限 5 个 G/d:53，仅托管 G/outputs/skill-gateway-picker.md:24
- 最佳场景：Python <500 RPS 开发 G/d:39，强监管行业 G/d:47，已用 Kong >1000 RPS G/d:54，边缘 JS 应用 G/d:65

## 各自适用时机 (concepts)
- LiteLLM：SRE 团队、数据主权 R/d:83；<500 RPS G/d:39
- OpenRouter：托管 SaaS、300+ 服务商、额度制 R/d:76-79；免基建 R/d:83
- Portkey：开箱即用的护栏与合规 R/d:83
- Kong：已有 Kong 且 >1000 RPS G/d:54
- Cloudflare/Vercel：边缘 JavaScript 与零运维 G/d:64-65
- 自托管：数据驻留，医疗与金融默认自托管 G/d:70
- 无需网关：单模型原型直接调 API 更简单 R/outputs/skill-routing-config-designer.md:26

## 路由模式对比 (comparison)
- 工作方式：前置分类器、廉价优先升级、抽样并行 M/d:37-41
- 延迟：~5-10ms 最快 M/d:37；中位数 ~1.2x、升级 ~2x M/d:39；集成并行运行 M/d:41
- 质量：前置路由依赖分类器 M/py:107；最佳质量下限 M/d:39；最高质量 M/d:41
- 成本：前置路由仅简单请求省钱 M/py:67-73；级联叠加前沿费用 M/py:75-81；集成成本最高 M/d:41
- 适用场景：精准分类器 M/py:107；重质量下限 M/py:108；仅关键 A/B M/d:41

## 网关请求处理路径 (architecture)
- 客户端提交密钥，AIGateway.handle: G/ts:253-261
- AuthService 返回 401 invalid api key: G/ts:35, 261
- TokenBucketLimiter 返回 429 rate limit exceeded: G/ts:73, 262-263
- callWithFallback 按顺序尝试链路: G/ts:221-239
- callWithRetry 对可重试错误退避重试: G/ts:188-216
- 服务商 openai、anthropic、self-hosted: G/ts:390-402

## 单次请求流程：route() (flow)
1. redact_pii 将 SSN 与 16 位卡号脱敏为 [REDACTED]: R/py:54-66, 85-90
2. ROUTES.get(alias, [alias]): R/py:91
3. OUTAGE 抛出模拟 5xx: R/py:33-34
4. RuntimeError 时继续尝试下一模型: R/py:92-106
5. 除以 1_000_000 的计费公式: R/py:101-103
6. error "all providers failed": R/py:107

## 代码中的别名路由网关 (annotated-code)
- ROUTES smart 与 fast: R/py:48-51
- PRICES openai/gpt-4o (5.0, 15.0) 每百万 Token: R/py:20-22
- route("smart", ...): R/py:117
- inv.chosen_model、inv.attempts、输入输出 Token: R/py:118-120
- inv.cost_usd 及计算公式: R/py:121; R/py:102
- inv.redacted: R/py:89, 135
- inv.error: R/py:107, 142
- OUTAGE.add("openai/gpt-4o"): R/py:125

## 代码中的任务 (task-table)
- route(alias, messages): R/py:82
- redact_pii(text): R/py:60
- simulate CASCADE 模式: M/py:57, 74, 104-105
- router.pick(c.signals, c.policy): M/ts:407
- simulate_fallback(gateway, n=1000, seed=7): G/py:41
- callWithRetry(provider, prompt, cfg): G/ts:188-192
- callWithFallback(chain, prompt, cfg): G/ts:221-224
- Hedged(ctx, client, endpoints, delay): H/solution/main.go:112

## 运行实验与课程代码 (command-table)
- python code/main.py 四种场景: R/py:8, 116-142
- --init 工作区，未实现前失败: H/README.md:15, 20
- --stage 1 --path --strict: H/README.md:16
- --all --solution --strict: H/README.md:17
- solution 中执行 go run . --samples 3 --delay-ms 10 --out /tmp/hedge-report.json: H/README.md:25-26, 30
- --primary URL --secondary URL: H/README.md:32
- --all --path --strict --report 完成证明: H/README.md:38-41

## 默认值与限制 (defaults)
- hardSetThreshold 0.88 锁定前沿模型: M/ts:125, 155-161
- maxAttempts 2: G/ts:405
- 免费桶 capacity 2、refillPerSec 0.5、第 3 次 429: G/ts:384, 425
- --delay-ms 10，延迟 0..1s: H/solution/main.go:243, 114
- --samples 3，范围 1..100: H/solution/main.go:244, 215
- --out /tmp/aiefs-hedge-report.json: H/solution/main.go:247
- 两次 GET 尝试、64KiB、2 秒上限、100ms 宽限: H/README.md:34

## 故障排查 (troubleshooting)
- LiteLLM >2000 RPS 雪崩，先迁移: G/outputs/skill-gateway-picker.md:22; G/d:38
- TTFT P99 < 100 ms 时 Portkey 太慢，选 Kong 或 Cloudflare: G/outputs/skill-gateway-picker.md:23; G/d:75, 79
- 升级率 >30%，廉价模型过度承接: M/d:66
- 静默质量下降与漂移，靠在线质量指标门控: M/d:58-62
- 单服务商链等于单点故障域: R/outputs/skill-routing-config-designer.md:22
- 重试计入同一预算: R/d:52
- 快速错误不能赢，须 HTTP 200 且非空 value: H/project.json:64; H/solution/main.go:72, 81
- 取消未省工作量，看 fixtureWork: H/README.md:30; H/solution/main.go:190

## 核心数据与常见问题 (qa)
- 97%、99.94%、99.997%: G/py:89-91
- 同等质量节省 20-60%: M/d:71
- 70/30 分流降本 ~65%: M/d:19-21
- 语义缓存省 30%-60%: R/d:56
- 在线门控：点踩、5% LLM 裁判、升级率、拒答率: M/d:64-67
- 优先告警回退率 R/outputs/skill-routing-config-designer.md:30; 网关 P99 延迟 G/outputs/skill-gateway-picker.md:31
