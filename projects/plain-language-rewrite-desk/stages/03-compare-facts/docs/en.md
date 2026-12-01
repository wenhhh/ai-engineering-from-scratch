# 对比遗漏项、数字与可读性指标

**Type:** Build
**Language:** TypeScript
**Stage:** 第 3 阶段，共 4 阶段
**Time:** 约 2 小时
**Prerequisites:** 具备 TypeScript、JSON 对象、数组基础，并运行 Node 22.18 或更高版本。请先完成前面的阶段。

## 构建目标

对比可观测的编辑变化，并暴露违反已记录事实的问题。

## 公开契约

```typescript
measures(text:string):{words,sentences,averageWords,longWords}; compareParagraphs(paragraphs,proposals,definitions?):Comparison[]
```

要求每个段落恰好对应一个提案。统计 Unicode 词元数量、以标点分隔的句子数、四舍五入保留 2 位小数的平均每句词数，以及长度超过 8 个字符的长词数。问题列表需报告发生变化的数字多重集、缺失的精确受保护术语，以及缺失的不区分大小写的必需定义短语。返回原段落与候选段落、改写前后的指标以及问题列表。

初始工作区已包含公开类型、函数存根、CLI 以及原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 示例推演

示例中的第二条提案将 15% 改成了 10%，并删去了必需的精确定义短语。即使句长指标有所下降，这两个问题依然会明确显示出来。

```figure
pj-plain-language-rewrite-desk-3
```

调整图中的控件，预测中间数值，并将计算结果与你的实现对比。交互图用于解释机制；评分器将运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py plain-language-rewrite-desk --init my-plain-language-rewrite-desk
python3 scripts/project_test.py plain-language-rewrite-desk --stage 3 --path my-plain-language-rewrite-desk --strict
```

只需初始化一次。全新的第一阶段会刻意抛出具名的未实现错误并失败。请保留函数签名，并对畸形输入抛出有用的错误；保持输入内容不被修改。每个阶段都包含独立的留存输入，仅通过演示用例并不充分。

## 失败案例与提示

平均句长降低并不能证明更易理解。即便文本看起来更简洁，数字字面量从 15% 变为 10% 也必须阻止接受该改写。

## 使用你的成果

完成第四阶段后，通过同一入口传入你自己的 JSON 文件：

```bash
cd my-plain-language-rewrite-desk
node cli.ts sample.json output
```

生成产物包括已接受的 Markdown、段落级 HTML 对比视图以及 revision-decisions.json。打开 `output/report.html` 并检查配套的机器可读文件。

## 扩展方向

添加人工语义核对清单，同时避免假装词法检查能覆盖所有遗漏问题。

适用范围：基线实现使用确定性的短语替换和已记录的作者提案，未随附实时模型适配器。数字、受保护术语与定义检查属于词法层面的安全护栏，不能证明所有事实或语义细微差别都得以保留。最终语义仍由作者人工审阅。
