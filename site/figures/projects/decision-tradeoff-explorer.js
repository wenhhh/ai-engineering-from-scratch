(function () {
  "use strict";
  window.AIFSProjectFigures.register("pj-decision-tradeoff-explorer-1", {
    title: "未知证据",
    steps: [
      { label: "输入", detail: "null 值保持为未知状态。" },
      {
        label: "计算",
        detail: "修改任意输入以查看计算结果。",
      },
    ],
    caption: "null 值保持为未知状态。",
    lab: {
      controls: [
        { key: "value", label: "值 JSON", type: "text", value: "null" },
      ],
      calculate(v) {
        const x = JSON.parse(v.value);
        return {
          summary:
            x === null
              ? "未知：选项不符合条件"
              : Number.isFinite(x)
                ? "实测数值"
                : "无效证据",
          metrics: [{ label: "已知", value: Number.isFinite(x) }],
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-decision-tradeoff-explorer-2", {
    title: "加权得分",
    steps: [
      {
        label: "输入",
        detail: "比较固定的归一化可达性与成本数值。",
      },
      {
        label: "计算",
        detail: "修改任意输入以查看计算结果。",
      },
    ],
    caption: "比较固定的归一化可达性与成本数值。",
    lab: {
      controls: [
        {
          key: "access",
          label: "可达性权重",
          type: "range",
          value: 5,
          min: 0,
          max: 10,
          step: 1,
        },
      ],
      calculate(v) {
        const w = v.access / 10;
        const a = 0.9 * w + 0.2 * (1 - w),
          b = 0.6 * w + 0.8 * (1 - w);
        return {
          summary: a > b ? "开放展区领先" : "学习舱领先",
          metrics: [
            { label: "开放展区得分", value: a.toFixed(3) },
            { label: "学习舱得分", value: b.toFixed(3) },
          ],
          bars: [
            { label: "开放展区", value: a, max: 1 },
            { label: "学习舱", value: b, max: 1 },
          ],
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-decision-tradeoff-explorer-3", {
    title: "偏好交叉点",
    steps: [
      {
        label: "输入",
        detail: "在十一个权重上求解双准则得分。",
      },
      {
        label: "计算",
        detail: "修改任意输入以查看计算结果。",
      },
    ],
    caption: "在十一个权重上求解双准则得分。",
    lab: {
      controls: [
        {
          key: "cost",
          label: "开放展区搭建工时",
          type: "range",
          value: 8,
          min: 0,
          max: 10,
          step: 1,
        },
      ],
      calculate(v) {
        const rows = Array.from({ length: 11 }, (_, i) => {
          const w = i / 10,
            a = 0.9 * w + (1 - v.cost / 10) * (1 - w),
            b = 0.6 * w + 0.8 * (1 - w);
          return [
            w.toFixed(1),
            a.toFixed(2),
            b.toFixed(2),
            a > b ? "开放展区" : "学习舱",
          ];
        });
        return {
          summary: "固定范围敏感性扫描",
          columns: ["可达性权重", "开放展区", "学习舱", "领先者"],
          rows,
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-decision-tradeoff-explorer-4", {
    title: "已选记录",
    steps: [
      {
        label: "输入",
        detail: "审慎选择的结果可能不同于最高得分项。",
      },
      {
        label: "计算",
        detail: "修改任意输入以查看计算结果。",
      },
    ],
    caption: "审慎选择的结果可能不同于最高得分项。",
    lab: {
      controls: [
        {
          key: "chosen",
          label: "已选合规 ID",
          type: "text",
          value: "open",
        },
        {
          key: "access",
          label: "可达性权重",
          type: "range",
          value: 8,
          min: 0,
          max: 10,
          step: 1,
        },
      ],
      calculate(v) {
        const w = v.access / 10,
          a = 0.9 * w + 0.2 * (1 - w),
          b = 0.6 * w + 0.8 * (1 - w),
          winner = a > b ? "open" : "pods";
        return {
          summary: ["open", "pods"].includes(v.chosen)
            ? "版本 1 场景可导出"
            : "已选 ID 无效",
          columns: ["字段", "值"],
          rows: [
            ["已选方案", v.chosen],
            ["最高得分", winner],
            ["可达性权重", w],
          ],
        };
      },
    },
  });
})();
