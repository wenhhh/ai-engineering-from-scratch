# 词汇自动补全编辑器（Vocabulary Autocomplete Pad）

借助由词元计数、前缀匹配和短词历史构成的小型本地自动补全模型，帮助作者复用自己的专业术语。展示每条建议背后的计数证据，并导出一个交互式写作编辑器以及可供其他编辑器使用的可移植词汇模型。

你将构建一个本地自动补全写作页面以及 vocabulary-model.json。

## 使用自定义输入运行工具（Run the tool on your own input）

需要 Node 22.18 或更高版本。无需安装包、API 密钥、网络账号或外部服务商。

```bash
cd projects/vocabulary-autocomplete-pad/solution
node cli.ts sample.json output
```

`sample.json` 是原创项目数据。复制该文件、修改其中的值，并将新文件名传给同一条命令即可。`node cli.ts --help` 说明了所有命令行参数。生成报告位于 output/report.html；JSON 文件保留了供界面使用的证据数据。

## 自行构建（Build it yourself）

```bash
python3 scripts/project_test.py vocabulary-autocomplete-pad --init my-vocabulary-autocomplete-pad
python3 scripts/project_test.py vocabulary-autocomplete-pad --stage 1 --path my-vocabulary-autocomplete-pad --strict
python3 scripts/project_test.py vocabulary-autocomplete-pad --all --path my-vocabulary-autocomplete-pad --strict --report completion.json
```

在实现第一阶段前，首次运行预期失败。初始起始工作区已提供全部公开类型、函数签名、CLI 包装器与输入夹具。后续阶段会在同一个文件中继续累加行为。

1. [分词语料库并统计词历史](stages/01-count-histories/docs/en.md)
2. [对前缀与下一词候选进行排序](stages/02-rank-candidates/docs/en.md)
3. [在写作编辑器中采纳建议](stages/03-accept-suggestions/docs/en.md)
4. [导出学到的模型与编辑器函数](stages/04-portable-model/docs/en.md)

## 契约与集成（Contracts and integration）

- `tokenize(text: string): string[]; train(corpus: unknown): Model`
- `suggest(model: Model, prefix: string, history?: string[], limit?: number): Suggestion[]`
- `completeText(model: Model, text: string, limit?: number): {prefix:string;history:string[];suggestions:Suggestion[]}; acceptSuggestion(text:string,prefix:string,word:string):string`
- `importModel(value: unknown): Model; renderPad(model: Model, initial?: string): string`

请阅读各阶段文档，了解精确的输入与返回结构、中间结果推演示例、失败行为及留存测试用例。从 `main.ts` 导入这些函数即可在其他 TypeScript 程序中复用该工具。生成的 HTML 在本地运行，下载的文件可在文档说明的情况下回传给 CLI；它绝不会向第三方服务提交数据。

## 验证与范围（Verification and scope）

```bash
python3 scripts/project_test.py vocabulary-autocomplete-pad --all --solution --strict
```

这是一个透明的基于计数的本地语言模型，并非托管大语言模型（LLM）。它利用最多两个词元的上下文来建议单个下一词元。浏览器编辑器仅在输入末尾处运作。不涉及任何服务商适配器。

核心实现、测试夹具与课程正文均为原创。本地参考实现检查不授予学习者证书。学习者完成度以完整评分器生成的自报证据为准，并非外部认证。
