# 校验术语、别名与原创释义

**Type:** Build
**Language:** TypeScript
**Stage:** 1 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

构建一份经过审阅、短语标识无歧义的术语词典。

## 公开契约

```typescript
validateGlossary(value: unknown): Term[]
```

Term 结构为 `{id,term,aliases:string[],definition}`；aliases 默认为 []。ID 匹配 `[a-z][a-z0-9-]*`。要求文本非空，且所有规范术语和别名在不区分大小写时短语唯一。返回复制后的记录。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

术语 `map scale` 带有别名 `scale ratio` 时，会产生指向同一个 id 的两个短语。如果再添加另一个带有别名 `MAP SCALE` 的术语，必须在批注前报错失败。

```figure
pj-glossary-hovercard-publisher-1
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py glossary-hovercard-publisher --init my-glossary-hovercard-publisher
python3 scripts/project_test.py glossary-hovercard-publisher --stage 1 --path my-glossary-hovercard-publisher --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

不要让两条释义静默声明同一个别名。当预期是 aliases 数组却传入字符串时应予以拒绝。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-glossary-hovercard-publisher
node cli.ts sample.json output
```

你将得到带批注的 HTML 课程页面、glossary.json 与术语覆盖率报告。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习

在不改变匹配行为的前提下添加释义审阅时间戳。

范围：输入 HTML 是特意限定在极小子集内的平衡片段，而非任意网页 HTML。短语绝不会跨越元素或实体边界。原生 button 元素提供键盘交互支持；术语表的编辑质量仍取决于内容编审决策。
