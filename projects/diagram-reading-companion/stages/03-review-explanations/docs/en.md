# 审阅解释文案与阅读顺序

**Type:** Build
**Language:** TypeScript
**Stage:** 3 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

在不丢失原始图谱关系的前提下应用作者审阅结果。

## 公开契约

```typescript
reviewGraph(graph: Graph, value?: unknown): {schemaVersion:1;graph:Graph;order:string[];reviewed:boolean}
```

可选审阅记录 `{schemaVersion:1,order,reviewed,explanations?:Record<string,string>}` 必须恰好包含每个节点一次。已知节点的解释文案可替换为非空文本；边保持不变。若未提供审阅记录，则使用候选顺序且 reviewed:false。返回深拷贝结果。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

审阅者可以选择 collect,check,clarify,share 并先讲解 missing-label 分支。顺序必须是完整排列；重复出现的 check 不能替代 share。

```figure
pj-diagram-reading-companion-3
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py diagram-reading-companion --init my-diagram-reading-companion
python3 scripts/project_test.py diagram-reading-companion --stage 3 --path my-diagram-reading-companion --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

不要把未经审阅的顺序标记为 reviewed。拒绝过时的 ID 与空白解释文案。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-diagram-reading-companion
node cli.ts sample.json output
```

你将得到一份可键盘导航的 HTML 图表导览页面与经审阅的图谱清单。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习

为协作审阅添加解释文案变更记录。

范围：图谱关系由作者显式编写；本工具不会从 SVG 几何形状推断语义，也不宣称具备图像理解能力。受支持的 SVG 是一个安全、受限的绘图子集。阅读顺序只是供审阅的候选项，而非教学法上的最优证明。
