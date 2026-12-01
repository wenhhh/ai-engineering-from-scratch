Rust 的 `compact(&[Record],&[Record])->String`；JSONL 字段为 `schemaVersion,level,template,count,firstLine,lastLine,example`。Python 的 `coverage(source:str,compact:str,rare_max:int=2)->dict` 会拒绝未知分组、重复项、计数不匹配以及无效定位器。

衡量哪些诊断模板在压缩后得以保留。
