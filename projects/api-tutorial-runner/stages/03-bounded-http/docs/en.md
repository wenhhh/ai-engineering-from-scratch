# 针对测试服务运行有界请求

**Type:** Build
**Language:** TypeScript
**Stage:** 3 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

通过有界的本地请求或显式启用的请求，实测真实的 HTTP 通信线路。

## 公开契约

```typescript
runTutorial(steps:RequestStep[],baseURL:string,options?):Promise<Receipt[]>
```

基础 URL 必须是不含凭据的纯 HTTP(S) 源站。默认仅允许字面量回环地址；设置 allowNetwork:true 可显式启用所提供的测试端点。单次请求默认超时为 1500 ms（最大 30000），响应 maxBytes 为 65536（最大 1048576）。URL 变量会进行百分号编码，拒绝重定向，响应按 JSON 解析，在捕获变量前先检查状态码和深度相等断言。任一步失败即中止剩余请求，并记录跳过凭据（skip receipt）。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

本地示例服务器返回 title，但 read-loan 示例断言的是 bookName。create-loan 通过，read-loan 失败并附上源码行号和响应体，而 return-loan 则在不发送 DELETE 的情况下被跳过。

```figure
pj-api-tutorial-runner-3
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py api-tutorial-runner --init my-api-tutorial-runner
python3 scripts/project_test.py api-tutorial-runner --stage 3 --path my-api-tutorial-runner --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

限制整个响应流的总字节数，而不仅仅是连接建立阶段。绝不跟随重定向离开所选源站。缺失字段应产生关联源码的失败记录，而不是伪造数值。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-api-tutorial-runner
node cli.ts sample.json output
```

你将得到可重放的请求清单、JUnit 结果与带批注的教程 HTML。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习

仅为幂等示例添加显式声明的重试策略。

范围：默认测试夹具是一个实际的临时回环 HTTP 服务器，用于提供预设的 JSON 路由。它是教程检查器，而不是生产环境负载测试工具。访问外部测试端点需要 --allow-network 标志。响应格式为 JSON；重定向、流式协议、凭据认证与完整 OpenAPI 校验均超出本子集范围。
