# 公开 API（Public API）

所有函数均位于 `main.py` 中。除非另有说明，无效输入均应抛出 `ValueError`。CLI 失败时以非零状态码退出；源输入保持不变。

### `parse_table`

```python
def parse_table(text, roles):
```

返回 {rows,roles,missing}；roles 需要 group、value 和 unit 字符串来指定 CSV 列名和显示单位。每行保留原始值加上 group 和 number（浮点数，或空白时为 None）。拒绝重复的表头、列数不一致的行、空白的 group 以及非有限数值。

### `aggregate`

```python
def aggregate(table, reducer='sum', periods=None, grammar='bar'):
```

返回图表规范 {schema_version,grammar,reducer,unit,points,axis,source_rows,missing_values}。支持的归约方式：sum、mean、count（非空值）。传入的唯一 periods 列表定义顺序并将缺失分组暴露为 null。拒绝遗漏已观测分组的输入。坐标轴始终包含零点。

### `annotate`

```python
def annotate(spec, requests):
```

返回附带 annotations [{group,value,text}] 的规范副本。请求 {group,text} 必须指定一个非缺失数据点；生成的文本会附加精确的绘制数值与单位。拒绝重复或未知的分组。

### `render_svg`

```python
def render_svg(spec):
```

渲染独立的无障碍 SVG，包含 title、desc、显式零基线、数值、单位和缺失点标签。折线图在缺失点处断开。所有传入文本均经过 XML 转义；不包含 JavaScript 或外部资源。

## 文件与集成

输入 JSON 包含 csv、roles、可选的 periods 以及 charts [{grammar,reducer,annotations}]。输出包括 chart-N.svg、chart-specs.json 和 storyboard.html。使用方加载 chart-specs.json，选择每个 charts 条目并调用 render_svg(spec)；这无需输入 CSV 即可复现可移植的可视化图表。
