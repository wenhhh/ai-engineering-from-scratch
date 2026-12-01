# Evidence: cheatsheets/miles-rl.md

缩写: F = manuals/miles-101, G = manuals/miles-101/capture/gpu.

## 单卡运行架构 (architecture, 15)
- 宿主机运行 docker run: F/front.md:13
- 容器镜像 radixark/miles: F/front.md:13
- 采样引擎 SGLang 显存占比 0.4: G/miles_grpo.py:41
- 训练器在单卡运行 FSDP: G/miles_grpo.py:42
- 温控保护在 84 C 暂停: G/heat-guard.sh:24
- 看门狗 10 次检查: G/watchdog.sh:4
- 启动器拉起训练任务: G/miles_grpo.py:56
- 运行日志中的 step 行: F/front.md:14
- 连线 启动: F/front.md:13
- 连线 采样: G/miles_grpo.py:41
- 连线 样本: G/miles_grpo.py:56
- 连线 日志: F/front.md:14
- 连线 停止: G/watchdog.sh:33
- 连线 暂停: G/heat-guard.sh:24
- 连线 拉起: G/miles_grpo.py:56

## 单步 GRPO 流程 (flow, 4)
- 为 32 条提示词各采样 8 个回答: G/miles_grpo.py:35
- 数学奖励评分: G/miles_grpo.py:34
- 基于 256 条样本训练: G/miles_grpo.py:36
- 每 30 秒检查一次 503 错误: G/watchdog.sh:22, 36

## 首次运行的四条命令 (annotated-code, 4)
- 拉取 radixark/miles:latest: F/front.md:10
- 创建实验目录与缓存目录: F/front.md:11
- 带 GPU 参数运行 docker run: F/front.md:13
- grep 提取每步 raw_reward: F/front.md:14

## 运行与检查训练步 (task-table, 8)
- 拉取镜像: F/front.md:10
- 创建实验目录: F/front.md:11
- 启动运行: F/front.md:13
- 读取奖励值: F/front.md:14
- 步数环境变量 MILES_NUM_ROLLOUT: G/miles_grpo.py:13
- 运行名称环境变量 MILES_RUN: G/miles_grpo.py:14
- 随机种子环境变量 MILES_SEED: G/miles_grpo.py:17
- 额外参数环境变量 MILES_EXTRA_ARGS: G/miles_grpo.py:47

## 停止与保护命令 (command-table, 2)
- 停止容器 docker stop "$name": G/watchdog.sh:33
- 暂停容器 docker pause "$c": G/heat-guard.sh:24

## 关键默认配置 (defaults, 8)
- MILES_NUM_ROLLOUT 默认 12: G/miles_grpo.py:13
- MILES_MODEL 默认 Qwen3-0.6B: G/miles_grpo.py:11
- rollout-batch-size 默认 32: G/miles_grpo.py:35
- n-samples-per-prompt 默认 8: G/miles_grpo.py:35
- 显存占比默认值 0.4: G/miles_grpo.py:41
- update-weight-buffer-size 默认 536870912: G/miles_grpo.py:41
- 看门狗错误上限 100: G/watchdog.sh:3
- 看门狗连续检查 10 次: G/watchdog.sh:4

## 脚本中的控制信号 (concepts, 5)
- 温控保护 84 C 暂停: G/heat-guard.sh:24
- 恢复规则 74 C、45 秒、120 秒: G/heat-guard.sh:19
- 超过错误上限记过一次: G/watchdog.sh:31
- 错误数按 503 日志行统计: G/watchdog.sh:22
- 完成标志文件路径: G/heat-guard.sh:3

## 常见故障排查 (troubleshooting, 8)
- docker ps 失败导致看门狗退出码 2: G/watchdog.sh:18
- 读取 docker logs 失败时不计入本次检查: G/watchdog.sh:29
- 503 错误持续累计由看门狗停止运行: G/watchdog.sh:22, 31, 33
- 容器过滤条件导致温控保护未暂停: G/heat-guard.sh:23
- 完成标志文件导致温控保护立即退出: G/heat-guard.sh:3, 14
- 74 C 恢复规则导致温控保护未恢复: G/heat-guard.sh:19
- 守护进程退出时自动解除暂停: G/heat-guard.sh:7-12
- 显存占比 0.4 引起显存不足报错: G/miles_grpo.py:41

## 常见问题 (qa, 4)
- 默认上限 100 次错误: G/watchdog.sh:3
- 默认连续检查 10 次: G/watchdog.sh:4
- 轮询间隔 30 秒: G/watchdog.sh:36
- 守护进程在 45 秒或 120 秒后恢复: G/heat-guard.sh:19

## 实用提示 (tips, 5)
- 使用唯一的 MILES_RUN 名称: G/miles_grpo.py:14
- 32 乘 8 等于全局批大小 256: G/miles_grpo.py:35, 36
- 复现实验设置 MILES_SEED: G/miles_grpo.py:17
- 看门狗传入相同的容器名称: G/watchdog.sh:2
- 完成标志文件 queue2.done: G/heat-guard.sh:3, 14
