# 声明方案与佐证材料

> 让数值范围、约束条件与不确定性显式化。

**Type:** Build
**Languages:** TypeScript
**Stage:** 1 of 4
**Prerequisites:** 掌握基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

创建一份包含评估标准与备选方案的表格。每项标准声明固定的 min/max 范围、cost（越小越好）或 benefit（越大越好）方向以及非负权重。每个方案为每项标准提供数值或 null，并附带一条来源说明。null 表示尚未测量，绝不代表零。

## 推演示例

开放式展厅（Open gallery）的无障碍性为 9、搭建成本为 8、动线流为 8；展示舱（Exhibition pods）分别为 6、2、7；档案馆布局的动线流未知，因此保持可见但不具备入选资格。以上三条夹具均为专门编写的教学数据。

```figure
pj-decision-tradeoff-explorer-1
```

## 实现契约

`parse(text:string):Decision`。标准结构：`{id,label,weight,direction,min,max,limit?}`。方案结构：`{id,label,values:{criterion:number|null},notes:{criterion:string}}`。拒绝重复 ID、缺失说明、越界数值、未知标准键、总权重为零或非有限值以及非有限范围宽度。上限为 30 项标准、200 个方案和 1 MiB 输入。

在生成部分交付物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的保留记录。

## 运行你的实现

```bash
python3 scripts/project_test.py decision-tradeoff-explorer --init /tmp/decision-tradeoff-explorer-work
python3 scripts/project_test.py decision-tradeoff-explorer --stage 1 --path /tmp/decision-tradeoff-explorer-work --strict
```

初始化会复制累计脚手架而不会覆盖你的已有改动。请在第 1 阶段起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段测试后，请针对你自己的输入运行 README 中的命令。

## 检查与扩展

将展览方案表替换为你自己工作中的一项决策。记录哪些数值是实测的，哪些是估算的。

[Go 标准库](https://pkg.go.dev/std)与 [Node 标准库](https://nodejs.org/api/)。所有测试夹具与实现均为原创。
