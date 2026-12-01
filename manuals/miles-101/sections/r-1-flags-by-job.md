# 按用途分类的参数标志

> 本手册使用的 Miles 参数标志，按各自承担的工作分组汇总。

“我们的取值”一列给出了实验运行中实际配置的值；短横线表示我们的运行未显式设置该标志。

## 模型与数据 {#s-ref-flags-by-job-model-and-data}

| 参数标志 | 我们的取值 | 作用 |
|---|---|---|
| `--hf-checkpoint` | Qwen3-0.6B 模型目录 | 指定推理引擎与 FSDP 训练器加载的模型 |
| `--prompt-data` | GSM8K 训练集文件 | 指定提示词数据源 |
| `--input-key`, `--label-key` | `messages`, `label` | 指定每行数据的输入键与标签键 |
| `--apply-chat-template` | 开启 | 使用模型对话模板包装每条提示词 |
| `--rollout-shuffle` | 开启 | 随机打乱提示词顺序 |

## Rollout 采样生成 {#s-ref-flags-by-job-rollout}

| 参数标志 | 我们的取值 | 作用 |
|---|---|---|
| `--num-rollout` | 12、24 或 48；模型规模对比实验为 4 | 总训练步数 |
| `--rollout-batch-size` | 32 | 每步抽取的提示词条数 |
| `--n-samples-per-prompt` | 8 | 每条提示词生成的回答数量 |
| `--rollout-max-response-len` | 1024；模型规模对比实验为 256 | 单条回答的最大词元数限制 |
| `--rollout-temperature` | 1 | 采样温度 |
| `--rollout-top-p`, `--rollout-top-k` | 其中一次运行为 0.95、64 | 采样截断参数，设置后同时启用采样重放 |
| `--rollout-num-gpus-per-engine` | 1 | 每个推理引擎占用的 GPU 数 |
| `--rollout-seed` | 同该次运行随机种子 | 采样随机种子 |
| `--partial-rollout` | - | 将超长回答延续到后续步继续生成 |
| `--over-sampling-batch-size` | - | 完成组数量不足时额外补充采样的新提示词批次大小 |
| `--dynamic-sampling-filter-path` | - | 自定义组过滤器导入路径 |

## 奖励与损失 {#s-ref-flags-by-job-reward-and-loss}

| 参数标志 | 我们的取值 | 作用 |
|---|---|---|
| `--rm-type` | `math` | 指定内置奖励函数类型 |
| `--custom-rm-path` | - | 自定义奖励函数导入路径 |
| `--advantage-estimator` | `grpo` | 优势函数估计器 |
| `--global-batch-size` | 256 | 每次优化器更新使用的样本总数 |
| `--eps-clip`, `--eps-clip-high` | 0.2, 0.28 | 策略更新的裁剪范围 |
| `--kl-loss-coef`, `--kl-coef`, `--entropy-coef` | 0 | KL 散度项与熵正则项系数 |
| `--lr` | 1e-6 | 恒定学习率 |
| `--use-tis`, `--tis-clip` | - | 开启截断重要性采样及其裁剪阈值 |
| `--use-rollout-routing-replay` | - | 为 MoE 模型启用路由重放 |

## 部署与内存 {#s-ref-flags-by-job-placement-and-memory}

| 参数标志 | 我们的取值 | 作用 |
|---|---|---|
| `--colocate` | 开启 | 训练器与推理引擎同卡轮流运行，并启用卸载 |
| `--train-backend` | `fsdp` | 指定训练器后端 |
| `--actor-num-nodes`, `--actor-num-gpus-per-node` | 1, 1 | 训练器使用的节点数与每节点 GPU 数 |
| `--sglang-mem-fraction-static` | 0.4；三次运行为 0.25；一次 4B 运行为 0.2 | 推理引擎占用的静态 GPU 显存比例 |
| `--offload-rollout-level` | 默认值；一次运行为 `kv_cache` | 推理引擎在阶段切换间释放的内存级别 |
| `--no-offload-rollout`, `--no-offload-train` | 两次运行及一次运行中分别开启 | 保持对应一侧常驻内存而不卸载 |
| `--update-weight-buffer-size` | 536870912 | 权重更新分桶缓冲区大小（字节） |
| `--update-weight-transfer-mode` | - | 拆分部署下的权重传输模式 |

## 推理引擎 {#s-ref-flags-by-job-engine}

| 参数标志 | 我们的取值 | 作用 |
|---|---|---|
| `--sglang-attention-backend` | 默认，或 `triton` 或 `flashinfer` | 指定引擎注意力计算内核 |
| `--sglang-enable-deterministic-inference` | 三次运行中开启 | 启用确定性推理引擎内核 |
| `--sglang-enable-metrics` | 开启 | 开启引擎指标采集 |
| `--use-session-server` | - | 为智能体开启词元输入/输出会话服务器 |
| `--use-miles-router` | - | 改用 Python 版 Miles 路由器替代默认路由器 |

## 校验与调试 {#s-ref-flags-by-job-checks-and-debugging}

| 参数标志 | 我们的取值 | 作用 |
|---|---|---|
| `--seed` | 同该次运行随机种子 | 训练器随机种子 |
| `--save-debug-event-data` | 每次运行单独目录 | 记录每一步的事件调试数据 |
| `--save-debug-rollout-data`, `--load-debug-rollout-data` | - | 保存与加载用于重放的 rollout 样本 |
| `--debug-train-only`, `--debug-rollout-only` | - | 仅单独运行训练侧或推理侧 |
| `--check-weight-update-equal` | - | 在首次权重更新后比对引擎与训练器权重是否一致 |
| `--use-fault-tolerance`, `--ft-components` | - | 开启容错并指定监控组件 |
| `--save`, `--save-interval`, `--load` | - | 检查点保存路径、间隔与恢复加载路径 |

Sources: capture/gpu/miles_grpo.py；capture/gpu/out-gb10/engine-settings.txt；Miles main 08752a12 参数定义。
