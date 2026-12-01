# Rollout 函数如何以插件形式接入

> 生成、奖励、过滤与损失函数都通过 Python 导入路径接入 Miles，因此编写新配方只需改自己的代码，无需 fork 整个仓库。

每套强化学习配方总会改动某些环节：回答如何生成、如何打分、训练器保留哪些样本组。如果每次改动都要 fork 一次 Miles，每个团队都得自己背着一份分支代码。Miles 通过一组接收 Python 导入路径的参数标志避免了这一点。

读完本节后，你将能够说明自定义函数如何接入单步执行流程，并为你的改动选出粒度最小的钩子（hook）。

## 导入路径如何解析为函数 {#s-how-rollout-functions-plug-in-how-a-path-becomes-a-function}

这些标志都接收形如 `my_package.my_module.my_function` 的路径。Miles 会导入对应模块并从中取出目标函数。Miles 也会先查询一个小型内部注册表，但只有它自带的测试才会往那个注册表里填东西。

因此，你只需要把函数写在 Miles 源码之外自己的文件里，把文件挂载进容器或打包安装好，然后把导入路径传给对应标志即可。

## 按单步执行顺序排列的钩子列表 {#s-how-rollout-functions-plug-in-the-hooks-in-the-order-a-step-uses-them}

| 钩子 | 参数标志 | 你的函数负责做什么 |
|---|---|---|
| Rollout | `--rollout-function-path` | 替换整个单步的 rollout 流程 |
| 生成（Generate） | `--custom-generate-function-path` | 在默认 rollout 框架内为单个样本生成回答 |
| 奖励（Reward） | `--custom-rm-path` | 为单个样本打分 |
| 组过滤（Group filter） | `--dynamic-sampling-filter-path` | 按组决定保留或丢弃同一条提示词的整组回答 |
| 缓冲区过滤（Buffer filter） | `--buffer-filter-path` | 从缓冲区中筛选出即将用于训练的样本组 |
| 样本过滤（Sample filter） | `--rollout-sample-filter-path` | 决定哪些单个样本参与损失计算 |
| 数据缓冲区（Data buffer） | `--custom-async-data-buffer-path` | 在全异步模式下替换已完成样本组的缓冲区 |
| 损失（Loss） | `--custom-loss-function-path`，配合 `--loss-type custom_loss` | 计算训练损失 |

## 尽量选用粒度最小的钩子 {#s-how-rollout-functions-plug-in-use-the-smallest-hook}

在上表中越靠下的钩子，替换掉的 Miles 原生逻辑就越少。请选用能够覆盖你改动的最低层级钩子：

- 新的打分规则只需要用到奖励钩子。
- 多轮对话或工具调用智能体需要用到生成钩子；内置实现见[第 3.3 节](#s-train-an-agent)。
- 类似 DAPO 的过滤逻辑只需要用到组过滤钩子；Miles 已内置一个版本，用于丢弃组内所有回答得分完全相同的样本组。
- 只有当整个单步的执行形态都发生改变时，才去替换完整的 rollout 钩子。

选用粒度更小的钩子，可以让批处理调度、监控指标以及概率差距检查等 Miles 原生能力继续为你工作。需要注意的是，部分 rollout（partial rollout）只有在生成函数本身支持时才能继续生效；而内置的多轮与智能体生成函数并不支持它，详见[第 4.2 节](#s-handle-long-responses)。

## 仅当没有任何钩子能满足需求时才考虑 Fork {#s-how-rollout-functions-plug-in-fork-only-when-no-hook-fits}

部分团队会 fork Miles 或 slime，只为了新增一个尚不存在的钩子。Miles 的问题追踪里经常能看到这种协作模式：贡献者先在自己的 fork 里加上带回归测试的钩子，随后提一条 issue。如果你确实需要 fork，请把改动控制到最小并尽快向上游提交回馈，以免自己的分支与主线越偏越远。

```takeaways
- 把自定义函数写在自己的独立文件中，通过导入路径传入 Miles。
- 在满足需求的前提下，优先选用粒度最小的钩子。
- 仅在需要新增钩子时才 fork 仓库，并把新增钩子回馈给上游。
```

Sources: 本节参考 Miles main 08752a12 函数注册表、rollout、奖励、过滤、数据缓冲区与损失参数；Miles issues 4238 与 3714 及其贡献者分支实现。
