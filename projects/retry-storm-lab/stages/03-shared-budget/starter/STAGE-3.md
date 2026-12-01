`NewBudget(n int)*Budget`；`(*Budget).Take()bool`；`ServerDelay(value string,now time.Time)(time.Duration,error)`。无效值会失败报错。实时模式下若服务端要求的延迟超过 MaxMS，应停止该请求，而不是早于指示时间重试。

限制跨客户端的总尝试次数，而不只是单个请求。
