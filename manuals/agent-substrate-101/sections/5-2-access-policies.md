# 按 atespace 划分的访问策略

> 访问策略为一个 atespace 授予三种角色之一，而 atespace 是 Substrate 能够保护的最小单元。

两个团队共用一个集群。团队 A 不能挂起、读取或复制团队 B 的 actor。你想寻找一种只针对单个 actor 或单个模板授权的方式，但 API 并不提供这种粒度。权限控制的单元就是 atespace，这一事实决定了你如何划分工作负载。

读完本节后，你可以编写访问策略、说出每种角色允许执行的操作，并列举策略无法隔离的范围。

我们的多数运行都使用默认所有者。在本节中，我们使用了一个 ServiceAccount `alice` 与 atespace `lab-v`。我们先是不为其授予任何角色，随后依次授予 viewer 角色和 editor 角色，并记录下 API 允许与拒绝的操作。下文的拒绝文本与策略列表均来自该次运行；未经实测的规则已注明来自代码或文档。

## 调用如何被检查 {#s-access-policies-how-a-call-is-checked}

`ate-api-server` 分两步检查每一次调用 {{docs}}。认证（authentication）将凭据转换为一个主体，正如 [客户端认证](#s-client-authentication) 所述。随后，授权（authorization）在以下三种情况之一放行调用：

- 该主体是引导所有者（bootstrap owner）
- 某条访问策略为该主体授予了允许此次调用的角色
- 调用方是持有该调用所需系统角色的 Substrate 组件

在其他所有情况下，调用都会以 `PermissionDenied` 失败。授权机制无法关闭。权限模型运行在 `ate-api-server` 内嵌的 OpenFGA 引擎之上，其数据与 actor 一同存储在同一个 Postgres 数据库中。

**访问策略（Access policy）：**某个作用域（scope）的角色绑定列表。每个作用域最多只有一条策略，其固定名称为 `default`。

```figure
id: fig-5-2
kind: tree
title: 访问策略的两个作用域及各自的角色
claim: 全局作用域上的角色在所有 atespace 中均有效，而单个 atespace 上的角色仅在该 atespace 内有效。
caption: 自上而下阅读。蓝色方框表示策略可覆盖的作用域。虚线框内为系统角色，来源于 Pod 证书。图中的 atespace 名称为示例。数据来自 v1.0.0 的 docs/guides/authorization.md 与 cmd/ateapi/internal/authz/model.fga。
```

## 两个作用域，五种角色 {#s-access-policies-two-scopes-five-roles}

一条策略覆盖全局作用域或单个 atespace。全局作用域有两种角色，而单个 atespace 有三种角色。角色存在继承关系：owner 同时也是 editor，editor 同时也是 viewer。

| 角色 | 允许的操作 | 不允许的操作 |
|---|---|---|
| global owner（全局所有者） | 以下各行所有操作、创建 atespace、管理 worker | 签发 actor JWT |
| global viewer（全局查看者） | 读取所有 atespace、列出 worker | 修改任何对象 |
| atespace owner（atespace 所有者） | editor 的全部操作、编写该 atespace 的策略、删除该 atespace | 触碰其他 atespace |
| atespace editor（atespace 编辑者） | 创建、恢复、挂起、回退及删除 actor；编写模板、出站策略和标签（tag） | 修改访问策略 |
| atespace viewer（atespace 查看者） | 读取 actor、模板、标签、出站策略以及访问策略 | 修改任何对象 |

worker 不属于任何 atespace。只有全局角色可以列出它们，因此只持有 atespace 角色的团队无法运行 `kubectl ate get workers`。

## 引导所有者 {#s-access-policies-bootstrap-owners}

**引导所有者（Bootstrap owner）：**来自服务器参数 `--authz-bootstrap-owners` 的主体，无论策略如何配置，它始终持有 global owner 角色。

服务器在启动时读取该列表，且列表为空时不会启动 {{docs}}。使用 `ate-setup` 时，默认值为共享的 ServiceAccount `ate-client`，安装器会为此打印一条警告。Substrate 的 kagent 发行版还会把自己的控制器加入该列表。我们从 kagent 集群的 `ate-api-server` Deployment 中读取到了这一参数 {{run}}：

```listing
title: kagent 安装中的引导所有者
source: capture/lab/K-kagent/inventory/deploy-ate-api-server.yaml
lang: yaml
note: ate-api-server 容器的其中一条启动参数。
---
        - --authz-bootstrap-owners=spiffe://cluster.local/ns/kagent/sa/kagent-controller,system:serviceaccount:ate-system:ate-client
```

共有两个主体拥有该安装实例。第一个是 kagent 控制器的 Pod 证书。第二个仍然是 `ate-client`，因此 [客户端认证](#s-client-authentication) 中的警告同样适用于 kagent 安装。

对于共享集群，请将该列表设为操作员的主体并尽量保持精简。日常管理员可以在全局策略中授予 global owner 角色。通过 API 可以移除策略中的角色；而要移除引导所有者，只能重启服务器。

## 编写策略 {#s-access-policies-write-a-policy}

策略是一份简短的清单文件。下面这份文件在 `lab-v` 上为 ServiceAccount `alice` 授予了 viewer 角色。

```listing
title: 我们创建的策略文件
source: capture/lab/V-validation/08-access-control/policy-viewer.yaml
lang: yaml
note: 完整文件内容。
---
metadata:
  name: default
bindings:
- role: viewer
  members:
  - user:system:serviceaccount:ate-users:alice
```

成员（member）即带有 `user:` 前缀的主体。三条命令分别用于创建、读取和修改策略，它们遵循与其他 `kubectl ate` 对象相同的模式：

```bash
kubectl ate create access-policy -a lab-v -f policy-viewer.yaml
kubectl ate get access-policy -a lab-v -o yaml > current.yaml
kubectl ate update access-policy -a lab-v -f current.yaml
```

第四条命令会删除该作用域上的全部绑定。请仅在确实需要这样做时才执行它：

```bash
kubectl ate delete access-policy -a lab-v
```

为了授予 editor 角色，我们在 `get -o yaml` 的输出中修改了一个词，并用 `update` 提交了该文件。下面是更新后存储的策略。

```listing
title: 更新为 editor 后存储的策略
source: capture/lab/V-validation/08-access-control/15-policy-lab-v-editor.yaml
lang: yaml
note: 完整文件内容。服务器自动补充了 uid、时间戳与版本号。
---
bindings:
- members:
  - user:system:serviceaccount:ate-users:alice
  role: editor
metadata:
  createTime: "2026-11-12T12:51:47.968679335Z"
  name: default
  uid: a06fc82d-e269-4ce3-8471-00c1b537adff
  updateTime: "2026-11-12T12:51:51.605795572Z"
  version: "2"
```

操作全局策略时，请用 `--global` 代替 `-a`。记住以下四条规则可以避免命令失败 {{code}}：

- 全局策略只接受 `owner` 与 `viewer`。atespace 策略还接受 `editor`。
- `update` 会替换整条策略。它需要 `get -o yaml` 打印出的 `metadata.uid` 与 `metadata.version`；如果策略在你执行 `get` 之后发生了变更，更新就会失败。
- 不能删除全局策略。请通过提交一个不含任何绑定的文件来更新它。
- 变更会对下一次调用生效。

出站策略（EgressPolicy）遵循同样的 `update` 规则。我们第一次执行 `update egress-policy` 时就因为文件未携带这两个字段而失败 {{run}}。

## 每种角色被拒绝的操作 {#s-access-policies-what-each-role-was-refused}

我们用同一个 ServiceAccount 依次测试了四个阶段。每次拒绝都会返回 gRPC 错误码 `PermissionDenied` 及同一句式，其中包含缺失的权限名称与作用域。

```listing
title: viewer 尝试创建 actor
source: capture/lab/V-validation/08-access-control/10-access.tsv
lang: text
note: 追踪日志中的一行。行首的时间与步骤名称已截去。
---
…Error: failed to create actor: rpc error: code = PermissionDenied desc = permission denied: principal "user:system%3Aserviceaccount%3Aate-users%3Aalice" lacks "can_create_actor" on "atespace:lab-v" 
```

| `alice` 在 `lab-v` 上的角色 | 调用 | 结果 |
|---|---|---|
| 无角色 | 列出 `lab-v` 中的 actor | 被拒绝：缺少 `"atespace:lab-v"` 上的 `"can_list_actors"` |
| 无角色 | 列出 atespace | 被拒绝：缺少 `"global:root"` 上的 `"can_list_atespaces"` |
| viewer | 列出 `lab-v` 中的 actor 与模板 | 允许 |
| viewer | 在 `lab-v` 中创建 actor | 被拒绝：缺少 `"atespace:lab-v"` 上的 `"can_create_actor"` |
| viewer | 列出 atespace `lab-c` 中的 actor | 被拒绝：缺少 `"atespace:lab-c"` 上的 `"can_list_actors"` |
| viewer | 列出 worker | 被拒绝：缺少 `"global:root"` 上的 `"can_list_workers"` |
| editor | 在 `lab-v` 中创建、挂起与删除 actor | 允许 |
| editor | 在 `lab-c` 中创建 actor | 被拒绝：缺少 `"atespace:lab-c"` 上的 `"can_create_actor"` |
| editor | 在 `lab-c` 上创建访问策略 | 被拒绝：缺少 `"atespace:lab-c"` 上的 `"can_create_access_policy"` |
| 无角色（所有者删除策略后） | 列出 `lab-v` 中的 actor | 被拒绝：缺少 `"atespace:lab-v"` 上的 `"can_list_actors"` |

**我们实测**了角色变更的生效延迟：在 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上，对每次变更分别测试一次。创建策略后 2 秒发起的第一次调用即被放行，更新策略后 2 秒发起的第一次调用同样如此；删除策略后 0.2 秒发起的调用即被拒绝。因此，变更在 2 秒内生效，删除在 0.2 秒内生效。

拒绝信息中的两个细节对你有帮助：错误输出会把主体中的每个冒号转义为 `%3A`，将其粘贴到策略文件前请先解码；此外，拒绝信息中的作用域 `global:root` 表示任何 atespace 角色都无法放行该调用。

安装完成后，全局作用域完全没有策略：`kubectl ate get access-policy --global` 返回 `global has no access policy`。共享的 `ate-client` 身份依然拥有所有权限，因为它是引导所有者。

## 策略无法隔离的内容 {#s-access-policies-what-a-policy-cannot-separate}

atespace 是唯一的边界。由此带来五条限制，你的架构设计必须绕开每一条 {{docs}}。

- **无法针对单个 actor 或单个模板授权。**atespace 的 editor 可以修改其中的任意 actor。
- **没有用户组（group）概念。**一个成员对应一个主体。十人的团队需要列出十个成员。
- **editor 可以复制 actor。**标签（tag）是 actor 内存与磁盘的副本，其中包含所有密钥。任意 editor 都可以创建标签并据此启动新的 actor。
- **权限绑定在名称上。**如果你删除一个 atespace 并创建一个同名的新 atespace，发往旧者的延迟请求可能会落到新者上。切勿重复使用相同的 atespace 名称。[atespace 与命名规则](#s-atespaces) 解释了相关命名准则。
- **路由器不读取访问策略。**只要客户端位于路由器的允许列表中，就能触达任意 atespace 中的 actor。

我们的 kagent 运行补充了一个现实案例 {{run}}：kagent 把所有 agent 的全部会话都放进了同一个名为 `kagent` 的 atespace 中。在该安装中，Substrate 策略无法把两位 kagent 用户彼此隔开，这项工作只能由 kagent 自己承担。

## 系统角色 {#s-access-policies-system-roles}

Substrate 的各个组件持有无法通过策略授予的系统角色。每个角色通过 `ate-api-server` 的参数绑定到对应组件的 Pod 证书上 {{docs}}。

| 角色 | 持有方 | 允许的操作 |
|---|---|---|
| `ingress_router` | `atenet-router` | 恢复任意 actor，列出所有 atespace 中的 actor |
| `egress_gateway` | `atenet-egress`，以及通过可重复参数 `--egress-gateway-spiffe-id` 指定的任何其他身份 | 读取 actor 与出站策略，签发 actor JWT |
| `atelet` | 每个节点上的 `atelet` | 读取任意 actor 的出站策略 |
| `controller` | `ate-controller` | 创建、获取、列出、更新、删除与排空（drain）worker |
| `api_server_sidecar` | `ate-api-server` Pod（由其 sidecar 共享） | 读取 actor，使对象存储插件能将存储凭据限制到单个 actor {{code}} |

其中有两行值得再看一眼：路由器能够恢复每一个 actor，这也是为什么 [客户端认证](#s-client-authentication) 中路由器的允许列表如此关键；此外，只有出站网关能够签发 actor JWT，global owner 也无法签发，因为该令牌允许持有者以 actor 的身份行事。[Actor JWT](#s-actor-jwts) 将继续追踪这种令牌。

## 我们的立场 {#s-access-policies-our-position}

为每一组不能互相读取彼此 actor 的人员分配一个独立 atespace，并接受这是你唯一能拿到的隔离边界。在第二个人使用集群之前，先替换掉默认的引导所有者。不要指望 Substrate 去隔离你产品中的终端用户——这项工作必须由你自己的服务在 API 和路由器前端完成。

```takeaways
- 按 atespace 划分团队，因为不存在更小粒度的授权单位。
- 在共享集群前，先替换引导所有者 ate-client。
- 每次更新前先执行 get -o yaml，并保留 metadata.uid 与 metadata.version。
- 仅向被允许复制该 atespace 内全部 actor 的人员授予 editor 角色。
- 切勿使用曾经用过的名称来创建新的 atespace。
```

Sources: capture/lab/V-validation/08-access-control/10-access.tsv, capture/lab/V-validation/08-access-control/policy-viewer.yaml, capture/lab/V-validation/08-access-control/14-policy-lab-v-viewer.yaml, capture/lab/V-validation/08-access-control/15-policy-lab-v-editor.yaml, capture/lab/V-validation/_scripts/v4-items-5-12.sh, capture/lab/K-kagent/inventory/deploy-ate-api-server.yaml, capture/lab/K-kagent/session1/actors-after-create.json, capture/lab/A-quickstart/22-deploy-ate-system-retry.log, capture/lab/F-egress/envoy/19-first-run-update-refused.txt; docs/guides/authorization.md, docs/guides/authentication.md（v1.0.0 版）; cmd/kubectl-ate/internal/cmd/access_policy.go, cmd/ateapi/internal/authz/registry.go, cmd/ateapi/internal/authz/model.fga, api/ateapi/v1/ateapi.proto (AccessPolicy)（v1.0.0 版）.
