# 编写自定义奖励函数

> 只需一个标志就能接入自定义奖励函数，但如果奖励包含小数，就必须检查优势（advantage）是否真正归零。

奖励决定了模型学向何方。Miles 自带了一组内置奖励函数，但当它们都不适合你的任务时，你可以按名称接入自己的函数。

学完本节后，你可以挂载自己的奖励函数，并在跑长任务前预先检查它计算出的优势值。

我们未在 GB10 上实测自定义奖励任务；本手册的实验使用的是内置 `math` 奖励，即答对得 1 分、答错得 0 分。

## 先查看内置奖励函数 {#s-write-a-custom-reward-check-the-built-in-rewards-first}

`--rm-type` 用于选择内置奖励函数，最常用的有以下几种：

| `--rm-type` | 评分规则 |
|---|---|
| `math` | 回答与标准答案匹配得 1 分，否则得 0 分 |
| `dapo` | 答对得 1 分，否则得 -1 分；以字典形式返回，因此需配合 `--reward-key score` |
| `deepscaler` | DeepScaleR 基于规则的评分器 |
| `f1` | 与标准答案的 F1 重叠度得分 |
| `gpqa` | GPQA 多选题评分器 |
| `remote_rm` | 从 `--rm-url` 指定的 HTTP 奖励服务获取分数 |

在数学类奖励名称前加上 `boxed_` 前缀（例如 `boxed_math`），则只对 `\boxed{}` 内的答案进行判分。

## 接入自定义函数 {#s-write-a-custom-reward-plug-in-your-own-function}

在宿主机上将函数保存为 `~/miles-lab/my_rewards.py`，容器内对应的路径是 `/root/lab/my_rewards.py`：

```python
import re


def last_number(text):
    found = re.findall(r"-?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?", text.replace(",", ""))
    return float(found[-1]) if found else None


async def custom_rm(args, sample, **kwargs):
    answer = last_number(sample.response)
    label = last_number(str(sample.label))
    return 1.0 if answer is not None and answer == label else 0.0
```

这个示例用于给数值类回答评分：它提取回答中的最后一个数字，并与标准答案数值对比，因此回答 142 不会误匹配标签 42。若任务答案不是数字，只需替换其中的提取逻辑。

接着向[第 1.1 节](#s-run-grpo-on-one-gpu)的运行添加两个设置：`PYTHONPATH` 让 Miles 能从实验目录导入该文件，而命令行标志按导入路径指定函数名：

```bash
-e PYTHONPATH=/root/lab -e MILES_EXTRA_ARGS="--custom-rm-path my_rewards.custom_rm"
```

启动脚本会把 `PYTHONPATH` 透传给负责评分的 Ray worker。导入成功时，第一条 `rollout 0` 日志就会显示你的函数计算出的 `rollout/raw_reward`。

如果 Miles 找不到该文件，日志会出现 `ModuleNotFoundError: No module named 'my_rewards'`。发生此错误后，任务本身不会自动停止——在我们的实测中，任务整整挂起了两小时且没有完成任何 rollout 步，看门狗也没有停止它，因为这段时间里引擎只写出了 44 行 `503 Service Unavailable`。一旦看到这个报错，请立即停止容器、修正 `PYTHONPATH` 并重新启动。

请务必用 `async def` 定义函数。虽然帮助文档里写的是普通函数，但 Miles 实际会等待异步返回结果，因此普通同步函数会直接报错。函数接收运行参数与单条样本，其中模型输出在 `sample.response`，标准答案在 `sample.label`。如果返回字典，请用 `--reward-key` 指定存放奖励值的键名；若开启 `--group-rm`，Miles 会改为传入整组样本列表，此时函数必须为每条样本各返回一个奖励值。

## 运行前先做单元测试 {#s-write-a-custom-reward-test-it-before-the-run}

开跑前先在容器内直接调用你的函数。下面这条命令对单条样本评分：

```bash
docker run --rm -v "$HOME/miles-lab:/root/lab" -e PYTHONPATH=/root/lab radixark/miles:latest python -c "import asyncio, types, my_rewards; s = types.SimpleNamespace(response='So the answer is 42.', label='42'); print(asyncio.run(my_rewards.custom_rm(None, s)))"
```

它应该输出 `1.0`。然后用十条你人工标好分数的样本测试一遍，覆盖正确回答、错误回答、空字符串以及在长度上限处被截断的回答。如果奖励函数遇到空回答就崩溃，足以拖垮整步 rollout。

## 检查小数奖励的优势计算 {#s-write-a-custom-reward-check-the-advantages-of-fractional-rewards}

GRPO 会用组内每条回答的奖励减去该组均值，再除以组内标准差。如果组内所有回答得分完全相同，那么所有优势值都应该等于 0，这组样本不产生任何更新。

Miles 问题追踪器中的一条报告指出，部分小数值会破坏这一性质：在 float32 精度下，16 个 0.3 的均值并不严格等于 0.3，因而会残留一个极小误差；随后除以接近 0 的标准差会把误差放大到每条样本约 0.029。而 0 或 1 的二值奖励不会触发这个问题，因为它们的均值在 float32 中是精确的。

如果你的奖励函数返回小数，请挑出所有回答得分相同的分组，检查它们的优势值是否严格为 0。如果不是，请将奖励值舍入到 float32 可精确表示的数值（例如 0.25 的整数倍）。

```takeaways
- 有现成且经过验证的内置奖励函数时，优先直接使用它。
- 自定义奖励函数必须写成 async 函数，并在开跑前用十条人工标注样本测试（含空串和截断样本）。
- 若使用小数奖励，务必确认组内得分全相同的分组优势值为 0。
```

Sources: Miles 奖励中心、函数加载器与奖励参数（main 08752a12）; Miles 启动脚本在 Ray 后端中的 PYTHONPATH 处理（main 08752a12）; capture/gpu/miles_grpo.py; Miles issue 4019; capture/gpu/out-gb10/custom-rm-noenv-hang.txt（2026-10-23 实测记录）。
