// 阶段 13，第 19 课：A2A 智能体间通信协议，TypeScript 版本。
//
// 研究智能体通过 A2A 1.0 调用写作智能体：
//   1. 研究智能体获取写作智能体的 Agent Card（智能体名片）
//   2. 发送包含文本（text）与文件（raw）部分的 SendMessage 请求
//   3. 写作智能体任务状态依次转移：TASK_STATE_WORKING -> TASK_STATE_INPUT_REQUIRED
//      -> TASK_STATE_WORKING -> TASK_STATE_COMPLETED
//   4. 研究智能体收到 Artifact（产物）
//
// 仅依赖标准库；用进程内传递代替经 HTTP 发送的 JSON-RPC 请求。
// 线上协议字段名、状态枚举与版本头保持 A2A 1.0.1 原样。
//
// 规范参考：
//   A2A 协议            https://a2a-protocol.org/latest/specification/
//   智能体名片结构       https://a2a-protocol.org/latest/specification/#8-agent-discovery-the-agent-card
//
// 运行：npx tsx code/main.ts

import { randomUUID } from "node:crypto";

const A2A_VERSION = "1.0";

type AgentInterface = { url: string; protocolBinding: string; protocolVersion: string };

type Capabilities = { streaming: boolean; pushNotifications: boolean };

type Skill = {
  id: string;
  name: string;
  description: string;
  tags: string[];
  inputModes: string[];
  outputModes: string[];
};

type AgentCard = {
  name: string;
  description: string;
  version: string;
  supportedInterfaces: AgentInterface[];
  capabilities: Capabilities;
  defaultInputModes: string[];
  defaultOutputModes: string[];
  skills: Skill[];
};

const WRITER_AGENT_CARD: AgentCard = {
  name: "writer-agent",
  description: "根据源材料撰写技术摘要和报告。",
  version: "1.0.0",
  supportedInterfaces: [
    {
      url: "https://writer.example.com/a2a",
      protocolBinding: "JSONRPC",
      protocolVersion: A2A_VERSION,
    },
  ],
  capabilities: { streaming: true, pushNotifications: false },
  defaultInputModes: ["text/plain"],
  defaultOutputModes: ["text/markdown"],
  skills: [
    {
      id: "draft_report",
      name: "撰写报告",
      description: "根据提供的源材料和目标长度生成报告。",
      tags: ["writing", "summarization"],
      inputModes: ["text/plain", "application/pdf", "application/json"],
      outputModes: ["text/markdown"],
    },
  ],
};

type PartMeta = { filename?: string; mediaType?: string };
type TextPart = PartMeta & { text: string };
type RawPart = PartMeta & { raw: string };
type UrlPart = PartMeta & { url: string };
type DataPart = PartMeta & { data: Record<string, unknown> };
type Part = TextPart | RawPart | UrlPart | DataPart;

const PART_CONTENT_FIELDS = ["text", "raw", "url", "data"] as const;

function partContent(part: Part): (typeof PART_CONTENT_FIELDS)[number] {
  const present = PART_CONTENT_FIELDS.filter((name) => name in part);
  if (present.length !== 1) {
    throw new Error(`a Part holds exactly one of text, raw, url, data; got ${present}`);
  }
  return present[0];
}

type Role = "ROLE_USER" | "ROLE_AGENT";

type Message = { messageId: string; role: Role; parts: Part[]; taskId?: string };

type Artifact = { artifactId: string; name: string; parts: Part[] };

type TaskState =
  | "TASK_STATE_SUBMITTED"
  | "TASK_STATE_WORKING"
  | "TASK_STATE_INPUT_REQUIRED"
  | "TASK_STATE_COMPLETED"
  | "TASK_STATE_FAILED"
  | "TASK_STATE_CANCELED";

type Task = {
  id: string;
  contextId: string;
  status: { state: TaskState; message?: Message };
  artifacts: Artifact[];
  history: Message[];
};

type JsonRpcRequest = {
  jsonrpc: "2.0";
  id: number;
  method: string;
  params: { message: Message };
};

type JsonRpcResponse = {
  jsonrpc: "2.0";
  id: number;
  result?: { task: Task };
  error?: { code: number; message: string };
};

const TASK_STORE = new Map<string, Task>();

function newMessage(role: Role, parts: Part[], taskId?: string): Message {
  const message: Message = { messageId: randomUUID(), role, parts };
  if (taskId) message.taskId = taskId;
  return message;
}

function transition(task: Task, state: TaskState, message?: Message): void {
  console.log(`    写作智能体：${task.status.state} -> ${state}`);
  task.status = { state };
  if (message) {
    task.status.message = message;
    task.history.push(message);
  }
}

function finish(task: Task, length: string): void {
  const text =
    `[写作智能体] ${length}的源材料摘要：` +
    `已识别主题、提取要点并撰写结论。`;
  task.artifacts.push({
    artifactId: randomUUID(),
    name: "summary",
    parts: [{ text, mediaType: "text/markdown" }],
  });
  transition(task, "TASK_STATE_COMPLETED");
}

function writerSendMessage(params: { message: Message }): { task: Task } {
  const { message } = params;
  let task: Task;
  if (message.taskId) {
    const existing = TASK_STORE.get(message.taskId);
    if (!existing) throw new Error(`unknown task ${message.taskId}`);
    task = existing;
  } else {
    const id = `task_${randomUUID().replace(/-/g, "").slice(0, 10)}`;
    task = {
      id,
      contextId: randomUUID(),
      status: { state: "TASK_STATE_SUBMITTED" },
      artifacts: [],
      history: [],
    };
    TASK_STORE.set(id, task);
    console.log(`    写作智能体：已创建任务 ${id}`);
  }
  task.history.push(message);
  transition(task, "TASK_STATE_WORKING");

  const data = message.parts.find((p): p is DataPart => partContent(p) === "data");
  if (!data || !("targetLength" in data.data)) {
    transition(
      task,
      "TASK_STATE_INPUT_REQUIRED",
      newMessage("ROLE_AGENT", [{ text: "请在数据部分中提供 targetLength（目标长度）。" }], task.id),
    );
  } else {
    finish(task, String(data.data.targetLength));
  }
  return { task };
}

function writerEndpoint(headers: Record<string, string>, request: JsonRpcRequest): JsonRpcResponse {
  const response: JsonRpcResponse = { jsonrpc: "2.0", id: request.id };
  if (headers["A2A-Version"] !== A2A_VERSION) {
    response.error = { code: -32009, message: "Version not supported" };
  } else if (request.method !== "SendMessage") {
    response.error = { code: -32601, message: "Method not found" };
  } else if (request.params.message.taskId && !TASK_STORE.has(request.params.message.taskId)) {
    response.error = { code: -32001, message: "Task not found" };
  } else {
    response.result = writerSendMessage(request.params);
  }
  return response;
}

function sendMessage(requestId: number, message: Message): Task {
  const request: JsonRpcRequest = {
    jsonrpc: "2.0",
    id: requestId,
    method: "SendMessage",
    params: { message },
  };
  console.log(`  研究智能体：${request.method} (A2A-Version: ${A2A_VERSION})`);
  const response = writerEndpoint({ "A2A-Version": A2A_VERSION }, request);
  if (!response.result) throw new Error(`A2A error ${response.error?.code}`);
  return response.result.task;
}

function researchAgentFlow(): void {
  console.log("=".repeat(72));
  console.log("阶段 13，第 19 课——研究智能体通过 A2A 调用写作智能体（TypeScript 版）");
  console.log("=".repeat(72));

  console.log("\n--- 研究智能体获取写作智能体名片 ---");
  console.log(
    JSON.stringify(
      {
        name: WRITER_AGENT_CARD.name,
        supportedInterfaces: WRITER_AGENT_CARD.supportedInterfaces,
        skills: WRITER_AGENT_CARD.skills,
      },
      null,
      2,
    ),
  );

  const skill = WRITER_AGENT_CARD.skills[0];
  const skillId = skill.id;
  console.log(`\n  研究智能体将调用技能：${skillId}`);

  const fakePdfBytes = Buffer.from("fake-pdf").toString("base64");
  const initialMessage = newMessage("ROLE_USER", [
    { text: "请总结所附论文。" },
    { raw: fakePdfBytes, filename: "paper.pdf", mediaType: "application/pdf" },
  ]);
  let task = sendMessage(1, initialMessage);
  console.log(`  研究智能体：任务状态 = ${task.status.state}`);

  if (task.status.state === "TASK_STATE_INPUT_REQUIRED") {
    console.log("\n--- 研究智能体补齐缺失数据 ---");
    const followup = newMessage(
      "ROLE_USER",
      [{ data: { targetLength: "3 段" }, mediaType: "application/json" }],
      task.id,
    );
    task = sendMessage(2, followup);
    console.log(`  研究智能体：任务状态 = ${task.status.state}`);
  }

  console.log("\n--- 研究智能体读取产物 ---");
  const artifact = task.artifacts[0];
  if (artifact) {
    const firstPart = artifact.parts[0];
    console.log(`  名称      ：${artifact.name}`);
    console.log(`  媒体类型  ：${firstPart.mediaType}`);
    if ("text" in firstPart) {
      console.log(`  内容      ：${firstPart.text}`);
    }
  }

  console.log("\n--- 观察任务生命周期 ---");
  console.log(`  最终状态  ：${task.status.state}`);
  console.log(`  历史消息数：${task.history.length}`);
}

researchAgentFlow();
