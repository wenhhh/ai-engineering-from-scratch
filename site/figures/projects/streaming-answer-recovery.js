(function () {
  "use strict";
  window.AIFSProjectFigures.register("pj-streaming-answer-recovery-1", {
    title: "UTF-8 帧边界",
    steps: [
      {
        label: "输入",
        detail: "一个完整的事件需要空行分隔符。",
      },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "一个完整的事件需要空行分隔符。",
    lab: {
      controls: [
        {
          key: "data",
          label: "SSE 文本",
          type: "text",
          value: "id: 1\ndata: Caf\u00e9\n\n",
        },
      ],
      calculate(v) {
        const n = v.data.split(/\r?\n\r?\n/).length - 1;
        return {
          summary: n + " 个完整事件分隔符",
          metrics: [
            {
              label: "UTF-8 字节数",
              value: new TextEncoder().encode(v.data).length,
            },
            { label: "字符数", value: v.data.length },
          ],
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-streaming-answer-recovery-2", {
    title: "稳定事件标识",
    steps: [
      {
        label: "输入",
        detail: "重复到达的相同事件不会追加两次。",
      },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "重复到达的相同事件不会追加两次。",
    lab: {
      controls: [
        { key: "ids", label: "已投递的 ID 列表", type: "text", value: "1,2,2,3" },
      ],
      calculate(v) {
        const ids = v.ids
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean),
          unique = [...new Set(ids)];
        return {
          summary: "已接受 " + unique.length + " 个不重复事件",
          metrics: [{ label: "重复数", value: ids.length - unique.length }],
          columns: ["已接受 ID"],
          rows: unique.map((x) => [x]),
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-streaming-answer-recovery-3", {
    title: "断点续传游标",
    steps: [
      {
        label: "输入",
        detail: "重连时从最后一个已接受事件之后继续。",
      },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "重连时从最后一个已接受事件之后继续。",
    lab: {
      controls: [
        {
          key: "last",
          label: "最后一个已接受 ID",
          type: "range",
          value: 1,
          min: 0,
          max: 4,
          step: 1,
        },
      ],
      calculate(v) {
        const ids = [1, 2, 3, 4].filter((x) => x > v.last);
        return {
          summary: ids.length
            ? "从 ID " + ids.join(", ") + " 继续恢复"
            : "没有剩余事件",
          metrics: [{ label: "Last-Event-ID", value: v.last }],
          columns: ["下一个事件"],
          rows: ids.map((x) => [x]),
        };
      },
    },
  });
  window.AIFSProjectFigures.register("pj-streaming-answer-recovery-4", {
    title: "回答状态",
    steps: [
      {
        label: "输入",
        detail: "仅有正文和引用并不能证明回答已完成。",
      },
      {
        label: "计算",
        detail: "修改输入以查看计算结果。",
      },
    ],
    caption: "仅有正文和引用并不能证明回答已完成。",
    lab: {
      controls: [
        {
          key: "accepted",
          label: "已接受事件数",
          type: "range",
          value: 2,
          min: 0,
          max: 4,
          step: 1,
        },
      ],
      calculate(v) {
        const status = v.accepted === 4 ? "已完成（completed）" : "已中断（interrupted）";
        return {
          summary: status,
          metrics: [
            { label: "已有引用", value: v.accepted >= 3 },
            { label: "已有完成事件", value: v.accepted === 4 },
          ],
          columns: ["字段", "值"],
          rows: [
            [
              "text",
              v.accepted >= 2
                ? "Café supports interrupted answers."
                : v.accepted === 1
                  ? "Caf"
                  : "",
            ],
            ["lastID", v.accepted],
          ],
        };
      },
    },
  });
})();
