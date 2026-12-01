# 公开 API（Public API）

所有函数均位于 `main.py` 中。除非另有说明，无效输入均应抛出 `ValueError`。CLI 失败时以非零状态码退出；源输入保持不变。

### `snapshot`

```python
def snapshot(source):
```

通过只读连接读取现有 SQLite 文件并备份到内存中。返回模式定义、表行数、与顺序无关的行内容 SHA-256 哈希以及 AUTOINCREMENT 序列值。绝不以可写方式打开源数据库。

### `rehearse`

```python
def rehearse(source, migration):
```

仅在内存备份上执行 SQL。返回 {before,after,schema_diff,error,applied}；即使发生错误，after 也会记录已部分执行的脚本状态。拒绝 ATTACH、DETACH、PRAGMA、创建虚拟表以及扩展/文件函数；长时间运行的语句会在两秒进度截止时间后被中断。这属于 SQLite 策略限制，而非操作系统级隔离。

### `test_rollback`

```python
def test_rollback(source, migration, rollback):
```

对同一个一次性备份依次执行迁移与声明的回滚脚本。返回迁移凭据加上 {rollback_error,restored,reversible}。restored 是回滚后的快照；reversible 要求正向与回滚脚本均成功执行，且模式、行内容与序列值同 before 完全一致。工具不会凭空生成任何自动回滚 SQL。

### `receipt`

```python
def receipt(source, migration, rollback, invariants):
```

返回 schema_version=1 的预演结果，包含 invariant_results 与 release_ready。invariants 格式为 [{table,min_rows?,max_rows?,same_rows?,preserve_data?}]。缺少指定表将判定失败。preserve_data 比较完整行哈希，适用于模式未变的表。满足发布就绪条件要求所有不变量通过、正向 SQL 成功且已验证精确回滚；这仅作为人工发布决策的凭据。

## 文件与集成

输入 JSON 包含 database（相对于该 JSON 的路径）、迁移 SQL、回滚 SQL 与不变量。若未提供 database，演示模式会在输出目录内创建一个预设的 SQLite 夹具。输出包括 rehearsal.json、schema-diff.json 和 review.html。发布门禁会消费 rehearsal.json，要求 release_ready=true，同时保留每项不变量与回滚凭据供人工审阅。
