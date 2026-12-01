`ValidBody(status int,body []byte)(string,error)`；`Read(ctx,client,endpoint,index) Attempt`。Attempt 记录 status、valid、cancelled、late、elapsedMs 以及可选的 value/error。Receipt 区分 cancelRequested 与 unobserved。没有任何客户端结果能够证明服务端计算已经停止。

快速返回的错误不能胜出，且客户端取消只是一种观测信号，而非计费保证。
