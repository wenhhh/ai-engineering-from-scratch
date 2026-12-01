window.AIFSProjectFigures.register("pj-vocabulary-autocomplete-pad-1", {
  title: "对语料库分词并统计词历史",
  steps: [
    {
      label: "读取证据",
      detail: "统计单词以及一词或两词历史，且不跨越句子边界。",
    },
    {
      label: "计算",
      detail: "tokenize(text: string): string[]; train(corpus: unknown): Model",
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
        label: "语料句子",
        type: "text",
        value: "garden club shares seeds garden club shares tools",
      },
    ],
    calculate(v) {
      const t = v.text.toLowerCase().match(/[a-z]+/g) || [],
        c = {};
      t.forEach((x) => (c[x] = (c[x] || 0) + 1));
      return {
        summary: "重复出现的词元会累加一元语法（unigram）计数证据。",
        columns: ["词元", "计数"],
        rows: Object.entries(c),
        metrics: [
          { label: "词元数", value: t.length },
          { label: "词表大小", value: Object.keys(c).length },
        ],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-vocabulary-autocomplete-pad-2", {
  title: "对前缀与下一词候选进行排序",
  steps: [
    {
      label: "读取证据",
      detail: "按观测到的最长历史上下文对候选项排序，并展示底层计数。",
    },
    {
      label: "计算",
      detail:
        "suggest(model: Model, prefix: string, history?: string[], limit?: number): Suggestion[]",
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
        key: "history",
        label: "匹配的历史长度",
        type: "range",
        value: 2,
        min: 0,
        max: 2,
        step: 1,
      },
      {
        key: "count",
        label: "观测计数",
        type: "range",
        value: 3,
        min: 1,
        max: 20,
        step: 1,
      },
    ],
    calculate(v) {
      return {
        summary: "先按历史长度排序，再按计数排序。",
        metrics: [
          { label: "展示得分", value: v.history * 1000000 + v.count },
          { label: "上下文阶数", value: v.history },
        ],
        columns: ["证据", "值"],
        rows: [
          ["条件计数", v.count],
          ["历史词元数", v.history],
        ],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-vocabulary-autocomplete-pad-3", {
  title: "在输入板中采纳补全建议",
  steps: [
    {
      label: "读取证据",
      detail: "在插入建议词前，先区分未完成的词元与已完成的单词。",
    },
    {
      label: "计算",
      detail:
        "completeText(model: Model, text: string, limit?: number): {prefix:string;history:string[];suggestions:Suggestion[]}; acceptSuggestion(text:string,prefix:string,word:string):string",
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
        label: "当前文本",
        type: "text",
        value: "Garden club sh",
      },
    ],
    calculate(v) {
      const tail = v.text.split(/[.!?\n]/).at(-1),
        t = tail.toLowerCase().match(/[a-z]+/g) || [],
        prefix = /[a-z]$/i.test(tail) ? t.pop() || "" : "";
      return {
        summary: "末尾空白符表示前一个词元已完成。",
        columns: ["字段", "值"],
        rows: [
          ["前缀", prefix],
          ["历史上下文", JSON.stringify(t.slice(-2))],
          [
            "采纳 shares",
            v.text.slice(0, v.text.length - prefix.length) + "shares ",
          ],
        ],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-vocabulary-autocomplete-pad-4", {
  title: "导出学到的模型与编辑器函数",
  steps: [
    {
      label: "读取证据",
      detail: "校验可移植模型，并交付调用同一套建议函数的输入板。",
    },
    {
      label: "计算",
      detail:
        "importModel(value: unknown): Model; renderPad(model: Model, initial?: string): string",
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
        key: "total",
        label: "一元语法总计数",
        type: "range",
        value: 5,
        min: 1,
        max: 20,
        step: 1,
      },
      {
        key: "conditional",
        label: "条件计数",
        type: "range",
        value: 3,
        min: 1,
        max: 20,
        step: 1,
      },
    ],
    calculate(v) {
      return {
        summary:
          v.conditional <= v.total
            ? "计数合法，可以导入。"
            : "拒绝：条件计数超过总计数。",
        metrics: [
          {
            label: "剩余上下文计数",
            value: Math.max(0, v.total - v.conditional),
          },
        ],
      };
    },
  },
});
