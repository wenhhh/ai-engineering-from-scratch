# 导出课程与可复用术语表包

**Type:** Build
**Language:** TypeScript
**Stage:** 4 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

交付一份独立课程页面以及生成它所用的精确术语表。

## 公开契约

```typescript
publishGlossary(lesson: string, terms: Term[]): {html: string; glossary: Term[]; coverage: Coverage[]}
```

返回完整的 HTML 页面、复制后的术语表与覆盖率信息。页面包含真实批注后的课程以及术语表下载按钮。为每个术语按钮绑定切换逻辑，控制其相邻释义 span 和 aria-expanded；原生按钮激活支持 Enter 和 Space 键。JSON 导出必须能通过 validateGlossary 的往返校验。释义和内嵌 JSON 不得引入可执行 HTML。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

发布示例、打开生成的课程、用 Tab 键聚焦到 map scale，然后按 Enter 键。导出的术语表能原样通过校验，覆盖率报告会统计规范短语和别名的全部匹配。

```figure
pj-glossary-hovercard-publisher-4
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py glossary-hovercard-publisher --init my-glossary-hovercard-publisher
python3 scripts/project_test.py glossary-hovercard-publisher --stage 4 --path my-glossary-hovercard-publisher --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

包含尖括号的释义应作为纯文本处理。完整页面必须保持原有代码与链接不被改动。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-glossary-hovercard-publisher
node cli.ts sample.json output
```

你将得到带批注的 HTML 课程页面、glossary.json 与术语覆盖率报告。打开 `output/report.html` 并检查机器可读的配套文件。CLI 会将 glossary.json 保存为普通 Term 数组。可将其复用作下一个输入文件的 glossary 字段，或在其他编辑器中调用 validateGlossary(JSON.parse(...))。

## 扩展练习

为零覆盖率的术语添加一个审阅队列。

范围：输入 HTML 是特意限定在极小子集内的平衡片段，而非任意网页 HTML。短语绝不会跨越元素或实体边界。原生 button 元素提供键盘交互支持；术语表的编辑质量仍取决于内容编审决策。
