window.AIFSProjectFigures.register("pj-service-ownership-navigator-1", {
  title: "加载服务元数据与归属规则",
  steps: [
    {
      label: "读取证据",
      detail: "合并服务元数据与仓库规则时保留源码位置。",
    },
    {
      label: "计算",
      detail:
        "parseOwnershipRules(text:string,source?:string):Rule[]; loadCatalog(value:unknown):Catalog",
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
        key: "line",
        label: "归属规则",
        type: "text",
        value: "/services/images/ @team/media @team/oncall",
      },
    ],
    calculate(v) {
      const p = v.line.trim().split(/\s+/);
      return {
        summary: "将规则与服务目录（Catalog）归属分开保留。",
        columns: ["路径模式", "负责人"],
        rows: [[p[0], p.slice(1).join(", ")]],
        metrics: [{ label: "负责人数量", value: Math.max(0, p.length - 1) }],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-service-ownership-navigator-2", {
  title: "解析路径并处理冲突的归属证据",
  steps: [
    {
      label: "读取证据",
      detail: "使用确定性的规则优先级解析具体文件，并暴露相互冲突的证据。",
    },
    {
      label: "计算",
      detail:
        "matchesRule(pattern:string,path:string):boolean; resolveOwnership(catalog:Catalog,path:string):Ownership",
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
        key: "specific",
        label: "存在更具体的缓存规则",
        type: "checkbox",
        value: true,
      },
    ],
    calculate(v) {
      return {
        summary: "最后匹配的规则生效；此前的不一致规则仍作为证据保留。",
        columns: ["规则", "负责人", "是否生效"],
        rows: [
          ["/services/", "@platform", "否"],
          ["/services/images/", "@media", v.specific ? "否" : "是"],
          ...(v.specific
            ? [["/services/images/cache/**", "@cache", "是"]]
            : []),
        ],
        metrics: [{ label: "匹配规则数", value: v.specific ? 3 : 2 }],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-service-ownership-navigator-3", {
  title: "检查本地运维手册（Runbook）引用",
  steps: [
    {
      label: "读取证据",
      detail: "检查交接信息是否指向已提供的 Runbook 及可解析的本地引用。",
    },
    {
      label: "计算",
      detail:
        "checkRunbook(catalog:Catalog,service:Service):{path,exists,headings,links,issues}",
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
        key: "linked",
        label: "声明的本地链接数",
        type: "range",
        value: 4,
        min: 0,
        max: 10,
        step: 1,
      },
      {
        key: "available",
        label: "可用的链接文件数",
        type: "range",
        value: 3,
        min: 0,
        max: 10,
        step: 1,
      },
    ],
    calculate(v) {
      return {
        summary: "只有已提供的本地文件才计入已校验的证据。",
        metrics: [
          { label: "已解析", value: Math.min(v.linked, v.available) },
          { label: "缺失", value: Math.max(0, v.linked - v.available) },
        ],
      };
    },
  },
});

window.AIFSProjectFigures.register("pj-service-ownership-navigator-4", {
  title: "导出可检索目录与带引用的交接包",
  steps: [
    {
      label: "读取证据",
      detail: "导出本地交接包，让每项归属结论都附带对应证据。",
    },
    {
      label: "计算",
      detail:
        "handoffPacket(catalog:Catalog,path:string):{schemaVersion:1,ownership,runbook,dependencies}; renderDirectory(catalog,packet):string",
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
        key: "path",
        label: "请求的文件路径",
        type: "text",
        value: "services/images/cache/store.ts",
      },
    ],
    calculate(v) {
      const found =
        v.path === "services/images" || v.path.startsWith("services/images/");
      return {
        summary: found
          ? "包含 images 服务的目录证据。"
          : "未匹配到 images 服务根目录。",
        columns: ["查询字段", "值"],
        rows: [
          ["路径", v.path],
          ["服务", found ? "images" : "未解析"],
          ["证据来源", found ? "catalog.json" : "无"],
        ],
      };
    },
  },
});
