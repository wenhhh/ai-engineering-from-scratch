# Evidence: cheatsheets/progressive-delivery.md

缩写: P = phases/17-infrastructure-and-production. L20 = P/20-shadow-canary-progressive. L21 = P/21-ab-testing-llm-features. L24 = P/24-chaos-engineering-llm. CDE = projects/configuration-drift-explainer.

## 渐进式发布序列 (flow)
- 影子模式接收相同请求，输出写日志不返回用户: L20/docs/en.md:27
- 影子日志记录输出差异、词元数、延迟、拒答与错误: L20/docs/en.md:29-32
- 金丝雀从 1% 逐步放量至 100%: L20/docs/en.md:38, 88
- 每步每 5-15 分钟检查五项指标: L20/docs/en.md:38, 80
- 新模型显著不同时在 50% 可选运行 A/B: L20/docs/en.md:84
- 金丝雀门禁全部通过后升至 100%: L20/docs/en.md:84
- 回滚即拨回开关并将固定摘要切回旧版: L20/docs/en.md:64

## 模拟器中的金丝雀门禁阈值 (defaults)
- STAGES 0.01 ... 1.00: L20/code/main.py:13
- latency_p99_ms 门禁 1.5、基线 900: L20/code/main.py:16, 24
- cost_per_req 门禁 1.2、基线 0.02、越界 >20%: L20/code/main.py:17, 25, L20/docs/en.md:41
- error_rate 门禁 2.0 含 5xx 与拒答: L20/code/main.py:26, L20/docs/en.md:42
- output_len_p99 门禁 1.4、基线 450: L20/code/main.py:19, 27
- thumbs_down_rate 门禁 1.5、基线 0.03: L20/code/main.py:20, 28
- rng.uniform(0.92, 1.08) 噪声: L20/code/main.py:43

## 运行实验代码 (task-table)
- 金丝雀模拟器 code/main.py: L20/docs/en.md:100, L20/code/main.py:1
- Regression(cost_mult=1.25): L20/code/main.py:92
- Regression(latency_mult=1.80): L20/code/main.py:93
- check_gates(metrics): L20/code/main.py:53
- 序贯 A/B 模拟器: L21/code/main.py:1
- fixed_sample_size(baseline, lift) 80% 功效: L21/code/main.py:21, 73
- simulate(0.03, 0.0315) 模拟 5% 提升: L21/code/main.py:79-80
- run_experiment(e): L24/code/main.py:30, 56

## 发布与 A/B 测试核心概念 (concepts)
- 影子模式零影响，属冒烟测试非质量测试: L20/docs/en.md:27, 34
- 金丝雀受指标门禁保护渐进放量: L20/docs/en.md:119
- 非确定性导致波动可达 15%: L20/docs/en.md:54
- 策略开关秒级生效: L20/docs/en.md:62, 122
- 模型摘要固定不自动升级: L20/docs/en.md:63, 123
- 离线评估与 A/B 测试的核心问题差异: L21/docs/en.md:12
- CUPED 方差缩减 30-70%: L21/docs/en.md:41
- SRM 50/50 分流出现 47/53: L21/docs/en.md:55

## 序贯检验早停规则 (annotated-code)
- required 与乘以 1.4 缓冲的 adjusted: L21/code/main.py:73-74
- n_a > 100 且 n_b > 100 护栏: L21/code/main.py:47
- 调用 z_statistic: L21/code/main.py:48
- n_total 与随 log(n) 增长的 threshold 公式: L21/code/main.py:49-52
- abs(z) > threshold 时停止: L21/code/main.py:53-54
- alpha 0.05、80% 功效: L21/code/main.py:21

## 混沌工程控制平面 (architecture)
- 控制平面实验调度器: L24/docs/en.md:39
- 目标平面服务、Pod、数据存储: L24/docs/en.md:41
- 安全平面熔断开关与错误预算门禁: L24/docs/en.md:43
- 可观测平面 Trace-ID 关联: L24/docs/en.md:45
- 反馈闭环 SLO、手册、代码修复: L24/docs/en.md:47
- 消耗速率暂停连线: L24/docs/en.md:51

## 混沌运行器内置实验 (command-table)
- ERROR_BUDGET_PER_DAY 0.001 对应 99.9% SLO: L24/code/main.py:11
- EXPECTED_ERROR_RATE 0.0005: L24/code/main.py:12
- burn_rate > 2.0 为中止规则前半部分: L24/code/main.py:32
- e.blast_radius_pct > 0.2 为中止规则后半部分: L24/code/main.py:32
- pod kill 5 分钟、0.05 爆炸半径: L24/code/main.py:24
- provider 429 5 分钟、0.30 爆炸半径触发中止（0.015/0.0005 = 30 > 2.0 且 0.30 > 0.2）: L24/code/main.py:25, 31-32, 40
- malformed prompt 3 分钟、0.10 爆炸半径正常完成（0.10 不大于 0.2）: L24/code/main.py:26, 32

## 配置漂移解释器命令 (command-table)
- go run . --input --out: CDE/README.md:26
- go build -o /tmp/drift-explainer .: CDE/README.md:28
- --check 检测到漂移返回 2: CDE/README.md:29, 36
- --init: CDE/README.md:15
- --stage 1 --path --strict: CDE/README.md:16
- --all --solution --strict: CDE/README.md:17

## 配置漂移报告结构 (concepts)
- layers、observed、可选 sensitive 且后层覆盖前层: CDE/README.md:32
- equal 默认类型: CDE/solution/main.go:135
- changed 经 reflect.DeepEqual 判定: CDE/solution/main.go:140-141
- missing 键缺失: CDE/solution/main.go:138-139
- unexpected 未声明键: CDE/solution/main.go:136-137
- History 逐层追加含被覆盖值: CDE/solution/main.go:104, CDE/README.md:34
- 敏感名称脱敏为 [REDACTED]: CDE/solution/main.go:111, 149-155, CDE/README.md:34
- schemaVersion 1 与 0600 仅属主权限: CDE/solution/main.go:131, 180, CDE/README.md:36

## 故障排查 (troubleshooting)
- 24 小时成本暴涨 40% 需靠影子与金丝雀及 20% 门禁避免: L20/docs/en.md:19-21, 41
- 重部署回滚耗时 3 小时改用策略开关: L20/docs/en.md:19, 64, 66
- 门禁阈值设在波动底噪之上: L20/docs/en.md:54
- 1% 流量仅 50-150 个点需停留足够时间: L20/docs/en.md:80
- SRM 47/53 失衡: L21/docs/en.md:55
- 非确定性需将样本量乘以 1.3-1.5 倍: L21/docs/en.md:74
- 429 重试导致 OOM，注入 5 分钟单 429 演练: L24/docs/en.md:19, 85
- 无害键名隐藏敏感值: CDE/README.md:34

## 常见问题 (qa)
- 影子模式仅捕获成本、长度、拒答与硬错: L20/docs/en.md:34
- 明确改进版本可跳过 A/B: L20/docs/en.md:84
- 稳定指处于预期方差内: L20/docs/en.md:54
- 20 项检验必出一假阳性需 Bonferroni 或 BH 校正: L21/docs/en.md:51
- Provider 429 触发中止: L24/code/main.py:25, 32
- --check 返回退出码 2: CDE/README.md:36

## 实用提示 (tips)
- 放量前先修好免重部署回滚路径: L20/docs/en.md:66
- 20% 更优模型成本可能高 3 倍: L20/docs/en.md:58
- 消耗速率超预期 2 倍暂停混沌实验: L24/docs/en.md:51
- 首选实验为杀掉 1 个解码副本 Pod: L24/docs/en.md:83
- 每周、每月、每季度演练节奏: L24/docs/en.md:69-71, 91
- 层名中使用具名来源标识符: CDE/README.md:32
