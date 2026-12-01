(function () {
  "use strict";
  window.AIFSProjectFigures.register("pj-log-volume-reduction-lab-1", {
    title: "数字模板化",
    steps: [
      {
        label: "输入",
        detail: "替换连续 ASCII 数字串；保留其余文本。",
      },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "替换连续 ASCII 数字串；保留其余文本。",
    lab: {
      controls: [
        {
          key: "message",
          label: "日志消息",
          type: "text",
          value: "retry request 137 after 50ms",
        },
      ],
      calculate(v) {
        const t = v.message.replace(/[0-9]+/g, "#");
        return {
          summary: t,
          metrics: [{ label: "输入字符数", value: v.message.length }],
          columns: ["原文", "模板"],
          rows: [[v.message, t]],
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-log-volume-reduction-lab-2", {
    title: "分组证据",
    steps: [
      {
        label: "输入",
        detail: "一条罕见日志会打断重复出现的日志模板。",
      },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "一条罕见日志会打断重复出现的日志模板。",
    lab: {
      controls: [
        {
          key: "n",
          label: "重试记录数",
          type: "range",
          value: 199,
          min: 0,
          max: 300,
          step: 1,
        },
        {
          key: "rare",
          label: "磁盘已满记录数",
          type: "range",
          value: 1,
          min: 0,
          max: 5,
          step: 1,
        },
      ],
      calculate(v) {
        return {
          summary:
            v.n +
            v.rare +
            " 条记录，归入 " +
            ((v.n > 0 ? 1 : 0) + (v.rare > 0 ? 1 : 0)) +
            " 个模板",
          metrics: [
            { label: "重试计数", value: v.n },
            { label: "磁盘已满计数", value: v.rare },
          ],
          bars: [
            { label: "重试", value: v.n, max: 305 },
            { label: "磁盘已满", value: v.rare, max: 305 },
          ],
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-log-volume-reduction-lab-3", {
    title: "均匀采样位置",
    steps: [
      {
        label: "输入",
        detail: "当事件的索引不在所选位置内时，该事件就会丢失。",
      },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "当事件的索引不在所选位置内时，该事件就会丢失。",
    lab: {
      controls: [
        {
          key: "budget",
          label: "采样预算",
          type: "range",
          value: 8,
          min: 0,
          max: 20,
          step: 1,
        },
        {
          key: "rare",
          label: "罕见事件索引（从 0 开始）",
          type: "range",
          value: 137,
          min: 0,
          max: 199,
          step: 1,
        },
      ],
      calculate(v) {
        const ids = Array.from({ length: v.budget }, (_, i) =>
          Math.floor((i * 200) / Math.max(1, v.budget)),
        );
        const kept = ids.includes(v.rare);
        return {
          summary: kept
            ? "均匀采样保留了罕见事件"
            : "均匀采样漏掉了罕见事件",
          metrics: [{ label: "按罕见度是否保留", value: v.budget > 0 }],
          columns: ["所选索引"],
          rows: ids.map((x) => [x]),
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-log-volume-reduction-lab-4", {
    title: "罕见模板覆盖率",
    steps: [
      {
        label: "输入",
        detail: "覆盖率统计的是罕见模板数量，而不是词元数。",
      },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "覆盖率统计的是罕见模板数量，而不是词元数。",
    lab: {
      controls: [
        {
          key: "rare",
          label: "罕见模板数",
          type: "range",
          value: 4,
          min: 0,
          max: 10,
          step: 1,
        },
        {
          key: "kept",
          label: "保留的罕见模板数",
          type: "range",
          value: 3,
          min: 0,
          max: 10,
          step: 1,
        },
      ],
      calculate(v) {
        const k = Math.min(v.rare, v.kept),
          cov = v.rare ? k / v.rare : 1;
        return {
          summary: "罕见模板覆盖率为 " + (100 * cov).toFixed(1) + "%",
          metrics: [{ label: "丢失的罕见模板数", value: v.rare - k }],
          bars: [{ label: "已保留", value: k, max: Math.max(1, v.rare) }],
        };
      },
    },
  });
})();
