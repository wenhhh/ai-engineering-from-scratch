# 加载 SVG 并校验声明的节点与边

**Type:** Build
**Language:** TypeScript
**Stage:** 1 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

验证每条编写的解释文案都指向一个真实存在的 SVG 元素。

## 公开契约

```typescript
loadDiagram(svg: string, value: unknown): {svg:string;graph:Graph}
```

图谱节点格式为 `{id,label,explanation}`；边格式为 `{from,to,label}`。ID 必须唯一且必须存在于 SVG 中。SVG 长度上限为 500000 字符，且仅使用经过测试的结构子集：svg、g、rect、circle、ellipse、line、polyline、polygon、path、text、tspan、title、desc。仅允许带引号的绘图/标识属性；脚本、链接、foreignObject、事件处理器、style 以及 url() 颜料来源均会被拒绝。保留原始的安全 SVG 内容。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

SVG `<rect id="check"/>` 可被图谱节点 check 引用。如果一个名为 inspect 的节点没有匹配的 SVG id，则必须在构建任何导览前报错失败。

```figure
pj-diagram-reading-companion-1
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py diagram-reading-companion --init my-diagram-reading-companion
python3 scripts/project_test.py diagram-reading-companion --stage 1 --path my-diagram-reading-companion --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

要求存在一个配对平衡的 svg 根元素。拒绝未知的边端点和重复的有向边对。这是一种有界的手写 SVG 格式，而不是通用 SVG 解析器。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-diagram-reading-companion
node cli.ts sample.json output
```

你将得到一份可键盘导航的 HTML 图表导览页面与经审阅的图谱清单。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习

添加一个作者侧校验器，用于高亮显示缺失的元数据。

范围：图谱关系由作者显式编写；本工具不会从 SVG 几何形状推断语义，也不宣称具备图像理解能力。受支持的 SVG 是一个安全、受限的绘图子集。阅读顺序只是供审阅的候选项，而非教学法上的最优证明。
