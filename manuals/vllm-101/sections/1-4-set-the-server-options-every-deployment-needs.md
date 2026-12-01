# 设置每次部署都需要的基础服务器选项

> 几个核心服务器选项决定了谁能访问服务器、客户端发送什么名称，以及日志里保留哪些信息。

你的第一台服务器已经跑通了，接下来需要让其他程序来调用它。学完本节后，你将能够配置监听地址、模型名称、API 密钥、对话模板与日志策略。

这些选项本身不会改变吞吐速度，因此我们未对其做性能测速。我们在 L4 上用小模型 Qwen3-0.6B 实测验证了监听地址、模型名称、API 密钥、YAML 配置文件以及已移除的日志标志；其余说明均来自 vLLM 0.31.0 文档与源码。

## 指定地址与端口 {#s-set-the-server-options-every-deployment-needs-pick-the-address-and-the-port}

| 选项 | 0.31.0 默认值 | 何时需要设置 |
|---|---|---|
| `--host` | 未设置，默认监听所有网络接口 | 希望只绑定单个接口，例如本地测试时只监听 `127.0.0.1` |
| `--port` | 8000 | 8000 端口已被占用，或要在同一台机器上运行多个服务器 |

默认行为会监听机器上的全部网卡接口，因此局域网或外网中的其他机器也能访问到服务器。如果只是本机测试，请务必加上 `--host 127.0.0.1`。

## 为模型设置稳定名称 {#s-set-the-server-options-every-deployment-needs-give-the-model-a-stable-name}

默认情况下，API 中暴露的模型名称就是传给 `vllm serve` 的路径或名称（例如 `Qwen/Qwen3-8B`），客户端必须一字不差地发送该名称。使用 `--served-model-name` 可以指定对外暴露的别名：

```bash
vllm serve Qwen/Qwen3-8B --served-model-name chat
```

之后客户端只需发送 `"model": "chat"`。这样你在后端切换新权重检查点时，无需修改客户端代码。这个名称同时也会作为监控指标中的 `model_name` 标签；如果你传入多个名称，服务器会对它们一一响应。

## 要求 API 密钥 {#s-set-the-server-options-every-deployment-needs-require-an-api-key}

`--api-key` 会要求请求在 `Authorization` 请求头中携带密钥。你也可以改用 `VLLM_API_KEY` 环境变量来设置，从而避免密钥暴露在进程命令行列表中。

先停止当前占用 8000 端口的服务器，然后在第一个终端里带密钥启动：

```bash
VLLM_API_KEY=change-me vllm serve Qwen/Qwen3-8B --host 127.0.0.1 2>&1 | tee server.log
```

服务器就绪后，在第二个终端里带上密钥发送请求：

```bash
curl http://localhost:8000/v1/models -H "Authorization: Bearer change-me"
```

注意，该密钥仅保护 `/v1`、`/v2`、`/inference` 和 `/cohere` 前缀下的路由；同一端口上的其他路由（例如 `/invocations`、`/metrics` 和 `/health`）依然处于开放状态。我们在 L4 上实测验证过：不带密钥请求 `/v1/models` 会返回 401，而 `/health`、`/metrics` 以及发往 `/invocations` 的对话请求都会返回 200。

因此，仅靠这个密钥并不足以把服务器安全地暴露在公网上。请在前方部署网关，具体做法见[生产环境部署页](#s-run-vllm-in-production)。

## 修复对话模板 {#s-set-the-server-options-every-deployment-needs-fix-the-chat-template}

vLLM 默认使用模型仓库中自带的 chat template 来格式化对话消息。有些模型仓库缺少模板，或模板本身有误，这会导致模型看到的提示词格式错乱，回答质量随之下降。

`--chat-template` 可接收模板文件路径或模板正文字符串；`--default-chat-template-kwargs` 则能为所有请求设置默认模板参数，例如为 Qwen3 传入 `'{"enable_thinking": false}'`。单个请求仍然可以通过自己的 `chat_template_kwargs` 覆盖该默认值。[推理模型部署页](#s-serve-reasoning-models)就用到了这一选项来配置 Qwen3。

## 控制日志保留内容 {#s-set-the-server-options-every-deployment-needs-control-what-the-log-keeps}

| 选项 | 默认值 | 作用 |
|---|---|---|
| `--enable-log-requests` | 关闭 | 为每条请求输出一行日志，包含请求 ID 与参数 |
| `--max-log-len` | 无限制 | 将上述日志中的提示词文本截断到指定字符数 |
| `VLLM_LOGGING_LEVEL` | `INFO` | 设置 vLLM 日志级别，排查疑难问题时可设为 `DEBUG` |
| `--uvicorn-log-level` | `info` | 设置 HTTP 服务器的日志级别 |
| `--disable-uvicorn-access-log` | 关闭 | 抑制每条 HTTP 请求的访问日志，例如频繁的 `/health` 探针日志 |

在 `DEBUG` 日志级别下开启 `--enable-log-requests` 时，日志行会包含完整提示词内容。处理隐私数据的服务器切勿使用这一组合。

早期版本曾提供过 `--disable-log-requests` 标志。到 0.31.0 时该标志已被移除，且请求日志默认就是关闭的，除非你显式开启。

## 关闭使用统计上报 {#s-set-the-server-options-every-deployment-needs-turn-off-usage-statistics}

默认情况下，vLLM 会匿名上报硬件与模型配置相关的使用统计数据。如需关闭，请在服务器环境变量中设置 `VLLM_NO_USAGE_STATS=1` 或 `DO_NOT_TRACK=1`。

## 将选项保存在配置文件中 {#s-set-the-server-options-every-deployment-needs-keep-the-options-in-a-file}

通过 `vllm serve --config config.yaml` 可以从 YAML 文件读取启动选项。文件里的每个键名都是去掉前导双短横线后的长参数名，例如 `served-model-name: chat`。如果命令行也传入了同名选项，命令行参数优先级更高。

## 检查生效的选项 {#s-set-the-server-options-every-deployment-needs-check-the-options}

查看日志顶部附近的 `non-default args` 一行，里面列出了所有被修改过、不再使用默认值的选项：

```bash
grep "non-default args" server.log
```

随后分别在带密钥和不带密钥的情况下调用 `/v1/models`；未携带密钥时，服务器应返回 HTTP 401。

```takeaways
- 本地测试时把 --host 设为 127.0.0.1，因为默认会监听全部网络接口。
- 设置 --served-model-name，让客户端在模型权重升级时无需更改调用名称。
- 同时配置 API 密钥与前置网关，因为密钥本身只保护部分路由。
```

Sources: vLLM v0.31.0 官方文档 (docs/configuration/serve_args.md, docs/usage/usage_stats.md, docs/usage/security.md, docs/usage/troubleshooting.md), vLLM v0.31.0 源码 (vllm/entrypoints/launchers/cli_args.py, vllm/entrypoints/launchers/launcher.py, vllm/engine/arg_utils.py, vllm/config/model.py, vllm/envs.py), capture/gpu/out-gb10/server-load-vllm.log, capture/gpu/out-l4/livecheck-2026-10-22.txt.
