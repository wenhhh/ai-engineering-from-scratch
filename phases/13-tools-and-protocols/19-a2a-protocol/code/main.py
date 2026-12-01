"""阶段 13，第 19 课：A2A 智能体间通信协议。

研究智能体通过 A2A 1.0 调用写作智能体：
  1. 研究智能体获取写作智能体的 Agent Card（智能体名片）
  2. 发送包含文本（text）与文件（raw）部分的 SendMessage 请求
  3. 写作智能体任务状态依次转移：TASK_STATE_WORKING -> TASK_STATE_INPUT_REQUIRED
     -> TASK_STATE_WORKING -> TASK_STATE_COMPLETED
  4. 研究智能体收到 Artifact（产物）

仅依赖标准库；用进程内传递代替经 HTTP 发送的 JSON-RPC 请求。
线上协议字段名遵循 A2A 1.0.1（docs/specification.md 与 specification/a2a.proto），保持原样。

运行：python code/main.py
"""

from __future__ import annotations

import base64
import json
import uuid


A2A_VERSION = "1.0"

WRITER_AGENT_CARD = {
    "name": "writer-agent",
    "description": "根据源材料撰写技术摘要和报告。",
    "version": "1.0.0",
    "supportedInterfaces": [
        {
            "url": "https://writer.example.com/a2a",
            "protocolBinding": "JSONRPC",
            "protocolVersion": A2A_VERSION,
        }
    ],
    "capabilities": {"streaming": True, "pushNotifications": False},
    "defaultInputModes": ["text/plain"],
    "defaultOutputModes": ["text/markdown"],
    "skills": [
        {
            "id": "draft_report",
            "name": "撰写报告",
            "description": "根据提供的源材料和目标长度生成报告。",
            "tags": ["writing", "summarization"],
            "inputModes": ["text/plain", "application/pdf", "application/json"],
            "outputModes": ["text/markdown"],
        }
    ],
}

PART_CONTENT_FIELDS = ("text", "raw", "url", "data")


def part_content(part: dict) -> str:
    present = [name for name in PART_CONTENT_FIELDS if name in part]
    if len(present) != 1:
        raise ValueError(f"a Part holds exactly one of text, raw, url, data; got {present}")
    return present[0]


def new_message(role: str, parts: list[dict], task_id: str | None = None) -> dict:
    message = {"messageId": str(uuid.uuid4()), "role": role, "parts": parts}
    if task_id:
        message["taskId"] = task_id
    return message


TASK_STORE: dict[str, dict] = {}


def transition(task: dict, state: str, message: dict | None = None) -> None:
    print(f"    写作智能体：{task['status']['state']} -> {state}")
    task["status"] = {"state": state}
    if message:
        task["status"]["message"] = message
        task["history"].append(message)


def writer_send_message(params: dict) -> dict:
    message = params["message"]
    task_id = message.get("taskId")
    if task_id:
        task = TASK_STORE[task_id]
    else:
        task = {
            "id": f"task_{uuid.uuid4().hex[:10]}",
            "contextId": str(uuid.uuid4()),
            "status": {"state": "TASK_STATE_SUBMITTED"},
            "artifacts": [],
            "history": [],
        }
        TASK_STORE[task["id"]] = task
        print(f"    写作智能体：已创建任务 {task['id']}")
    task["history"].append(message)
    transition(task, "TASK_STATE_WORKING")
    data_payloads = [p["data"] for p in message["parts"] if part_content(p) == "data"]
    if not data_payloads or "targetLength" not in data_payloads[0]:
        transition(task, "TASK_STATE_INPUT_REQUIRED", new_message("ROLE_AGENT", [
            {"text": "请在数据部分中提供 targetLength（目标长度）。"}
        ], task["id"]))
    else:
        finish(task, data_payloads[0]["targetLength"])
    return {"task": task}


def finish(task: dict, length: str) -> None:
    text = f"[写作智能体] {length}的源材料摘要："\
           f"已识别主题、提取要点并撰写结论。"
    task["artifacts"].append({
        "artifactId": str(uuid.uuid4()),
        "name": "summary",
        "parts": [{"text": text, "mediaType": "text/markdown"}],
    })
    transition(task, "TASK_STATE_COMPLETED")


def writer_endpoint(headers: dict, request: dict) -> dict:
    response = {"jsonrpc": "2.0", "id": request["id"]}
    if headers.get("A2A-Version") != A2A_VERSION:
        response["error"] = {"code": -32009, "message": "Version not supported"}
    elif request["method"] != "SendMessage":
        response["error"] = {"code": -32601, "message": "Method not found"}
    elif request["params"]["message"].get("taskId") and \
            request["params"]["message"]["taskId"] not in TASK_STORE:
        response["error"] = {"code": -32001, "message": "Task not found"}
    else:
        response["result"] = writer_send_message(request["params"])
    return response


def send_message(request_id: int, message: dict) -> dict:
    request = {"jsonrpc": "2.0", "id": request_id, "method": "SendMessage",
               "params": {"message": message}}
    print(f"  研究智能体：{request['method']} (A2A-Version: {A2A_VERSION})")
    response = writer_endpoint({"A2A-Version": A2A_VERSION}, request)
    return response["result"]["task"]


def research_agent_flow() -> None:
    print("=" * 72)
    print("阶段 13，第 19 课——研究智能体通过 A2A 调用写作智能体")
    print("=" * 72)

    print("\n--- 研究智能体获取写作智能体名片 ---")
    print(json.dumps({k: WRITER_AGENT_CARD[k] for k in ("name", "supportedInterfaces", "skills")},
                     indent=2, ensure_ascii=False))

    skill = WRITER_AGENT_CARD["skills"][0]
    skill_id = skill["id"]
    print(f"\n  研究智能体将调用技能：{skill_id}")

    msg = new_message("ROLE_USER", [
        {"text": "请总结所附论文。"},
        {"raw": base64.b64encode(b"fake-pdf").decode(), "filename": "paper.pdf",
         "mediaType": "application/pdf"},
    ])
    task = send_message(1, msg)
    print(f"  研究智能体：任务状态 = {task['status']['state']}")

    if task["status"]["state"] == "TASK_STATE_INPUT_REQUIRED":
        print("\n--- 研究智能体补齐缺失数据 ---")
        followup = new_message("ROLE_USER", [
            {"data": {"targetLength": "3 段"}, "mediaType": "application/json"},
        ], task["id"])
        task = send_message(2, followup)
        print(f"  研究智能体：任务状态 = {task['status']['state']}")

    print("\n--- 研究智能体读取产物 ---")
    if task["artifacts"]:
        artifact = task["artifacts"][0]
        print(f"  名称      ：{artifact['name']}")
        print(f"  媒体类型  ：{artifact['parts'][0]['mediaType']}")
        print(f"  内容      ：{artifact['parts'][0]['text']}")

    print("\n--- 观察任务生命周期 ---")
    print(f"  最终状态  ：{task['status']['state']}")
    print(f"  历史消息数：{len(task['history'])}")


if __name__ == "__main__":
    research_agent_flow()
