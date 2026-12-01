# kubectl ate 命令参考

> `kubectl ate` 插件在 v1.0.0 中包含面向七种资源的 11 个动词，大多数命令只对应一次 Substrate API 调用。

该插件对应二进制文件 `kubectl-ate`。除非你显式传入 `--endpoint`，否则它会根据 kubeconfig 定位 `ate-api-server` 并为每条命令建立一次端口转发。[第 2.2 节](#s-kubectl-ate)介绍了安装与用法。在我们的实验中，我们直接从源码签出目录运行 `go install ./cmd/kubectl-ate` 完成构建。

有三类命令的调用次数不等于一次：`logs actor` 还会通过 Kubernetes API 读取 Worker Pod 日志；`proxy actor` 的流量走 `atenet-router` 而不经过 `ate-api-server`；`admin` 系列命令直接读写 Kubernetes Secret，不调用 Substrate API。

## 全局标志 {#s-ref-kubectl-ate-global-flags}

```listing
title: 某条命令的帮助文本及全局标志
source: capture/lab/A-quickstart/60-state.log
lang: text
note: 我们在首次实验时误执行 kubectl ate get worker -A 的输出。CLI 先打印错误，随后输出此帮助信息。
---
Error: unknown flag "-A"

Usage:
  kubectl-ate get worker [worker-name ...] [flags]

Aliases:
  worker, workers

Flags:
  -a, --atespace string        filter worker pods hosting actors in a specific atespace
  -h, --help                   help for worker
  -n, --namespace string       scope output to a specific Kubernetes namespace
      --sandbox-class string   filter by sandbox class (e.g. gvisor, microvm)
  -l, --selector string        filter by worker pool labels

Global Flags:
      --context string      kubeconfig context to use
      --endpoint string     manual override for the gRPC target (e.g., localhost:8080); if omitted, automatically port-forwards
      --kubeconfig string   path to the kubeconfig file
  -o, --output string       output format: table, json, or yaml (default "table")
      --preview             allow the use of preview features enabled on the server
      --token-file string   path to a bearer token for ate-api authentication, or - for stdin (defaults to a Kubernetes ServiceAccount token)
      --trace               enable tracing for the request
  -v, --verbose count       output verbosity; may be repeated (e.g. -v, -vv, -vvvvv)
```

| 标志 | 使用时机 |
|---|---|
| `--context` | 本机配置了多个集群时使用。选错上下文会把命令发往未安装 Substrate 的集群。 |
| `--endpoint` | 你已经长期保持了一个端口转发并需要连续执行多条命令时。 |
| `--token-file` | 需要以自己的身份调用时。不传时 CLI 会使用共享 ServiceAccount 并打印警告，详见[第 5.1 节](#s-client-authentication)。 |
| `-o yaml` | 需要查看对象的 `uid`、`version` 或快照列表时。 |
| `--preview` | 服务端已启用某个预览特性且你希望使用它时。 |
| `--version` | 查看插件版本。它是根命令的专属标志，因此上面子命令的帮助中不会列出它；且它没有 `-v` 短写，因为 `-v` 表示 `--verbose`。 |

## Actor 管理 {#s-ref-kubectl-ate-actors}

| 命令 | 标志 | 作用 |
|---|---|---|
| `get actor [name ...]` | `-a`, `-A` | 列举某个或全部 atespace 中的 Actor，或打印指定名称的 Actor。 |
| `create actor <name>` | `--template`, `-a`, `--tag` | 基于模板或标签创建已挂起的 Actor。`--template` 可传 `atespace/name` 或短名称。 |
| `update actor <name>` | `-a`, `--template`, `--worker-selector` | 将 Actor 指向另一个模板，或更改其 Worker 选择器。 |
| `suspend actor <name>` | `-a`, `--mode` | 挂起 Actor。`--mode` 默认为 `async`，也可选 `sync`。 |
| `resume actor <name>` | `-a` | 不经业务请求直接恢复 Actor。 |
| `revert actor <name>` | `-a` | 将 Actor 退回至其持久快照。 |
| `delete actor <name>` | `-a` | 删除任意状态的 Actor。 |
| `logs actor <name>` | `-a`, `-f`, `-c`, `--source` | 打印日志。`--source` 可选 `all`、`containers` 或 `lifecycle`；`-c _sandbox` 打印沙箱运行时日志。 |
| `proxy actor <name> [[local:]remote ...]` | `-a`, `--address` | 打开本地端口并通过路由器将 TCP 流量转发给指定 Actor，默认监听 `127.0.0.1`。 |

## 模板、标签与 Atespace {#s-ref-kubectl-ate-templates-tags-and-atespaces}

| 命令 | 标志 | 作用 |
|---|---|---|
| `get actor-template [name ...]` | `-a`, `-A` | 列举或打印模板。 |
| `create actor-template -f <manifest>` | `-f` | 从 JSON/YAML 文件创建模板，或传 `-` 从标准输入读取。 |
| `delete actor-template <name>` | `-a` | 删除模板及其黄金快照。 |
| `get tag [name ...]` | `-a`, `-A` | 列举或打印标签。 |
| `create tag <name>` | `-a`, `--actor`, `--scope` | 为已挂起 Actor 的快照打标签。`--scope` 可选 `atespace` 或 `published`。 |
| `update tag <name>` | `-a`, `--scope` | 修改标签作用域。 |
| `delete tag <name>` | `-a` | 删除标签及其快照。 |
| `get atespace [name ...]` | 无 | 列举或打印 atespace。 |
| `create atespace <name>` | 无 | 创建 atespace。 |
| `delete atespace <name>` | 无 | 删除空的 atespace。 |

CLI 没有提供更新模板的命令。若需修改模板，请以新名称创建模板，再用 `update actor --template` 将 Actor 切换过去。

## 出站策略与访问策略 {#s-ref-kubectl-ate-egress-policies-and-access-policies}

| 命令 | 标志 | 作用 |
|---|---|---|
| `get egress-policy <actor>` | `-a` | 打印单个 Actor 的出站策略。 |
| `create egress-policy <actor> -f <manifest>` | `-a`, `-f` | 创建出站策略。 |
| `update egress-policy <actor> -f <manifest>` | `-a`, `-f` | 替换出站策略，清单必须包含 `metadata.uid` 与 `metadata.version`。 |
| `delete egress-policy <actor>` | `-a`, `--uid`, `--version` | 删除出站策略，支持可选的前置条件检查。 |
| `get access-policy` | `-a` 或 `--global` | 打印某个 atespace 的访问策略或全局访问策略。 |
| `create access-policy -f <manifest>` | `-a` 或 `--global`, `-f` | 创建访问策略。 |
| `update access-policy -f <manifest>` | `-a` 或 `--global`, `-f` | 替换访问策略。 |
| `delete access-policy` | `-a`, `--uid`, `--version` | 删除某个 atespace 的访问策略。全局策略不支持删除。 |

## Worker 查询 {#s-ref-kubectl-ate-workers}

| 命令 | 标志 | 作用 |
|---|---|---|
| `get worker [name ...]` | `-n`, `-a`, `-l`, `--sandbox-class` | 列举 Worker 及其状态、Actor 数、CPU 与内存占用对比。 |
| `top worker` | `-n`, `-a`, `-l`, `--sandbox-class` | 打印 Worker 的 CPU 与内存使用量。 |

Worker 不隶属于任何 atespace。`get workers` 默认列出所有 Kubernetes 命名空间中的 Worker，因此 `get workers -A` 会报错 `unknown flag "-A"`。可用 `-n` 和 `-l` 缩小范围，用 `-a` 仅保留当前托管了指定 atespace 下 Actor 的 Worker。

## 管理命令 {#s-ref-kubectl-ate-admin-commands}

这些命令直接读写 Kubernetes Secret，需要传入 `--name` 与 `--secret-namespace`。

| 命令 | 标志 | 作用 |
|---|---|---|
| `admin make-ca-pool` | `--ca-id`, `--key-type`, `--validity` | 创建包含一个 CA 的证书池。密钥类型默认为 `ECDSAP256`，有效期默认 365 天。 |
| `admin make-jwt-pool` | `--alg`, `--key-id` | 创建用于签发 Actor JWT 的密钥池。签名算法默认为 `ES256`，也可选 `RS256`。 |
| `admin list-jwt-keys` | 无 | 列举密钥池中的全部密钥。 |
| `admin add-jwt-key` | `--alg`, `--key-id` | 添加一个仅用于验签、尚不参与签名的密钥。 |
| `admin activate-jwt-key` | `--key-id` | 将指定密钥设为当前签名密钥。 |
| `admin remove-jwt-key` | `--key-id` | 移除一个密钥。 |

[第 5.3 节](#s-actor-jwts)解释了令牌结构，[第 8.5 节](#s-limits-at-v1-0-0)说明密钥轮换需手工操作。

## 旧版资料中提及但 v1.0.0 已移除的命令 {#s-ref-kubectl-ate-commands-that-older-text-names-and-v1-0-0-does-not-have}

`kubectl ate pause actor` 与 `--template-ref` 标志在 v1.0.0 中均已不存在。[第 8.4 节](#s-upgrade-and-stale-advice)列出了对应替代写法。

Sources: v1.0.0 标签处的 cmd/kubectl-ate/internal/cmd/root.go、verbs.go、actor.go、revert_actor.go、proxy.go、actortemplate.go、tag.go、atespace.go、egress_policy.go、access_policy.go、worker.go 与 admin.go 以及 docs/reference/kubectl-ate.md；capture/lab/A-quickstart/60-state.log（采集到的帮助文本）、capture/lab/B-lifecycle/20-trace-ops.tsv（实测中的挂起、恢复与回退操作）。
