# 导出可导航的导览页面与图谱数据

**Type:** Build
**Language:** TypeScript
**Stage:** 4 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

将可聚焦的节点按钮连接到手绘图表，并导出可复用的审阅结果。

## 公开契约

```typescript
renderWalkthrough(svg:string, review:ReturnType<typeof reviewGraph>):string
```

独立页面包含已校验的 SVG、逐节点解释编辑器、上一步/下一步（Previous/Next）控件、可编辑顺序、分支/环路凭据以及 graph-review.json 下载按钮。下载的文件可被 reviewGraph 以及 CLI 的第三个参数接收。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

编辑 clarify 的解释文案、将顺序标记为已审阅并下载 graph-review.json。使用该文件重新运行 CLI 并检查 graph.json，即可看到 reviewed:true 与修订后的文本。

```figure
pj-diagram-reading-companion-4
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py diagram-reading-companion --init my-diagram-reading-companion
python3 scripts/project_test.py diagram-reading-companion --stage 4 --path my-diagram-reading-companion --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

使用导入时已校验过的安全元素 ID。文本通过 textContent 插入，JSON 中必须转义 script 闭合分隔符。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-diagram-reading-companion
node cli.ts sample.json output
```

你将得到一份可键盘导航的 HTML 图表导览页面与经审阅的图谱清单。打开 `output/report.html` 并检查机器可读的配套文件。编辑页面后运行 `node cli.ts sample.json reviewed-output graph-review.json`。graph.json 会记录已审阅状态、修订后的解释文本以及精确顺序。

## 扩展练习

使用浏览器无障碍 API 添加朗读描述功能。

范围：图谱关系由作者显式编写；本工具不会从 SVG 几何形状推断语义，也不宣称具备图像理解能力。受支持的 SVG 是一个安全、受限的绘图子集。阅读顺序只是供审阅的候选项，而非教学法上的最优证明。
