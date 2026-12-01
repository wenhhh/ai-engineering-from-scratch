`Compare(in Input) Report` 返回 `schemaVersion:1`、`drift:boolean` 以及排序后的 `changes`。每一行包含 `key`、`kind`、`expected`、`observed`、`history` 和 `redacted`。敏感键按不区分大小写的方式匹配 password/secret/token/api-key/credential 或显式的 sensitive 列表。

区分相同、变更、缺失与意外出现的键。
