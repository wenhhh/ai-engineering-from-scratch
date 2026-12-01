`Hedged(parent context.Context,client *http.Client,endpoints []string,delay time.Duration)(Receipt,error)`。接受一或两个端点以及 0 到 1 秒之间的延迟。Receipt 包含已发起的尝试次数、获胜者索引、值与获胜延迟。响应校验逻辑已作为本阶段脚手架提供。

仅当在获胜者出现前延迟定时器到期时，才发起第二次安全读请求。
