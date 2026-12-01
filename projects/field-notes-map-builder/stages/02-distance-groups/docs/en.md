# 计算距离并解释邻近分组

**Type:** Build
**Language:** TypeScript
**Stage:** 2 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

使用可复现的距离规则以及保留的成对距离凭据对邻近记录分组。

## 公开契约

```typescript
distanceMeters(a,b): number; groupNearby(items:Observation[],radiusMeters:number):Groups
```

在地球半径 6371008.8 m 上计算半正矢（haversine）距离。半径必须为 0..1000000 范围内的有限值。为距离 <= radius 的每一对记录添加一条边。连通分量构成传递分组（包括单点记录）；第一个成员作为分组 id。返回 `{radiusMeters,groups:[{id,members}],edges:[{from,to,meters}]}`。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

在赤道上，经度 0、0.001 和 0.002 的相邻记录彼此相距约 111 m。半径为 120 m 时会生成边 a-b 与 b-c，并合并为一个传递分组 a,b,c。

```figure
pj-field-notes-map-builder-2
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py field-notes-map-builder --init my-field-notes-map-builder
python3 scripts/project_test.py field-notes-map-builder --stage 2 --path my-field-notes-map-builder --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

即使 A-C 超出阈值，A-B 与 B-C 仍可能使它们处于同一分组。妥善处理跨越国际日期变更线的情况以及重合点。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-field-notes-map-builder
node cli.ts sample.json output
```

你将得到一份 GeoJSON FeatureCollection、独立 HTML 地图与经审阅的观测分组。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习

针对声明的精度要求对比球面距离与椭球面距离。

范围：距离计算采用球面地球模型与连通分量，适用于数据检查而非精密测绘。地图是一张不含网络瓦片的示意图。照片佐证仅保留链接而不下载文件。GeoJSON 遵循 WGS84 经度在先、纬度在后的顺序（RFC 7946）。
