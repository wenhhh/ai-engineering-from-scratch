# sbx settings list

> 每一项设置都有默认值、来源、用户覆盖与重启标志；部分设置还拥有环境变量别名，而 `sbx settings list --json` 是唯一完整的清单。

你们公司的所有网络请求都必须经由代理转发，于是你的第一次 `sbx run` 卡在了拉取模板这一步。解决办法在于调整 `proxy` 设置，但随之而来的问题是：该在哪里配置、守护进程是否需要重启，以及当环境变量与配置文件冲突时谁会胜出。读完本节后，你可以读懂 `sbx settings list --json` 中的每一条记录、修改配置项，并判断何时必须执行 `sbx daemon restart`。

## 单条设置记录 {#s-sbx-settings-list-one-record}

**设置项（Setting）：** 诸如 `proxy` 这样的配置键，包含类型、默认值、求值后的当前值以及来源。在实录 Mac 上，`sbx settings list --json` 共返回 31 条记录，每条均包含 `key`、type、`default`、`value`、source 与 `description`，部分记录还带有 `env_var` 或 `requires_restart`。`source` 为 `default`、`envvar` 或 `override` 之一 {{help-sbx sbx settings list}}；`type` 为 `bool`、`int`、`float`、`string` 或 `json`，`sbx settings set KEY VALUE` 会按该类型解析传入值 {{help-sbx sbx settings set}}。31 个键中有 13 个没有对应的 `env_var`（其中包括 `proxy`、`mcp.forceLocalGateway` 与 `skills.defaultMode`），因此无法通过环境变量设置，只能写入用户覆盖项。

```listing
title: 31 条设置记录中的五项示例
source: capture/out/02-settings.json
lang: json
note: 按文件原始顺序节选 kit.trustedSigners、proxy、proxy.sandbox、skills.defaultMode 与 ssh.defaultAgent。
---
[
  …
  {
    "default": [
      {
        "identityRegexp": "^.*@docker\\.com$",
        "issuer": "https://accounts.google.com"
      }
    ],
    "description": "JSON array of trusted signer policies (key-based {\"key\":path} or keyless {\"issuer\":...,\"identity\":...}). Defaults to Docker employee identities (*@docker.com via https://accounts.google.com).",
    "env_var": "DOCKER_SANDBOXES_KIT_TRUSTED_SIGNERS",
    "key": "kit.trustedSigners",
    "source": "default",
    "type": "json",
    …
  },
  …
  {
    "default": "",
    "description": "Upstream proxy for sandbox, daemon, and supported CLI host egress (URL, PAC source, \"system\", or \"direct\"; empty = automatic: HTTP(S)_PROXY if set, otherwise the host OS proxy).",
    "key": "proxy",
    "requires_restart": true,
    "source": "default",
    "type": "string",
    "value": ""
  },
  …
  {
    "default": "",
    "description": "Upstream proxy for sandbox egress only (overrides proxy).",
    "env_var": "DOCKER_SANDBOXES_PROXY",
    "key": "proxy.sandbox",
    "requires_restart": true,
    "source": "default",
    "type": "string",
    "value": ""
  },
  …
  {
    "default": "readonly",
    "description": "Default for an omitted --skills flag or sbx.yaml `skills:` key: \"off\", \"readonly\", or \"readwrite\". Applies to sandboxes created after the change; existing sandboxes' mounts are never retroactively changed.",
    "key": "skills.defaultMode",
    "source": "default",
    "type": "string",
    "value": "readonly"
  },
  …
  {
    "default": "shell",
    "description": "Built-in agent used for SSH auto-created sandboxes.",
    "env_var": "DOCKER_SANDBOXES_SSH_DEFAULT_AGENT",
    "key": "ssh.defaultAgent",
    "requires_restart": true,
    "source": "default",
    "type": "string",
    "value": "shell"
  },
  …
]
```

从 `proxy` 记录可以看出取值格式：它接收 URL、PAC 地址、`system` 或 `direct`，空字符串表示自动模式（若设置了 `HTTP(S)_PROXY` 则优先使用，否则沿用宿主机系统代理）。`proxy.sandbox` 将作用范围收窄至仅限沙箱出站流量，且它配有环境变量别名 `DOCKER_SANDBOXES_PROXY`。

## 优先级与重启 {#s-sbx-settings-list-precedence-and-restart}

环境变量的优先级高于用户覆盖项 {{help-sbx sbx settings set}}，因此导出 `DOCKER_SANDBOXES_PROXY` 会覆盖通过 `sbx settings set proxy.sandbox` 保存的值。而在两者之上还有组织策略：管理员约束同样作用于已保存的覆盖项，若新值与组织约束冲突，守护进程会直接拒绝 {{help-sbx sbx settings set}}。`sbx settings unset KEY` 会清除用户覆盖项，而管理员策略依然有效 {{help-sbx sbx settings unset}}；此后生效的值依次来自环境变量、远端默认值或内置默认值 {{help-sbx sbx settings unset}}，其中的“远端默认值”是 SOURCE 列未单独列出的第四种来源。

多数配置修改会在大约 5 秒内自动生效 {{help-sbx sbx settings}}，其余项则必须重启守护进程 `sbx daemon restart`。表格中的 RESTART 列标出了这些项，页脚也说明了哪些组件需要重启。

```listing
title: 设置表格下方的两条说明
source: capture/out/02-settings.txt
lang: text
note: 仅保留表格之后的两行附注。
---
Some fields were truncated; use --no-trunc or --json to see them in full.

RESTART=yes: existing daemon-side consumers require `sbx daemon restart`. Supported CLI clients and new sandboxes use their current proxy settings immediately.
```

在实录 Mac 上共有 15 个键带有 `"requires_restart": true`：四个 `proxy*` 键、三个 `no_proxy*` 键、六个 `ssh.*` 键、`tls.allowNegativeSerial` 与 `mcp.forceLocalGateway`。其余 16 个键会在 5 秒内生效；其中 `skills.defaultMode`、`sandbox.disk.dockerVolume` 等项在描述中说明，新值只对修改之后新创建的沙箱生效。

## CLI 与文档的分歧之处 {#s-sbx-settings-list-where-the-cli-and-the-docs-disagree}

官方文档的设置页面与 CLI 实际返回的键列表存在差异，[设置参考表](#s-ref-settings-keys-environment-variables-and-paths)仅收录 CLI 实际返回的项目。有四个键出现在 CLI 中却未见于文档：`ssh.autoCreate`、默认值为 `shell` 的 `ssh.defaultAgent`、`ssh.defaultTemplate` 与 `ssh.workspaceRoot`，详见[冲突 C20](#s-ref-sources-and-the-conflicts-register)。另有四个键写在文档中但 CLI 输出里没有：`feature.model`、`feature.sandbox-gpu`、`feature.udp-egress` 与 `diagnostics.autoUploadErrorCooldownInDays`，详见[冲突 C19](#s-ref-sources-and-the-conflicts-register)；其中最后一项文档记录的默认值为 1 {{docs-sbx diagnostics.autoUploadErrorCooldownInDays}}。采集脚本仅对 `skills.defaultMode` 和 `kit.allowedSources` 运行过 `sbx settings get`，因此 `get` 对 `feature.*` 键如何响应尚无实测依据。

还有一处默认值冲突：文档让你在启用 `feature.model` 之前先执行 `sbx settings set platform.allowExperimentalFeatures true` {{docs-sbx Enable model selection}}，暗示其默认值为 `false`；而采集输出中它却直接显示为 `true` 且来源为 `default`，[冲突 C18](#s-ref-sources-and-the-conflicts-register) 记录了这一点。

```listing
title: CLI 报告的实验性功能开关默认值
source: capture/out/02-settings-experimental.json
lang: json
note: 全文完整未删节。
---
{
  "default": true,
  "description": "Allow experimental features.",
  "env_var": "DOCKER_SANDBOXES_ALLOW_EXPERIMENTAL_FEATURES",
  "key": "platform.allowExperimentalFeatures",
  "source": "default",
  "type": "bool",
  "value": true
}
```

类似差异也体现在命令文档上。`model.providers` 的描述中提到了 `sbx run --model <model> --provider <id>`，文档也展示了 `sbx run --name <SANDBOX_NAME> --model <MODEL_NAME> --provider <PROVIDER_ID>` {{docs-sbx configuration/models}}，但 v0.47.0 的 `sbx run --help` 并未列出这两个标志。secret 的帮助文本提到可用 `sbx mount` 事后追加挂载 {{help-sbx sbx secret set}}，而帮助树里根本没有 `sbx mount` 这一页。此外，[冲突 C16](#s-ref-sources-and-the-conflicts-register) 列出的 `sbx ssh proxy`、`sbx policy approval` 与 `--usb` 同样没有任何帮助页面。本手册严格以 `--help` 实际输出为准，完整清单见[命令参考表](#s-ref-sbx-commands)。

## 套件相关默认配置 {#s-sbx-settings-list-the-kit-defaults}

共有六个 `kit.*` 键决定沙箱允许接受哪些套件，且六项的来源均打印为 `default`。`kit.allowedSources` 为 `["docker.io/"]`，`kit.allowLocalKits` 与 `kit.allowExtractedAgents` 为 `true`，`kit.requireSignature` 与 `kit.ignoreTransparencyLog` 为 `false`，而 `kit.trustedSigners` 默认信任任何经由 `https://accounts.google.com` 签发的 `@docker.com` 身份。[套件签名一节](#s-sbx-kit-pack-push-sign-and-verify)将说明签名校验如何使用这些键。

```takeaways
- 查看配置请运行 `sbx settings list --json`，因为表格会截断字段且文档列出的键并不完全一致。
- 仅当需要强行压过所有 `sbx settings set` 覆盖项时，才导出环境变量别名。
- 修改任何 `proxy*`、`no_proxy*`、`ssh.*`、`tls.*` 或 `mcp.forceLocalGateway` 后，务必执行 `sbx daemon restart`。
- 轻信文档记载的默认值前，先用 `sbx settings get --json KEY` 核实当前版本实际值。
```

Sources: 参考来源：help-sbx sbx settings, sbx settings list, sbx settings set, sbx settings unset, sbx secret set (research/sources/help-sbx.md); docs-sbx configuration/settings, configuration/models (research/sources/docs-sandboxes.md); conflicts C16, C18, C19, C20 (research/conflicts-register.md); research/sources/probes/sbx-settings-list.txt; capture/out/02-settings.json, 02-settings.txt, 02-settings-get.txt, 02-settings-experimental.json
