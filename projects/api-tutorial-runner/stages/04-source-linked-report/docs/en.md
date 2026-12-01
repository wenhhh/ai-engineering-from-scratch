# 导出关联源码的失败信息与修改建议

**Type:** Build
**Language:** TypeScript
**Stage:** 4 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

生成可移植的测试凭据，并要求经审阅的修改建议，而不是静默改写教程。

## 公开契约

```typescript
exportResults(steps,receipts):{junit,html,corrections}; acceptedCorrections(receipts,value):{id,line,proposal}[]
```

JUnit 为每条凭据生成一个 testcase，包含 failure/skipped 元素。HTML 展示源码行号以及真实的请求/响应凭据。修改草稿 `{id,line,issue,proposal:"",approved:false}` 可在浏览器中编辑。带版本的修改文件仅在 id、line、issue 与当前失败凭据匹配、approved 为布尔值且已批准的 proposal 非空时才会重新导入。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

报告导出 3 个 testcase，其中 1 个失败、1 个跳过。编写一条将 bookName 改为 title 的修改建议，审阅后下载 corrections.json 并重新导入。在作者应用补丁之前，源教程本身保持不变。

```figure
pj-api-tutorial-runner-4
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py api-tutorial-runner --init my-api-tutorial-runner
python3 scripts/project_test.py api-tutorial-runner --stage 4 --path my-api-tutorial-runner --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

即使示例失败，报告 CLI 在成功写出报告后仍会以退出码 0 退出；请检查 results.json/JUnit。任何修改建议都不会自动更改教程。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-api-tutorial-runner
node cli.ts sample.json output
```

你将得到可重放的请求清单、JUnit 结果与带批注的教程 HTML。打开 `output/report.html` 并检查机器可读的配套文件。下载 corrections.json 后，运行 `node cli.ts sample.json reviewed-output --corrections corrections.json`。accepted-corrections.json 仅包含与当前失败关联的已审阅建议。

## 扩展练习

将 accepted-corrections.json 接入仅用于审阅的文档补丁生成器。

范围：默认测试夹具是一个实际的临时回环 HTTP 服务器，用于提供预设的 JSON 路由。它是教程检查器，而不是生产环境负载测试工具。访问外部测试端点需要 --allow-network 标志。响应格式为 JSON；重定向、流式协议、凭据认证与完整 OpenAPI 校验均超出本子集范围。
