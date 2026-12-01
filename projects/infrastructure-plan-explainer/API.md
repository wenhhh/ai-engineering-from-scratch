# 公开 API（Public API）

所有函数均位于 `main.py` 中。除非另有说明，无效输入均应抛出 `ValueError`。CLI 失败时以非零状态码退出，并保留原始输入文件。

### `load_plan`

```python
def load_plan(document):
```

校验 Terraform JSON 主版本号为 1，并返回脱敏后的 {format_version,resources,configuration}。资源 ID 组合了地址与可选的 deposed 键。仅保留经过掩码处理的 before/after 与 actions；忽略变量、先前状态（prior state）以及所有其他可能包含机密的原始字段。

### `classify`

```python
def classify(actions):
```

针对受支持的精确操作序列，返回 create、update、delete、replace、read、no-op 或 forget。两种 create/delete 顺序均属于替换（replace）。未知序列应抛出 ValueError。

### `impact_graph`

```python
def impact_graph(plan):
```

返回 {nodes,edges,unresolved}。节点为 {id,address,action}；边 {from,to,reference} 表示 from 依赖于 to。按最长资源地址前缀解析表达式引用与 depends_on，包括对带计数实例的静态引用。保留未解析的资源引用；忽略 var/local/path/count/each/terraform 根前缀。

### `explain`

```python
def explain(plan):
```

返回 schema_version=1 的 {graph,resources,markdown}。Markdown 会列出带有稳定局部锚点与已转义代码数据的精确地址。图中的边表示已声明的依赖关系，而非对服务商执行顺序或传递性停机时间的预测。

## 文件与集成

直接传入已保存的 Terraform JSON：terraform show -json saved.plan > input.json，然后执行 python3 cli.py input.json --output review。程序会输出 change-brief.md、resource-impact.json 与 review.html。下游使用方会加载 resource-impact.json，并沿 graph.edges 中的 from/to 关联到 resources 中的对应 id。解释既有 JSON 文件无需 Terraform 二进制文件或服务商凭据。
