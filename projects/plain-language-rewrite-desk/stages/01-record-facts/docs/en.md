# 切分文本并记录受保护术语与事实

**Type:** Build
**Language:** TypeScript
**Stage:** 第 1 阶段，共 4 阶段
**Time:** 约 2 小时
**Prerequisites:** 具备 TypeScript、JSON 对象、数组基础，并运行 Node 22.18 或更高版本。请先完成前面的阶段。

## 构建目标

切分段落，同时记录后续修订必须保留的事实。

## 公开契约

```typescript
segmentProse(text:string,protectedTerms?:string[]):Paragraph[]
```

按空行切分文本，去除每个非空段落首尾空白，并分配编号 p1,p2,...，返回 `{id,text,numbers,protectedTerms}`。数字为排序后的字面数值表达式，可带可选百分号或常见单位 km、cm、mm、ms、kg、m、s。受保护术语为该段落中精确区分大小写出现的字符串。

初始工作区已包含公开类型、函数存根、CLI 以及原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 示例推演

段落 `A projection uses 15%.` 会记录 numbers 为 ["15%"]，protectedTerms 为 ["projection"]。空行会创建新的段落标识；单纯的行内折行不会分段。

```figure
pj-plain-language-rewrite-desk-1
```

调整图中的控件，预测中间数值，并将计算结果与你的实现对比。交互图用于解释机制；评分器将运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py plain-language-rewrite-desk --init my-plain-language-rewrite-desk
python3 scripts/project_test.py plain-language-rewrite-desk --stage 1 --path my-plain-language-rewrite-desk --strict
```

只需初始化一次。全新的第一阶段会刻意抛出具名的未实现错误并失败。请保留函数签名，并对畸形输入抛出有用的错误；保持输入内容不被修改。每个阶段都包含独立的留存输入，仅通过演示用例并不充分。

## 失败案例与提示

重复出现的数字同样重要；请使用多重集（multiset），而不仅是去重集合（set）。这些检查无法证明语义等价。

## 使用你的成果

完成第四阶段后，通过同一入口传入你自己的 JSON 文件：

```bash
cd my-plain-language-rewrite-desk
node cli.ts sample.json output
```

生成产物包括已接受的 Markdown、段落级 HTML 对比视图以及 revision-decisions.json。打开 `output/report.html` 并检查配套的机器可读文件。

## 扩展方向

添加日期和标识符提取器，并编写明确测试。

适用范围：基线实现使用确定性的短语替换和已记录的作者提案，未随附实时模型适配器。数字、受保护术语与定义检查属于词法层面的安全护栏，不能证明所有事实或语义细微差别都得以保留。最终语义仍由作者人工审阅。
