(function () {
  "use strict";
  window.AIFSProjectFigures.register("pj-signed-webhook-inbox-1", {
    title: "原始字节",
    steps: [
      {
        label: "输入",
        detail: "即使 JSON 语义不变，一个空格也会改变签名输入。",
      },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "即使 JSON 语义不变，一个空格也会改变签名输入。",
    lab: {
      controls: [
        {
          key: "body",
          label: "原始 JSON 正文",
          type: "text",
          value: '{"eventId":"business-42"}',
        },
      ],
      calculate(v) {
        const bytes = new TextEncoder().encode(v.body);
        return {
          summary: bytes.length + " 个精确字节参与签名计算",
          metrics: [
            { label: "追加一个空格后的字节数", value: bytes.length + 1 },
          ],
          columns: ["输入", "字节数"],
          rows: [
            [v.body, bytes.length],
            [v.body + " ", bytes.length + 1],
          ],
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-signed-webhook-inbox-2", {
    title: "时间戳窗口",
    steps: [
      {
        label: "输入",
        detail: "用闭区间限制过旧或超前的签名时间戳。",
      },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "用闭区间限制过旧或超前的签名时间戳。",
    lab: {
      controls: [
        {
          key: "age",
          label: "距签名的秒数",
          type: "range",
          value: 300,
          min: 0,
          max: 600,
          step: 1,
        },
        {
          key: "window",
          label: "允许的时间偏差秒数",
          type: "range",
          value: 300,
          min: 0,
          max: 600,
          step: 1,
        },
      ],
      calculate(v) {
        return {
          summary:
            v.age <= v.window ? "时间戳已接受" : "时间戳已拒绝",
          metrics: [
            {
              label: "超出窗口的秒数",
              value: Math.max(0, v.age - v.window),
            },
          ],
          bars: [
            { label: "经过时间", value: v.age, max: 600 },
            { label: "允许窗口", value: v.window, max: 600 },
          ],
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-signed-webhook-inbox-3", {
    title: "投递标识",
    steps: [
      {
        label: "输入",
        detail: "传输层重试会共用同一 ID 和完全相同的正文。",
      },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "传输层重试会共用同一 ID 和完全相同的正文。",
    lab: {
      controls: [
        {
          key: "first",
          label: "已接受的 ID",
          type: "text",
          value: "delivery-1",
        },
        {
          key: "next",
          label: "新到达的 ID",
          type: "text",
          value: "delivery-1",
        },
        { key: "body", label: "新到达的正文", type: "text", value: "same" },
      ],
      calculate(v) {
        return {
          summary:
            v.next !== v.first
              ? "新的传输投递"
              : v.body === "same"
                ? "重复重试：复用已有记录"
                : "标识冲突：拒绝",
          metrics: [
            { label: "新增存储的投递数", value: v.next !== v.first ? 1 : 0 },
          ],
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-signed-webhook-inbox-4", {
    title: "显式重放",
    steps: [
      {
        label: "输入",
        detail: "一次新的处理运行与一次新的传输投递是不同的概念。",
      },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "一次新的处理运行与一次新的传输投递是不同的概念。",
    lab: {
      controls: [
        {
          key: "runs",
          label: "重放运行 ID 列表",
          type: "text",
          value: "review-1,review-1,review-2",
        },
      ],
      calculate(v) {
        const runs = v.runs
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean),
          unique = [...new Set(runs)];
        return {
          summary: unique.length + " 份处理凭据",
          metrics: [
            {
              label: "复用的重复运行次数",
              value: runs.length - unique.length,
            },
          ],
          columns: ["已存储的运行 ID"],
          rows: unique.map((x) => [x]),
        };
      },
    },
  });
})();
