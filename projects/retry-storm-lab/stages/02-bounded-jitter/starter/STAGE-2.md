`Delay(p Policy,client,attempt int) int`，其中第一次重试等待的 attempt 编号从 1 开始。抖动公式：((client+1)*1103515245 + attempt*12345 + seed) 对 (cap+1) 取模，使用 uint64 运算。`Validate` 会拒绝无效边界。

用可复现的客户端专属序列分散已调度的重试。
