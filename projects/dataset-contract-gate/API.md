# 公开 API 契约（Public API contract）

定义一份小型带版本号的数据契约，检查字段类型与上下界、找出重复分组中的所有行，并将合格记录与隔离区（quarantine）分开导出。CLI 退出码用于门禁把关，而带源码行号的报告负责解释失败原因。

## 校验显式质量契约

```text
validate_contract(contract) -> dict
```

要求 version=1 以及非空的 fields 对象。每个字段声明 string、integer、number 或 boolean 类型；可选的 required 为布尔值。数值 min/max 必须为有限值且有序。enum 为所声明类型的非空列表。unique 包含互不相同的已声明字段名。min_rows/max_rows 为非负整数。未知规则按闭式失败处理。

拒绝不受支持的版本、未知键、缺失字段、上下界倒置、类型不兼容的枚举以及指向不存在列的唯一性规则。

## 在不做隐式转换的前提下检查每条记录

```text
row_issues(row, contract) -> list[dict]
```

消费一份经过校验的契约。返回有序的 {field,rule} 字典列表。缺失必填字段产生 required；标量类型错误产生 type；数值越界产生 min 或 max；不在允许枚举中的值产生 enum。除非 allow_extra=true，否则未知字段产生 extra。非对象行产生 {field:"",rule:"object"}。

布尔值 true 在 integer 和 number 字段校验中判定失败。非有限浮点数在 number 字段校验中判定失败。契约会保留原始记录，绝不凭空编造缺失值。

## 找出重复分组中的所有行

```text
duplicate_rows(rows, contract) -> list[dict]
```

对于每个唯一性列，将有效的类型化值索引到从 1 开始的输入行号。仅对包含至少两行的分组输出 {field,rows}。缺失字段和类型错误的值交由行校验处理。报告每一个碰撞成员，包括首次出现的行。

不要尝试对无效的数组或对象计算哈希。两个缺失的可选值不能作为主键重复的证据。所选规则是按列独立的，而非复合唯一性。

## 导出分区并强制执行数据集门禁

```text
evaluate(rows, contract) -> dict; render_html(report) -> str
```

返回 schema_version=1、passed、counts、dataset_issues、duplicates、accepted 与 quarantine。隔离记录携带 row_number、record 和 issues。为重复分组中的每一行添加一条 unique 问题。仅当不存在隔离行且不存在整表级数据集问题时，数据集才判定通过。CLI --check 在规则失败时以退出码 1 退出，在输入无效时以退出码 2 退出。

输出分区只是凭据，并不意味着自动获得丢弃记录的许可。多个独立的输出文件不构成原子事务；使用方应等待命令成功完成后再加载它们。

## 边界与限制

第 1 版契约是一种原创的教学格式，并非 JSON Schema 或 Open Data Contract Standard。它支持扁平 JSON 对象、四种标量类型、必填字段、数值边界、枚举、单列唯一性以及行数上下界。缺失的可选唯一字段不会发生碰撞。重复检测使用的内存与批次大小成正比；API 将输入上限设为十万行。它不检查语义真实性或跨表外键。隔离区包含原始记录，必须保存在合适的本地位置。
