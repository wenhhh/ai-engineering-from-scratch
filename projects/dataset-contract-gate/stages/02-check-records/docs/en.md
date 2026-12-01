# 在不做隐式转换的前提下检查每条记录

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

消费一份经过校验的契约。返回有序的 {field,rule} 字典列表。缺失必填字段产生 required；标量类型错误产生 type；数值越界产生 min 或 max；不在允许枚举中的值产生 enum。除非 allow_extra=true，否则未知字段产生 extra。非对象行产生 {field:"",rule:"object"}。

```text
row_issues(row, contract) -> list[dict]
```

## 推演一个示例

```python
row_issues({}, {'fields': {'id': {'type': 'string', 'required': True}}})
```

预期值：

```text
[{'field': 'id', 'rule': 'required'}]
```

字符串 `31` 不是整数。在校验过程中对它进行类型转换会掩盖上游的数据漂移。在比较之前先检查类型，让无效值报告一条有用的 type 问题，而不是在无关的数值运算中报错。缺失的可选字段可以通过；显式的 null 在所有受支持的标量类型校验中均会失败。

## 交互实验

```figure
pj-dataset-contract-gate-2
```

修改机制中的某一项输入。预测哪个中间值应当发生变化，然后对比计算出的凭据。该图说明本阶段的契约；本地评分器会测试你的真实 Python 代码。

## 构建实现

打开你学习者工作区中的 `main.py`。用显式数据结构实现本阶段函数。保留此前各阶段的契约。CLI 和 HTML 渲染器在初始化时已随附提供；它们不会替代你正在编写的实现。阶段测试导入 `PROJECT_WORKSPACE`，因此修改讲师参考文件并不能完成你自己的版本。

## 失败案例

布尔值 true 在 integer 和 number 字段校验中判定失败。非有限浮点数在 number 字段校验中判定失败。契约会保留原始记录，绝不凭空编造缺失值。

## 验证实现

从仓库根目录运行：

```bash
python3 scripts/project_test.py dataset-contract-gate --stage 2 --path learning-artifacts/dataset-contract-gate --strict
```

评分器是累计的。阅读第一条失败的断言，用最小输入复现它，并修复对应的函数。它会检查常规用例、边界条件、格式错误的值以及独立测试夹具。仅用于讲师校验的等价命令是 `--stage 2 --solution --strict`。

## 使用与扩展

全部四个阶段通过后，用你自己的 JSONL 运行随附的 CLI：

```bash
cd learning-artifacts/dataset-contract-gate
python3 cli.py samples/input.jsonl --contract samples/contract.json --output demo-output
```

编写一个不同于推演示例的保留用例。说明其结果为什么遵循契约，而不是硬编码匹配某个样本。

保持对不支持行为的显式拒绝。扩展接受的输入格式前，需要先补充新的契约示例与测试，再修改实现。
