# 导出 GeoJSON 与可移植的地图报告

**Type:** Build
**Language:** TypeScript
**Stage:** 4 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

生成地图数据交换交付物以及可审阅的离线地图。

## 公开契约

```typescript
exportGeoJSON(items:Observation[],review):{type:string;features:any[]}; renderMap(items,groups,review):string
```

GeoJSON FeatureCollection 为每条原始观测记录生成一个 Point 要素。coordinates 为 [longitude,latitude]；properties 保留 note、timestamp、photo 以及审阅后的分组 id。HTML 使用等距圆柱投影示意图（围绕第一个点展开经度），并附带原始佐证表格、距离信息以及分组审阅文件下载功能。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

要素 a 使用几何 `{type:"Point",coordinates:[77.59,12.97]}` 以及 note/timestamp 属性。即使两条邻近记录同属一组，依然会导出两个 Point 要素，绝不捏造平均坐标。

```figure
pj-field-notes-map-builder-4
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py field-notes-map-builder --init my-field-notes-map-builder
python3 scripts/project_test.py field-notes-map-builder --stage 4 --path my-field-notes-map-builder --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

不要把分组成员坍缩为一个代表坐标。示意图既不是导航地图，也不是精确距离比例尺。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-field-notes-map-builder
node cli.ts sample.json output
```

你将得到一份 GeoJSON FeatureCollection、独立 HTML 地图与经审阅的观测分组。打开 `output/report.html` 并检查机器可读的配套文件。运行 `node cli.ts sample.json reviewed-output group-review.json` 以应用下载的审阅文件。将 observations.geojson 作为 GeoJSON 解析，并验证其要素数量等于原始观测记录数量。

## 扩展练习

将 observations.geojson 导入另一款地图程序并检查其属性。

范围：距离计算采用球面地球模型与连通分量，适用于数据检查而非精密测绘。地图是一张不含网络瓦片的示意图。照片佐证仅保留链接而不下载文件。GeoJSON 遵循 WGS84 经度在先、纬度在后的顺序（RFC 7946）。
