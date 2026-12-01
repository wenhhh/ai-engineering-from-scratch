---
id: progressive-delivery
title: 大语言模型的影子测试、金丝雀发布与 A/B 测试
code: SC
subtitle: 影子流量回放、金丝雀门禁、秒级回滚、序贯 A/B 检验、混沌防护与配置漂移报告。
hue: 28
sources: phases/17-infrastructure-and-production/20-shadow-canary-progressive, phases/17-infrastructure-and-production/21-ab-testing-llm-features, phases/17-infrastructure-and-production/24-chaos-engineering-llm, projects/configuration-drift-explainer
source_hash: 6bb2b5589edb925c
---

## 渐进式发布序列
type: flow
from: phases/17-infrastructure-and-production/20-shadow-canary-progressive/docs/en.md

1. **影子阶段**: 候选模型接收生产请求副本，输出仅写入日志而不返回给用户。
2. **影子比对**: 对比新旧输出差异，记录词元数、延迟、拒答率与错误率。
3. **金丝雀发布**: 按 1%、10%、25%、50%、75%、100% 逐步切流。
4. **门禁校验**: 每步每隔 5 到 15 分钟检查一次五项核心指标。
5. **A/B 测试**: 可选阶段。当新模型存在显著差异时在 50% 流量上运行。
6. **全量放行**: 当所有金丝雀门禁均通过时推进至 100%。
7. **快速回滚**: 拨回策略开关，将固定模型摘要切回上一版本。

## 模拟器中的金丝雀门禁阈值
type: defaults
from: phases/17-infrastructure-and-production/20-shadow-canary-progressive/code/main.py, phases/17-infrastructure-and-production/20-shadow-canary-progressive/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `STAGES` | 0.01, 0.10, 0.25, 0.50, 0.75, 1.00 | 六个渐进切流比例阶段 |
| `latency_p99_ms` | 1.5 | 基线 900 ms（允许倍数上限） |
| `cost_per_req` | 1.2 | 基线 0.02，超出 20% 即越界 |
| `error_rate` | 2.0 | 包含 5xx 与模型显式拒答 |
| `output_len_p99` | 1.4 | 基线 450 词元（允许倍数上限） |
| `thumbs_down_rate` | 1.5 | 基线 0.03（允许倍数上限） |
| `rng.uniform` 噪声 | 0.92, 1.08 | 施加在每项实测指标上的波动噪声 |

## 运行实验代码
type: task-table
from: phases/17-infrastructure-and-production/20-shadow-canary-progressive/code/main.py, phases/17-infrastructure-and-production/21-ab-testing-llm-features/code/main.py, phases/17-infrastructure-and-production/24-chaos-engineering-llm/code/main.py

| 任务 | 代码 |
|---|---|
| 第 20 课金丝雀模拟器 | `code/main.py` |
| 注入 25% 成本退化故障 | `Regression(cost_mult=1.25)` |
| 注入 80% 延迟退化故障 | `Regression(latency_mult=1.80)` |
| 按门禁校验单个发布阶段 | `check_gates(metrics)` |
| 第 21 课序贯 A/B 模拟器 | `code/main.py` |
| 计算 80% 功效所需样本量 | `fixed_sample_size(baseline, lift)` |
| 模拟 5% 相对提升实验 | `simulate(0.03, 0.0315)` |
| 第 24 课混沌实验运行器 | `run_experiment(e)` |

## 发布与 A/B 测试核心概念
type: concepts
from: phases/17-infrastructure-and-production/20-shadow-canary-progressive/docs/en.md, phases/17-infrastructure-and-production/21-ab-testing-llm-features/docs/en.md

- **影子模式**: 对用户零影响，用于冒烟验证而非质量评估。
- **金丝雀发布**: 面向真实用户的渐进式放量，全程受指标门禁保护。
- **非确定性**: 相同输入下不同轮次的准确率波动可达 15%。
- **策略开关（Policy flag）**: 通过配置秒级回滚，而非耗时数小时重新部署。
- **模型摘要固定（Model pin）**: 不可变的注册表摘要引用，绝不会自动静默升级。
- **离线评估 vs A/B**: 离线评估问“模型能完成任务吗？”，A/B 测试问“用户在意吗？”。
- **CUPED 方差缩减**: 回归消除实验前协变量方差，通常可缩减 30-70%。
- **样本比例失衡（SRM）**: 50/50 分流却出现 47/53 说明分流哈希已损坏。

## 序贯检验早停规则
type: annotated-code
lang: python
from: phases/17-infrastructure-and-production/21-ab-testing-llm-features/code/main.py

```python
required = fixed_sample_size(baseline, lift)  # 80% 检验功效，alpha 为 0.05
adjusted = int(required * 1.4)  # 为 LLM 非确定性预留 1.4 倍缓冲
if n_a > 100 and n_b > 100 and sequential_stopped_at is None:
    z = z_statistic(success_a, n_a, success_b, n_b)
    n_total = n_a + n_b
    threshold = math.sqrt(2 * math.log(1 / 0.05) + math.log(n_total))  # 随 log(n) 增长
    if abs(z) > threshold:
        sequential_stopped_at = n_total  # 出现明确胜出者时提前终止实验
```

## 混沌工程控制平面
type: architecture
from: phases/17-infrastructure-and-production/24-chaos-engineering-llm/docs/en.md

```arch
node | control | 1,1 | 控制平面 | 实验调度器 | process
node | target | 2,1 | 目标平面 | 服务、Pod、存储 | process
node | obs | 2,2 | 可观测平面 | Trace-ID 关联 | store
node | safety | 1,2 | 安全平面 | 熔断开关与预算门禁 | process
node | feedback | 3,2 | 反馈闭环 | SLO、手册与代码修复 | store
edge | control | target | 注入故障
edge | target | obs | 指标、链路、日志
edge | obs | safety | 消耗速率
edge | safety | control | 中止实验
edge | obs | feedback | 发现问题
```

## 混沌运行器内置实验
type: command-table
from: phases/17-infrastructure-and-production/24-chaos-engineering-llm/code/main.py

| 实验/规则项 | 行为说明 |
|---|---|
| `ERROR_BUDGET_PER_DAY = 0.001` | 对应 99.9% SLO 可用性预算 |
| `EXPECTED_ERROR_RATE = 0.0005` | 基准正常错误率 |
| `burn_rate > 2.0` | 中止条件的前半部分 |
| `e.blast_radius_pct > 0.2` | 中止条件的后半部分，须同时满足 |
| `pod kill (1 decode replica)` | 5 分钟、5% 爆炸半径，正常完成 |
| `provider 429 fallback` | 5 分钟、30% 爆炸半径，触发中止 |
| `malformed prompt tokenizer stall` | 3 分钟、10% 爆炸半径，正常完成 |

## 配置漂移解释器命令
type: command-table
span: 2
from: projects/configuration-drift-explainer/README.md

| 命令 | 作用 |
|---|---|
| `go run . --input fixtures/config.json --out /tmp/drift.json` | 将漂移分析报告写入指定文件 |
| `go build -o /tmp/drift-explainer .` | 编译独立二进制可执行文件 |
| `/tmp/drift-explainer --input fixtures/config.json --check` | 检测到配置漂移时返回退出码 2 |
| `python3 scripts/project_test.py configuration-drift-explainer --init <work>` | 初始化全新的学习者工作区 |
| `python3 scripts/project_test.py configuration-drift-explainer --stage 1 --path <work> --strict` | 严格评测单个阶段 |
| `python3 scripts/project_test.py configuration-drift-explainer --all --solution --strict` | 严格评测参考实现 |

## 配置漂移报告结构
type: concepts
from: projects/configuration-drift-explainer/solution/main.go, projects/configuration-drift-explainer/README.md

- **输入结构**: 包含 `layers`、`observed` 以及可选的 `sensitive`，后层覆盖前层。
- **equal**: 生效配置值与实测观察值完全一致。
- **changed**: 经 `reflect.DeepEqual` 比较两者存在差异。
- **missing**: 配置层声明了该键，但实测配置中缺失。
- **unexpected**: 实测配置中出现了任何层都未声明的键。
- **覆盖历史**: 按顺序记录所有曾设置过该键的层级，被覆盖的旧值也会保留。
- **敏感脱敏**: 包含 password、secret、token、api-key 与 credential 的键值替换为 `[REDACTED]`。
- **输出格式**: `schemaVersion` 为 1，输出文件权限严格设为仅属主可读写的 `0600`。

## 故障排查
type: troubleshooting
from: phases/17-infrastructure-and-production/20-shadow-canary-progressive/docs/en.md, phases/17-infrastructure-and-production/21-ab-testing-llm-features/docs/en.md, phases/17-infrastructure-and-production/24-chaos-engineering-llm/docs/en.md, projects/configuration-drift-explainer/README.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 切换次日请求成本飙升 40% | 跳过影子与金丝雀直接全量 | 先做影子测试，将成本门禁设在基线 +20% |
| 回滚耗时长达 3 小时 | 回滚依赖重新走发布流水线 | 改用策略开关秒级切回并固定旧摘要 |
| 金丝雀门禁频频误报 | 门禁阈值落在了基线波动噪声带内 | 将门禁阈值设在噪声底噪之上 |
| 1% 流量下反馈门禁噪声极大 | 每个窗口仅收集到 50-150 个样本 | 在每个金丝雀阶段停留更长时间 |
| 50/50 分流出现 47/53 | 样本比例失衡（SRM），分配逻辑有误 | 优先修复流量分配哈希算法 |
| A/B 测试迟迟达不到统计显著 | LLM 非确定性拉低了有效样本量 | 将计算出的样本量乘以 1.3 到 1.5 |
| 服务商返回 429 后引发 OOM | 网关重试放大了并发请求量 | 注入 5 分钟单服务商 429 混沌故障演练 |
| 漂移报告泄露了明文密钥 | 无害的键名下藏了敏感凭据 | 将该键名显式加入 `sensitive` 列表 |

## 常见问题
type: qa
from: phases/17-infrastructure-and-production/20-shadow-canary-progressive/docs/en.md, phases/17-infrastructure-and-production/21-ab-testing-llm-features/docs/en.md, phases/17-infrastructure-and-production/24-chaos-engineering-llm/code/main.py, projects/configuration-drift-explainer/README.md

- **影子模式能证明回答质量更好吗？** 不能。它仅能捕获成本、长度、拒答和硬性报错。
- **什么时候可以跳过 A/B 测试阶段？** 当新模型只是同一架构的明确改进版本时。
- **“稳定”等于和基线完全一致吗？** 不是。稳定是指波动处在预期方差范围之内。
- **同时在 95% 置信度下做 20 项检验会怎样？** 仅靠随机性就会出现 1 个假阳性，应使用 Bonferroni 或 BH 校正。
- **哪个混沌实验会触发自动中止？** 服务商 429 实验，因其消耗速率大于 2.0 且爆炸半径超过 20%。
- **存在配置漂移时 `--check` 返回什么退出码？** 返回退出码 2。

## 实用提示
type: tips
from: phases/17-infrastructure-and-production/20-shadow-canary-progressive/docs/en.md, phases/17-infrastructure-and-production/24-chaos-engineering-llm/docs/en.md, projects/configuration-drift-explainer/README.md

- 放量前先验证回滚路径，务必保证回滚无需重新部署。
- 持续追踪单次请求成本，质量提升 20% 的模型单次成本可能贵 3 倍。
- 当每日错误预算消耗速率超过预期 2 倍时，立即暂停混沌实验。
- 首个混沌测试建议选在平稳流量下随机杀死 1 个解码副本 Pod。
- 建立固定演练节奏：每周金丝雀、每月故障演练日、每季度全面审计。
- 在层名称中使用具名来源标识符，切勿把密钥明文写进层名。
