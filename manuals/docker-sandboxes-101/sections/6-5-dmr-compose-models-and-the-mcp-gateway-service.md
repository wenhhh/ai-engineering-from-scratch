# DMR、Compose 模型与 docker/mcp-gateway 服务

> 本地模型是暴露在 12434 端口上的免鉴权 OpenAI 兼容端点，Compose 通过两个环境变量将其绑定给服务，而四个同样名为 gateway 的组件必须严格区分。

第 5 部分与本部分的每一次模型调用都在没有 API 密钥、也没有云端账号的情况下完成。所用模型为运行在同一台 Mac 上 Docker Model Runner 中的 `ai/qwen3:4b`。

学完本节后，你可以从宿主机、容器和沙箱内部访问该模型运行器，并将其注入 Compose 服务。

## 12434 端口上的 Docker Model Runner {#s-dmr-compose-models-and-the-mcp-gateway-service-docker-model-runner-on-port-12434}

**Docker Model Runner（DMR）:** Docker 的内置组件，可从 Docker Hub、OCI 镜像仓库或 Hugging Face 拉取模型 {{docs-dmr Docker Model Runner}}，并通过兼容 OpenAI、Anthropic 与 Ollama 的 API 对外提供推理服务 {{docs-dmr DMR REST API}}。自 Desktop 4.71.0 起，Docker Model Runner 默认关闭，需要在 Settings 中开启 {{docs-desktop 4.71.0}}。`docker desktop enable model-runner --tcp <port>` 可启用宿主机 TCP 监听 {{docs-dmr DMR REST API}}，本次实录使用的端口为 12434。

```listing
title: docker model status --json 报告的运行器状态
source: capture/out/25-model-status.json
lang: json
note: 省略了其余后端条目。
---
{
  "running": true,
  "backends": {
…
    "llama.cpp": "Running: llama.cpp b9879-metal (sha256:<digest>) 72874f5",
…
  },
  "kind": "Docker Desktop",
  "endpoint": "http://model-runner.docker.internal/v1/",
  "endpointHost": "http://localhost/exp/vDD4.40/v1/"
}
```

Model Runner 的 API 本身不设任何身份验证 {{docs-dmr Docker Model Runner}}，任何能连上该端口的客户端都可以拉取、加载并运行模型。具体使用的基础 URL 取决于调用方所在位置，[图](#fig-6-5) 梳理了本手册实际遇到的五种路径：

| 调用方 | 基础 URL | 实测依据 |
|---|---|---|
| 宿主机上的进程 | `http://localhost:12434` | [实录](manuals/docker-sandboxes-101/capture/out/25-models.json) |
| Docker Desktop 中的容器 | `http://model-runner.docker.internal` | [实录](manuals/docker-sandboxes-101/capture/out/26-compose-up.txt) |
| Docker Engine 中的容器 | `http://172.17.0.1:12434` | {{docs-dmr DMR REST API}}，未实录 |
| 宿主机上经由 Docker socket 的进程 | `http://localhost/exp/vDD4.40` | [实录](manuals/docker-sandboxes-101/capture/out/25-model-status.json)，`endpointHost` |
| 沙箱内的 `docker-agent`（经由代理） | `http://host.docker.internal:12434` | [实录](manuals/docker-sandboxes-101/capture/out/27-inside-run.txt) |

基础 URL 之后是路径前缀与完整端点。OpenAI 兼容路径位于 `/engines/v1/` 下，`/engines/llama.cpp/v1/` 则显式指定后端引擎 {{docs-dmr DMR REST API}}。Anthropic 文档表格写的是 `/anthropic/v1/messages`，而其示例却调用 `/v1/messages`（[冲突 C79](#s-ref-sources-and-the-conflicts-register)）；本次实录未测试这两条路径。Ollama 客户端使用 `/api/`。实录还遇到过 `status` 在 `endpoint` 字段中报告的 `/v1/` 根路径。

```figure
id: fig-6-5
kind: structure
title: 指向同一个 Docker Model Runner 的五种基础 URL
claim: 五类调用方通过五种基础 URL 访问同一个运行器，而它们之后的每一条路径都对任何能连上该端口的客户端开放。
caption: 请逐行从左向右阅读，从调用方连向运行器。虚线框表示的调用方源自官方文档，未在本手册实录中运行；右侧各路径可接在任意基础 URL 之后。来自 capture/out/25-model-status.json、25-models.json、26-compose-up.txt、capture/fixtures/agents/files-sandbox.yaml 与 research/sources/docs-model-runner.md。
```

正如 [docker-agent run、new 与 doctor](#s-docker-agent-run-new-and-doctor) 所述，8B 标签 `ai/qwen3:latest` 在录制机上拉取失败（[实录输出](manuals/docker-sandboxes-101/capture/out/25-model-pull-latest.txt)）。在本地仅拉取了 4B 标签的情况下，`doctor` 将 `auto` 解析为 `dmr/docker.io/ai/qwen3:4b`（[实录输出](manuals/docker-sandboxes-101/capture/out/25-doctor.txt)）。默认情况下，Model Runner 会在模型空闲几分钟后自动卸载 {{docs-agent Docker Model Runner}}，可通过 `provider_opts.keep_alive` 调整该时长；`provider_opts.context_size` 则通过运行器的 `_configure` 端点设置上下文窗口大小 {{docs-agent Docker Model Runner}}。由于实录未运行 `docker model configure`，[冲突 C77](#s-ref-sources-and-the-conflicts-register) 保持未决状态。

智能体文件也可以在 `providers:` 块中直接指定运行器。`fixtures/agents/dmr.yaml` 设置了 `base_url: http://localhost:12434/engines/llama.cpp/v1`，运行时返回了 `Hello`（[实录输出](manuals/docker-sandboxes-101/capture/out/25-run-dmr.txt)）。显式填写 `base_url` 会绕过 `--record` 代理，因此该次运行在每次实录时都会实时调用模型（[实录说明](manuals/docker-sandboxes-101/capture/README.md)）。

## Compose 模型 {#s-dmr-compose-models-and-the-mcp-gateway-service-compose-models}

```listing
title: 实录使用的 Compose 文件
source: capture/fixtures/compose/compose.yaml
lang: yaml
note: 省略了 printer 服务的 command。
---
name: m101

models:
  llm:
    model: ai/qwen3:4b

services:
  mcp-gateway:
    image: docker/mcp-gateway
    use_api_socket: true
    command: ["--transport=streaming", "--port=8811"]

  printer:
    image: alpine:3.22
    depends_on: [mcp-gateway]
    models:
      llm:
        endpoint_var: LLM_URL
        model_var: LLM_MODEL
…
```

**models:** Compose 顶层元素，用于声明一个供服务按名称绑定的模型。简写语法会从模型名 `llm` 派生出 `LLM_URL` 和 `LLM_MODEL`，而 `endpoint_var` 与 `model_var` 可显式指定变量名。该特性需要 Compose v2.38 及以上版本（[来源记录](manuals/docker-sandboxes-101/research/sources/docs-compose-models.md)）。执行 `docker compose up` 时，系统先拉取并配置模型，再启动容器：

```listing
title: 模型准备步骤与 printer 容器内观测到的输出
source: capture/out/26-compose-up.txt
lang: text
note: 省略了容器启动步骤、网关日志与退出输出行。
---
 llm Pulling
 llm Pulled
 llm Configuring
 llm Configured
…
printer-1 | LLM_MODEL=ai/qwen3:4b
printer-1 | LLM_URL=http://model-runner.docker.internal/v1/
printer-1 | {"object":"list","data":[{"id":"docker.io/ai/qwen3:4b","object":"model","created":0,"owned_by":"docker","dmr":{}}]}
printer-1 | wget: server returned error: HTTP/1.1 401 Unauthorized
```

Compose 注入的是 `/v1/` 根路径，而此前依据 model-runner 源码制定的计划预期的是 `/engines/v1/`。即便如此，在容器内部请求 `GET ${LLM_URL}models` 依然正常返回。此外，Compose 无法启动沙箱（[冲突 C96](#s-ref-sources-and-the-conflicts-register)），实录也未测试在沙箱内部私有引擎上使用 `models:`（[冲突 C95](#s-ref-sources-and-the-conflicts-register)）。

## docker/mcp-gateway 服务 {#s-dmr-compose-models-and-the-mcp-gateway-service-the-docker-mcp-gateway-service}

`mcp-gateway` 服务会挂载宿主机 Docker API socket 来运行开源的 MCP 网关，从而能够以容器形式按需拉起各 MCP 服务器。在实录中，由于未找到配置文件或已配置的服务器，它列出了 0 个外部工具，仅附带自身的管理工具（如 `mcp-find` 和 `mcp-add`）。它打印出了 `Gateway URL: http://localhost:8811/mcp` 及一个 Bearer 令牌，而 `printer` 服务在未携带该令牌时发起的请求收到了 401 响应（[实录输出](manuals/docker-sandboxes-101/capture/out/26-compose-up.txt)）。[图](#fig-6-6) 绘制了整个组件栈。

```figure
id: fig-6-6
kind: flow
title: 实录中同时包含模型与网关的 compose.yaml
claim: Compose 先拉取模型并将两个环境变量注入 printer，随后以 API socket 运行网关，后者会拒绝未携带 Bearer 令牌的请求。
caption: 请从左上角的 models 元素开始阅读。实线深色箭头表示正常调用，虚线玫红色箭头表示被拒绝的请求。来自 capture/fixtures/compose/compose.yaml 以及 capture/out/26-compose-config.txt 和 26-compose-up.txt。
```

## 四个名为 gateway 的组件 {#s-dmr-compose-models-and-the-mcp-gateway-service-four-things-named-gateway}

| 本手册使用的名称 | 它是什么 | 实录中的访问地址 |
|---|---|---|
| models gateway | 由 `--models-gateway` 或 `DOCKER_AGENT_MODELS_GATEWAY` 指定的地址，用于将所有提供商流量统一发往同一个模型网关 URL {{docs-agent A2A Protocol}} | `http://localhost:12434/engines`，配合 `dmr` 使用 `--record` 时必须传入（[实录说明](manuals/docker-sandboxes-101/capture/README.md)） |
| sbx MCP gateway | 由 `sbx mcp` 为每个沙箱在宿主机侧单独建立的网关，独立于 MCP Toolkit {{docs-sbx MCP gateway}} | 在微虚拟机内部为 `http://mcp-gateway.docker.internal/mcp` |
| MCP gateway service | `docker mcp gateway run` 或 `docker/mcp-gateway` 镜像，实录宿主机版本为 mcp v0.44.1 | 在服务内暴露为 `http://localhost:8811/mcp` |
| hosted MCP gateway | Docker AI Governance 提供的托管网关，“仅限受邀使用的功能” {{docs-mcp MCP Gateway}} | 未实录 |

Toolkit 网关会在独立容器中运行每一个 MCP 服务器。每个 MCP 工具容器默认分配 2 GB 内存上限 {{docs-mcp MCP Toolkit}} 与 1 颗 CPU。带有 `ref: docker:<name>` 的 docker-agent 工具集走的就是这条路径，在 MCP Gateway 背后以 Docker 容器形态运行 MCP 服务器 {{docs-agent MCP Tool}}。关于 sbx MCP gateway 详见 [sbx mcp add、sbx mcp load 与 --static-mcp](#s-sbx-mcp-add-load-and-static-mcp)，而该架构模式可延伸阅读 [MCP 网关与注册表课程](phases/13-tools-and-protocols/17-mcp-gateways-and-registries)。

```takeaways
- 在宿主机上运行的智能体调用 `dmr` 之前，先为 Docker Model Runner 开启宿主机 TCP 监听。
- 切勿将 12434 端口暴露到不可信网络，因为运行器本身不校验任何凭据。
- 在服务内部始终直接读取注入的 `LLM_URL`，不要手写拼接路径。
- 沟通时务必指明是哪一个网关：models gateway、sbx MCP gateway、MCP gateway service 还是 hosted MCP gateway。
```

Sources: docs-dmr Docker Model Runner, DMR REST API, Get started (research/sources/docs-model-runner.md); docs-desktop 4.71.0 (research/sources/docs-desktop-release-notes.md); docs-agent Docker Model Runner, A2A Protocol, MCP Tool (research/sources/docs-docker-agent.md); docs-mcp MCP Gateway, MCP Toolkit (research/sources/docs-mcp.md); docs-sbx MCP gateway (research/sources/docs-sandboxes.md); research/sources/docs-compose-models.md; research/sources/mcp-gateway-README.md; research/conflicts-register.md 第 C77、C79、C82、C84、C88、C91、C94、C95、C96 条; research/plan.md 第 6 部分; capture/README.md; capture/fixtures/agents/dmr.yaml, files-sandbox.yaml; capture/fixtures/compose/compose.yaml; capture/out/25-model-status.json, 25-models.json, 25-model-ls.txt, 25-model-pull-latest.txt, 25-doctor.txt, 25-run-dmr.txt, 26-compose-config.txt, 26-compose-up.txt, 26-compose-down.txt, 27-inside-run.txt, 11-static-inside.txt
