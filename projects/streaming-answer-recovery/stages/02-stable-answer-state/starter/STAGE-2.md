`initial():Answer`；`apply(state,event):Answer`。Answer 包含 text、citations、status、lastID 与 accepted events。`interrupt(state)` 保留文本并将状态标记为 interrupted。`cancel(state)` 将未完成的回答标记为 cancelled；已取消的回答会忽略后续事件。

使重复投递无害，同时保留未完成状态。
