`Fetch(ctx,*http.Client,url,id,Policy,*Budget)([]Attempt,error)`；`Local(Policy,clients,budget)(Report,error)`。TypeScript 的 `analyze(text)` 在计算放大倍数之前，会检查连续的尝试编号、客户端边界、成功终态与计数器一致性。

发起真实 HTTP 请求并独立校验导出的计数器。
