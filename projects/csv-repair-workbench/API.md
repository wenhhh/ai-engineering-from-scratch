# 公开 API（Public API）

所有函数均位于 `main.py` 中。除非另有说明，无效输入均应抛出 `ValueError`。CLI 失败时以非零状态码退出；源输入保持不变。

### `profile`

```python
def profile(text):
```

将 CSV 文本解析为 {columns, rows, profile}；profile 将每列映射到 {missing, unique}。拒绝空表头、重复表头和列数不一致的行。精确保留单元格内容。

### `propose`

```python
def propose(table, aliases=None, date_columns=None):
```

返回 schema_version=1 的配方，其中包含有序的 trim、alias 和 date 规则。aliases 将列名映射到精确的“去除首尾空白后的拼写 -> 规范拼写”映射。日期接受 ISO 格式或无歧义的 DD/MM/YYYY；存在歧义的日期留待人工审阅。

### `preview`

```python
def preview(table, recipe):
```

返回 {rows,changes,pending,fingerprint}；行号为从 1 开始的 CSV 数据行号。changes 指明 row、column、before 和 after；有歧义或无效的日期保持原样并出现在 pending 中。绝不修改输入对象。

### `repair`

```python
def repair(table, recipe, decisions=None):
```

返回 {csv,recipe,changes,pending,fingerprint}。可选的 {fingerprint,cells:[{row,column,value}]} 仅解决待定单元格，拒绝过时的指纹、重复编辑以及非 ISO 格式的替换日期。未解决的单元格保持原始值。

## 文件与集成

JSON 输入包含 csv 文本、aliases 和 date_columns。输出包括 cleaned.csv、recipe.json、receipt.json 和 review.html。从 HTML 下载 decisions.json，向 cells 中添加 {row,column,value} 条目，然后通过 --decisions decisions.json 运行同一命令。使用 --recipe recipe.json 可在另一份兼容表格上重放导出的配方。下游使用方通过 csv.DictReader 读取 cleaned.csv。
