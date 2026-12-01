# 按原始层级结构导入书签

**Type:** Build
**Language:** TypeScript
**Stage:** 1 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

将文件夹树扁平化，同时保留原始 URL 以及每一级祖先文件夹。

## 公开契约

```typescript
importBookmarks(input: unknown): Bookmark[]
```

输入是由文件夹 `{title,children}` 或书签 `{id,title,url,notes?}` 组成的数组。返回 `{id,title,url,notes,folders:string[]}`。ID 必须唯一；notes 默认为空字符串。校验不含凭据的绝对 HTTP(S) URL。文件夹嵌套深度上限为 32。第 1 阶段可以直接校验 URL；normalizeURL 将在第 2 阶段引入。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

文件夹 `Maps / Basics` 中包含书签 `a` 时，输出 `folders:["Maps","Basics"]`；原始的 `https://EXAMPLE.invalid/#intro` 保持原样不变。空输入返回 `[]`。

```figure
pj-bookmark-path-organizer-1
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py bookmark-path-organizer --init my-bookmark-path-organizer
python3 scripts/project_test.py bookmark-path-organizer --stage 1 --path my-bookmark-path-organizer --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

拒绝重复 ID、缺失标题、非字符串 notes 以及不安全的协议。递归时传入祖先数组的副本，而不是共享同一个数组。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-bookmark-path-organizer
node cli.ts sample.json output
```

你将得到一份保留原始 URL 的独立阅读路径页面与 bookmarks.json。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习

在保持该带类型边界的前提下，为某种浏览器导出格式添加一个导入适配器。

范围：导入器消费的是文档化的 JSON 文件夹树，而不是任意浏览器 HTML。URL 相等性以文档为导向，会移除片段标识符（fragment），但查询字符串仍保留其语义。排序使用词法词元（lexical tokens），不使用远程模型。程序从不抓取任何链接。
