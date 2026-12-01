# 找出重复分组中的所有行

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

对于每个唯一性列，将有效的类型化值索引到从 1 开始的输入行号。仅对包含至少两行的分组输出 {field,rows}。缺失字段和类型错误的值交由行校验处理。报告每一个碰撞成员，包括首次出现的行。

```text
duplicate_rows(rows, contract) -> list[dict]
```

## 推演一个示例

```python
duplicate_rows([{'id': 'x'}, {'id': 'x'}], {'fields': {'id': {'type': 'string'}}, 'unique': ['id']})
```

预期值：

```text
[{'field': 'id', 'rows': [1, 2]}]
```

仅保留第一个重复项会让接纳结果取决于输入顺序。先对所有行分组，之后再作决定。两个数值 1 和 1.0 在 number 列中会发生碰撞，而字符串值 `a` 与 `A` 仍保持区分。凭据只记录行号而不重复存储值。

## 交互实验

```figure
pj-dataset-contract-gate-3
```

修改机制中的某一项输入。预测哪个中间值应当发生变化，然后对比计算出的凭据。该图说明本阶段的契约；本地评分器会测试你的真实 Python 代码。

## 构建实现

打开你学习者工作区中的 `main.py`。用显式数据结构实现本阶段函数。保留此前各阶段的契约。CLI 和 HTML 渲染器在初始化时已随附提供；它们不会替代你正在编写的实现。阶段测试导入 `PROJECT_WORKSPACE`，因此修改讲师参考文件并不能完成你自己的版本。

## 失败案例

不要尝试对无效的数组或对象计算哈希。两个缺失的可选值不能作为主键重复的证据。所选规则是按列独立的，而非复合唯一性。

## 验证实现

从仓库根目录运行：

```bash
python3 scripts/project_test.py dataset-contract-gate --stage 3 --path learning-artifacts/dataset-contract-gate --strict
```

评分器是累计的。阅读第一条失败的断言，用最小输入复现它，并修复对应的函数。它会检查常规用例、边界条件、格式错误的值以及独立测试夹具。仅用于讲师校验的等价命令是 `--stage 3 --solution --strict`。

## 使用与扩展

全部四个阶段通过后，用你自己的 JSONL 运行随附的 CLI：

```bash
cd learning-artifacts/dataset-contract-gate
python3 cli.py samples/input.jsonl --contract samples/contract.json --output demo-output
```

编写一个不同于推演示例的保留用例。说明其结果为什么遵循契约，而不是硬编码匹配某个样本。

保持对不支持行为的显式拒绝。扩展接受的输入格式前，需要先补充新的契约示例与测试，再修改实现。
