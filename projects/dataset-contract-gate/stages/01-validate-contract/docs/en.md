# 校验显式质量契约

> 基于显式数据集规则隔离无效记录并阻止不合格数据入库。

**Type:** Build
**Languages:** Python
**Prerequisites:** 掌握 Python 字典与列表基础
**Time:** ~120 分钟

## 学习目标

- 实现公开函数契约，并拒绝不受支持的输入。
- 在运行工具之前先预测推演示例的结果。
- 结合保存的凭据解释失败用例。
- 在流水线的下一阶段复用本阶段输出。

## 本阶段构建内容

要求 version=1 以及非空的 fields 对象。每个字段声明 string、integer、number 或 boolean 类型；可选的 required 为布尔值。数值 min/max 必须为有限值且有序。enum 为所声明类型的非空列表。unique 包含互不相同的已声明字段名。min_rows/max_rows 为非负整数。未知规则按闭式失败处理。

```text
validate_contract(contract) -> dict
```

## 推演一个示例

```python
validate_contract({'version': 1, 'fields': {'id': {'type': 'string'}}})['version']
```

预期值：

```text
1
```

在查看数据之前先校验策略本身。像 `minimum` 这样的拼写错误绝不能静默使边界失效。Python 在 isinstance 检查中将 True 视为整数，因此在区分布尔策略标志与数值边界时请使用精确的类型检查。

## 交互实验

```figure
pj-dataset-contract-gate-1
```

修改机制中的某一项输入。预测哪个中间值应当发生变化，然后对比计算出的凭据。该图说明本阶段的契约；本地评分器会测试你的真实 Python 代码。

## 构建实现

打开你学习者工作区中的 `main.py`。用显式数据结构实现本阶段函数。保留此前各阶段的契约。CLI 和 HTML 渲染器在初始化时已随附提供；它们不会替代你正在编写的实现。阶段测试导入 `PROJECT_WORKSPACE`，因此修改讲师参考文件并不能完成你自己的版本。

## 失败案例

拒绝不受支持的版本、未知键、缺失字段、上下界倒置、类型不兼容的枚举以及指向不存在列的唯一性规则。

## 验证实现

从仓库根目录运行：

```bash
python3 scripts/project_test.py dataset-contract-gate --stage 1 --path learning-artifacts/dataset-contract-gate --strict
```

评分器是累计的。阅读第一条失败的断言，用最小输入复现它，并修复对应的函数。它会检查常规用例、边界条件、格式错误的值以及独立测试夹具。仅用于讲师校验的等价命令是 `--stage 1 --solution --strict`。

## 使用与扩展

全部四个阶段通过后，用你自己的 JSONL 运行随附的 CLI：

```bash
cd learning-artifacts/dataset-contract-gate
python3 cli.py samples/input.jsonl --contract samples/contract.json --output demo-output
```

编写一个不同于推演示例的保留用例。说明其结果为什么遵循契约，而不是硬编码匹配某个样本。

保持对不支持行为的显式拒绝。扩展接受的输入格式前，需要先补充新的契约示例与测试，再修改实现。
