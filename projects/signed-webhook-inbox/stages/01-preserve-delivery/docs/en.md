# 保留原始字节与投递标识

> 在解码业务数据之前读取精确的已认证请求体。

**Type:** Build
**Languages:** Go
**Stage:** 第 1 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

读取带有 X-Delivery-ID、X-Timestamp 与 X-Signature 请求头的 POST 请求。精确保留原始字节。JSON 中的空白字符属于被签名内容的一部分；先解码再重新序列化会改变经过认证的消息。

## 推演示例

夹具请求体在磁盘上以换行符结尾。对该文件签名时会包含这个换行符。删除最后一个字节就会改变签名，即使 JSON 对象表示的数据完全相同。传输投递 ID 与请求体内部的业务 eventId 相互独立。

```figure
pj-signed-webhook-inbox-1
```

## 实现契约

`ReadDelivery(*http.Request)(Delivery,error)` 返回 ID、Timestamp、Signature 与 Body。要求使用 POST 方法、规范的 int64 十进制时间戳、匹配 [A-Za-z0-9][A-Za-z0-9._-]{0,127} 的 ID，以及 1..65536 字节的原始请求体。JSON 合法性属于处理阶段关心的问题。

在产生部分产物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的留出记录。

## 运行与验证

```bash
python3 scripts/project_test.py signed-webhook-inbox --init /tmp/signed-webhook-inbox-work
python3 scripts/project_test.py signed-webhook-inbox --stage 1 --path /tmp/signed-webhook-inbox-work --strict
```

初始化会复制累计脚手架，而不会覆盖你已有的代码。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用你自己的输入运行 README 中的命令。

## 检查与扩展

发送包含相同 JSON 但空白字符不同的请求体，并比较它们的原始 SHA-256 摘要。切勿在签名校验边界使用语义上的 JSON 相等性。

[Go 标准库](https://pkg.go.dev/std) 与 [Node 标准库](https://nodejs.org/api/)。所有夹具与实现均为原创。
