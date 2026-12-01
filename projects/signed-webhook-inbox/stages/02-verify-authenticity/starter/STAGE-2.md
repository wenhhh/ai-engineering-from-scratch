`Sign(key []byte,id string,timestamp int64,body []byte)string`；`Verify(Delivery,key,now,skew)error`。密钥长度至少需要 16 字节；skew 必须处于 0..1 小时之间。接收端使用 5 分钟窗口。此格式为原创格式，不与任何第三方 Webhook 服务商兼容。

在明确的教学签名方案下认证标识、时间戳与原始字节。
