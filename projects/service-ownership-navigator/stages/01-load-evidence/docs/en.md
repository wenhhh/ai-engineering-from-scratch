# 加载服务元数据与所有权规则

**Type:** Build
**Language:** TypeScript
**Stage:** 第 1 阶段，共 4 阶段
**Time:** ~2 小时
**Prerequisites:** TypeScript 基础、JSON 对象与数组，以及运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

在整合服务元数据与仓库规则时保留源码位置信息。

## 公开契约

```typescript
parseOwnershipRules(text:string,source?:string):Rule[]; loadCatalog(value:unknown):Catalog
```

服务 `{id,name,root,owners,runbook,dependencies}` 具有唯一的 id/root 以及已知的依赖 ID。责任人采用 @user 或 @org/team 名称格式。输入的 runbooks 将仓库相对路径映射到 Markdown 文本。CODEOWNERS 子集支持注释、空白分隔的责任人列表，以及使用 *、**、? 和可选前后斜杠的路径模式。拒绝取反语法、方括号模式、反斜杠与上级目录穿越。每条规则保留从 1 开始的行号及来源。

初始工作区包含公开类型、函数桩、CLI 与原创输入夹具。请修改 `main.ts`；CLI 已由脚手架提供。各阶段内容累加构建，不会覆盖你先前编写的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

第 2 行的 `/services/ @fictional/platform` 会保留来源 CODEOWNERS 与行号 2。服务目录同时声明 images 属于 @fictional/media；这属于具有不同来源的证据。

```figure
pj-service-ownership-navigator-1
```

调整图表控件、预测中间计算结果，并与你的实现输出对比。图表用于阐释机制；评分器会实际运行对应函数。

## 实现与验证

```bash
python3 scripts/project_test.py service-ownership-navigator --init my-service-ownership-navigator
python3 scripts/project_test.py service-ownership-navigator --stage 1 --path my-service-ownership-navigator --strict
```

只需执行一次初始化。全新的第一阶段会刻意以具名的未实现错误失败。请保留函数签名，并以清晰的错误拒绝格式错误的输入。不要改动输入文件。每个阶段都包含独立的留出测试输入；仅通过演示样例并不足以过关。

## 失败案例与提示

在提供的仓库命名空间内解析相对路径，绝不要访问宿主机文件系统。重复的服务根路径属于歧义配置。

## 使用成果

完成第四阶段后，用相同的入口点运行你自己的 JSON 文件：

```bash
cd my-service-ownership-navigator
node cli.ts sample.json output
```

静态服务目录与基于源证据的所有权查询 JSON。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展方向

若目录条目的证据需要精确的 JSON 行号，可引入支持行号感知的目录解析。

适用范围：本项目使用文档化的本地所有权规则格式，不实现完整的 GitHub CODEOWNERS 规范。它完全基于传入的本地数据运行，仅检查运行手册引用而不会实际执行操作步骤或发送通知。
