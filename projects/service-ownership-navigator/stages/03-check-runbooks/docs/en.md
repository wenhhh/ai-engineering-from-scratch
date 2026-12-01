# 检查本地运行手册引用

**Type:** Build
**Language:** TypeScript
**Stage:** 第 3 阶段，共 4 阶段
**Time:** ~2 小时
**Prerequisites:** TypeScript 基础、JSON 对象与数组，以及运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

检查交接信息是否指向已提供的运行手册及可解析的本地引用。

## 公开契约

```typescript
checkRunbook(catalog:Catalog,service:Service):{path,exists,headings,links,issues}
```

检查运行手册是否存在以及其中的 Markdown 标题行。解析行内 Markdown 链接；从运行手册所在目录解析相对路径，并与已提供的文件列表核对。由于不发起网络请求，忽略 HTTP(S) 链接与同页锚点片段。检测越出仓库根目录的遍历、缺失的被链接文件以及无标题文档。

初始工作区包含公开类型、函数桩、CLI 与原创输入夹具。请修改 `main.ts`；CLI 已由脚手架提供。各阶段内容累加构建，不会覆盖你先前编写的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

runbooks/images.md 链接到 queue.md，该链接解析为 runbooks/queue.md 且文件存在。rollback.md 解析为 runbooks/rollback.md 且报告缺失；报告不会凭空捏造恢复步骤。

```figure
pj-service-ownership-navigator-3
```

调整图表控件、预测中间计算结果，并与你的实现输出对比。图表用于阐释机制；评分器会实际运行对应函数。

## 实现与验证

```bash
python3 scripts/project_test.py service-ownership-navigator --init my-service-ownership-navigator
python3 scripts/project_test.py service-ownership-navigator --stage 3 --path my-service-ownership-navigator --strict
```

只需执行一次初始化。全新的第一阶段会刻意以具名的未实现错误失败。请保留函数签名，并以清晰的错误拒绝格式错误的输入。不要改动输入文件。每个阶段都包含独立的留出测试输入；仅通过演示样例并不足以过关。

## 失败案例与提示

此处检查的是存在性与结构，而非运维准确性或远程 URL 可用性。请保留缺失链接的证据。

## 使用成果

完成第四阶段后，用相同的入口点运行你自己的 JSON 文件：

```bash
cd my-service-ownership-navigator
node cli.ts sample.json output
```

静态服务目录与基于源证据的所有权查询 JSON。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展方向

添加带有超时截止和显式目标白名单的可选 HTTP 检查器。

适用范围：本项目使用文档化的本地所有权规则格式，不实现完整的 GitHub CODEOWNERS 规范。它完全基于传入的本地数据运行，仅检查运行手册引用而不会实际执行操作步骤或发送通知。
