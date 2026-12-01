window.AIFSProjectFigures.register("pj-field-notes-map-builder-1", {
  title: "导入坐标、时间戳与证据",
  steps: [
    {
      label: "读取证据",
      detail:
        "将每个地点及其原始证据保留为独立观测记录。",
    },
    {
      label: "计算",
      detail: "importObservations(value: unknown): Observation[]",
    },
    {
      label: "检查结果",
      detail: "修改任意输入并解释所得决策。",
    },
  ],
  caption:
    "原创计算教学机制。真实导出产物来自 TypeScript 实现。",
  lab: {
    controls: [
      { key: "lon", label: "经度", type: "number", value: 77.59 },
      { key: "lat", label: "纬度", type: "number", value: 12.97 },
    ],
    calculate(v) {
      const ok = Math.abs(v.lon) <= 180 && Math.abs(v.lat) <= 90;
      return {
        summary: ok
          ? "有效的 WGS84 坐标。"
          : "拒绝超出范围的位置。",
        columns: ["GeoJSON 坐标数组"],
        rows: [[JSON.stringify([v.lon, v.lat])]],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-field-notes-map-builder-2", {
  title: "计算距离并解释邻近分组",
  steps: [
    {
      label: "读取证据",
      detail:
        "使用可复现的距离规则与保留的成对证据对邻近记录分组。",
    },
    {
      label: "计算",
      detail:
        "distanceMeters(a,b): number; groupNearby(items:Observation[],radiusMeters:number):Groups",
    },
    {
      label: "检查结果",
      detail: "修改任意输入并解释所得决策。",
    },
  ],
  caption:
    "原创计算教学机制。真实导出产物来自 TypeScript 实现。",
  lab: {
    controls: [
      {
        key: "delta",
        label: "赤道处经度差（度）",
        type: "range",
        value: 0.001,
        min: 0,
        max: 0.01,
        step: 0.0001,
      },
      {
        key: "radius",
        label: "分组半径（米）",
        type: "range",
        value: 120,
        min: 0,
        max: 1200,
        step: 10,
      },
    ],
    calculate(v) {
      const d = ((6371008.8 * Math.PI) / 180) * v.delta;
      return {
        summary:
          d <= v.radius
            ? "添加邻近边。"
            : "保持这些点彼此断开。",
        metrics: [
          { label: "距离", value: d.toFixed(2) + " m" },
          { label: "半径", value: v.radius + " m" },
        ],
        bars: [
          { label: "距离", value: d, max: 1200 },
          { label: "阈值", value: v.radius, max: 1200 },
        ],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-field-notes-map-builder-3", {
  title: "在不合并观测记录的前提下审阅分组",
  steps: [
    {
      label: "读取证据",
      detail:
        "允许审阅者拆分计算得到的分组，同时不删除任何观测记录。",
    },
    {
      label: "计算",
      detail:
        "reviewGroups(groups:Groups,value?:unknown):{schemaVersion:1;groups;decisions}",
    },
    {
      label: "检查结果",
      detail: "修改任意输入并解释所得决策。",
    },
  ],
  caption:
    "原创计算教学机制。真实导出产物来自 TypeScript 实现。",
  lab: {
    controls: [
      {
        key: "members",
        label: "连通分量成员数",
        type: "range",
        value: 3,
        min: 1,
        max: 10,
        step: 1,
      },
      { key: "split", label: "保持拆分", type: "checkbox", value: true },
    ],
    calculate(v) {
      return {
        summary: "审阅仅修改分组方式，不会删除证据。",
        metrics: [
          { label: "导出的分组数", value: v.split ? v.members : 1 },
          { label: "原始观测记录数", value: v.members },
        ],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-field-notes-map-builder-4", {
  title: "导出 GeoJSON 与可移植地图报告",
  steps: [
    {
      label: "读取证据",
      detail:
        "生成地图交换格式产物以及可审阅的离线地图。",
    },
    {
      label: "计算",
      detail:
        "exportGeoJSON(items:Observation[],review):{type:string;features:any[]}; renderMap(items,groups,review):string",
    },
    {
      label: "检查结果",
      detail: "修改任意输入并解释所得决策。",
    },
  ],
  caption:
    "原创计算教学机制。真实导出产物来自 TypeScript 实现。",
  lab: {
    controls: [
      { key: "lon", label: "经度", type: "number", value: -179.999 },
      {
        key: "origin",
        label: "首个观测点经度",
        type: "number",
        value: 179.999,
      },
    ],
    calculate(v) {
      const x = v.origin + ((v.lon - v.origin + 540) % 360) - 180;
      return {
        summary:
          "在示意视图中围绕首个点展开经度；同时保留原始 GeoJSON 坐标。",
        metrics: [
          { label: "显示经度", value: x.toFixed(3) },
          { label: "导出经度", value: v.lon },
        ],
      };
    },
  },
});
