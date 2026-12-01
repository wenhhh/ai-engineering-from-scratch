# 校验签名与时间戳边界

> 在明确的教学签名方案下认证标识、时间戳与原始字节。

**Type:** Build
**Languages:** Go
**Stage:** 第 2 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

原创签名格式为 v1= 后接对 decimalTimestamp + 点号 + deliveryID + 点号 + rawBody 计算的小写 HMAC-SHA256 十六进制串。共享密钥来自环境变量，绝不写入收件箱。使用 hmac.Equal 进行校验，并对接受的时间戳施加边界限制。

## 推演示例

当 now=1770000000 且窗口为 300 秒时，now-300 与 now+300 均会被接受。now-301 则视为过期。即使在时间窗口内，只要修改请求体的单个字节或投递 ID，认证也会失败。

```figure
pj-signed-webhook-inbox-2
```

## 实现契约

`Sign(key []byte,id string,timestamp int64,body []byte)string`；`Verify(Delivery,key,now,skew)error`。密钥长度至少需要 16 字节；skew 必须处于 0..1 小时之间。接收端使用 5 分钟窗口。此格式为原创格式，不与任何第三方 Webhook 服务商兼容。

在产生部分产物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的留出记录。

## 运行与验证

```bash
python3 scripts/project_test.py signed-webhook-inbox --init /tmp/signed-webhook-inbox-work
python3 scripts/project_test.py signed-webhook-inbox --stage 2 --path /tmp/signed-webhook-inbox-work --strict
```

初始化会复制累计脚手架，而不会覆盖你已有的代码。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用你自己的输入运行 README 中的命令。

## 检查与扩展

只有在依据公开发布的原始字节签名规则完成实现与测试后，再添加第三方服务商适配器。不要假定其他服务采用相同的拼接顺序。

[Go HMAC](https://pkg.go.dev/crypto/hmac) 与 [Go SHA-256](https://pkg.go.dev/crypto/sha256)。
