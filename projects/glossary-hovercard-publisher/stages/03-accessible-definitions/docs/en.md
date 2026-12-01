# 在上下文中渲染无障碍释义

**Type:** Build
**Language:** TypeScript
**Stage:** 3 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

在不改变代码或链接的前提下插入可用键盘操作的释义。

## 公开契约

```typescript
annotateLesson(html: string, terms: Term[]): {html: string; coverage: Coverage[]}
```

使用文档化的有界 HTML 片段子集。符合条件的文本需排除位于 a、pre 和 code 祖先元素内的文本。原生 button 元素支持通过键盘和指针展开释义。每个按钮及其初始隐藏的释义都使用 span 包裹，因此批注在段落、标题和强调文本内部依然合法。切换时保持 aria-expanded 与释义的隐藏状态同步。coverage 为术语表中的每个术语生成一条 `{id,term,count}`（包括零次匹配）。HTML 实体会切分匹配区间。要求标签嵌套平衡且允许的属性值均带引号。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

对于 `<p>Map</p><code>map</code><a href="https://example.invalid">map</a>`，覆盖次数为 1。只有段落会获得行内展开按钮和释义 span；代码和链接保持原样不变。

```figure
pj-glossary-hovercard-publisher-3
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py glossary-hovercard-publisher --init my-glossary-hovercard-publisher
python3 scripts/project_test.py glossary-hovercard-publisher --stage 3 --path my-glossary-hovercard-publisher --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

允许 p、h1-h4、ul、ol、li、em、strong、span、div、section、article、blockquote、code、pre、a、br 和 hr。属性允许 class、id、title、lang 以及 a 上的 href。仅允许 HTTP(S) 和本地片段链接。拒绝脚本、事件处理器、不带引号的属性以及畸形嵌套。这是一个受限解析器，而非通用 HTML 净化器。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-glossary-hovercard-publisher
node cli.ts sample.json output
```

你将得到带批注的 HTML 课程页面、glossary.json 与术语覆盖率报告。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习

若需超出本显式测试子集进行扩展，请使用经过维护的 HTML 解析器。

范围：输入 HTML 是特意限定在极小子集内的平衡片段，而非任意网页 HTML。短语绝不会跨越元素或实体边界。原生 button 元素提供键盘交互支持；术语表的编辑质量仍取决于内容编审决策。
