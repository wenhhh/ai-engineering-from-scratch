TypeScript 的 `connect(url,state,onState,signal?):Promise<Answer>` 将每次连接的数据量限制在 1 MiB 以内，并将故障标记为 interrupted。在收到格式错误的数据、触发取消或应用层完成之后取消并释放响应读取器，确保失败的流不会保持打开状态。Go 包含 `Encode(StreamEvent)([]byte,error)`、`After(events,last)([]StreamEvent,error)`、`Handler(events)http.Handler`。其中不隐藏任何自动重连循环；由调用方决定每一次连接。

从最后一个已接受的事件之后恢复，而非最后一个残缺字节。
