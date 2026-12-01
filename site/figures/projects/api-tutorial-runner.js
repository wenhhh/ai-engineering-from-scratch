window.AIFSProjectFigures.register("pj-api-tutorial-runner-1", {
  title: "从编写的教程中提取显式请求",
  steps: [
    {
      label: "读取证据",
      detail:
        "识别可执行的教程示例，而无需从任意代码块猜测意图。",
    },
    {
      label: "计算",
      detail: "extractRequests(markdown:string):RequestStep[]",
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
        key: "before",
        label: "请求代码块前的行数",
        type: "range",
        value: 4,
        min: 0,
        max: 20,
        step: 1,
      },
      {
        key: "steps",
        label: "显式请求块数量",
        type: "range",
        value: 3,
        min: 1,
        max: 20,
        step: 1,
      },
    ],
    calculate(v) {
      return {
        summary: "源位置能够精确定位需要修复的示例。",
        metrics: [
          { label: "起始围栏行号", value: v.before + 1 },
          { label: "请求数量", value: v.steps },
        ],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-api-tutorial-runner-2", {
  title: "跨步骤解析类型化变量",
  steps: [
    {
      label: "读取证据",
      detail:
        "显式表达依赖关系并保留捕获的原始数据类型。",
    },
    {
      label: "计算",
      detail:
        "resolveValue(value:unknown,variables:Record<string,string|number|boolean>):unknown; captureVariables(body,declarations,previous?):Record<string,string|number|boolean>",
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
        key: "id",
        label: "捕获的数值型借阅 ID",
        type: "number",
        value: 41,
      },
    ],
    calculate(v) {
      return {
        summary:
          "精确替换保留数值类型；URL 替换则会编码为文本。",
        columns: ["边界", "值"],
        rows: [
          ["JSON 请求体", JSON.stringify({ loan: v.id })],
          ["请求路径", "/loans/" + encodeURIComponent(String(v.id))],
        ],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-api-tutorial-runner-3", {
  title: "针对测试服务运行有界请求",
  steps: [
    {
      label: "读取证据",
      detail:
        "通过本地有界请求或明确授权的请求实际演练真实 HTTP 链路。",
    },
    {
      label: "计算",
      detail:
        "runTutorial(steps:RequestStep[],baseURL:string,options?):Promise<Receipt[]>",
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
        key: "bytes",
        label: "响应字节数",
        type: "range",
        value: 80000,
        min: 0,
        max: 131072,
        step: 1024,
      },
      {
        key: "limit",
        label: "字节上限",
        type: "range",
        value: 65536,
        min: 1024,
        max: 131072,
        step: 1024,
      },
    ],
    calculate(v) {
      return {
        summary:
          v.bytes > v.limit
            ? "中止响应并跳过其余请求。"
            : "响应符合所配置的上限。",
        metrics: [
          { label: "超出预算", value: Math.max(0, v.bytes - v.limit) },
        ],
        bars: [
          { label: "响应", value: v.bytes, max: 131072 },
          { label: "上限", value: v.limit, max: 131072 },
        ],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-api-tutorial-runner-4", {
  title: "导出关联源码的失败结果与修正提案",
  steps: [
    {
      label: "读取证据",
      detail:
        "生成可移植的测试证据，并要求经过审核的修正，而不是静默修改教程。",
    },
    {
      label: "计算",
      detail:
        "exportResults(steps,receipts):{junit,html,corrections}; acceptedCorrections(receipts,value):{id,line,proposal}[]",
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
        key: "failure",
        label: "首个失败步骤",
        type: "range",
        value: 2,
        min: 1,
        max: 3,
        step: 1,
      },
    ],
    calculate(v) {
      return {
        summary: "在首个失败后停止，同时保留源码证据。",
        metrics: [
          { label: "已通过", value: v.failure - 1 },
          { label: "失败", value: 1 },
          { label: "已跳过", value: 3 - v.failure },
        ],
        columns: ["步骤", "状态"],
        rows: [1, 2, 3].map((n) => [
          n,
          n < v.failure ? "通过" : n === v.failure ? "失败" : "跳过",
        ]),
      };
    },
  },
});
