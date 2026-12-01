# 服务责任人导航器（Service Ownership Navigator）

将人工编写的服务目录、仓库所有权规则与运行手册链接整合为本地目录。在请求的路径上解析归属权，揭示规则冲突与缺失的运行手册，并借助文件级证据回答交接问题。导出静态站点与 JSON 查询接口，全程不发送任何通知。

你将构建静态服务目录与基于源证据的所有权查询 JSON。

## 使用自己的输入运行工具

需要 Node 22.18 或更高版本。无需安装依赖包、API 密钥、网络账号或外部服务商。

```bash
cd projects/service-ownership-navigator/solution
node cli.ts sample.json output
```

`sample.json` 为本项目的原创数据。复制一份并修改其中的值，然后将新文件名传给同一命令。`node cli.ts --help` 说明了各参数用法。生成的报告位于 output/report.html。JSON 文件保留界面所使用的原始证据。

## 动手构建

```bash
python3 scripts/project_test.py service-ownership-navigator --init my-service-ownership-navigator
python3 scripts/project_test.py service-ownership-navigator --stage 1 --path my-service-ownership-navigator --strict
python3 scripts/project_test.py service-ownership-navigator --all --path my-service-ownership-navigator --strict --report completion.json
```

首次运行在实现第一阶段之前会失败。初始起始代码提供了所有公开类型、函数签名、CLI 包装器以及输入夹具。后续阶段会在同一文件中逐步增加行为。

1. [加载服务元数据与所有权规则](stages/01-load-evidence/docs/en.md)
2. [解析路径与冲突的所有权证据](stages/02-resolve-paths/docs/en.md)
3. [检查本地运行手册引用](stages/03-check-runbooks/docs/en.md)
4. [导出可搜索目录与带引用的交接包](stages/04-export-handoff/docs/en.md)

## 契约与集成

- `parseOwnershipRules(text:string,source?:string):Rule[]; loadCatalog(value:unknown):Catalog`
- `matchesRule(pattern:string,path:string):boolean; resolveOwnership(catalog:Catalog,path:string):Ownership`
- `checkRunbook(catalog:Catalog,service:Service):{path,exists,headings,links,issues}`
- `handoffPacket(catalog:Catalog,path:string):{schemaVersion:1,ownership,runbook,dependencies}; renderDirectory(catalog,packet):string`

阅读各阶段文档以了解精确的输入与返回结构、推演中间值、失败行为及留出测试用例。从 `main.ts` 导入这些函数即可在其他 TypeScript 程序中复用该工具。HTML 页面在本地运行，按照文档说明可将下载的评审文件传回 CLI；它绝不会向第三方服务提交任何数据。

## 验证与适用范围

```bash
python3 scripts/project_test.py service-ownership-navigator --all --solution --strict
```

本项目使用文档化的本地所有权规则格式，不实现完整的 GitHub CODEOWNERS 规范。它完全基于传入的本地数据运行，仅检查运行手册引用而不会实际执行操作步骤或发送通知。

核心实现、测试夹具和课程正文均为原创。本地参考实现检查不授予学习者证书。学习者完成情况由完整评分器生成的自报证据记录，不构成外部认证。
