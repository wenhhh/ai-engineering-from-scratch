# 田野笔记地图生成器（Field Notes Map Builder）

帮助社区测绘小组探索以坐标、笔记与可选照片形式提供的观测数据。校验位置信息、使用显式距离规则对邻近记录分组、在审阅期间保留原始观测记录，并导出 GeoJSON 以及独立地图和观测数据表。

你将构建一份 GeoJSON FeatureCollection、独立 HTML 地图与经审阅的观测分组。

## 使用自己的输入运行工具

需要 Node 22.18 或更高版本。不需要安装额外包、API 密钥、网络账号或模型服务商。

```bash
cd projects/field-notes-map-builder/solution
node cli.ts sample.json output
```

`sample.json` 是原创项目数据。复制它、修改其中的值，并将新文件名传入同一命令。`node cli.ts --help` 说明了可用参数。报告文件为 output/report.html。JSON 文件保留界面所使用的全部凭据。

## 自己动手构建

```bash
python3 scripts/project_test.py field-notes-map-builder --init my-field-notes-map-builder
python3 scripts/project_test.py field-notes-map-builder --stage 1 --path my-field-notes-map-builder --strict
python3 scripts/project_test.py field-notes-map-builder --all --path my-field-notes-map-builder --strict --report completion.json
```

在你实现第 1 阶段之前，首次运行会失败。初始起始代码提供了全部公开类型、函数签名、CLI 包装器和输入夹具。后续阶段会在同一文件中累加行为。

1. [导入坐标、时间戳与佐证材料](stages/01-import-observations/docs/en.md)
2. [计算距离并解释邻近分组](stages/02-distance-groups/docs/en.md)
3. [在不合并观测记录的前提下审阅分组](stages/03-review-groups/docs/en.md)
4. [导出 GeoJSON 与可移植的地图报告](stages/04-export-geojson/docs/en.md)

## 契约与集成

- `importObservations(value: unknown): Observation[]`
- `distanceMeters(a,b): number; groupNearby(items:Observation[],radiusMeters:number):Groups`
- `reviewGroups(groups:Groups,value?:unknown):{schemaVersion:1;groups;decisions}`
- `exportGeoJSON(items:Observation[],review):{type:string;features:any[]}; renderMap(items,groups,review):string`

阅读各阶段文档以了解精确的输入与返回结构、推演中间值、失败行为以及保留测试用例。从 `main.ts` 导入这些函数即可在其他 TypeScript 程序中复用该工具。HTML 在本地运行，其审阅下载文件可按文档传回 CLI；它绝不会向第三方服务提交数据。

## 验证与范围

```bash
python3 scripts/project_test.py field-notes-map-builder --all --solution --strict
```

距离计算采用球面地球模型与连通分量，适用于数据检查而非精密测绘。地图是一张不含网络瓦片的示意图。照片佐证仅保留链接而不下载文件。GeoJSON 遵循 WGS84 经度在先、纬度在后的顺序（RFC 7946）。

核心实现、夹具和课程正文均为原创。本地参考实现检查不会发放学习者证书。学习者完成情况由完整评分器生成自我申报凭据，而非外部认证。
