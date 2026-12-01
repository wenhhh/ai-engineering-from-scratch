# 公开 API（Public API）

所有函数均位于 `main.py` 中。除非另有说明，无效输入均应抛出 `ValueError`。CLI 失败时以非零状态码退出；源输入保持不变。

### `inventory`

```python
def inventory(folder):
```

返回按序排列的 folder 下常规文件记录 {path,size,sha256,suffix}。拒绝符号链接；路径为相对于根目录的 POSIX 路径。以 64 KiB 分块流式计算 SHA-256。

### `categorize`

```python
def categorize(record):
```

返回 {category,scores,evidence}。识别出的扩展名得 3 分；文件名中包含 workshop/handout 词项则为 documents 类别各加 1 分。最高正分胜出，相同时按字母顺序打破平局；没有任何凭据时归为 other。

### `plan_moves`

```python
def plan_moves(records, occupied=None):
```

返回 schema_version=1 的 moves 与 duplicate_groups。moves 保留原始 path/hash 并选择 category/basename，遇到不区分大小写的命名冲突时在扩展名前附加 -2、-3。occupied 包含已占用的目标路径。不修改文件系统。

### `review_plan`

```python
def review_plan(folder, plan, decisions=None):
```

校验当前源字节以及可选的 {fingerprint,approved:[source paths]}；返回附带 approved 布尔标志与 fingerprint 的计划。拒绝缺失/变更的文件、路径穿越以及未知/重复的批准项。这是文件管理器的集成门禁；它绝不会移动文件。

## 文件与集成

输入 JSON 包含相对于 JSON 文件的 folder 路径以及可选的 occupied 目标路径字符串列表。输出包括 moves.json、duplicates.json 和 review.html。下载并编辑包含保留指纹和源路径 approved 数组的 decisions.json，然后传入 --decisions decisions.json 重新运行。文件管理器导入 review_plan(folder, json.load(open("moves.json")), decisions)，并在检查目标可用性后仅执行获批准的移动操作。
