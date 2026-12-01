`sample(records:&[Record],budget:usize,policy:&str)->Result<Vec<Record>,String>`。policy 必须精确为 uniform 或 rarity。预算为零或输入为空时返回空向量；预算超过输入数量时每条记录返回一次。

将固定的记录预算分配给常见模板或稀有模板。
