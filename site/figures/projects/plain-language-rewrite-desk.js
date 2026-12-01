window.AIFSProjectFigures.register("pj-plain-language-rewrite-desk-1", {
  title: "切分正文并记录受保护的术语与事实",
  steps: [
    {
      label: "读取证据",
      detail: "切分段落，同时记录后续修订必须保留的事实。",
    },
    {
      label: "计算",
      detail: "segmentProse(text:string,protectedTerms?:string[]):Paragraph[]",
    },
    {
      label: "检查结果",
      detail: "修改输入并解释由此产生的决策。",
    },
  ],
  caption: "原创可计算教学机制。真实导出产物来自 TypeScript 实现。",
  lab: {
    controls: [
      {
        key: "text",
        label: "受保护的数值事实",
        type: "text",
        value: "A map uses 15% and 2 cm.",
      },
    ],
    calculate(v) {
      const n =
        v.text.match(
          /[-+]?\d+(?:[.,]\d+)*(?:%|\s*(?:km|cm|mm|ms|kg|m|s)\b)?/g,
        ) || [];
      return {
        summary: "将重复出现的数值表达式作为独立证据保留。",
        columns: ["数值表达式"],
        rows: n.map((x) => [x]),
        metrics: [{ label: "已记录事实数", value: n.length }],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-plain-language-rewrite-desk-2", {
  title: "生成更简明的候选段落",
  steps: [
    {
      label: "读取证据",
      detail: "明确展示改写建议的来源，避免把确定性编辑包装成模型推理。",
    },
    {
      label: "计算",
      detail:
        "proposeParagraphs(paragraphs:Paragraph[],recorded?:Record<string,string>):{id,candidate,method}[]",
    },
    {
      label: "检查结果",
      detail: "修改输入并解释由此产生的决策。",
    },
  ],
  caption: "原创可计算教学机制。真实导出产物来自 TypeScript 实现。",
  lab: {
    controls: [
      {
        key: "text",
        label: "原始句子",
        type: "text",
        value: "In order to utilize a map prior to walking.",
      },
    ],
    calculate(v) {
      const out = v.text
        .replace(/\bin order to\b/gi, "to")
        .replace(/\butilize\b/gi, "use")
        .replace(/\bprior to\b/gi, "before");
      return {
        summary: "可见的短语替换，而非模型推断。",
        columns: ["原文", "候选稿"],
        rows: [[v.text, out]],
        metrics: [
          { label: "删减字符数", value: v.text.length - out.length },
        ],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-plain-language-rewrite-desk-3", {
  title: "对比遗漏项、数值与可读性指标",
  steps: [
    {
      label: "读取证据",
      detail: "对比可观测的编辑改动，并暴露对已记录事实的违反。",
    },
    {
      label: "计算",
      detail:
        "measures(text:string):{words,sentences,averageWords,longWords}; compareParagraphs(paragraphs,proposals,definitions?):Comparison[]",
    },
    {
      label: "检查结果",
      detail: "修改输入并解释由此产生的决策。",
    },
  ],
  caption: "原创可计算教学机制。真实导出产物来自 TypeScript 实现。",
  lab: {
    controls: [
      { key: "original", label: "原文百分比", type: "number", value: 15 },
      {
        key: "candidate",
        label: "候选稿百分比",
        type: "number",
        value: 10,
      },
    ],
    calculate(v) {
      return {
        summary:
          v.original === v.candidate
            ? "数值字面量已保留。"
            : "阻止采纳：数值事实发生变化。",
        metrics: [
          { label: "原文", value: v.original + "%" },
          { label: "候选稿", value: v.candidate + "%" },
          { label: "差值", value: v.candidate - v.original },
        ],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-plain-language-rewrite-desk-4", {
  title: "导出已采纳的修订稿与变更记录",
  steps: [
    {
      label: "读取证据",
      detail: "仅应用明确采纳且通过事实校验的建议，其余原文全部保留。",
    },
    {
      label: "计算",
      detail:
        "exportRevisions(comparisons,value?):{markdown,changeRecord,decisions,unresolved}; renderDesk(comparisons,state):string",
    },
    {
      label: "检查结果",
      detail: "修改输入并解释由此产生的决策。",
    },
  ],
  caption: "原创可计算教学机制。真实导出产物来自 TypeScript 实现。",
  lab: {
    controls: [
      {
        key: "decision",
        label: "作者审阅决定",
        type: "select",
        value: "pending",
        options: [
          { value: "pending", label: "待定" },
          { value: "accept", label: "采纳" },
          { value: "reject", label: "拒绝" },
        ],
      },
      {
        key: "issue",
        label: "存在未解决的事实问题",
        type: "checkbox",
        value: false,
      },
    ],
    calculate(v) {
      return {
        summary:
          v.decision === "accept" && v.issue
            ? "拒绝该审阅文件。"
            : "导出" +
              (v.decision === "accept" ? "候选" : "原始") +
              "段落。",
        metrics: [
          {
            label: "未解决审阅项",
            value: v.decision === "pending" ? 1 : 0,
          },
        ],
      };
    },
  },
});
