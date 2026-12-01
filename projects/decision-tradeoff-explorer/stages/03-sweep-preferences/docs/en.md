# 探索敏感性与支配关系

> 找出偏好变化在何时会导致排序反转。

**Type:** Build
**Languages:** TypeScript
**Stage:** 3 of 4
**Prerequisites:** 掌握基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

将某一项权重从 0 扫描到 1，并将剩余权重按比例分配给其他基准权重。如果存在另一个合格方案在每项归一化标准上都不劣于当前方案，且至少在一项上严格更优，则当前方案被支配（dominated）。支配关系独立于当前生效的偏好权重。

## 推演示例

无障碍性权重为 .5 时，展示舱以 .68 胜过 .67。权重为 .6 时，开放式展厅胜出。档案馆布局在整个扫描过程中始终不具备入选资格，因为缺失佐证无法靠调整偏好来弥补。

```figure
pj-decision-tradeoff-explorer-3
```

## 实现契约

`dominated(data):string[]`；`sensitivity(data,id,steps=10)` 返回 steps+1 条 `{weight,weights,winner,scores}` 记录。要求步数为 1..100 的整数，且存在另一项正的基准标准权重。

在生成部分交付物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的保留记录。

## 运行你的实现

```bash
python3 scripts/project_test.py decision-tradeoff-explorer --init /tmp/decision-tradeoff-explorer-work
python3 scripts/project_test.py decision-tradeoff-explorer --stage 3 --path /tmp/decision-tradeoff-explorer-work --strict
```

初始化会复制累计脚手架而不会覆盖你的已有改动。请在第 1 阶段起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段测试后，请针对你自己的输入运行 README 中的命令。

## 检查与扩展

使用更精细的步长扫描精确边界。采样得到的交叉区间不能作为仅存在单次交叉的解析证明。

[Go 标准库](https://pkg.go.dev/std)与 [Node 标准库](https://nodejs.org/api/)。所有测试夹具与实现均为原创。
