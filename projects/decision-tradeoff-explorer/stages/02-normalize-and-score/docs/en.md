# 计算可比较的评分

> 在不隐藏缺失值或硬性约束的前提下对单位进行归一化。

**Type:** Build
**Languages:** TypeScript
**Stage:** 2 of 4
**Prerequisites:** 掌握基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

效益型指标（benefit）归一化公式为 (value-min)/(max-min)；成本型指标（cost）归一化公式为 (max-value)/(max-min)。将有效权重归一化使其总和为 1。成本限制为上限；效益限制为下限。任何缺失值或违反限制都会使总评分变为 null。

## 推演示例

开放式展厅归一化后无障碍性为 .9、搭建为 .2、动线为 .8。在权重 .5, .3, .2 下总得分为 .67。展示舱得分为 .68 并排在第一位。档案馆布局因动线流未知而输出 null，不会重新归一化评分。

```figure
pj-decision-tradeoff-explorer-2
```

## 实现契约

`normalize(c:Criterion,v:number):number`；`score(data,weights={}):Row[]` 按得分降序、随后按 ID 排序。每行包含 `{id,label,score,missing,violations,normalized}`。权重覆盖值为原始非负幅度；无效、溢出或全零权重会抛出错误。仅从自有属性读取权重覆盖值；诸如 constructor 之类的标准 ID 属于有效数据。

在生成部分交付物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的保留记录。

## 运行你的实现

```bash
python3 scripts/project_test.py decision-tradeoff-explorer --init /tmp/decision-tradeoff-explorer-work
python3 scripts/project_test.py decision-tradeoff-explorer --stage 2 --path /tmp/decision-tradeoff-explorer-work --strict
```

初始化会复制累计脚手架而不会覆盖你的已有改动。请在第 1 阶段起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段测试后，请针对你自己的输入运行 README 中的命令。

## 检查与扩展

为什么当加入一个无关方案时，根据当前方案集重新缩放每项标准的范围会改变原有答案？

[Go 标准库](https://pkg.go.dev/std)与 [Node 标准库](https://nodejs.org/api/)。所有测试夹具与实现均为原创。
