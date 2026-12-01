# API 教程运行器（API Tutorial Runner）

帮助文档作者验证一系列 HTTP 示例。解析显式请求代码块，仅替换来自先前响应的已声明变量，并针对本地测试夹具或显式启用的测试端点运行。生成关联源码行号的报告，暴露过时示例，并允许助手提出经审阅的修改建议。

你将构建可重放的请求清单、JUnit 结果与带批注的教程 HTML。

## 使用自己的输入运行工具

需要 Node 22.18 或更高版本。不需要安装额外包、API 密钥、网络账号或模型服务商。

```bash
cd projects/api-tutorial-runner/solution
node cli.ts sample.json output
```

`sample.json` 是原创项目数据。复制它、修改其中的值，并将新文件名传入同一命令。`node cli.ts --help` 说明了可用参数。它会导出可重放的 requests.json、results.json、junit.xml、report.html 和 corrections.json。该样本有意演示了一处过时字段导致的失败；报告命令在写出凭据后会成功退出，而凭据中会记录该失败。

## 自己动手构建

```bash
python3 scripts/project_test.py api-tutorial-runner --init my-api-tutorial-runner
python3 scripts/project_test.py api-tutorial-runner --stage 1 --path my-api-tutorial-runner --strict
python3 scripts/project_test.py api-tutorial-runner --all --path my-api-tutorial-runner --strict --report completion.json
```

在你实现第 1 阶段之前，首次运行会失败。初始起始代码提供了全部公开类型、函数签名、CLI 包装器和输入夹具。后续阶段会在同一文件中累加行为。

1. [从编写好的教程中提取显式请求](stages/01-extract-requests/docs/en.md)
2. [跨步骤解析带类型的变量](stages/02-typed-variables/docs/en.md)
3. [针对测试服务运行有界请求](stages/03-bounded-http/docs/en.md)
4. [导出关联源码的失败信息与修改建议](stages/04-source-linked-report/docs/en.md)

## 契约与集成

- `extractRequests(markdown:string):RequestStep[]`
- `resolveValue(value:unknown,variables:Record<string,string|number|boolean>):unknown; captureVariables(body,declarations,previous?):Record<string,string|number|boolean>`
- `runTutorial(steps:RequestStep[],baseURL:string,options?):Promise<Receipt[]>`
- `exportResults(steps,receipts):{junit,html,corrections}; acceptedCorrections(receipts,value):{id,line,proposal}[]`

阅读各阶段文档以了解精确的输入与返回结构、推演中间值、失败行为以及保留测试用例。从 `main.ts` 导入这些函数即可在其他 TypeScript 程序中复用该工具。HTML 在本地运行，其审阅下载文件可按文档传回 CLI；它绝不会向第三方服务提交数据。

## 验证与范围

```bash
python3 scripts/project_test.py api-tutorial-runner --all --solution --strict
```

默认测试夹具是一个实际的临时回环 HTTP 服务器，用于提供预设的 JSON 路由。它是教程检查器，而不是生产环境负载测试工具。访问外部测试端点需要 --allow-network 标志。响应格式为 JSON；重定向、流式协议、凭据认证与完整 OpenAPI 校验均超出本子集范围。

核心实现、夹具和课程正文均为原创。本地参考实现检查不会发放学习者证书。学习者完成情况由完整评分器生成自我申报凭据，而非外部认证。
