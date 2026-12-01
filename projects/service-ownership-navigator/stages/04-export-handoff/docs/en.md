# 导出可搜索目录与带引用的交接包

**Type:** Build
**Language:** TypeScript
**Stage:** 第 4 阶段，共 4 阶段
**Time:** ~2 小时
**Prerequisites:** TypeScript 基础、JSON 对象与数组，以及运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

导出本地交接包，让每条所有权结论都关联到对应证据。

## 公开契约

```typescript
handoffPacket(catalog:Catalog,path:string):{schemaVersion:1,ownership,runbook,dependencies}; renderDirectory(catalog,packet):string
```

交接包包含已解析的所有权、本地运行手册报告，以及直接服务依赖在服务目录中的责任人列表。HTML 包含可搜索目录、运行手册内容、来源表以及精确的 handoff.json 下载。来源行号为 0 表示该条目来自服务目录而非文本行。

初始工作区包含公开类型、函数桩、CLI 与原创输入夹具。请修改 `main.ts`；CLI 已由脚手架提供。各阶段内容累加构建，不会覆盖你先前编写的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

交接 JSON 明确列出精确的查询路径、生效责任人、全部匹配的规则行、缺失的 rollback 引用，以及 queue 依赖服务的责任人。HTML 搜索可以通过根路径或服务目录责任人查找到对应服务。

```figure
pj-service-ownership-navigator-4
```

调整图表控件、预测中间计算结果，并与你的实现输出对比。图表用于阐释机制；评分器会实际运行对应函数。

## 实现与验证

```bash
python3 scripts/project_test.py service-ownership-navigator --init my-service-ownership-navigator
python3 scripts/project_test.py service-ownership-navigator --stage 4 --path my-service-ownership-navigator --strict
```

只需执行一次初始化。全新的第一阶段会刻意以具名的未实现错误失败。请保留函数签名，并以清晰的错误拒绝格式错误的输入。不要改动输入文件。每个阶段都包含独立的留出测试输入；仅通过演示样例并不足以过关。

## 失败案例与提示

不要通知责任人或暗示运行手册已被实际演练。将人工编写的 Markdown 转义为纯文本输出，绝不要将其作为 HTML 直接注入。

## 使用成果

完成第四阶段后，用相同的入口点运行你自己的 JSON 文件：

```bash
cd my-service-ownership-navigator
node cli.ts sample.json output
```

静态服务目录与基于源证据的所有权查询 JSON。打开 `output/report.html` 并检查机器可读的配套文件。导入 loadCatalog 与 handoffPacket 即可进行编程式查询。JSON.parse(handoff.json) 会暴露 ownership.owners、ownership.evidence 与 runbook.issues，供后续交接步骤使用。

## 扩展方向

将 JSON 查询接口与本地命令启动器集成。

适用范围：本项目使用文档化的本地所有权规则格式，不实现完整的 GitHub CODEOWNERS 规范。它完全基于传入的本地数据运行，仅检查运行手册引用而不会实际执行操作步骤或发送通知。
