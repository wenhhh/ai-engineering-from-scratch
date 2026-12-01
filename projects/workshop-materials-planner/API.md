# 公开 API（Public API）

所有函数都位于 `main.py` 中。除非另有说明，无效输入都会抛出 `ValueError`。CLI 失败时以非零状态码退出；原始输入文件保持不变。

### `validate`

```python
def validate(document):
```

返回深拷贝后的模型。participants 为非负整数；materials 必须具有唯一的 id、name、kind、quantity、unit，且共享类材料需要正整数 share。库存中的材料 ID 必须存在。显式正数换算因子表示 from->to 的映射关系。拒绝存在矛盾的单位换算环路。

### `scale`

```python
def scale(model, participants=None):
```

返回 [{id,name,kind,unit,groups,required}]，其中消耗品按 quantity*participants 计算，可复用共享器材按 quantity*ceil(participants/share) 计算。required 为十进制字符串；零名参与者时两类物资的需求量均为零。

### `shortages`

```python
def shortages(model, participants=None):
```

返回包含按比例缩放后的行数据，并附加 available、shortage（十进制字符串或 None）以及未解析的库存条目。通过显式互逆换算路径汇总兼容的库存数量。只要某项物品存在任何无法换算的库存，其可用量与缺口均保持未知；绝不静默推断密度或包装规格。

### `export_plan`

```python
def export_plan(model, counts):
```

返回 schema_version=1 的 {participants,packing,scenarios,csv,uncertain_items}。counts 是用于方案对比的不重复非负整数列表。CSV 包含 id、name、required、available、shortage、unit、status 列；未知数量留空并将 status 设为 review。

## 文件与集成（Files and integration）

输入 JSON 包含 participants、materials、inventory、conversions 以及可选的 compare counts。输出为 packing-list.csv、shortages.json 和 planner.html。页面滑块支持 0 到 100 名参与者；CLI 则支持任意非负整数。下载 decisions.json 以保存所选人数，使用 --decisions decisions.json 重新运行，随后可使用 csv.DictReader 将 packing-list.csv 导入电子表格。
