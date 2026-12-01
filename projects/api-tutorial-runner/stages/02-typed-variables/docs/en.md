# 跨步骤解析带类型的变量

**Type:** Build
**Language:** TypeScript
**Stage:** 2 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

让依赖关系显式化，并保留捕获到的原始类型。

## 公开契约

```typescript
resolveValue(value:unknown,variables:Record<string,string|number|boolean>):unknown; captureVariables(body,declarations,previous?):Record<string,string|number|boolean>
```

精确匹配字符串 {{name}} 时解析为其原始类型值；嵌入在字符串中的占位符则按字符串插值。递归遍历嵌套数组/对象，但不修改原始输入。点分捕获路径仅读取自有属性（包括数组索引）。要求严格匹配声明的原始类型；新变量名不能覆盖已有变量。遇到未知变量时抛出错误。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

POST /loans 返回 `{id:41}`。按 number 类型捕获 loanId 会生成 `{loanId:41}`；JSON `{"loan":"{{loanId}}"}` 会解析为 `{"loan":41}`，而请求路径则变为 /loans/41。

```figure
pj-api-tutorial-runner-2
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py api-tutorial-runner --init my-api-tutorial-runner
python3 scripts/project_test.py api-tutorial-runner --stage 2 --path my-api-tutorial-runner --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

不要对表达式求值。捕获到的数字 41 在 JSON 请求体中保持为数字类型，而在路径替换中则作为编码文本。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-api-tutorial-runner
node cli.ts sample.json output
```

你将得到可重放的请求清单、JUnit 结果与带批注的教程 HTML。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习

新增一种显式声明的可空（nullable）类型，并进行显式处理而非宽松强制转换。

范围：默认测试夹具是一个实际的临时回环 HTTP 服务器，用于提供预设的 JSON 路由。它是教程检查器，而不是生产环境负载测试工具。访问外部测试端点需要 --allow-network 标志。响应格式为 JSON；重定向、流式协议、凭据认证与完整 OpenAPI 校验均超出本子集范围。
