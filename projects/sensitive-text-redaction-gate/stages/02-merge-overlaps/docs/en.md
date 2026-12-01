# 合并完全重叠的区间并集

> 在记录进入模型流水线之前移除有界敏感文本模式。

**Type:** Build
**Languages:** Python
**Prerequisites:** 先前项目阶段
**Time:** ~120 分钟

## 学习目标

- 实现公开函数契约并拒绝不受支持的输入。
- 在运行工具前先预测示例结果。
- 借助保存的证据解释失败用例。
- 在下一流水线阶段中复用输出结果。

## 你将构建什么

校验每个区间并对副本排序。相交的区间合并为单一并集，并保留排序去重后的类别列表。相邻区间保持分离。不要移除嵌套的小区间而意外暴露更大区间的剩余部分。

```text
merge_spans(spans, text_length) -> list[dict]
```

## 推演一个示例

```python
merge_spans([{'start': 1, 'end': 4, 'kind': 'LITERAL'}, {'start': 3, 'end': 6, 'kind': 'LITERAL'}], 6)
```

预期值：

```text
[{'start': 1, 'end': 6, 'kinds': ['LITERAL']}]
```

在 `banana` 中，字面量 `ana` 出现在 [1,4) 和 [3,6)。合并后的区间为 [1,6)，将五个字符整体覆盖一次。请维护一个当前累积区间，当下一个起点位于当前终点之前时延长终点。起点与终点相等属于相邻，而非重叠。

## 交互实验

```figure
pj-sensitive-text-redaction-gate-2
```

修改机制图中的某一项输入。预测哪个中间值应当发生变化，再对比计算出的凭据。该图用于说明本阶段契约；本地评分器会测试你实际编写的 Python 代码。

## 动手实现

打开学习者工作区中的 `main.py`。使用显式数据结构实现本阶段函数，并保留前置阶段契约。初始化时提供的 CLI 和 HTML 渲染器只是脚手架，不能替代你自己编写的实现。阶段测试会导入 `PROJECT_WORKSPACE`，因此修改教师参考文件不会让你的版本通过测试。

## 失败边界

拒绝布尔型偏移量、负起点、空区间、超过 text_length 的终点以及不受支持的类别。绝不原地修改调用方传入的区间列表。

## 验证并检查

从仓库根目录运行：

```bash
python3 scripts/project_test.py sensitive-text-redaction-gate --stage 2 --path learning-artifacts/sensitive-text-redaction-gate --strict
```

评分器采用累计评分。请先阅读第一个失败断言，使用最小输入复现问题并修复对应函数。评分器会检查常规用例、边界条件、畸形值以及独立夹具。仅用于教师对照的等价命令为 `--stage 2 --solution --strict`。

## 实际应用与扩展

全部四个阶段通过后，使用随附 CLI 处理你自己的 JSONL 文件：

```bash
cd learning-artifacts/sensitive-text-redaction-gate
python3 cli.py samples/input.jsonl --literals samples/literals.json --output demo-output
```

额外编写一个不同于本示例的留出用例，并解释为何它的结果遵循契约，而不是简单匹配硬编码样本。

保持不受支持行为的显式拒绝。扩展可接受输入格式之前，应先补充新的契约示例与测试，再修改实现代码。
