# 为主题评分并组装阅读路径

**Type:** Build
**Language:** TypeScript
**Stage:** 3 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

以清晰可见的关键词依据为阅读收藏集排序。

## 公开契约

```typescript
readingPath(groups: Group[], topics: Record<string,string[]>): Reading[]
```

匹配小写的 Unicode 单词词元。每个不重复的关键词若出现在任意分组标题中得 3 分，出现在任意笔记中得 1 分；重复书签不会倍增得分。汇总各主题得分，先按总分降序排列，再按 id 升序排列。使用第一条保存记录作为标识返回 `{id,title,url,originals,folders,topics,score,evidence}`。主题关键词必须为非空字符串，且预期为单个词元。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

对于主题 `Mapping:["map"]`，标题 `Map basics` 加 3 分；笔记 `Read this map first` 加 1 分，总分为 4 分。重复保存相同标题不会额外加分。`Mapping guide` 不包含词元 `map`。

```figure
pj-bookmark-path-organizer-3
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py bookmark-path-organizer --init my-bookmark-path-organizer
python3 scripts/project_test.py bookmark-path-organizer --stage 3 --path my-bookmark-path-organizer --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

测试仅出现在笔记中的关键词，以及嵌入在另一个单词内部的词。将未匹配任何关键词的记录保留在 0 分。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-bookmark-path-organizer
node cli.ts sample.json output
```

你将得到一份保留原始 URL 的独立阅读路径页面与 bookmarks.json。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习

在对独立主题评分之前，支持用户指定的前置依赖边。

范围：导入器消费的是文档化的 JSON 文件夹树，而不是任意浏览器 HTML。URL 相等性以文档为导向，会移除片段标识符（fragment），但查询字符串仍保留其语义。排序使用词法词元（lexical tokens），不使用远程模型。程序从不抓取任何链接。
