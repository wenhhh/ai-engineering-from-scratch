# 错误文本速查

> 按字母顺序列出我们实测记录到的每一条错误文本，标明其出现位置、含义以及对应讲解章节。

请在本页搜索你日志中报错文本的片段。诸如 `lab-c/r1` 等名称是我们在实验中的 atespace 与 Actor 名，你的日志里会出现你自己的名称。[第 8.3 节](#s-symptom-cause-fix)按症状归类给出了每项问题的修复方法。除最后一张表来自 kagent v1.0.0 外，其余字符串均来自 Agent Substrate v1.0.0。有一张小表专门列出从源码中读到但实测未触发的报错，文中已明确注明。

## 发往 Actor 的请求错误 {#s-ref-errors-from-a-request-to-an-actor}

除非行内明确标注 agentgateway，否则下表中的响应体均出自 Envoy 数据面。在 agentgateway 下，应结合状态码与 `ate-error-reason` 响应头进行排查，详见[第 8.3 节](#s-symptom-cause-fix)。

| 错误文本 | 状态码 | 含义 | 章节 |
|---|---|---|---|
| `actor ate-demo-counter/does-not-exist not found` | 404，Envoy 路由器 | 该 atespace 中不存在此名称的 Actor。 | [6.1](#s-the-router-and-ingress) |
| `actor lab-c/b0-5 unavailable: no worker has room for the actor` | 5.06 s 后返回 503 | 在停靠预算时间内，匹配的 WorkerPool 中没有任何 Worker 拥有足够的空闲 CPU 与内存。 | [4.4](#s-request-parking) |
| `actor lab-c/r1 unavailable: AssignWorker prerequisite not met for Actor: lab-c/r1 (got: ACTOR_STATE_CRASHED, want ACTOR_STATE_SUSPENDED)` | 0.07 s 内返回 503 | Actor 处于崩溃状态，而只有已挂起的 Actor 才能恢复。 | [3.5](#s-crashed-and-revertactor) |
| `actor lab-e/e-run unavailable` | 3 至 5 s 后返回 503 | 路由器未收到 `ate-api-server` 响应。Postgres 宕机时我们也观测到过同一文本，因此两者都要排查。 | [8.2](#s-when-a-dependency-is-down) |
| `actor lab-n/q2 unavailable: AssignWorker prerequisite not met for Actor: lab-n/q2 (got: ACTOR_STATE_REVERTING, want ACTOR_STATE_SUSPENDED)` | 0.06 s 内返回 503 | Actor 所在节点宕机期间发起了回退但未能完成，该状态会一直保持到节点恢复。 | [3.5](#s-crashed-and-revertactor), [8.2](#s-when-a-dependency-is-down) |
| `actor lab-n/d2 unavailable: AssignWorker prerequisite not met for Actor: lab-n/d2 (got: ACTOR_STATE_DELETING, want ACTOR_STATE_SUSPENDED)` | 0.07 s 内返回 503 | Actor 所在节点宕机期间发起了删除但未能完成，该名称在节点恢复前均被占用。 | [8.2](#s-when-a-dependency-is-down) |
| `actor lab-n/u1 unavailable` | 在一两次 10 s 客户端超时 504 之后，于 5 至 8 s 后返回 503 | Actor 卡在已停止节点上的 `ACTOR_STATE_RESUMING` 状态。 | [4.3](#s-placement) |
| `actor xa/x2 unavailable: no worker has room for the actor` | 5.06 s 后返回 503 | 模板的 `workerSelector` 未匹配到任何 WorkerPool。报错文本与池满完全相同，且该模板没有黄金标签。 | [3.6](#s-atespaces) |
| `error resuming actor lab-c/x1` | 0.08 s 内返回 500 | 节点本地快照丢失导致恢复失败，Actor 随即转为崩溃状态。 | [3.5](#s-crashed-and-revertactor) |
| `error resuming actor lab-c/r1` | 0.41 s 内返回 500 | 节点刚重启、Worker 尚未重新注册时收到请求，Actor 随即转为崩溃状态。 | [8.2](#s-when-a-dependency-is-down) |
| `error resuming actor lab-e/e-run` | 等待最多 9 s 后返回 500 | `ate-api-server` 无法读取 Postgres。 | [8.2](#s-when-a-dependency-is-down) |
| `ingress failed` | agentgateway 路由器返回任意错误码：实测中出现过 404、500、503、504，源码中还有 401 与 403 | 除池满外，agentgateway 对所有入站失败都返回同一响应体，不直接给出原因。未知 Actor、缺少路由头、Postgres 或 `ate-api-server` 不可用时都返回它。需查看状态码与 `ate-error-reason` 响应头。 | [8.3](#s-symptom-cause-fix), [8.2](#s-when-a-dependency-is-down), [6.6](#s-the-dataplane-choice) |
| `method not allowed` | 405，agentgateway 路由器 8444 端口 | 向仅接受 `CONNECT` 的端口发送了 `POST`。 | [6.1](#s-the-router-and-ingress) |
| `no worker has room for the actor`（前面无修饰文本） | 503，agentgateway 路由器，出自源码 | agentgateway 上的池满响应，响应体前面没有 `actor ... unavailable:`。 | [4.4](#s-request-parking) |
| `invalid actor reference` | 404，Envoy 路由器 | `ate-target-actor` 请求头格式不是 `atespace/name`。 | [6.1](#s-the-router-and-ingress) |
| `upstream connect error or disconnect/reset before headers. reset reason: connection termination` | 约 0.06 s 内返回 503 | 沙箱内进程已退出；在最长观测中 Actor 仍保持 RUNNING 长达 20 分钟。 | [8.3](#s-symptom-cause-fix), [3.5](#s-crashed-and-revertactor) |
| 同上文本，但延迟明显更长 | 0.50 至 5.07 s 后返回 503 | 运行中 Actor 所在节点已停止，Actor 仍保持 RUNNING；探测的 150 次请求全部出现该延迟。 | [8.3](#s-symptom-cause-fix), [4.3](#s-placement) |
| 同上文本，且出现在原本打开的请求上 | 2.2 s 后返回 503 | 请求进行期间触发了挂起操作。Actor 转为 SUSPENDED，下一次请求将恢复它。 | [3.3](#s-suspendactor-and-resumeactor) |
| 状态码 000，无响应体 | 客户端超时 | 请求挂起无响应。实测原因为 Postgres 不可用，或通过 `kubectl ate proxy` 请求时 Kubernetes API Server 不可用。 | [8.2](#s-when-a-dependency-is-down) |

### 源码中存在但实测未记录到的文本 {#s-ref-errors-texts-from-the-code-that-our-runs-did-not-record}

以下响应体来自 v1.0.0 的 Envoy 数据面路由器源码，`X` 表示 Actor 的 atespace 与名称。

| 错误文本 | 状态码 | 含义 | 章节 |
|---|---|---|---|
| `actor "X" unavailable: router at capacity` | 503 | 路由器停靠队列已满，在一次恢复尝试失败后直接拒流。 | [4.4](#s-request-parking) |
| `actor X unavailable: another operation is in progress for this actor` | 503 | 另一个工作流在整个停靠预算期间一直持有该 Actor 的租约。 | [4.4](#s-request-parking), [8.1](#s-postgres-and-the-object-store) |
| `actor X authentication required` | 401 | `ate-api-server` 不认可路由器的身份凭证。 | [5.2](#s-access-policies) |
| `actor X access denied` | 403 | `ate-api-server` 拒绝了路由器的恢复调用。 | [5.2](#s-access-policies) |
| `actor X request timed out` | 504 | 恢复操作未在截止时间前完成。 | [8.2](#s-when-a-dependency-is-down) |
| `request for actor X canceled by client` | 408 | 路由器等待期间客户端主动关闭了连接。客户端看不到此响应，但路由器日志会记录。 | [4.4](#s-request-parking) |

## 与路由器进行 TLS 握手时的错误 {#s-ref-errors-from-a-tls-handshake-with-the-router}

| 错误文本 | 数据面 | 含义 | 章节 |
|---|---|---|---|
| `tlsv13 alert certificate required` | agentgateway | 客户端未发送证书。 | [5.1](#s-client-authentication) |
| `certificate unknown` | Envoy | 客户端证书中的身份不在允许列表中。 | [5.1](#s-client-authentication) |
| `Connection reset by peer` | agentgateway | 与上一行原因相同。 | [6.6](#s-the-dataplane-choice) |
| `SSL: no alternative certificate subject name matches target hostname 'atenet-router.ate-system.svc.cluster.local'` | 两者 | 客户端使用了 Service 的长域名；路由器证书仅签发给 `atenet-router.ate-system.svc`。 | [6.1](#s-the-router-and-ingress) |

## Actor 内部发起出站请求时的错误 {#s-ref-errors-from-inside-an-actor-on-the-way-out}

| 错误文本 | 数据面 | 含义 | 章节 |
|---|---|---|---|
| `actor egress policy denied` | agentgateway，HTTP 403 | 出站策略中没有放行目标地址的规则。 | [6.2](#s-egresspolicy-and-default-deny) |
| `egress denied` | Envoy，HTTP 403 | 出站策略中没有放行目标地址的规则。 | [6.2](#s-egresspolicy-and-default-deny) |
| `status: NXDOMAIN` | 两者 | DNS 中继仅解析出站策略明确放行的域名。 | [6.3](#s-the-dns-relay) |
| `curl: (6) Could not resolve host: drip.egress-target.svc.cluster.local` | 两者 | 原因同上，表现为 `curl` 的解析报错。 | [6.3](#s-the-dns-relay) |
| `upstream connection failed` | agentgateway，HTTP 503 | `https` 规则指向的目标主机使用了网关不信任的证书（例如私有 CA 签发）。网关日志中会出现 `invalid peer certificate: UnknownIssuer`。 | [6.4](#s-tls-interception) |
| `upstream connect error or disconnect/reset before headers. reset reason: remote connection failure` | Envoy，HTTP 503 | 原因同上，网关日志中会出现 `CERTIFICATE_VERIFY_FAILED`。 | [6.4](#s-tls-interception) |

## kubectl ate 与安装程序报错 {#s-ref-errors-from-kubectl-ate-and-the-installer}

| 错误文本 | 含义 | 章节 |
|---|---|---|
| `actor "f-deny" in atespace "lab-f" has no egress policy` | 对未配置出站策略的 Actor 执行 `get egress-policy` 的输出，此时处于默认拒绝状态。 | [6.2](#s-egresspolicy-and-default-deny) |
| `egress_policy.rules[2].tls_passthrough.ports: Required value` | TLS 透传规则必须显式声明 `ports`。 | [6.2](#s-egresspolicy-and-default-deny) |
| `Error: failed to connect to ate-api-server: no ready api pods in ate-system` | ate-system 中没有就绪的 `ate-api-server` Pod。实测中一次因 Postgres 宕机导致，另一次因节点重启后 `ate-api-server` 尚未就绪导致。 | [8.2](#s-when-a-dependency-is-down), [4.3](#s-placement) |
| `Error: failed to create actor: rpc error: code = AlreadyExists desc = Actor d2 already exists` | 尝试复用因节点宕机而卡在 `ACTOR_STATE_DELETING` 的 Actor 名称。 | [8.2](#s-when-a-dependency-is-down) |
| `Error: failed to create actor: rpc error: code = FailedPrecondition desc = Tag not found` | 对黄金标签已被删除的模板执行 `create actor --template`；此时 `get actor-templates` 仍会显示该标签 ID。 | [3.4](#s-snapshot-fidelity-and-where-a-snapshot-lives) |
| `Error: failed to create tag: rpc error: code = Aborted desc = another operation is in progress for this actor` | 对因节点停止而卡在恢复流程中的 Actor 执行 `create tag`。 | [8.2](#s-when-a-dependency-is-down) |
| `Error: failed to create tag: rpc error: code = FailedPrecondition desc = Actor lab-n/t1 must be ACTOR_STATE_SUSPENDED to be tagged (got: ACTOR_STATE_RESUMING)` | 对非挂起状态的 Actor 执行 `create tag`；我们也见过 `got: ACTOR_STATE_CRASHED` 的同类报错。 | [3.4](#s-snapshot-fidelity-and-where-a-snapshot-lives), [8.2](#s-when-a-dependency-is-down) |
| `Error: failed to create actor template: rpc error: code = InvalidArgument desc = actor_template.golden_egress_policy: Forbidden` | 模板使用了预览字段，而服务端或客户端缺少 `--preview` 开关。 | [8.5](#s-limits-at-v1-0-0) |
| `Error: failed to list actors: rpc error: code = PermissionDenied desc = permission denied: principal "user:system%3Aserviceaccount%3Aate-users%3Aalice" lacks "can_list_actors" on "atespace:lab-v"` | 令牌有效，但没有任何访问策略授予该权限。其他调用会对应显示 `can_create_actor`、`can_list_workers`、`can_list_atespaces` 或 `can_create_access_policy`。 | [5.2](#s-access-policies) |
| `Error: failed to list actors: rpc error: code = Unauthenticated desc = invalid bearer token` | 令牌文件中不包含针对受众 `api.ate-system.svc` 的有效令牌。 | [5.1](#s-client-authentication) |
| `Error: failed to resume actor: rpc error: code = Unavailable desc = while calling atelet Restore` | 控制面刚从节点重启恢复后的最初几秒内发起恢复，此时 Worker 尚未重新注册。 | [4.3](#s-placement) |
| `Error: failed to resume actor: rpc error: code = Unavailable desc = worker b17a6492-9643-42f1-bfdb-8bb88ee46772 assigned to actor lab-c/w1 is unavailable` | 几秒后再次发起恢复，重启前的原 Worker 已被标记为不可用。对于节点已停止的 Actor 执行 `resume actor` 也会返回同一报错。 | [4.3](#s-placement), [8.2](#s-when-a-dependency-is-down) |
| `Error: failed to revert actor: rpc error: code = Aborted desc = another operation is in progress for this actor` | 对因节点停止而卡在恢复流程中的 Actor 执行回退。 | [3.5](#s-crashed-and-revertactor) |
| `Error: failed to revert actor: rpc error: code = FailedPrecondition desc = Actor lab-n/p3 is not in a revertable state (got: ACTOR_STATE_RESUMING, want one of [ACTOR_STATE_RUNNING ACTOR_STATE_CRASHED]` | 对卡在已停止节点上 `ACTOR_STATE_RESUMING` 的 Actor 执行回退。我们的日志截断了末尾；源码中完整文本结尾为 `, or ACTOR_STATE_SUSPENDED with a node-local snapshot)`，表示回退还接受带有节点本地快照的已挂起状态。 | [3.5](#s-crashed-and-revertactor) |
| `Error: failed to revert actor: rpc error: code = Unavailable desc = while calling atelet Terminate` | 对节点已停止的 Actor 执行回退。Actor 会停留在 `ACTOR_STATE_REVERTING`，宕机期间每次重试均报同一错误；节点及其 `atelet` 恢复后再次执行回退于 0.2 s 内成功。 | [3.5](#s-crashed-and-revertactor), [8.2](#s-when-a-dependency-is-down) |
| `Error: failed to suspend actor: rpc error: code = FailedPrecondition desc = MarkSuspending prerequisite not met for Actor: lab-n/d2 (got: ACTOR_STATE_RESUMING, want ACTOR_STATE_RUNNING)` | 对非运行状态的 Actor 执行挂起（该实例卡在已停止节点的 `ACTOR_STATE_RESUMING`）。 | [8.2](#s-when-a-dependency-is-down) |
| `Error: failed to suspend actor: rpc error: code = Internal desc = internal server error: workflow failed at step CallAteletSuspend: actor lab-c/j1 crashed` | 执行挂起时发现沙箱已死亡，Actor 随即转为崩溃状态。 | [8.3](#s-symptom-cause-fix) |
| `Error: failed to update actor: rpc error: code = FailedPrecondition desc = actor must be ACTOR_STATE_SUSPENDED to change its actor template (got: ACTOR_STATE_RUNNING)` | 对运行中的 Actor 执行 `update actor --template`，必须先将其挂起。 | [3.1](#s-actortemplate-and-the-golden-snapshot) |
| `Error: manifest for actor "f-main" in atespace "lab-f" lacks the metadata.uid and metadata.version preconditions that "get egress-policy -o yaml" prints` | 更新出站策略时必须指定要替换的 metadata.uid 与 metadata.version。 | [6.2](#s-egresspolicy-and-default-deny) |
| `Error: rpc error: code = Unavailable desc = while calling atelet Terminate` | 对节点已停止的 Actor 执行 `delete actor`，Actor 会停留在 `ACTOR_STATE_DELETING`。 | [8.2](#s-when-a-dependency-is-down) |
| `Error: unknown flag "-A"` | `get workers` 不支持全 atespace 标志，它默认列出所有命名空间。 | [2.2](#s-kubectl-ate) |
| `Error: while building the envoy-dataplane image: exit status 125` | 从源码构建安装时缺少 `docker buildx`。 | [2.1](#s-install-with-ate-setup) |
| `global has no access policy` | 在新安装集群上执行 `get access-policy --global` 的提示，此时仅引导所有者拥有全局角色。 | [5.2](#s-access-policies) |
| `Unable to connect to the server: EOF` | `kubectl` 无法连接 Kubernetes API Server，但运行中的 Actor 仍正常处理请求。 | [8.2](#s-when-a-dependency-is-down) |
| `unknown flag: --platform` | Docker 缺少 buildx 插件，该行出现在上方构建报错之前。 | [2.1](#s-install-with-ate-setup) |
| `Warning: no --token-file given; acting as the shared identity system:serviceaccount:ate-system:ate-client rather than as yourself. Pass --token-file to act as yourself.` | 未指定 `--token-file`，CLI 回退使用共享身份。 | [5.1](#s-client-authentication) |

## API 返回的 gRPC 状态码 {#s-ref-errors-from-the-api-as-status-codes}

| 状态码 | 触发场景 | 章节 |
|---|---|---|
| `FAILED_PRECONDITION` | 在不允许的状态下调用生命周期方法，例如恢复崩溃中的 Actor 或删除非空 atespace。 | [状态参考](#s-ref-states) |
| `ABORTED` | 写入时传入了过期 `version`，或同一对象上有两个并发工作流。源码中的描述文本包括：`concurrent update conflict, please retry`（Actor 或 Worker）、`EgressPolicy version conflict` 以及 `another operation is in progress for this actor`。 | [API 方法参考](#s-ref-api-methods) |
| `InvalidArgument` | 清单未通过校验，例如规则缺少 ports。 | [6.2](#s-egresspolicy-and-default-deny) |
| `Internal` | 某工作流步骤执行失败，报错文本会点名具体步骤。 | [8.3](#s-symptom-cause-fix) |

## 来自 kagent CLI 的报错 {#s-ref-errors-from-the-kagent-cli}

| 错误文本 | 含义 | 章节 |
|---|---|---|
| `bind: address already in use` | 两个 CLI 调用同时试图在 8083 端口开启端口转发。 | [7.1](#s-kagent-on-substrate) |
| `kubectl port-forward exited before the server became ready` | 同一并发冲突报错的第一行。 | [7.1](#s-kagent-on-substrate) |

Sources: capture/lab/P-node-loss/40-balt-suspend-resume-delete.tsv, capture/lab/P-node-loss/60-d-running.tsv, capture/lab/P-node-loss/74-second-revert.tsv, capture/lab/P-node-loss/80-tag-rescue.tsv, capture/lab/P-node-loss/96-golden-tag-deleted.txt, capture/lab/Q-network/g-dependency-loss-agw/12-probe-incluster.tsv, capture/lab/Q-network/i-model-gateway/20-results-agentgateway.txt, capture/lab/Q-network/i-model-gateway/20-results-envoy.txt, capture/lab/Q-network/i-model-gateway/41-egress-503-line.log, capture/lab/Q-network/i-model-gateway/44-envoy-egress-503.excerpt.log, capture/lab/Q-network/m-router-ports/agentgateway/10-port-probes.tsv, capture/lab/Q-network/m-router-ports/agentgateway/11-port-probes-supplement.txt, capture/lab/V-validation/06-template-move/10-move.tsv, capture/lab/V-validation/07-cross-namespace-pool/10-cross.tsv, capture/lab/V-validation/08-access-control/10-access.tsv, capture/lab/V-validation/10-preview-feature/10-preview.tsv, capture/lab/V-validation/11-process-exit-long-watch/10-watch.tsv, capture/lab/V-validation/12-suspend-during-request/10-inflight.tsv, capture/lab/N-demos/failure-drill/drill-run.log, capture/lab/L-gaps/multinode/70-stop-after-upload.tsv, capture/lab/L-gaps/multinode/75-stop-after-upload-revert.tsv, capture/lab/L-gaps/multinode/80-stop-before-upload.tsv, capture/lab/L-gaps/multinode/90-stop-while-running.tsv, capture/lab/L-gaps/multinode/93-after-node-return.tsv, capture/lab/L-gaps/restart/10-poll.tsv, capture/lab/I-capacity/01-unplanned-full-pool-503.tsv, capture/lab/B-lifecycle/20-trace-ops.tsv, capture/lab/D-durability/30-local-loss.tsv, capture/lab/D-durability/40-node-reboot.tsv, capture/lab/D-durability/44-r1-after-reboot.yaml, capture/lab/J-container-death/10-trace.tsv, capture/lab/E-dependency-loss/12-probe-incluster.tsv, capture/lab/E-dependency-loss/12-probe-proxy.tsv, capture/lab/E-dependency-loss/14-T1-cli-during.txt, capture/lab/E-dependency-loss/16-T3-kubectl-during.txt, capture/lab/G-dataplane/envoy/ingress-auth/, capture/lab/G-dataplane/agentgateway/ingress-auth/, capture/lab/F-egress/envoy/20-results.txt, capture/lab/F-egress/agentgateway/20-results.txt, capture/lab/F-egress/envoy/19-first-run-update-refused.txt, capture/lab/F-egress/envoy/19b-second-run-passthrough-ports-required.txt, capture/lab/A-quickstart/20-deploy-ate-system.FAILED-no-buildx.log, capture/lab/A-quickstart/60-state.log, capture/lab/A-quickstart/50-create-actor.log, capture/lab/K-kagent/latency/D-par-5.err; v1.0.0 标签处的 api/ateapi/v1/ateapi.proto（方法注释中的状态码）、cmd/atenet/internal/router/ingress/errors.go、cmd/ateapi/internal/controlapi/workflow.go、workflow_revert.go、actor.go、worker.go 与 egress_policy.go；agentgateway v1.7.0 crates/agentgateway/src/proxy/mod.rs 与 crates/agentgateway/src/http/substrate/ingress.rs。
