# 导入坐标、时间戳与佐证材料

**Type:** Build
**Language:** TypeScript
**Stage:** 1 of 4
**Time:** ~2 小时
**Prerequisites:** 掌握基础 TypeScript、JSON 对象、数组，并运行 Node 22.18 或更高版本。请先完成前置阶段。

## 构建目标

将每个位置及其原始佐证保留为一条独立的观测记录。

## 公开契约

```typescript
importObservations(value: unknown): Observation[]
```

要求唯一的 id、[-180,180] 内的有限经度、[-90,90] 内的有限纬度、合法的显式 ISO UTC 时间戳以及非空 note。可选的 photo 为 HTTP(S) 佐证链接。返回复制后的 `{id,longitude,latitude,timestamp,note,photo?}` 记录。

初始工作区包含公开类型、函数桩、CLI 和原创输入夹具。请修改 `main.ts`；CLI 已随附提供。各阶段逐步累加，不会替换你此前的实现。测试会导入由 `PROJECT_WORKSPACE` 指定的学习者工作区。

## 推演示例

位于经度 77.59、纬度 12.97 的长椅会连同其时间戳和笔记保留为一条观测记录。字符串形式的纬度 "12.97" 会被拒绝，以免意外的 CSV 类型推断静默改变几何坐标。

```figure
pj-field-notes-map-builder-1
```

调整交互图控件，预测中间值，并将计算结果与你的实现进行对照。交互图用于解释机制；评分器会运行真实函数。

## 实现与验证

```bash
python3 scripts/project_test.py field-notes-map-builder --init my-field-notes-map-builder
python3 scripts/project_test.py field-notes-map-builder --stage 1 --path my-field-notes-map-builder --strict
```

仅需初始化一次。全新的第 1 阶段会有意以具名的未实现错误失败。请保留函数签名，并对格式错误的输入给出有意义的错误拒绝。保持输入文件不变。每个阶段都包含独立的保留输入；仅通过演示示例是不够的。

## 失败案例与提示

拒绝数字字符串、不可能存在的日期、重复标识以及不安全的照片 URL 协议。数据交换格式中坐标按经度在先排列。

## 使用你的成果

完成第 4 阶段后，将你自己的 JSON 文件传入同一入口点：

```bash
cd my-field-notes-map-builder
node cli.ts sample.json output
```

你将得到一份 GeoJSON FeatureCollection、独立 HTML 地图与经审阅的观测分组。打开 `output/report.html` 并检查机器可读的配套文件。

## 扩展练习

添加一个带列映射的显式 CSV 适配器。

范围：距离计算采用球面地球模型与连通分量，适用于数据检查而非精密测绘。地图是一张不含网络瓦片的示意图。照片佐证仅保留链接而不下载文件。GeoJSON 遵循 WGS84 经度在先、纬度在后的顺序（RFC 7946）。
