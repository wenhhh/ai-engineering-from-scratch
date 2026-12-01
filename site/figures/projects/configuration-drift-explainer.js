(function () {
  "use strict";
  window.AIFSProjectFigures.register("pj-configuration-drift-explainer-1", {
    title: "标量校验",
    steps: [
      {
        label: "输入",
        detail: "嵌套值需要显式的合并契约。",
      },
      {
        label: "计算",
        detail: "修改任意输入以查看计算结果。",
      },
    ],
    caption: "嵌套值需要显式的合并契约。",
    lab: {
      controls: [
        { key: "value", label: "JSON 标量", type: "text", value: "30" },
      ],
      calculate(v) {
        const x = JSON.parse(v.value);
        const ok =
          x === null || ["string", "number", "boolean"].includes(typeof x);
        return {
          summary: ok ? "已接受标量" : "已拒绝嵌套值",
          metrics: [{ label: "是否接受", value: ok }],
          columns: ["值", "类型"],
          rows: [[JSON.stringify(x), x === null ? "null" : typeof x]],
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-configuration-drift-explainer-2", {
    title: "层级优先级",
    steps: [
      {
        label: "输入",
        detail: "后加载层覆盖先前值，同时保留变更历史。",
      },
      {
        label: "计算",
        detail: "修改任意输入以查看计算结果。",
      },
    ],
    caption: "后加载层覆盖先前值，同时保留变更历史。",
    lab: {
      controls: [
        {
          key: "base",
          label: "默认超时",
          type: "range",
          value: 30,
          min: 0,
          max: 60,
          step: 1,
        },
        {
          key: "override",
          label: "覆盖超时",
          type: "range",
          value: 5,
          min: 0,
          max: 60,
          step: 1,
        },
      ],
      calculate(v) {
        return {
          summary: "生效超时：" + v.override,
          metrics: [{ label: "被覆盖的超时", value: v.base }],
          columns: ["来源", "值"],
          rows: [
            ["defaults.json", v.base],
            ["env:TIMEOUT", v.override],
          ],
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-configuration-drift-explainer-3", {
    title: "观测到的配置漂移",
    steps: [
      {
        label: "输入",
        detail: "缺失值与显式值具有不同含义。",
      },
      {
        label: "计算",
        detail: "修改任意输入以查看计算结果。",
      },
    ],
    caption: "缺失值与显式值具有不同含义。",
    lab: {
      controls: [
        {
          key: "expected",
          label: "预期超时",
          type: "range",
          value: 5,
          min: 0,
          max: 60,
          step: 1,
        },
        {
          key: "actual",
          label: "实测超时",
          type: "range",
          value: 30,
          min: 0,
          max: 60,
          step: 1,
        },
      ],
      calculate(v) {
        return {
          summary: v.expected === v.actual ? "一致" : "已变更",
          metrics: [{ label: "差值", value: v.actual - v.expected }],
          bars: [
            { label: "预期", value: v.expected, max: 60 },
            { label: "实测", value: v.actual, max: 60 },
          ],
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-configuration-drift-explainer-4", {
    title: "脱敏导出",
    steps: [
      {
        label: "输入",
        detail: "分类判定发生在展示脱敏之前。",
      },
      {
        label: "计算",
        detail: "修改任意输入以查看计算结果。",
      },
    ],
    caption: "分类判定发生在展示脱敏之前。",
    lab: {
      controls: [
        { key: "key", label: "键名", type: "text", value: "api_token" },
        { key: "old", label: "预期值", type: "text", value: "before" },
        { key: "now", label: "实测值", type: "text", value: "after" },
      ],
      calculate(v) {
        const hide = /(password|secret|token|api[_-]?key|credential)/i.test(
          v.key,
        );
        return {
          summary: v.old === v.now ? "一致" : "已变更",
          metrics: [{ label: "已脱敏", value: hide }],
          columns: ["键名", "预期值", "实测值"],
          rows: [
            [v.key, hide ? "[REDACTED]" : v.old, hide ? "[REDACTED]" : v.now],
          ],
        };
      },
    },
  });
})();
