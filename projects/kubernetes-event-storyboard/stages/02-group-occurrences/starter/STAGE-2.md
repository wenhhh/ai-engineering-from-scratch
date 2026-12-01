`Group(Bundle)([]Row,error)`。每一行保留 object、reason、type、count、firstOccurrence、lastOccurrence、observedAt 与排序后的 eventUIDs。若同一事件 UID 被复用于不同对象、reason 或 type，则拒绝。

先对同一事件快照去重，再汇总不同事件序列。
