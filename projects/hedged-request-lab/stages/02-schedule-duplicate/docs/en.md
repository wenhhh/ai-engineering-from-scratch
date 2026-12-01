# 调度延迟重复请求尝试

> 仅当在获胜者出现前延迟定时器到期时，才发起第二次安全读请求。

**Type:** Build
**Languages:** Go
**Stage:** 2 of 4
**Prerequisites:** 掌握基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

同时启动主请求与一个延迟定时器。若在定时器到期前主请求返回有效结果，则不再触发对冲请求；否则最多发起一次备用请求。在父级上下文下应用两秒总上限，且仅执行 GET 请求。

## 推演示例

本地主端点休眠 80ms，备用端点休眠 5ms。10ms 的对冲延迟大约可在 15ms 返回结果，同时产生第二次服务端请求。实际观测耗时取决于本地调度器。

```figure
pj-hedged-request-lab-2
```

## 实现契约

`Hedged(parent context.Context,client *http.Client,endpoints []string,delay time.Duration)(Receipt,error)`。接受一或两个端点以及 0 到 1 秒之间的延迟。Receipt 包含已发起的尝试次数、获胜者索引、值与获胜延迟。响应校验逻辑已作为本阶段脚手架提供。

在生成部分交付物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的保留记录。

## 运行你的实现

```bash
python3 scripts/project_test.py hedged-request-lab --init /tmp/hedged-request-lab-work
python3 scripts/project_test.py hedged-request-lab --stage 2 --path /tmp/hedged-request-lab-work --strict
```

初始化会复制累计脚手架而不会覆盖你的已有改动。请在第 1 阶段起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段测试后，请针对你自己的输入运行 README 中的命令。

## 检查与扩展

将延迟设为主端点延迟之上。此时第二个端点不应收到任何请求，且已发起尝试数必须保持为 1。

[Go 标准库](https://pkg.go.dev/std)与 [Node 标准库](https://nodejs.org/api/)。所有测试夹具与实现均为原创。
