window.AIFSProjectFigures.register("pj-glossary-hovercard-publisher-1", {
  title: "校验术语、别名与原始定义",
  steps: [
    {
      label: "读取证据",
      detail: "构建具有无歧义短语标识的已审阅词典。",
    },
    { label: "计算", detail: "validateGlossary(value: unknown): Term[]" },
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
        key: "term",
        label: "规范术语",
        type: "text",
        value: "map scale",
      },
      {
        key: "alias",
        label: "提议别名",
        type: "text",
        value: "MAP SCALE",
      },
    ],
    calculate(v) {
      const same = v.term.toLowerCase() === v.alias.toLowerCase();
      return {
        summary: same
          ? "拒绝重复短语。"
          : "两个短语映射到同一个术语标识。",
        metrics: [{ label: "不同短语数", value: same ? 1 : 2 }],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-glossary-hovercard-publisher-2", {
  title: "在符合条件的文本节点中匹配短语",
  steps: [
    {
      label: "读取证据",
      detail: "在每个词边界处定位最长的符合条件短语。",
    },
    {
      label: "计算",
      detail: "matchTerms(text: string, terms: Term[]): Match[]",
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
        key: "text",
        label: "待扫描文本",
        type: "text",
        value: "Map scale then map",
      },
    ],
    calculate(v) {
      const hits = [...v.text.matchAll(/\b(map scale|map)\b/gi)].map((x) => [
        x[0],
        x.index,
        x.index + x[0].length,
      ]);
      return {
        summary: "匹配器中优先匹配最长短语。",
        columns: ["短语", "起始", "结束"],
        rows: hits,
        metrics: [{ label: "匹配数", value: hits.length }],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-glossary-hovercard-publisher-3", {
  title: "在上下文中渲染无障碍定义",
  steps: [
    {
      label: "读取证据",
      detail:
        "在不改动代码或链接的前提下插入可通过键盘操作的定义。",
    },
    {
      label: "计算",
      detail:
        "annotateLesson(html: string, terms: Term[]): {html: string; coverage: Coverage[]}",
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
        key: "paragraph",
        label: "段落出现次数",
        type: "range",
        value: 3,
        min: 0,
        max: 10,
        step: 1,
      },
      {
        key: "code",
        label: "代码出现次数",
        type: "range",
        value: 2,
        min: 0,
        max: 10,
        step: 1,
      },
    ],
    calculate(v) {
      return {
        summary: "code 属于不符合注解条件的祖先元素。",
        metrics: [
          { label: "已注解", value: v.paragraph },
          { label: "已保留原样", value: v.code },
        ],
        bars: [
          { label: "符合条件文本", value: v.paragraph, max: 10 },
          { label: "代码", value: v.code, max: 10 },
        ],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-glossary-hovercard-publisher-4", {
  title: "导出课程与可复用术语表包",
  steps: [
    {
      label: "读取证据",
      detail:
        "将独立课程与生成它所用的精确术语表一同发布。",
    },
    {
      label: "计算",
      detail:
        "publishGlossary(lesson: string, terms: Term[]): {html: string; glossary: Term[]; coverage: Coverage[]}",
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
      { key: "counts", label: "术语计数", type: "text", value: "2,0,1,4,0" },
    ],
    calculate(v) {
      const n = v.counts
        .split(",")
        .map(Number)
        .filter((x) => Number.isInteger(x) && x >= 0);
      return {
        summary: "零计数属于可见的覆盖率证据。",
        metrics: [
          { label: "术语数", value: n.length },
          { label: "已使用", value: n.filter((x) => x > 0).length },
          { label: "注解总数", value: n.reduce((a, b) => a + b, 0) },
        ],
      };
    },
  },
});
