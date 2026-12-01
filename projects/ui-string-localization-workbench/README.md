# 界面字符串本地化工作台（UI String Localization Workbench）

帮助小型产品团队在保留稳定键名、变量占位符和上下文注释的前提下，本地化 JSON 消息目录。在界面预览中对比已记录或真实服务商生成的翻译候选，要求对存在歧义的字符串进行人工审阅，并导出经过批准的语言环境目录与未解决字符串队列。

你将构建经过审阅的语言环境 JSON、交互式消息预览页面以及 unresolved-strings.json。

## 使用自定义输入运行工具（Run the tool on your own input）

需要 Node 22.18 或更高版本。无需安装包、API 密钥、网络账号或外部服务商。

```bash
cd projects/ui-string-localization-workbench/solution
node cli.ts sample.json output
```

`sample.json` 是原创项目数据。复制该文件、修改其中的值，并将新文件名传给同一条命令即可。`node cli.ts --help` 说明了所有命令行参数。生成报告位于 output/report.html；JSON 文件保留了供界面使用的证据数据。

## 自行构建（Build it yourself）

```bash
python3 scripts/project_test.py ui-string-localization-workbench --init my-ui-string-localization-workbench
python3 scripts/project_test.py ui-string-localization-workbench --stage 1 --path my-ui-string-localization-workbench --strict
python3 scripts/project_test.py ui-string-localization-workbench --all --path my-ui-string-localization-workbench --strict --report completion.json
```

在实现第一阶段前，首次运行预期失败。初始起始工作区已提供全部公开类型、函数签名、CLI 包装器与输入夹具。后续阶段会在同一个文件中继续累加行为。

1. [读取消息键名、占位符与上下文](stages/01-catalog-contract/docs/en.md)
2. [生成有边界的翻译候选](stages/02-recorded-proposals/docs/en.md)
3. [使用传入的插值变量预览字符串](stages/03-message-preview/docs/en.md)
4. [导出已批准的语言目录与未决问题](stages/04-approved-catalog/docs/en.md)

## 契约与集成（Contracts and integration）

- `placeholders(text:string):string[]; readCatalog(value:unknown):Message[]`
- `proposeTranslations(messages:Message[],recorded:unknown,locale:string):Proposal[]`
- `previewMessage(template:string,values:Record<string,string|number>):string`
- `reviewTranslations(messages,proposals,value?):{catalog,unresolved,review}; renderWorkbench(messages,proposals,state,locale,values?):string`

请阅读各阶段文档，了解精确的输入与返回结构、中间结果推演示例、失败行为及留存测试用例。从 `main.ts` 导入这些函数即可在其他 TypeScript 程序中复用该工具。生成的 HTML 在本地运行，下载的审阅文件可在文档说明的情况下回传给 CLI；它绝不会向第三方服务提交数据。

## 验证与范围（Verification and scope）

```bash
python3 scripts/project_test.py ui-string-localization-workbench --all --solution --strict
```

翻译内容是输入中提供的已记录原创候选，并非在线服务商集成，也不代表翻译质量保证。本教学子集支持简单命名占位符，不支持 ICU 消息格式。语言环境标签会影响预览中的语言元数据；实际译文语义由审阅者判断。

核心实现、测试夹具与课程正文均为原创。本地参考实现检查不授予学习者证书。学习者完成度以完整评分器生成的自报证据为准，并非外部认证。
