# 图表阅读伴侣（Diagram Reading Companion）

帮助教育者将手写 SVG 图表和显式的节点-边清单转化为可用键盘导航的交互式讲解。检查引用节点是否存在、暴露分支与环路、让作者审阅阅读顺序，并导出无障碍 HTML 导览页面与图谱 JSON。

你将构建一份可键盘导航的 HTML 图表导览页面与经审阅的图谱清单。

## 使用自己的输入运行工具

需要 Node 22.18 或更高版本。不需要安装额外包、API 密钥、网络账号或模型服务商。

```bash
cd projects/diagram-reading-companion/solution
node cli.ts sample.json output
```

`sample.json` 是原创项目数据。复制它、修改其中的值，并将新文件名传入同一命令。`node cli.ts --help` 说明了可用参数。报告文件为 output/report.html。JSON 文件保留界面所使用的全部凭据。

## 自己动手构建

```bash
python3 scripts/project_test.py diagram-reading-companion --init my-diagram-reading-companion
python3 scripts/project_test.py diagram-reading-companion --stage 1 --path my-diagram-reading-companion --strict
python3 scripts/project_test.py diagram-reading-companion --all --path my-diagram-reading-companion --strict --report completion.json
```

在你实现第 1 阶段之前，首次运行会失败。初始起始代码提供了全部公开类型、函数签名、CLI 包装器和输入夹具。后续阶段会在同一文件中累加行为。

1. [加载 SVG 并校验声明的节点与边](stages/01-load-diagram/docs/en.md)
2. [计算分支、环路与候选阅读顺序](stages/02-analyze-graph/docs/en.md)
3. [审阅解释文案与阅读顺序](stages/03-review-explanations/docs/en.md)
4. [导出可导航的导览页面与图谱数据](stages/04-export-walkthrough/docs/en.md)

## 契约与集成

- `loadDiagram(svg: string, value: unknown): {svg:string;graph:Graph}`
- `analyzeGraph(graph: Graph): Analysis`
- `reviewGraph(graph: Graph, value?: unknown): {schemaVersion:1;graph:Graph;order:string[];reviewed:boolean}`
- `renderWalkthrough(svg:string, review:ReturnType<typeof reviewGraph>):string`

阅读各阶段文档以了解精确的输入与返回结构、推演中间值、失败行为以及保留测试用例。从 `main.ts` 导入这些函数即可在其他 TypeScript 程序中复用该工具。HTML 在本地运行，其审阅下载文件可按文档传回 CLI；它绝不会向第三方服务提交数据。

## 验证与范围

```bash
python3 scripts/project_test.py diagram-reading-companion --all --solution --strict
```

图谱关系由作者显式编写；本工具不会从 SVG 几何形状推断语义，也不宣称具备图像理解能力。受支持的 SVG 是一个安全、受限的绘图子集。阅读顺序只是供审阅的候选项，而非教学法上的最优证明。

核心实现、夹具和课程正文均为原创。本地参考实现检查不会发放学习者证书。学习者完成情况由完整评分器生成自我申报凭据，而非外部认证。
