window.AIFSProjectFigures.register("pj-diagram-reading-companion-1", {
  title: "加载 SVG 并校验声明的节点与边",
  steps: [
    {
      label: "读取证据",
      detail:
        "验证每条编写的解释都指向真实存在的 SVG 元素。",
    },
    {
      label: "计算",
      detail:
        "loadDiagram(svg: string, value: unknown): {svg:string;graph:Graph}",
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
        key: "declared",
        label: "声明的 ID",
        type: "text",
        value: "collect,check,share",
      },
      { key: "svg", label: "SVG 元素 ID", type: "text", value: "collect,check" },
    ],
    calculate(v) {
      const a = v.declared.split(",").map((x) => x.trim()),
        b = v.svg.split(",").map((x) => x.trim()),
        missing = a.filter((x) => !b.includes(x));
      return {
        summary: missing.length
          ? "拒绝缺失的 SVG 元素。"
          : "所有声明的节点均已解析。",
        columns: ["缺失 ID"],
        rows: missing.map((x) => [x]),
        metrics: [{ label: "已解析", value: a.length - missing.length }],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-diagram-reading-companion-2", {
  title: "计算分支、环路与候选阅读顺序",
  steps: [
    {
      label: "读取证据",
      detail:
        "保留分支与环路的可见性，而不是将图展平为误导性的列表。",
    },
    { label: "计算", detail: "analyzeGraph(graph: Graph): Analysis" },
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
        key: "branch",
        label: "包含澄清分支",
        type: "checkbox",
        value: true,
      },
      {
        key: "cycle",
        label: "澄清返回至 check",
        type: "checkbox",
        value: false,
      },
    ],
    calculate(v) {
      return {
        summary:
          v.cycle && v.branch
            ? "回边暴露了澄清环路。"
            : "候选遍历完成且未出现回边。",
        metrics: [
          {
            label: "边数",
            value: 2 + (v.branch ? 1 : 0) + (v.branch && v.cycle ? 1 : 0),
          },
          { label: "分支数", value: v.branch ? 1 : 0 },
          { label: "回边环数", value: v.branch && v.cycle ? 1 : 0 },
        ],
        columns: ["顺序"],
        rows: (v.branch
          ? ["collect", "check", "share", "clarify"]
          : ["collect", "check", "share"]
        ).map((x) => [x]),
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-diagram-reading-companion-3", {
  title: "审阅解释与阅读顺序",
  steps: [
    {
      label: "读取证据",
      detail:
        "应用作者审阅而不丢失原始图关系。",
    },
    {
      label: "计算",
      detail:
        "reviewGraph(graph: Graph, value?: unknown): {schemaVersion:1;graph:Graph;order:string[];reviewed:boolean}",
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
        key: "order",
        label: "审阅后的顺序",
        type: "text",
        value: "collect,check,clarify,share",
      },
    ],
    calculate(v) {
      const ids = v.order.split(",").map((x) => x.trim()),
        known = ["collect", "check", "share", "clarify"],
        ok =
          ids.length === 4 &&
          new Set(ids).size === 4 &&
          ids.every((x) => known.includes(x));
      return {
        summary: ok
          ? "有效排列：接受审阅。"
          : "拒绝缺失、重复或未知的节点。",
        columns: ["步骤", "节点"],
        rows: ids.map((x, i) => [i + 1, x]),
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-diagram-reading-companion-4", {
  title: "导出可导航导览与图数据",
  steps: [
    {
      label: "读取证据",
      detail:
        "将可聚焦节点按钮连接到手绘图形，并导出可复用的审阅。",
    },
    {
      label: "计算",
      detail:
        "renderWalkthrough(svg:string, review:ReturnType<typeof reviewGraph>):string",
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
        key: "index",
        label: "聚焦步骤",
        type: "range",
        value: 2,
        min: 1,
        max: 4,
        step: 1,
      },
    ],
    calculate(v) {
      const order = ["collect", "check", "share", "clarify"];
      return {
        summary: "键盘导航选择一个已声明的 SVG ID。",
        metrics: [
          { label: "所选节点", value: order[v.index - 1] },
          { label: "上一步可用", value: v.index > 1 ? "是" : "否" },
          { label: "下一步可用", value: v.index < 4 ? "是" : "否" },
        ],
      };
    },
  },
});
