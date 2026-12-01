# 计算分支、环路与候选阅读顺序

**Type:** Build
**Language:** TypeScript
**Stage:** 2 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

保持分支与环路清晰可见，而不是把整张图扁平化为一个容易误导读者的列表。

## 公开契约

```typescript
analyzeGraph(graph: Graph): Analysis
```

返回 `{order,branches,cycles,unreachable}`。按节点顺序访问根节点（入度为零），并按边顺序进行深度优先遍历；随后访问其余尚未访问的节点。当某个节点有多个出边目标时构成一个分支。cycles 记录的是深度优先搜索发现的回边路径（末尾重复起始节点），而不是枚举所有简单环。unreachable 列出从任何零入度根节点都无法到达的节点。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

collect -> check 分支到 share 和 clarify。候选顺序为 collect,check,share,clarify。添加 clarify -> check 会产生回边环路 [check,clarify,check]，同时保留全部节点。

```figure
pj-diagram-reading-companion-2
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py diagram-reading-companion --init my-diagram-reading-companion
python3 scripts/project_test.py diagram-reading-companion --stage 2 --path my-diagram-reading-companion --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

纯环路连通分量没有根节点，但仍应包含在候选阅读顺序中。在沿着出边递归前先标记节点为已访问。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-diagram-reading-companion
node cli.ts sample.json output
```

你将得到一份可键盘导航的 HTML 图表导览页面与经审阅的图谱清单。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习

提供广度优先顺序作为供显式审阅的备选方案。

范围：图谱关系由作者显式编写；本工具不会从 SVG 几何形状推断语义，也不宣称具备图像理解能力。受支持的 SVG 是一个安全、受限的绘图子集。阅读顺序只是供审阅的候选项，而非教学法上的最优证明。
