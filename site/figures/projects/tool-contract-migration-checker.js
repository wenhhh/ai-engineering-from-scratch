(function () {
  "use strict";

  const sampleCalls = [
    { id: "call_001", query: "laptop stand", category: "electronics", limit: 15 },
    { id: "call_002", query: "cotton crewneck", category: "apparel", limit: 5, client_tag: "summer_sale" },
    { id: "call_003", query: "dining table", category: "home", limit: 2 },
    { id: "call_004", query: "distributed systems in rust", limit: 85 },
    { id: "call_005", query: "", limit: 10 }
  ];

  const controls = [
    {
      key: "addRequiredApiKey",
      label: "添加必填参数 'api_key'",
      type: "checkbox",
      value: true
    },
    {
      key: "removeHomeCategory",
      label: "从 category 枚举中移除 'home'",
      type: "checkbox",
      value: true
    },
    {
      key: "narrowLimitMax",
      label: "允许的最大 'limit' 值",
      type: "range",
      value: 50,
      min: 10,
      max: 100,
      step: 10
    },
    {
      key: "closeSchema",
      label: "拒绝未声明的属性（additionalProperties: false）",
      type: "checkbox",
      value: true
    },
    {
      key: "strictGate",
      label: "启用严格 CI 兼容性门禁",
      type: "checkbox",
      value: true
    }
  ];

  const calculate = function (v) {
    const breakingRules = [];
    if (v.addRequiredApiKey) breakingRules.push("新增必填参数 'api_key'");
    if (v.removeHomeCategory) breakingRules.push("从枚举中移除了 category 'home'");
    if (v.narrowLimitMax < 100) breakingRules.push("最大 limit 收窄至 " + v.narrowLimitMax);
    if (v.closeSchema) breakingRules.push("拒绝额外属性");

    const counts = { preserved: 0, broken: 0, alreadyInvalid: 0 };
    const rows = sampleCalls.map(function (call) {
      if (!call.query) {
        counts.alreadyInvalid += 1;
        return [call.id, "原本已无效", "query 长度小于 minLength 1"];
      }
      const reasons = [];
      if (v.addRequiredApiKey && !call.api_key) reasons.push("缺少必填项 'api_key'");
      if (v.removeHomeCategory && call.category === "home") reasons.push("category 'home' 不在枚举中");
      if (call.limit > v.narrowLimitMax) reasons.push("limit " + call.limit + " > " + v.narrowLimitMax);
      if (v.closeSchema && call.client_tag) reasons.push("出现未预期属性 'client_tag'");
      if (reasons.length) {
        counts.broken += 1;
        return [call.id, "被破坏", reasons.join("；")];
      }
      counts.preserved += 1;
      return [call.id, "保持兼容", "在两个契约下均有效"];
    });

    const validOld = counts.preserved + counts.broken;
    const compatible = breakingRules.length === 0 && counts.broken === 0;
    let gateStatus = "已禁用";
    let gateDetail = "不启用 --strict 时，无论报告结果如何，CLI 均以 0 退出。";
    if (v.strictGate) {
      gateStatus = compatible ? "通过" : "失败";
      gateDetail = compatible ? "严格门禁通过，退出码为 0。" : "严格门禁失败，退出码为 1。";
    }

    const summaryText = compatible
      ? "在旧契约下有效的全部 " + validOld + " 次调用仍然通过。"
      : "在旧契约下有效的 " + validOld + " 次调用中，有 " + counts.broken + " 次因 " + breakingRules.length + " 项破坏性变更而失败。另有 " + counts.alreadyInvalid + " 条历史调用原本就无效，不计入被破坏的回放结果。";

    return {
      summary: summaryText + " " + gateDetail,
      metrics: [
        { label: "已保存调用数", value: sampleCalls.length },
        { label: "保持兼容", value: counts.preserved },
        { label: "被破坏", value: counts.broken },
        { label: "原本已无效", value: counts.alreadyInvalid },
        { label: "CI 门禁", value: gateStatus }
      ],
      bars: [
        { label: "保持兼容", value: counts.preserved, max: sampleCalls.length },
        { label: "被破坏", value: counts.broken, max: sampleCalls.length },
        { label: "原本已无效", value: counts.alreadyInvalid, max: sampleCalls.length }
      ],
      columns: ["调用", "结果", "原因"],
      rows: rows
    };
  };

  const steps1 = [
    { label: "输入契约", detail: "load_contract, validate_call" },
    { label: "校验契约与调用", detail: "解析模式字典，并确保已保存的调用符合基础规范。" },
    { label: "观察结果", detail: "在对比差异前先拒绝格式错误的模式和无效的历史载荷。" }
  ];

  const steps2 = [
    { label: "契约对比", detail: "classify_changes" },
    { label: "变更分类", detail: "区分破坏性变更（如新增必填项、收窄类型/枚举）与向后兼容扩展。" },
    { label: "观察结果", detail: "输出带有严重级别和受影响属性路径的结构化变更分类。" }
  ];

  const steps3 = [
    { label: "生成式测试", detail: "generate_counterexamples, replay_calls" },
    { label: "合成反例", detail: "生成满足旧契约但无法通过新契约的最小载荷，并回放已保存的调用。" },
    { label: "观察结果", detail: "获得具体的破坏性测试夹具以及精确的历史调用失败率。" }
  ];

  const steps4 = [
    { label: "CI 门禁与导出", detail: "build_report, export_fixtures, cli" },
    { label: "生成 CI 报告", detail: "输出机器可读的 JSON 迁移报告，并根据兼容性以状态码 0 或 1 退出。" },
    { label: "观察结果", detail: "防止破坏性的模式迁移在缺少显式迁移适配器的情况下直接上线。" }
  ];

  window.AIFSProjectFigures.register("pj-tool-contract-migration-checker-1", {
    title: "加载带版本的工具契约与已保存调用",
    steps: steps1,
    caption: "在对比差异前先校验契约和历史调用。",
    lab: { controls, calculate }
  });

  window.AIFSProjectFigures.register("pj-tool-contract-migration-checker-2", {
    title: "对受支持的模式变更进行分类",
    steps: steps2,
    caption: "区分破坏性模式修改与兼容性模式修改。",
    lab: { controls, calculate }
  });

  window.AIFSProjectFigures.register("pj-tool-contract-migration-checker-3", {
    title: "生成并回放破坏调用的反例",
    steps: steps3,
    caption: "合成反例并回放历史追踪记录。",
    lab: { controls, calculate }
  });

  window.AIFSProjectFigures.register("pj-tool-contract-migration-checker-4", {
    title: "导出迁移测试夹具与兼容性门禁",
    steps: steps4,
    caption: "在 CI 流水线中自动化执行迁移检查。",
    lab: { controls, calculate }
  });
})();
