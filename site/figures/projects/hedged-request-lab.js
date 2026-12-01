(function () {
  "use strict";
  window.AIFSProjectFigures.register("pj-hedged-request-lab-1", {
    title: "最近秩百分位数",
    steps: [
      {
        label: "输入",
        detail: "小样本会让尾部百分位数变得粗糙。",
      },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "小样本会让尾部百分位数变得粗糙。",
    lab: {
      controls: [
        {
          key: "samples",
          label: "延迟样本（ms）",
          type: "text",
          value: "2,4,10,20,80",
        },
      ],
      calculate(v) {
        const a = v.samples
          .split(",")
          .map(Number)
          .sort((a, b) => a - b);
        if (a.some((x) => !Number.isFinite(x) || x < 0))
          throw Error("样本无效");
        return {
          summary: a.length + " 个样本",
          metrics: [
            { label: "P50（ms）", value: a[Math.ceil(a.length * 0.5) - 1] },
            { label: "P95（ms）", value: a[Math.ceil(a.length * 0.95) - 1] },
          ],
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-hedged-request-lab-2", {
    title: "对冲计时器",
    steps: [
      {
        label: "输入",
        detail: "仅当第一次请求尚未获胜时，才会发起第二次尝试。",
      },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "仅当第一次请求尚未获胜时，才会发起第二次尝试。",
    lab: {
      controls: [
        {
          key: "primary",
          label: "主请求延迟（ms）",
          type: "range",
          value: 80,
          min: 0,
          max: 200,
          step: 1,
        },
        {
          key: "secondary",
          label: "备选请求延迟（ms）",
          type: "range",
          value: 5,
          min: 0,
          max: 200,
          step: 1,
        },
        {
          key: "delay",
          label: "对冲等待延迟（ms）",
          type: "range",
          value: 10,
          min: 0,
          max: 200,
          step: 1,
        },
      ],
      calculate(v) {
        const launched = v.primary > v.delay,
          win = launched
            ? Math.min(v.primary, v.delay + v.secondary)
            : v.primary;
        return {
          summary: "在 " + win + " ms 时获胜",
          metrics: [{ label: "已发起调用次数", value: launched ? 2 : 1 }],
          bars: [
            { label: "基线耗时", value: v.primary, max: 400 },
            { label: "对冲耗时", value: win, max: 400 },
          ],
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-hedged-request-lab-3", {
    title: "取消证据",
    steps: [
      {
        label: "输入",
        detail: "客户端取消与服务端已完成的工作是两件独立的事情。",
      },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "客户端取消与服务端已完成的工作是两件独立的事情。",
    lab: {
      controls: [
        {
          key: "started",
          label: "已启动的服务请求数",
          type: "range",
          value: 2,
          min: 0,
          max: 5,
          step: 1,
        },
        {
          key: "cancelled",
          label: "客户端取消次数",
          type: "range",
          value: 1,
          min: 0,
          max: 5,
          step: 1,
        },
      ],
      calculate(v) {
        const c = Math.min(v.started, v.cancelled);
        return {
          summary: "服务端仍可能完成全部 " + v.started + " 个请求",
          metrics: [
            { label: "观测到的客户端取消次数", value: c },
            { label: "可证实节省的工作量", value: 0 },
          ],
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-hedged-request-lab-4", {
    title: "工作量倍率",
    steps: [
      {
        label: "输入",
        detail: "在比较延迟之前，先统计所有已发起的请求尝试。",
      },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "在比较延迟之前，先统计所有已发起的请求尝试。",
    lab: {
      controls: [
        {
          key: "baseline",
          label: "基线调用次数",
          type: "range",
          value: 3,
          min: 0,
          max: 20,
          step: 1,
        },
        {
          key: "hedged",
          label: "对冲调用次数",
          type: "range",
          value: 6,
          min: 0,
          max: 40,
          step: 1,
        },
      ],
      calculate(v) {
        return {
          summary: v.baseline
            ? "请求工作量为基线的 " + (v.hedged / v.baseline).toFixed(2) + " 倍"
            : "缺少基线分母",
          metrics: [
            { label: "额外请求数", value: v.hedged - v.baseline },
          ],
          bars: [
            { label: "基线", value: v.baseline, max: 40 },
            { label: "对冲", value: v.hedged, max: 40 },
          ],
        };
      },
    },
  });
})();
