(function () {
  "use strict";
  window.AIFSProjectFigures.register("pj-kubernetes-event-storyboard-1", {
    title: "采集延迟",
    steps: [
      {
        label: "输入",
        detail: "事件发生时间与观测时间为不同的时间戳。",
      },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "事件发生时间与观测时间为不同的时间戳。",
    lab: {
      controls: [
        {
          key: "occur",
          label: "最近一次发生分钟",
          type: "range",
          value: 3,
          min: 0,
          max: 10,
          step: 1,
        },
        {
          key: "observe",
          label: "观测分钟",
          type: "range",
          value: 5,
          min: 0,
          max: 10,
          step: 1,
        },
      ],
      calculate(v) {
        return {
          summary:
            v.observe >= v.occur
              ? "采集延迟 " + (v.observe - v.occur) + " 分钟"
              : "时钟顺序异常，需要排查",
          columns: ["时钟", "分钟"],
          rows: [
            ["发生时间", v.occur],
            ["观测时间", v.observe],
          ],
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-kubernetes-event-storyboard-2", {
    title: "系列去重",
    steps: [
      { label: "输入", detail: "同一 UID 的多次快照应取最大计数值。" },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "同一 UID 的多次快照应取最大计数值。",
    lab: {
      controls: [
        {
          key: "a",
          label: "较早快照计数",
          type: "range",
          value: 2,
          min: 0,
          max: 10,
          step: 1,
        },
        {
          key: "b",
          label: "较晚快照计数",
          type: "range",
          value: 4,
          min: 0,
          max: 10,
          step: 1,
        },
        {
          key: "other",
          label: "不同事件计数",
          type: "range",
          value: 1,
          min: 0,
          max: 10,
          step: 1,
        },
      ],
      calculate(v) {
        return {
          summary: "分组后总计 " + (Math.max(v.a, v.b) + v.other),
          metrics: [
            { label: "同 UID 保留计数", value: Math.max(v.a, v.b) },
            { label: "朴素累加重复计数", value: v.a + v.b + v.other },
          ],
          bars: [
            {
              label: "正确总计",
              value: Math.max(v.a, v.b) + v.other,
              max: 20,
            },
          ],
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-kubernetes-event-storyboard-3", {
    title: "UID 匹配",
    steps: [
      { label: "输入", detail: "对象名称不是稳定的对象身份标识。" },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "对象名称不是稳定的对象身份标识。",
    lab: {
      controls: [
        {
          key: "event",
          label: "事件对象 UID",
          type: "text",
          value: "pod-old",
        },
        {
          key: "workload",
          label: "快照 UID",
          type: "text",
          value: "pod-new",
        },
        {
          key: "revision",
          label: "快照修订版本",
          type: "text",
          value: "8",
        },
      ],
      calculate(v) {
        return {
          summary:
            v.event === v.workload
              ? "修订版本 " + v.revision
              : "修订版本未知：UID 不匹配",
          metrics: [{ label: "身份匹配", value: v.event === v.workload }],
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-kubernetes-event-storyboard-4", {
    title: "上下文脱敏",
    steps: [
      {
        label: "输入",
        detail: "只有显式筛选后的子集才会传递给助手。",
      },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "只有显式筛选后的子集才会传递给助手。",
    lab: {
      controls: [
        {
          key: "events",
          label: "原始事件数",
          type: "range",
          value: 5,
          min: 0,
          max: 20,
          step: 1,
        },
        {
          key: "repeated",
          label: "重复快照数",
          type: "range",
          value: 2,
          min: 0,
          max: 20,
          step: 1,
        },
      ],
      calculate(v) {
        const n = Math.max(0, v.events - v.repeated);
        return {
          summary: "分组前共 " + n + " 个独立事件标识",
          metrics: [
            { label: "已导出消息数", value: 0 },
            { label: "已导出 Spec 字段数", value: 0 },
          ],
          bars: [{ label: "保留的标识数", value: n, max: 20 }],
        };
      },
    },
  });
})();
