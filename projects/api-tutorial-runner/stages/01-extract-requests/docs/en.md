# 从编写好的教程中提取显式请求

**Type:** Build
**Language:** TypeScript
**Stage:** 1 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

识别可执行的教程示例，而无需从任意代码块中猜测意图。

## 公开契约

```typescript
extractRequests(markdown:string):RequestStep[]
```

只有起始行恰好为 ```request 的代码围栏才会被解析为 JSON。每个请求包含 id、method、path、status，以及可选的 body、assert 和 capture。方法支持 GET/POST/PUT/PATCH/DELETE；path 必须以单个斜杠开头；预期状态码在 100..599 之间。assert 将点分响应路径映射到预期 JSON 值。capture 将变量名映射到 `{path,type:string|number|boolean}`。返回的 line 为从 1 开始计数的起始围栏行号。ID 必须唯一；最多 20 个步骤。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

在教程第 5 行开始的 request 围栏会在清单中保留 line:5。周围的正文段落或普通 json 围栏不会作为请求运行。

```figure
pj-api-tutorial-runner-1
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py api-tutorial-runner --init my-api-tutorial-runner
python3 scripts/project_test.py api-tutorial-runner --stage 1 --path my-api-tutorial-runner --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

忽略普通的 JSON 围栏。拒绝格式错误或未闭合的显式代码块、不支持的方法，以及可能逃逸所选源站（origin）的路径。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-api-tutorial-runner
node cli.ts sample.json output
```

你将得到可重放的请求清单、JUnit 结果与带批注的教程 HTML。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习

为多文件教程在 line 旁增加源文件名字段。

范围：默认测试夹具是一个实际的临时回环 HTTP 服务器，用于提供预设的 JSON 路由。它是教程检查器，而不是生产环境负载测试工具。访问外部测试端点需要 --allow-network 标志。响应格式为 JSON；重定向、流式协议、凭据认证与完整 OpenAPI 校验均超出本子集范围。
