# 公开 API（Public API）

所有函数均位于 `main.py` 中。除非另有说明，无效输入均应抛出 `ValueError`。CLI 失败时以非零状态码退出；源输入保持不变。

### `import_catalog`

```python
def import_catalog(text, source):
```

解析 CSV，要求存在非空且唯一的 id 和 title 列，creator 列为可选，同时保留额外字段。返回包含 source 和 source_id 键的记录，并保留原始字段。拒绝列数不一致的行、重复的表头以及空白的 source 名称。

### `candidates`

```python
def candidates(left, right, threshold=0.25):
```

按降序返回候选配对 {left,right,score,title_score,creator_score}；title 的 Jaccard 相似度占 0.8 权重，creator 的 Jaccard 相似度占 0.2 权重。包含 score >= threshold 的配对；分数相同时使用源 ID 打破平局。threshold 必须为 [0,1] 区间内的有限数值。

### `reconcile`

```python
def reconcile(left, right, decisions):
```

返回包含 sources（完整原始记录）、fields 和未解决冲突的合并实体。decisions 格式为 [{left,right,match:bool,values:{field:chosen string}}]。要求已接受的链接为一对一关系、ID 已知且配对决策唯一。未匹配的记录保持独立。

### `export_catalog`

```python
def export_catalog(left, right, review=None):
```

返回 schema_version=1 的 {fingerprint,entities,crosswalk,ready}；crosswalk 为包含 source_id,entity_id 的 CSV。可选的 review {fingerprint,pairs:[decisions]} 绑定到源记录。ready 仅表示每个已接受的合并都已解决字段冲突，并不代表每个候选项都已审阅。

## 文件与集成

输入包含 left_csv、right_csv 以及可选的 threshold。输出包括 crosswalk.csv、merged-catalog.json 和 review.html。下载 decisions.json，在 pairs 中添加 {left,right,match,values} 条目，然后传入 --decisions decisions.json。指纹校验会拒绝针对不同源输入的审阅文件。
