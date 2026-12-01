# 规范化链接并解释重复分组

**Type:** Build
**Language:** TypeScript
**Stage:** 2 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

精确解释为什么两个保存的链接指向同一份文档。

## 公开契约

```typescript
normalizeURL(value: string): string; groupDuplicates(items: Bookmark[]): Group[]
```

使用 WHATWG URL 表示：将主机名转为小写、移除默认端口并移除片段标识符（fragment）。保留查询参数及其顺序、路径大小写以及末尾斜杠。按首次出现顺序返回分组 `{url,items,reason}`，其中包含原始记录的副本。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

`https://EXAMPLE.invalid:443/maps#intro` 与 `https://example.invalid/maps#scale` 都会规范化为 `https://example.invalid/maps`。`?view=print` 会保留为单独的分组。示例文件将 12 条保存记录导入为 11 个文档分组。

```figure
pj-bookmark-path-organizer-2
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py bookmark-path-organizer --init my-bookmark-path-organizer
python3 scripts/project_test.py bookmark-path-organizer --stage 2 --path my-bookmark-path-organizer --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

看起来像追踪参数的查询参数也可能改变页面内容。不要删除查询参数，也不要合并 HTTP 与 HTTPS。拒绝包含凭据的 URL。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-bookmark-path-organizer
node cli.ts sample.json output
```

你将得到一份保留原始 URL 的独立阅读路径页面与 bookmarks.json。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习

添加一个需要用户显式批准的追踪参数策略，并为其生成独立的凭据。

范围：导入器消费的是文档化的 JSON 文件夹树，而不是任意浏览器 HTML。URL 相等性以文档为导向，会移除片段标识符（fragment），但查询字符串仍保留其语义。排序使用词法词元（lexical tokens），不使用远程模型。程序从不抓取任何链接。
