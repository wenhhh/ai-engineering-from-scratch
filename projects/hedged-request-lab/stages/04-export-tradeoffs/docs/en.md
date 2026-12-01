# 导出延迟与重复工作量权衡报告

> 同时报告更快的响应以及产生这些响应所付出的额外请求。

**Type:** Build
**Languages:** Go
**Stage:** 4 of 4
**Prerequisites:** 掌握基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

针对同一组可控端点依次运行基线样本与对冲样本。导出延迟分布、发起的调用计数、各次对冲凭据以及独立测量的夹具工作量。本地夹具在客户端取消后仍有意继续休眠直到完成。

## 推演示例

三轮基线样本发起 3 次调用；三轮对冲样本通常发起 6 次调用。夹具会记录全部 9 次已启动和已完成的调用，而观测到的客户端取消情况则单独报告。更快的获胜延迟并不能抹除重复工作量。

```figure
pj-hedged-request-lab-4
```

## 实现契约

`Compare(samples int,delay time.Duration)(Comparison,error)` 运行本地回环夹具。`CompareEndpoints(samples,delay,client,primary,secondary,workCallback)` 复用同一运行器。样本数必须为 1..100。JSON schemaVersion 为 1。

在生成部分交付物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的保留记录。

## 运行你的实现

```bash
python3 scripts/project_test.py hedged-request-lab --init /tmp/hedged-request-lab-work
python3 scripts/project_test.py hedged-request-lab --stage 4 --path /tmp/hedged-request-lab-work --strict
```

初始化会复制累计脚手架而不会覆盖你的已有改动。请在第 1 阶段起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段测试后，请针对你自己的输入运行 README 中的命令。

## 检查与扩展

消费导出的 JSON 并计算 hedgedCalls/baselineCalls。使用不同延迟重复实验以勾勒延迟与工作量的权衡曲线；切勿将本地端点结果直接外推至远程服务。

[Go 标准库](https://pkg.go.dev/std)与 [Node 标准库](https://nodejs.org/api/)。所有测试夹具与实现均为原创。
