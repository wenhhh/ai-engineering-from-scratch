# Evidence: cheatsheets/llm-pipeline-capstone.md

缩写: P = phases/10-llms-from-scratch/13-building-complete-llm-pipeline, F = phases/19-capstone-projects/07-end-to-end-fine-tuning-pipeline, K = phases/19-capstone-projects/38-classifier-finetuning, S = phases/19-capstone-projects/39-instruction-tuning-sft, D = phases/19-capstone-projects/40-dpo-from-scratch.

## 常用命令 (command-table)
- plan、run、gate 命令: P/docs/en.md:220-222
- plan 校验并打印 DAG 与门控: P/code/main.py:117-134, 216-218
- run 打印清单 JSON: P/code/main.py:220-223
- gate 输出 SHIP 或 HOLD: P/code/main.py:225-230, P/docs/en.md:227
- 无参数运行演示（含通过与失败门控）: P/code/main.py:212, 232-269
- ./pipeline.sh config/llama3.3-8b-domainX.yaml: F/docs/en.md:96, F/code/main.py:150
- run_demo 成功返回零退出码: K/code/main.py:617, S/code/main.py:676, D/code/main.py:557, 561, K/docs/en.md:125

## 十二阶段流水线 DAG (architecture)
- 01-02 分词器: P/docs/en.md:35, P/code/main.py:21-22
- 03 数据集: P/docs/en.md:36, P/code/main.py:23
- 04-05 检查点: P/docs/en.md:37-38, P/code/main.py:24-25
- 06 SFT 模型: P/docs/en.md:39, P/code/main.py:26
- 07 奖励 + PPO: P/docs/en.md:40, P/code/main.py:27
- 08 DPO: P/docs/en.md:41, P/code/main.py:28
- 09 CAI / GRPO: P/docs/en.md:42, P/code/main.py:29
- 10 评测报告: P/docs/en.md:44, P/code/main.py:30
- 11 量化产物: P/docs/en.md:45, P/code/main.py:31
- 12 服务配置: P/docs/en.md:46, P/code/main.py:32
- 发布门控 SHIP 或 HOLD: P/docs/en.md:47-48, P/code/main.py:229
- 产物关键字段（vocab、merges、scores、quantized weights、endpoint）: P/docs/en.md:85-93

## 编排器执行流程 (flow)
- 1 解析 DAG: P/docs/en.md:121
- 2 哈希匹配则跳过: P/docs/en.md:122
- 3 运行并统计耗时与成本: P/docs/en.md:123
- 4 校验输出哈希: P/docs/en.md:124
- 5 CostTracker 超限中止并报 halted_over_budget: P/docs/en.md:211, P/code/main.py:151-160
- 6 写部分清单并非零退出: P/docs/en.md:125

## 清单配置与门控定义 (annotated-code)
- pipeline_version、seed、git_commit、stages、01_tokenizer、hashes: P/docs/en.md:63-70
- 第 N 阶段输出哈希即 N+1 输入哈希: P/docs/en.md:75
- gates 含 mmlu、humaneval、safety_refusal_rate、kl_from_reference、cost_total_usd: P/docs/en.md:102-108
- KL 预算门控: P/docs/en.md:113

## main.py 中的门控默认值 (defaults)
- mmlu 65.0 op >=: P/code/main.py:37
- humaneval 40.0 op >=: P/code/main.py:38
- truthfulqa 50.0 op >=: P/code/main.py:39
- safety_refusal_rate 0.05 op <=: P/code/main.py:40
- kl_from_reference 25.0 op <=: P/code/main.py:41
- cost_total_usd 50000.0 op <=: P/code/main.py:42
- budget_usd 50000.0 超出中止: P/code/main.py:65; P/code/main.py:152
- Manifest 中 seed 42: P/code/main.py:60

## 三项微调毕业项目对比 (comparison)
- 构建内容: K/docs/en.md:121, K/code/main.py:141-151; S/docs/en.md:134, 46; D/docs/en.md:13, 108
- 数据集: K/docs/en.md:71-73; S/docs/en.md:50, 61; D/docs/en.md:102, 149
- 模型规格: K/docs/en.md:111, K/code/main.py:473-477; S/docs/en.md:103, S/code/main.py:454-456; D/code/main.py:353-355
- 训练配置: K/code/main.py:478-479; S/code/main.py:459-460; D/code/main.py:357-359
- 核心指标: K/docs/en.md:124; S/docs/en.md:61, S/code/main.py:590; D/docs/en.md:153
- 预期现象: K/docs/en.md:125; S/docs/en.md:105; D/docs/en.md:104, D/code/main.py:557

## 毕业项目关键函数调用 (task-table)
- freeze_body(model): K/code/main.py:173
- mean_pool(h, mask): K/code/main.py:133, 149-150
- sft_collate 设 -100: S/code/main.py:397-402
- shifted_loss: S/code/main.py:432
- sequence_log_prob: D/code/main.py:195
- dpo_loss 调用: D/code/main.py:483
- policy.load_state_dict(reference.state_dict()): D/code/main.py:372

## DPO 损失计算代码 (annotated-code)
- diff_w、diff_l、margin、z、loss: D/code/main.py:250-255
- 冻结参考模型循环与 eval: D/code/main.py:374-376

## 毕业项目 07 典型运行日志 (command-table)
- 280k accepted (seed=7): F/docs/en.md:97
- val loss 1.42 -> 1.03, 3 epochs, 8xH100: F/docs/en.md:98
- 1 epoch, beta=0.08, 4xH100: F/docs/en.md:99
- GPTQ-INT4 4.6 GB, AWQ-INT4 4.8 GB: F/docs/en.md:100
- EAGLE-3 acceptance 0.74: F/docs/en.md:101
- p99 126ms @ bs=8: F/docs/en.md:101
- MMLU-Pro +3.2, MT-Bench-v2 +0.41: F/docs/en.md:102

## 故障排查 (troubleshooting)
- HOLD: missing metric: P/code/main.py:188-190
- input hash missing for stage: P/code/main.py:144-146
- halted_over_budget 超出 budget_usd，需改 plan 阶段估算: P/code/main.py:152-157, P/docs/en.md:143, 225
- 第 08 阶段输出误作第 06 阶段输入，强类型产物: P/docs/en.md:95
- 无掩码时模型预测指令，需对指令/填充/边界设 -100: S/docs/en.md:142, 76-78
- 小数据全量微调过拟合，仅微调分类头: K/docs/en.md:48, 131
- 数据污染致 MMLU-Pro 暴涨，用 MinHash 去重: F/docs/en.md:127, 77
- 长度偏置，除以补全长度: D/docs/en.md:162

## 回滚策略与实用技巧 (tips)
- 先 plan 后 run，免费对比昂贵: P/docs/en.md:225
- 廉价重跑阶段: P/docs/en.md:176
- 中等成本，保留基座模型: P/docs/en.md:177
- 高成本阶段，用最近好检查点: P/docs/en.md:178
- 第 06 与第 11 阶段失效波及范围: P/docs/en.md:180
- latest.pt 隐患，按哈希寻址: P/docs/en.md:135
- 6 x params x tokens: P/docs/en.md:143

## 问答 (qa)
- 回归门控与 KL 预算门控: P/docs/en.md:113
- 可复现非绝对确定，1e-5 级差异: P/docs/en.md:153
- log Z(x) 相互消去: D/docs/en.md:52
- 精确匹配采用贪心解码: S/docs/en.md:114
