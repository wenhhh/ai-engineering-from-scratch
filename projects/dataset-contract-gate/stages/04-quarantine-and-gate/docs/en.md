# 导出分区并强制执行数据集门禁

> 基于显式数据集规则隔离无效记录并阻止不合格数据入库。

**Type:** Build
**Languages:** Python
**Prerequisites:** 前置项目阶段
**Time:** ~120 分钟

## 学习目标

- 实现公开函数契约，并拒绝不受支持的输入。
- 在运行工具之前先预测推演示例的结果。
- 结合保存的凭据解释失败用例。
- 在流水线的下一阶段复用本阶段输出。

## 本阶段构建内容

返回 schema_version=1、passed、counts、dataset_issues、duplicates、accepted 与 quarantine。隔离记录携带 row_number、record 和 issues。为重复分组中的每一行添加一条 unique 问题。仅当不存在隔离行且不存在整表级数据集问题时，数据集才判定通过。CLI --check 在规则失败时以退出码 1 退出，在输入无效时以退出码 2 退出。

```text
evaluate(rows, contract) -> dict; render_html(report) -> str
```

## 推演一个示例

```python
evaluate([{'id': 'x'}, {'id': 'x'}, {'id': 'y'}], {'version': 1, 'fields': {'id': {'type': 'string'}}, 'unique': ['id']})['counts']
```

预期值：

```text
{'input': 3, 'accepted': 1, 'quarantined': 2}
```

最终测试会运行真实 CLI，在第二次评估中消费 accepted.jsonl，并确认干净分区能够通过。即使每一行单独来看都有效，行数违反约束依然会阻止入库。使用导出行之前先读取 receipt.json。HTML 会标注从 1 开始的源码行号，因为空白 JSONL 行会被拒绝。

## 交互实验

```figure
pj-dataset-contract-gate-4
```

修改机制中的某一项输入。预测哪个中间值应当发生变化，然后对比计算出的凭据。该图说明本阶段的契约；本地评分器会测试你的真实 Python 代码。

## 构建实现

打开你学习者工作区中的 `main.py`。用显式数据结构实现本阶段函数。保留此前各阶段的契约。CLI 和 HTML 渲染器在初始化时已随附提供；它们不会替代你正在编写的实现。阶段测试导入 `PROJECT_WORKSPACE`，因此修改讲师参考文件并不能完成你自己的版本。

## 失败案例

输出分区只是凭据，并不意味着自动获得丢弃记录的许可。多个独立的输出文件不构成原子事务；使用方应等待命令成功完成后再加载它们。

## 验证实现

从仓库根目录运行：

```bash
python3 scripts/project_test.py dataset-contract-gate --stage 4 --path learning-artifacts/dataset-contract-gate --strict
```

评分器是累计的。阅读第一条失败的断言，用最小输入复现它，并修复对应的函数。它会检查常规用例、边界条件、格式错误的值以及独立测试夹具。仅用于讲师校验的等价命令是 `--stage 4 --solution --strict`。

## 使用与扩展

在最后阶段，从你的工作区运行 CLI 并检查每一份导出的交付物：

```bash
cd learning-artifacts/dataset-contract-gate
python3 cli.py samples/input.jsonl --contract samples/contract.json --output demo-output
```

示例文件包含四行。第一行被接受，第二行的词元数为负数，而 id 为 sample-c 的两行均被隔离。因此凭据报告 1 行通过、3 行隔离。对于该结果，--check 会以退出码 1 退出。剔除坏行与让原始数据集通过门禁是两个独立的决策。

第 1 版契约是一种原创的教学格式，并非 JSON Schema 或 Open Data Contract Standard。它支持扁平 JSON 对象、四种标量类型、必填字段、数值边界、枚举、单列唯一性以及行数上下界。缺失的可选唯一字段不会发生碰撞。重复检测使用的内存与批次大小成正比；API 将输入上限设为十万行。它不检查语义真实性或跨表外键。隔离区包含原始记录，必须保存在合适的本地位置。
