# 在不合并观测记录的前提下审阅分组

**Type:** Build
**Language:** TypeScript
**Stage:** 3 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

让审阅者能够在不删除任何观测记录的前提下拆分计算出的分组。

## 公开契约

```typescript
reviewGroups(groups:Groups,value?:unknown):{schemaVersion:1;groups;decisions}
```

审阅结构为 `{schemaVersion:1,decisions:Record<groupId,"pending"|"keep-group"|"keep-separate">}`。缺失的决策默认为 pending；遇到未知分组 id 时判定失败。keep-separate 将成员展开为独立单点分组。将距离凭据单独保留。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`; CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

审阅 `{schemaVersion:1,decisions:{"a":"keep-separate"}}` 会将 a,b,c 拆分为三个单点分组。全部三条原始观测记录和两条计算出的距离边依然可用。

```figure
pj-field-notes-map-builder-3
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py field-notes-map-builder --init my-field-notes-map-builder
python3 scripts/project_test.py field-notes-map-builder --stage 3 --path my-field-notes-map-builder --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

pending 不代表已批准。分组决策只修改分组元数据，绝不改变坐标或笔记。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-field-notes-map-builder
node cli.ts sample.json output
```

你将得到一份 GeoJSON FeatureCollection、独立 HTML 地图与经审阅的观测分组。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习

支持附带审计轨迹的逐成员显式重新分配。

范围：距离计算采用球面地球模型与连通分量，适用于数据检查而非精密测绘。地图是一张不含网络瓦片的示意图。照片佐证仅保留链接而不下载文件。GeoJSON 遵循 WGS84 经度在先、纬度在后的顺序（RFC 7946）。
