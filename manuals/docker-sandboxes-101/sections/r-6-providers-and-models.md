# 提供商与模型参考

> 完整列出 docker-agent 1.149.0 识别的所有提供商 ID、读取的凭据、`provider/model` 引用格式、DMR 端点解析顺序、`auto` 规则以及调优模型的相关键。

`docker-agent doctor` 在实录机器上共打印出 20 个提供商及其凭据环境变量，当时全部显示为 `not set`（[来源记录](manuals/docker-sandboxes-101/research/sources/probes/docker-agent-doctor.txt)）。文档共列出了 31 个 ID，Schema 中 `provider` 字段的描述也列出了内置别名 {{schema ProviderConfig}}。下表取两者的并集，按 doctor 输出顺序优先，随后补充文档其余条目。doctor 打印的是规范 ID（例如 `fireworks-ai`），而旧 ID 仍作为别名被接受（[冲突 C58](#s-ref-sources-and-the-conflicts-register)）。

## 提供商 ID 一览 {#s-ref-providers-and-models-the-provider-ids}

| 提供商 ID | 旧版 ID | 凭据 |
| --- | --- | --- |
| `anthropic` | 无 | `ANTHROPIC_API_KEY`，或 `auth.type: workload_identity_federation` |
| `openai` | 无 | `OPENAI_API_KEY` |
| `chatgpt` | 无 | 无；通过 `docker agent setup` 进行浏览器登录，在列表中显示为 `CHATGPT_OAUTH_TOKEN` |
| `github-copilot` | 无 | `GITHUB_TOKEN` 或 `GH_TOKEN`，需带 `copilot` 权限的 PAT |
| `google` | 无 | `GOOGLE_API_KEY` 或 `GEMINI_API_KEY`；Vertex AI 使用 `GOOGLE_GENAI_USE_VERTEXAI`、`GOOGLE_CLOUD_PROJECT`、`GOOGLE_CLOUD_LOCATION` |
| `mistral` | 无 | `MISTRAL_API_KEY` |
| `openrouter` | 无 | `OPENROUTER_API_KEY` |
| `baseten` | 无 | `BASETEN_API_KEY` |
| `ovhcloud` | 无 | `OVH_AI_ENDPOINTS_ACCESS_TOKEN` |
| `groq` | 无 | `GROQ_API_KEY` |
| `fireworks-ai` | `fireworks` | `FIREWORKS_API_KEY` |
| `deepseek` | 无 | `DEEPSEEK_API_KEY` |
| `cerebras` | 无 | `CEREBRAS_API_KEY` |
| `togetherai` | `together` | `TOGETHER_API_KEY` |
| `huggingface` | 无 | `HF_TOKEN` |
| `moonshotai` | `moonshot` | `MOONSHOT_API_KEY` |
| `vercel` | 无 | `AI_GATEWAY_API_KEY` |
| `amazon-bedrock` | 无 | `AWS_BEARER_TOKEN_BEDROCK`，或 AWS 凭据链（doctor 将其计为另外三个环境变量） |
| `opencode` | `opencode-zen` | `OPENCODE_API_KEY` |
| `opencode-go` | 无 | `OPENCODE_API_KEY` |
| `dmr` | 无 | 无；本地 Docker Model Runner |
| `ollama` | 无 | 无；可选 `base_url` |
| `xai` | 无 | `XAI_API_KEY` |
| `nebius` | 无 | `NEBIUS_API_KEY` |
| `nvidia` | 无 | `NVIDIA_API_KEY` |
| `minimax` | 无 | `MINIMAX_API_KEY` |
| `cloudflare-workers-ai` | 无 | `CLOUDFLARE_API_TOKEN` 与 `CLOUDFLARE_ACCOUNT_ID` |
| `cloudflare-ai-gateway` | 无 | `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID` 与 `CLOUDFLARE_GATEWAY_ID` |
| `requesty` | 无 | `REQUESTY_API_KEY` |
| `azure` | 无 | `AZURE_API_KEY` 与一个 `base_url` |
| `providers` 下的自定义名称 | 无 | `token_key` 指定的环境变量 |

doctor 列出了 11 个文档表格未计入提供商的 ID，而文档列出了 10 个 doctor 未打印的 ID。此外，凭据还可以来自 `~/.config/cagent/.env`、用户配置中的 `credential_helper` 命令、Docker Desktop，或 1Password 的 `op://` 引用 {{docs-agent Secrets}}。

## 模型引用格式 {#s-ref-providers-and-models-the-model-reference}

| 格式 | 示例 | 含义 | 来源 |
|---|---|---|---|
| `provider/model` | `dmr/ai/qwen3`、`anthropic/claude-sonnet-4-5` | 直接指定已知提供商上的内联模型 | {{docs-agent Models}} |
| `models` 中的名称 | `model: local` | 带有独立配置键的具名模型 | {{docs-agent Models}} |
| `name/model` | `my_gateway/gpt-4o` | 在 `providers` 下自定义提供商上的模型 | {{docs-agent Provider Definitions}} |
| `a,b` | `anthropic/claude-sonnet-4-5,openai/gpt-5` | 混合模型（alloy）；运行时在同一次对话中交替使用这些模型 | {{docs-agent Models}} |
| `auto` | `model: auto` | 选用首个已配置凭据的云端提供商，否则选用已拉取的 DMR 模型 | {{docs-agent Set up a model}} |
| `first_available: [...]` | 模型引用列表 | 在加载时解析，选用首个已配置凭据的候选项 | {{docs-agent Models}} |
| `--model [agent=]provider/model` | `--model root=dmr/ai/qwen3` | 命令行覆盖选项，可为不同智能体重复指定 | {{help-agent docker-agent run}} |

## auto 解析规则 {#s-ref-providers-and-models-the-auto-rule}

`auto` 会先查找首个已配置凭据的云端提供商，若无则回退到本地已拉取的 Docker Model Runner 模型 {{docs-agent Set up a model}}。在 DMR 侧，若 `model:` 中指定的模型已经拉取则会优先使用该模型；否则选用首个可用的非嵌入模型，而不会主动请求拉取 `ai/qwen3:latest` {{docs-agent Docker Model Runner}}。它绝不会选用定义在 `providers` 下的自定义提供商 {{docs-agent Provider Definitions}}。当未指定任何模型时，可通过 `DOCKER_AGENT_DEFAULT_MODEL` 设置默认模型 {{docs-agent User settings}}。在实录机器上无任何凭据且运行器不可达的情况下，doctor 依然输出了 `auto -> dmr/ai/qwen3:latest` 并报告了一项问题（[来源记录](manuals/docker-sandboxes-101/research/sources/probes/docker-agent-doctor.txt)）。

## DMR 端点解析顺序 {#s-ref-providers-and-models-the-dmr-endpoint}

| 步骤 | 端点 |
| --- | --- |
| 1 | 模型或提供商配置中显式设置的 `base_url` |
| 2 | `docker model` 插件报告的端点；doctor 会通过 Desktop 上下文运行 `docker model status --json` 获取 |
| 3 | 未找到插件时回退到默认的 `http://127.0.0.1:12434/engines/llama.cpp/v1` |
| 在容器内部 | `http://model-runner.docker.internal/engines/v1`，提供商配置中使用 `unload_api: /engines/_unload` |
| 卸载模型（unload） | 将 `base_url` 末尾的 `/v1` 替换为 `_unload`，由内置钩子 `unload` 在 `on_agent_switch` 时调用 |

运行器无需 API 密钥，其 API 也不设认证（[冲突 C84](#s-ref-sources-and-the-conflicts-register)）。文档只提到找不到插件时会使用默认 URL；上表按调研笔记的解读将该默认地址排在 `base_url` 与插件之后作为第三步。

## 模型网关 {#s-ref-providers-and-models-the-models-gateway}

`--models-gateway` 与 `DOCKER_AGENT_MODELS_GATEWAY` 可将模型流量统一路由至同一个地址；而 `bypass_models_gateway: true` 或自定义 `base_url` 会让模型直连各自的提供商 {{docs-agent Model Configuration}}。`docker agent models` 会优先请求网关的 `/v1/models`，若网关未返回可用结果，再转而查询已配置凭据的提供商 {{docs-agent features/cli}}。Docker 网关需要 Docker 令牌：Desktop 会签发一个有效期 15 分钟的令牌；当 Desktop 未提供时，docker-agent 会通过 HTTPS 将 `docker login` 访问令牌交换为一个新令牌 {{docs-agent Secrets}}。交换得到的令牌缓存在缓存目录下，设置 `DOCKER_AGENT_NO_TOKEN_EXCHANGE=1` 可关闭该交换行为，`docker agent debug auth` 可查看当前正在使用的令牌。

## 调优模型的配置键 {#s-ref-providers-and-models-keys-that-tune-a-model}

| 键名 | 适用范围 | 取值说明 | 来源 |
|---|---|---|---|
| `temperature`、`top_p`、`frequency_penalty`、`presence_penalty` | 所有提供商 | 采样参数，随每次请求发送 | {{schema ModelConfig}} |
| `max_tokens` | 所有提供商 | 每次响应的最大输出 token 数（不是上下文窗口大小） | {{schema ModelConfig}} |
| `thinking_budget` | OpenAI | `none`、`minimal`、`low`、`medium`、`high`、`xhigh`、`max`；其中 `xhigh` 需 gpt-5.2 及以上，`none` 与 `max` 需 gpt-5.6 及以上 | {{schema ModelConfig}} |
| `thinking_budget` | Anthropic | 1024 至 32768 之间的整数、`adaptive`、`adaptive/<effort>` 或推理强度级别 | {{schema ModelConfig}} |
| `thinking_budget` | Amazon Bedrock（Claude） | 整数，或 `low`、`medium`、`high` | {{schema ModelConfig}} |
| `thinking_budget` | Gemini 2.5 | 整数，`-1` 表示动态，`0` 表示关闭，最大 24576 | {{schema ModelConfig}} |
| `thinking_budget` | Gemini 3 | `minimal`（仅限 Flash）、`low`、`medium`、`high` | {{schema ModelConfig}} |
| `thinking_budget` | DMR（llama.cpp） | 通过 `_configure` 以 `llamacpp.reasoning-budget` 发送；在 vLLM 上随每次请求发送 `thinking_token_budget`；在 MLX 与 SGLang 上忽略 | {{docs-agent Docker Model Runner}} |
| `task_budget` | Anthropic | 整数或 `{type: tokens, total: N}`，作为 `output_config.task_budget` 发送 | {{schema ModelConfig}} |
| `provider_opts.context_size` | DMR | 通过 `_configure` 设置上下文窗口大小；`max_tokens` 绝非上下文窗口 | {{docs-agent Docker Model Runner}} |
| `provider_opts.runtime_flags`、`raw_runtime_flags` | DMR | 传给推理运行时的参数，可为列表或单个字符串，两者互斥 | {{docs-agent Docker Model Runner}} |
| `provider_opts.keep_alive` | DMR | Go duration 格式；`0` 表示立即卸载，`-1` 表示永不卸载 | {{docs-agent Docker Model Runner}} |
| `provider_opts.mode` | DMR | `completion`、`embedding`、`reranking`、`image-generation` | {{docs-agent Docker Model Runner}} |
| `provider_opts.speculative_draft_model`、`speculative_num_tokens`、`speculative_acceptance_rate` | DMR | 使用草稿模型进行投机解码（speculative decoding） | {{docs-agent Docker Model Runner}} |
| `provider_opts.gpu_memory_utilization`、`hf_overrides` | DMR（vLLM） | 通过 `_configure` 发送的引擎参数 | {{docs-agent Docker Model Runner}} |
| `provider_opts.supports_images`、`supports_pdf` | DMR | 手动声明附件支持类型，因为 DMR 模型不在 models.dev 目录中 | {{schema ModelConfig}} |
| `provider_opts.http_headers` | OpenAI 兼容提供商 | 附带在每次请求上的请求头，例如 Copilot 集成 ID | {{schema ModelConfig}} |
| `fallback.models`、`retries`（`2`）、`cooldown`（`1m`） | 所有提供商 | 主模型失败后按退避策略尝试的备用模型 | {{schema FallbackConfig}} |
| `capabilities`、`output_capabilities`、`cost` | 所有提供商 | 覆盖目录默认值的附件能力、图像输出能力与美元费率 | {{schema ModelConfig}} |
| `title_model`、`compaction_model`、`compaction_threshold`（`0.9`） | 所有提供商 | 用于生成标题与摘要的较轻量模型及触发压缩的阈值 | {{schema ModelConfig}} |
| `providers.<name>` 默认值 | 所有提供商 | `temperature`、`max_tokens`、`thinking_budget`、`task_budget` 以及模型继承的其余默认配置 | {{docs-agent Provider Definitions}} |

文档给出了各提供商的默认推理强度 {{docs-agent Models}}：OpenAI 常驻推理模型为 `medium`，Anthropic 默认关闭，Gemini 2.5 为 `-1`，Gemini 3 则随具体模型而定。

Sources: research/sources/probes/docker-agent-doctor.txt, docker-agent-models-list.txt; research/sources/agent-schema.json（`ModelConfig`、`ProviderConfig`、`FallbackConfig`）; research/sources/docs-docker-agent.md（页面 concepts/models、configuration/models、providers/overview、providers/custom、providers/dmr、getting-started/set-up-a-model、guides/secrets、configuration/user-settings、features/cli）; research/sources/help-docker-agent.md（`run`、`models`、`doctor`）; /Users/rohitghumare/.cache/aiefs-manuals-wip/docker-research/03-stack.md 第 14 条笔记; research/conflicts-register.md 第 C58、C84 条
