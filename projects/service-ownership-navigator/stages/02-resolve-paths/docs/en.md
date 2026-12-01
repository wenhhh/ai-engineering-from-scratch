# 解析路径与冲突的所有权证据

**Type:** Build
**Language:** TypeScript
**Stage:** 第 2 阶段，共 4 阶段
**Time:** ~2 小时
**Prerequisites:** TypeScript 基础、JSON 对象与数组，以及运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

使用确定性的规则优先级解析具体文件，并暴露不一致之处。

## 公开契约

```typescript
matchesRule(pattern:string,path:string):boolean; resolveOwnership(catalog:Catalog,path:string):Ownership
```

前导斜杠或包含斜杠的模式会锚定到仓库根目录。裸模式只匹配最终的路径段。* 在单个路径段内匹配，** 可跨路径段，**/ 可匹配零个目录，? 匹配单个非斜杠字符；尾部斜杠匹配该目录子树。最后匹配的规则胜出。回退方案为最具体的服务目录根路径。返回 owners、matchedRules、service、conflicts 与来源证据。

初始工作区包含公开类型、函数桩、CLI 与原创输入夹具。请修改 `main.ts`；CLI 已由脚手架提供。各阶段内容累加构建，不会覆盖你先前编写的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

对于 services/images/cache/store.ts，三条示例规则均匹配。最后一条 cache 规则以 @fictional/cache 胜出。先前的 platform/media 归属声明以及服务目录之间的分歧仍作为显式冲突保留。

```figure
pj-service-ownership-navigator-2
```

调整图表控件、预测中间计算结果，并与你的实现输出对比。图表用于阐释机制；评分器会实际运行对应函数。

## 实现与验证

```bash
python3 scripts/project_test.py service-ownership-navigator --init my-service-ownership-navigator
python3 scripts/project_test.py service-ownership-navigator --stage 2 --path my-service-ownership-navigator --strict
```

只需执行一次初始化。全新的第一阶段会刻意以具名的未实现错误失败。请保留函数签名，并以清晰的错误拒绝格式错误的输入。不要改动输入文件。每个阶段都包含独立的留出测试输入；仅通过演示样例并不足以过关。

## 失败案例与提示

较早但结论不同的规则以及与服务目录的分歧属于需要审阅的冲突，不应成为静默合并责任人列表的理由。未知路径返回未解析的归属状态。

## 使用成果

完成第四阶段后，用相同的入口点运行你自己的 JSON 文件：

```bash
cd my-service-ownership-navigator
node cli.ts sample.json output
```

静态服务目录与基于源证据的所有权查询 JSON。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展方向

只有在充分测试官方 CODEOWNERS 的边界情况后，再扩展该规则子集。

适用范围：本项目使用文档化的本地所有权规则格式，不实现完整的 GitHub CODEOWNERS 规范。它完全基于传入的本地数据运行，仅检查运行手册引用而不会实际执行操作步骤或发送通知。
