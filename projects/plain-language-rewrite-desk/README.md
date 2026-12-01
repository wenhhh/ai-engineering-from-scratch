# 通俗表达改写台（Plain Language Rewrite Desk）

借助可见的句子与词汇指标、受保护术语以及可选的真实改写服务商，帮助技术作者修订晦涩繁琐的文本。对比原始段落与建议段落，突出显示被修改的数字和缺失的定义，并仅导出作者已接受的修订内容以及 Markdown 变更记录。

你将构建已接受的 Markdown 文档、段落级 HTML 对比视图以及 revision-decisions.json。

## 在你自己的输入上运行工具

需要 Node 22.18 或更高版本。无需安装额外软件包、API 密钥、网络账号或外部服务商。

```bash
cd projects/plain-language-rewrite-desk/solution
node cli.ts sample.json output
```

`sample.json` 是项目的原创示例数据。复制该文件并修改其中的值，然后将新文件名传给同一命令即可。`node cli.ts --help` 说明了命令行参数。生成的报告位于 output/report.html，JSON 文件则保留了界面所使用的全部证据。

## 自行构建

```bash
python3 scripts/project_test.py plain-language-rewrite-desk --init my-plain-language-rewrite-desk
python3 scripts/project_test.py plain-language-rewrite-desk --stage 1 --path my-plain-language-rewrite-desk --strict
python3 scripts/project_test.py plain-language-rewrite-desk --all --path my-plain-language-rewrite-desk --strict --report completion.json
```

在实现第一阶段之前，首次运行会按预期失败。初始起始代码提供了全部公开类型、函数签名、CLI 包装器与输入夹具。后续阶段会在同一文件中继续补充行为。

1. [切分文本并记录受保护术语与事实](stages/01-record-facts/docs/en.md)
2. [生成更简洁的候选段落](stages/02-propose-rewrites/docs/en.md)
3. [对比遗漏项、数字与可读性指标](stages/03-compare-facts/docs/en.md)
4. [导出已接受的修订与变更记录](stages/04-accepted-export/docs/en.md)

## 契约与集成

- `segmentProse(text:string,protectedTerms?:string[]):Paragraph[]`
- `proposeParagraphs(paragraphs:Paragraph[],recorded?:Record<string,string>):{id,candidate,method}[]`
- `measures(text:string):{words,sentences,averageWords,longWords}; compareParagraphs(paragraphs,proposals,definitions?):Comparison[]`
- `exportRevisions(comparisons,value?):{markdown,changeRecord,decisions,unresolved}; renderDesk(comparisons,state):string`

请阅读各阶段文档，了解精确的输入与返回结构、中间结果推演、失败行为与留存测试用例。从 `main.ts` 导入这些函数即可在其他 TypeScript 程序中复用本工具。生成的 HTML 在本地运行，若按文档要求将下载的审阅文件传回 CLI 也可继续处理；它绝不会向第三方服务提交数据。

## 验证与范围

```bash
python3 scripts/project_test.py plain-language-rewrite-desk --all --solution --strict
```

基线实现使用确定性的短语替换和已记录的作者提案，未随附实时模型适配器。数字、受保护术语与定义检查属于词法层面的安全护栏，不能证明所有事实或语义细微差别都得以保留。最终语义仍由作者人工审阅。

核心实现、夹具与课程正文均为原创。本地参考检查不会授予学习者证书。学习者完成证明来自完整评分器生成的自报凭据，而非外部认证。
