# 书签路径整理器（Bookmark Path Organizer）

帮助读者从导出的杂乱书签堆中恢复出有用的收藏集。保守地规范化 URL、合并精确重复项、根据保存的标题和笔记为用户定义的主题评分，并将可编辑的阅读路径导出为 HTML 和 JSON。

你将构建一份保留原始 URL 的独立阅读路径页面与 bookmarks.json。

## 使用自己的输入运行工具

需要 Node 22.18 或更高版本。不需要安装额外包、API 密钥、网络账号或模型服务商。

```bash
cd projects/bookmark-path-organizer/solution
node cli.ts sample.json output
```

`sample.json` 是原创项目数据。复制它、修改其中的值，并将新文件名传入同一命令。`node cli.ts --help` 说明了可用参数。它会导出 bookmarks.json、progress.json 和 report.html。将下载的进度文件作为第三个参数传入，即可恢复你编辑后的顺序和已完成复选框状态。

## 自己动手构建

```bash
python3 scripts/project_test.py bookmark-path-organizer --init my-bookmark-path-organizer
python3 scripts/project_test.py bookmark-path-organizer --stage 1 --path my-bookmark-path-organizer --strict
python3 scripts/project_test.py bookmark-path-organizer --all --path my-bookmark-path-organizer --strict --report completion.json
```

在你实现第 1 阶段之前，首次运行会失败。初始起始代码提供了全部公开类型、函数签名、CLI 包装器和输入夹具。后续阶段会在同一文件中累加行为。

1. [按原始层级结构导入书签](stages/01-import-hierarchy/docs/en.md)
2. [规范化链接并解释重复分组](stages/02-explain-duplicates/docs/en.md)
3. [为主题评分并组装阅读路径](stages/03-rank-reading-path/docs/en.md)
4. [导出可编辑的收藏集与进度文件](stages/04-export-progress/docs/en.md)

## 契约与集成

- `importBookmarks(input: unknown): Bookmark[]`
- `normalizeURL(value: string): string; groupDuplicates(items: Bookmark[]): Group[]`
- `readingPath(groups: Group[], topics: Record<string,string[]>): Reading[]`
- `applyProgress(items: Reading[], value?: unknown): {items: Reading[]; progress: Progress}; renderCollection(items: Reading[], progress: Progress): string`

阅读各阶段文档以了解精确的输入与返回结构、推演中间值、失败行为以及保留测试用例。从 `main.ts` 导入这些函数即可在其他 TypeScript 程序中复用该工具。HTML 在本地运行，其审阅下载文件可按文档传回 CLI；它绝不会向第三方服务提交数据。

## 验证与范围

```bash
python3 scripts/project_test.py bookmark-path-organizer --all --solution --strict
```

导入器消费的是文档化的 JSON 文件夹树，而不是任意浏览器 HTML。URL 相等性以文档为导向，会移除片段标识符（fragment），但查询字符串仍保留其语义。排序使用词法词元（lexical tokens），不使用远程模型。程序从不抓取任何链接。

核心实现、夹具和课程正文均为原创。本地参考实现检查不会发放学习者证书。学习者完成情况由完整评分器生成自我申报凭据，而非外部认证。
