# 附带处理回执重放已接受的投递

> 在保持传输层去重不变的前提下显式发起新的处理运行。

**Type:** Build
**Languages:** Go
**Stage:** 第 4 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

Replay 仅读取收件箱中已接受的条目。原创的本地处理器从 JSON 中提取 eventId 与 data，并以投递 ID 加上显式的运行 ID 为键写入处理回执。重复同一运行会返回已有的回执；不同的运行则代表一次有意的重放。

## 推演示例

投递 delivery-1 携带着 business-42。重放运行 review-1 会创建一份回执；重复 review-1 不会创建新回执。新的投递 delivery-2 也可能携带 business-42，它是一个独立的传输标识。业务层去重属于下游策略。

```figure
pj-signed-webhook-inbox-4
```

## 实现契约

`Replay(dir,id,run,now)(Processing,created,error)`；包含字段 schemaVersion、deliveryId、runId、businessEventId、bodySHA256、processedAt 与 payload。CLI 模式 demo、serve、sign、inspect 与 replay 组合了上述契约。处理器写入本地产物，不会调用带副作用的外部服务。

在产生部分产物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的留出记录。

## 运行与验证

```bash
python3 scripts/project_test.py signed-webhook-inbox --init /tmp/signed-webhook-inbox-work
python3 scripts/project_test.py signed-webhook-inbox --stage 4 --path /tmp/signed-webhook-inbox-work --strict
```

初始化会复制累计脚手架，而不会覆盖你已有的代码。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用你自己的输入运行 README 中的命令。

## 检查与扩展

将 receipt.payload 配合幂等键送入下游队列。外部系统的恰好一次（exactly-once）副作用需要单独的事务性设计；本地处理回执无法提供该保证。

[Go 标准库](https://pkg.go.dev/std) 与 [Node 标准库](https://nodejs.org/api/)。所有夹具与实现均为原创。
