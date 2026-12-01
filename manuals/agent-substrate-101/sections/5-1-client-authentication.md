# 客户端认证

> Substrate 在 API 和路由器两处校验凭据，而默认安装会为每位 `kubectl ate` 用户分配同一个共享的所有者身份。

一名同事获得了测试集群的访问权限，并运行了 `kubectl ate get actors`。命令打印了一条警告，随后列出了所有团队的全部 actor。这位同事还可以挂起、回退并删除它们。系统并没有坏；在你修改配置之前，默认安装就是这样运作的。

读完本节后，你可以说出每种客户端各自需要什么凭据，也能说明默认安装允许每位用户执行哪些操作。

本节混合了两类证据：文中标注为“在我们的运行中观察到”的句子以及每一段列表（listing）均来自实录探测；其余陈述均来自 v1.0.0 的代码与文档。

## 检查客户端的两处关卡 {#s-client-authentication-two-places-check-a-client}

| 位置 | 调用方 | 凭据 | 访问决策依据 |
|---|---|---|---|
| `ate-api-server`（API） | `kubectl ate`、驱动框架（harness）、你的控制器 | 客户端证书或 Bearer JWT | 访问策略，见 [第 5.2 节](#s-access-policies) |
| `atenet-router`（通往 actor 的路径） | 向 actor 发送请求的任意组件 | 客户端证书 | 整个安装共用的一份允许身份列表 |

这两处关卡不共享规则。某个主体（principal）可以在 API 中拥有一个 atespace 的所有权，但仍然无法调用 actor。只有当其证书位于路由器的允许列表中时，路由器才会为其提供服务。

## API：证书或令牌 {#s-client-authentication-the-api-a-certificate-or-a-token}

**主体（Principal）：**`ate-api-server` 从凭据中派生出的身份，也是访问策略向其授予角色的名称。

`ate-api-server` 按以下顺序接受两类凭据 {{docs}}：

1. **客户端证书**，由集群的 Pod 身份签发器签发。其主体为证书中的 SPIFFE ID，例如 `spiffe://cluster.local/ns/kagent/sa/kagent-controller`。
2. **Bearer JWT**，由服务器信任的签发方（issuer）签发。其主体为 `sub` 声明。对于 Kubernetes ServiceAccount 令牌，该值为 `system:serviceaccount:<namespace>:<name>`。

两者皆无的调用会收到 gRPC 错误 `Unauthenticated`。默认安装仅信任一个签发方，即该集群的 Kubernetes API 服务器，且要求令牌的受众（audience）为 `api.ate-system.svc`。签发方列表存放在一个 ConfigMap 中，服务器仅在启动时读取一次。

## 默认安装的行为 {#s-client-authentication-what-the-default-install-does}

在我们的运行中，每条 `kubectl ate` 命令都会以同一行开头。

```listing
title: 每条 kubectl ate 命令开头的输出行
source: capture/lab/A-quickstart/50-create-actor.log
lang: text
---
Warning: no --token-file given; acting as the shared identity system:serviceaccount:ate-system:ate-client rather than as yourself. Pass --token-file to act as yourself.
```

不传入 `--token-file` 时，CLI 会向 Kubernetes 请求 ServiceAccount `ate-client` 的令牌并发送它。以这种方式使用 CLI 的每个人都对应同一个主体。安装器向我们说明了这个主体能做什么。

```listing
title: ate-setup 打印的警告信息
source: capture/lab/A-quickstart/22-deploy-ate-system-retry.log
lang: text
---
Warning: system:serviceaccount:ate-system:ate-client is a bootstrap owner, so anyone who can mint a token for it is a global owner of this install. It is the default so the demos, benchmarks and e2e tests work; for a shared or production install, set --ateapi-authz-bootstrap-owners (ATE_API_AUTHZ_BOOTSTRAP_OWNERS) to your operators' own principals. See docs/authorization.md.
```

因此，默认安装的真实访问规则实际上是一条 Kubernetes 规则：凡是能为 `ate-client` 签发令牌、或在 `ate-system` 中创建 Pod 的人，就拥有所有 actor。

若要以你自己的身份操作，请为每个人创建一个 ServiceAccount 并传入其令牌 {{docs}}。我们针对名为 `alice` 的 ServiceAccount 和 atespace `lab-v` 运行了以下命令。

```bash
kubectl create namespace ate-users
kubectl -n ate-users create serviceaccount alice
kubectl create token alice -n ate-users --audience api.ate-system.svc --duration 1h > alice.token
kubectl ate --token-file alice.token get actors -a lab-v
```

该文件包含一个 Bearer 令牌。在创建它之前先运行 `umask 077`，以免同一台机器上的其他用户读取该文件。

此时的主体为 `system:serviceaccount:ate-users:alice`。在访问策略为其授予角色之前，它什么也做不了。服务器接受了该令牌，但拒绝了调用。

```listing
title: 持有有效令牌但无角色的请求结果
source: capture/lab/V-validation/08-access-control/10-access.tsv
lang: text
note: 追踪日志中的一行。行首的时间与步骤名称已截去。
---
…Error: failed to list actors: rpc error: code = PermissionDenied desc = permission denied: principal "user:system%3Aserviceaccount%3Aate-users%3Aalice" lacks "can_list_actors" on "atespace:lab-v" 
```

`PermissionDenied` 表示服务器已经知道你是谁。而服务器无法验证的凭据会收到另一种错误，且错误中不会说明原因。

| `--token-file` 中的内容 | `get actors` 的结果 |
|---|---|
| 受众为 `api.ate-system.svc`、但未授予任何角色的 `alice` 令牌 | `PermissionDenied`，包含主体与缺少的权限 |
| 使用 Kubernetes 默认受众的 `alice` 令牌 | `Unauthenticated desc = invalid bearer token` |
| 非令牌的文本 | `Unauthenticated desc = invalid bearer token` |

我们在 x86 服务器客户机上对每一行都执行了一次测试。第二行是最常见的新手失误：不带 `--audience` 运行 `kubectl create token` 会生成一个被 Substrate 拒绝的令牌。[访问策略](#s-access-policies) 将继续使用同一个 ServiceAccount 进行演示。

文档中提到的三条事实限制了你对该套配置的信任边界：

- **令牌的存活时间长于其 ServiceAccount。**服务器只检查签名与过期时间，不会向 Kubernetes 确认该账号是否仍然存在。令牌在其过期时间外加五分钟（服务器允许的时钟偏差）内始终有效。要立即停用某人的权限，请将其从访问策略中移除。引导所有者（bootstrap owner）不在策略中：必须将其从服务器参数中移除并重启 `ate-api-server`。
- **CLI 需要 port-forward 权限。**在不指定 `--endpoint` 时，`kubectl ate` 会打开一个通往 `ate-system` 的 port-forward。在实践中，该权限覆盖该命名空间中的每个 Pod 和端口，因此也能触及数据面的管理端口。
- **签发方不是主体的一部分。**如果你信任两个签发方，其中一方可以签发带有另一方主体 `sub` 的令牌。

在所有这些之前，还有一条网络规则。在我们的 kagent 运行中，位于 `default` 命名空间的 Pod 完全无法打开到 API 的连接；而从 `kagent` 命名空间发起的相同探测则成功到达了服务器 {{run}}。默认安装仅放行带有 `ate.dev/api-access=true` 标签的命名空间 {{docs}}。

## 路由器：单一列表上的证书 {#s-client-authentication-the-router-a-certificate-on-one-list}

发往 actor 的请求不会经过 API，而是直接进入 `atenet-router`，路由器要求客户端证书中的 SPIFFE ID 位于其允许列表中。该列表通过路由器参数 `--ingress-allowed-spiffe-ids` 配置。在我们用 `ate-setup` 部署的环境中，列表中只包含一个身份：`spiffe://cluster.local/ns/ate-system/sa/atenet-client`。kagent 安装则不同：kagent 安装器会将列表设为 kagent 控制器的 SPIFFE ID，列表中不包含 `atenet-client` {{kagent}}。

我们分别在 Envoy 数据面和 agentgateway 数据面上，从三个客户端发送了相同的请求。目标均为 atespace `ate-demo-counter` 中的 actor `my-counter-1`。下图并排展示了这两处校验，以及 Envoy 数据面下的结果。

```figure
id: fig-5-1
kind: flow
title: 检查客户端的两处关卡
claim: API 与路由器各自独立检查客户端：共享的 ate-client 令牌拥有所有 actor，而路由器则为单份列表上的任意身份提供服务。
caption: 按从左到右的顺序阅读每一行。橄榄色代表客户端，蓝色代表 API，靛蓝色代表路由器。绿色表示客户端成功触达目标，玫瑰色表示连接被拒绝。图中被拒绝的行为来自 Envoy 数据面。数据来自 capture/lab/A-quickstart/22-deploy-ate-system-retry.log、capture/lab/G-dataplane/envoy/ingress-auth/10-results.txt 与 capture/lab/G-dataplane/envoy/ingress-auth/51-rightid-results.txt。
```

```listing
title: Envoy：携带错误身份的证书
source: capture/lab/G-dataplane/envoy/ingress-auth/10-results.txt
lang: text
note: 对 443 端口进行探测的两行输出。证书中的身份为 spiffe://cluster.local/ns/probe/sa/default。
---
* TLSv1.3 (IN), TLS alert, certificate unknown (558):
curl: (56) OpenSSL SSL_read: OpenSSL/3.3.2: error:0A000416:SSL routines::ssl/tls alert certificate unknown, errno 0
```

```listing
title: agentgateway：未携带证书
source: capture/lab/G-dataplane/agentgateway/ingress-auth/10-results.txt
lang: text
note: 对 443 端口进行探测的一行输出。
---
curl: (56) OpenSSL SSL_read: OpenSSL/3.3.2: error:0A00045C:SSL routines::tlsv13 alert certificate required, errno 0
```

```listing
title: agentgateway 上允许的身份
source: capture/lab/G-dataplane/agentgateway/ingress-auth/51-rightid-results.txt
lang: text
note: 第一行是客户端出示的证书。
---
cert right-id: subject=CN = HBCORTIJRCAXAVJEJY3YTOYS3X X509v3 Subject Alternative Name:      URI:spiffe://cluster.local/ns/ate-system/sa/atenet-client
### 23-rightid-https-443
preserved memory count: 7 | preserved file counter: 7 | preserved rootfs counter: 7
 code=200 t=0.035022
```

这些探测中有三项结果对你至关重要 {{run}}：

- **两个数据面都会进行认证。**agentgateway 数据面的路由器 Service 列出了明文端口 80 与 8081，但没有进程在上面监听，且两个 TLS 端口均强制要求客户端证书。随后对每个端口的探测在两个数据面上的 443 与 8444 端口上也得到了相同的结果。它只发现了一个无需凭据的端口：agentgateway 路由器的状态端口 15020，它会对任意 Pod 响应 `/metrics`。[路由器与入站流量](#s-the-router-and-ingress) 给出了完整的端口表。
- **被允许的 ServiceAccount 并不存在。**安装完成后，`ate-system` 中并不存在名为 `atenet-client` 的 ServiceAccount。我们在第三次探测前手动创建了它。`kubectl ate proxy` 通过另一条路径获得该身份的证书，[路由器与入站流量](#s-the-router-and-ingress) 对此有详细说明。
- **允许列表不区分 atespace。**列表上那唯一允许的身份，可以访问它在 API 中没有任何角色的 atespace 里的 actor。曾有用户在 issue 3589 中报告过相同的问题 {{issue #3589}}。

最后一条结果决定了你的架构设计。路由器只回答一个问题：这个客户端是否在列表上。它不会询问该客户端是否有权调用这个 actor。请在你的用户与路由器之间部署自己的服务，仅为你自己的服务分配允许列表中的身份，并在你的服务中鉴权每位用户。

第二批令牌签发方计划在下一版中补充。本版也尚未覆盖已删除 ServiceAccount 的令牌，以及允许列表中包含多个身份的场景。

```takeaways
- 将默认安装视为对所有能为 ate-client 签发令牌的人开放。
- 为每位用户创建一个 ServiceAccount，并通过 --token-file 传入其令牌。
- 创建令牌时务必指定 --audience api.ate-system.svc，否则服务器会拒绝它。
- 要立即停用某人，请将其从访问策略中移除，因为已有令牌在有效期内仍可工作。
- 仅向你自己的服务授予路由器身份，并在该服务中校验终端用户。
- 在命名空间的 Pod 调用 API 之前，先为该命名空间加上 ate.dev/api-access=true 标签。
```

Sources: capture/lab/Q-network/m-router-ports/agentgateway/10-port-probes.tsv, capture/lab/Q-network/m-router-ports/envoy/10-port-probes.tsv, capture/lab/Q-network/m-router-ports/agentgateway/11-port-probes-supplement.txt, capture/lab/A-quickstart/50-create-actor.log, capture/lab/A-quickstart/22-deploy-ate-system-retry.log, capture/lab/G-dataplane/envoy/ingress-auth/10-results.txt, capture/lab/G-dataplane/agentgateway/ingress-auth/10-results.txt, capture/lab/G-dataplane/envoy/ingress-auth/00-serviceaccounts.txt, capture/lab/G-dataplane/envoy/ingress-auth/50-create-sa.log, capture/lab/G-dataplane/envoy/ingress-auth/51-rightid-results.txt, capture/lab/G-dataplane/agentgateway/ingress-auth/51-rightid-results.txt, capture/lab/G-dataplane/02-agentgateway-without-ingress-allowlist/14-probe-no-allowlist.txt, capture/lab/I-capacity/17-router-args.txt, capture/lab/K-kagent/parallel/ingress-probe.txt, capture/lab/V-validation/08-access-control/10-access.tsv, capture/lab/V-validation/_scripts/v4-items-5-12.sh; docs/guides/authentication.md, docs/guides/authorization.md（v1.0.0）; internal/ateclient/builder.go, cmd/kubectl-ate/internal/cmd/root.go, manifests/ate-install/ate-system-networkpolicies.yaml, manifests/ate-install/atenet-router.yaml（v1.0.0）; 议题 https://github.com/agent-substrate/substrate/issues/3589.
