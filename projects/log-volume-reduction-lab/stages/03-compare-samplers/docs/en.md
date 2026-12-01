# 在稀有事件上对比采样策略

> 将固定的记录预算分配给常见模板或稀有模板。

**Type:** Build
**Languages:** Rust, Python
**Stage:** 第 3 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** 约 2 小时

## 构建目标

均匀采样选择索引 floor(i*N/budget)。稀有度采样按模板频率再按来源行号排序，先为每个模板选出一条代表记录，再按该排序顺序填充剩余预算。无需随机种子或机器学习模型。

## 示例推演

在 200 条记录且预算为 8 时，均匀采样选择索引 0,25,50,75,100,125,150,175，从而漏掉位于索引 137 的磁盘已满事件。稀有度采样会优先选中该单次出现的模板。两种策略最多都返回八条记录。

```figure
pj-log-volume-reduction-lab-3
```

## 实现契约

`sample(records:&[Record],budget:usize,policy:&str)->Result<Vec<Record>,String>`。policy 必须精确为 uniform 或 rarity。预算为零或输入为空时返回空向量；预算超过输入数量时每条记录返回一次。

在生成部分产物之前先拒绝畸形输入。测试包含独立于演示夹具的留存记录。

## 运行你的实现

```bash
python3 scripts/project_test.py log-volume-reduction-lab --init /tmp/log-volume-reduction-lab-work
python3 scripts/project_test.py log-volume-reduction-lab --stage 3 --path /tmp/log-volume-reduction-lab-work --strict
```

初始化会复制累计脚手架，而不会覆盖你的已有工作。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用 README 中的命令运行你自己的输入。

## 检查与扩展

将稀有事件移动到某个均匀采样索引上。此时该夹具上的演示优势应会消失，这说明单个示例不能证明某策略普遍更优。

[Go 标准库](https://pkg.go.dev/std)与 [Node 标准库](https://nodejs.org/api/)。所有夹具和实现均为原创。
