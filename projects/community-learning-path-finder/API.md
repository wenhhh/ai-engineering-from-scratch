# 公开 API（Public API）

所有函数均位于 `main.py` 中。除非另有说明，无效输入均应抛出 `ValueError`。CLI 失败时以非零状态码退出；源输入保持不变。

### `catalog`

```python
def catalog(resources):
```

校验并复制至多 18 项资源 {id,title,minutes,goals:[str],prerequisites:[id]}。ID 必须唯一；minutes 为正整数。拒绝已知资源之间的环路。缺失的先修 ID 保持显式，以便后续进行可行性检查。

### `path_for`

```python
def path_for(index, target, completed=None):
```

返回 {target,steps,missing,minutes,feasible}，其中先修项排在目标之前，且已完成的 ID 从 steps 中排除。completed 可以满足目录之外的先修项。未知目标记为缺失，而不会凭空伪造资源。

### `rank_paths`

```python
def rank_paths(index, goals, budget, completed=None):
```

返回 {best,alternatives,unmet_prerequisites}。精确搜索会组合针对请求目标的先修闭合路线；先按覆盖的不重复目标数降序排列，再按分钟数升序，最后按 ID 排序。budget 为非负整数。best 包含 steps、minutes、covered 和 uncovered；已完成资源可直接贡献目标而不消耗预算。保留前三个不同的备选方案。

### `export_path`

```python
def export_path(index, goals, budget, completed=None, decisions=None):
```

返回 schema_version=1 的 {fingerprint,path,alternatives,unmet_prerequisites,remaining_minutes}。path 条目包含原始资源字段、入选原因以及完成状态。审阅记录 {fingerprint,completed:[selected IDs]} 仅当所有先修项此前已完成或包含在内时才可标记为已完成。指纹绑定目录、目标、预算以及先前的完成状态。

## 文件与集成

输入 JSON 包含 resources、goals、budget 以及可选的 completed ID 列表。输出包括 learning-map.html、path.json 和 unmet-prerequisites.json。编辑 HTML 中的进度 JSON 并下载 decisions.json，然后使用 --decisions decisions.json 重新运行。课程平台按数组顺序导入 path.json 中的 path 条目，并保留 id、prerequisites、minutes 与 completed 字段。
