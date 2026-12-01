# 在符合条件的文本节点中匹配短语

**Type:** Build
**Language:** TypeScript
**Stage:** 2 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

在每个词边界处定位符合条件的最长短语。

## 公开契约

```typescript
matchTerms(text: string, terms: Term[]): Match[]
```

返回有序且互不重叠的 `{termId,start,end,text}`，使用从零开始的 UTF-16 偏移量与左闭右开区间结束位置。匹配不区分大小写。词字符定义为 Unicode 字母、数字和下划线。在同一位置优先选择最长的短语。HTML 解析将在下一阶段实现。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

在 `Map scale, then map` 中，偏移量 0..9 选中 map scale，16..19 选中 map。独立的 map 释义不能抢先吞掉更长短语的开头部分。

```figure
pj-glossary-hovercard-publisher-2
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py glossary-hovercard-publisher --init my-glossary-hovercard-publisher
python3 scripts/project_test.py glossary-hovercard-publisher --stage 2 --path my-glossary-hovercard-publisher --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

单词 map 不得在 mapping 内部匹配。在同一起始位置，map scale 胜过 map。保留文本原有的显示大小写。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-glossary-hovercard-publisher
node cli.ts sample.json output
```

你将得到带批注的 HTML 课程页面、glossary.json 与术语覆盖率报告。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习

添加特定区域设置的分词规则，并解释边界的变化情况。

范围：输入 HTML 是特意限定在极小子集内的平衡片段，而非任意网页 HTML。短语绝不会跨越元素或实体边界。原生 button 元素提供键盘交互支持；术语表的编辑质量仍取决于内容编审决策。
