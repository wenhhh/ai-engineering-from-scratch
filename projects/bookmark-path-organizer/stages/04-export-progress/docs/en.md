# 导出可编辑的收藏集与进度文件

**Type:** Build
**Language:** TypeScript
**Stage:** 4 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

在浏览器审阅与下一次命令行执行之间传递阅读顺序与完成状态。

## 公开契约

```typescript
applyProgress(items: Reading[], value?: unknown): {items: Reading[]; progress: Progress}; renderCollection(items: Reading[], progress: Progress): string
```

Progress 结构为 `{schemaVersion:1,order:string[],completed:string[]}`。order 是当前所有 ID 的完整排列；completed 包含不重复的已知 ID。浏览器界面提供上移/下移（Move up/down）、已读（Read）复选框和 JSON 下载按钮。所有可见文本均需转义或通过 textContent 赋值。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

若当前 ID 为 `["a","b"]`，审阅记录 `{schemaVersion:1,order:["b","a"],completed:["a"]}` 会将 b 渲染在 a 之前，并将 a 勾选为已读。`["a","a"]` 不是有效排列，必须判定失败。

```figure
pj-bookmark-path-organizer-4
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py bookmark-path-organizer --init my-bookmark-path-organizer
python3 scripts/project_test.py bookmark-path-organizer --stage 4 --path my-bookmark-path-organizer --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

拒绝过时的进度文件，而不要静默丢弃未知 ID。对内嵌 JSON 中的闭合 script 标签文本进行转义。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-bookmark-path-organizer
node cli.ts sample.json output
```

你将得到一份保留原始 URL 的独立阅读路径页面与 bookmarks.json。打开 `output/report.html` 并检查机器可读的配套文件。通过 `node cli.ts sample.json resumed-output progress.json` 传回下载的进度文件；对比新的 progress.json 与显示顺序。

## 扩展练习

在修订后的收藏集之间合并进度，并生成显式的冲突报告。

范围：导入器消费的是文档化的 JSON 文件夹树，而不是任意浏览器 HTML。URL 相等性以文档为导向，会移除片段标识符（fragment），但查询字符串仍保留其语义。排序使用词法词元（lexical tokens），不使用远程模型。程序从不抓取任何链接。
