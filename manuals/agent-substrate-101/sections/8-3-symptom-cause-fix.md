# 症状、根因与修复

> 我们记录下的每一种 Substrate 故障都有固定文本，结合报错文本、状态码与延迟三者即可唯一定位一个根因与一条修复路径。

智能体运行失败，客户端日志里记下一条 503。然而 Substrate 在 Worker 池满、Actor 崩溃、沙箱内进程死亡以及 API server 失联四种截然不同的场景下都会返回 503，而这四种场景需要四种完全不同的处置动作。单看状态码无法区分它们，响应体与响应延迟才可以。

学完本节后，你可以从日志里取出一段错误字符串，在这里查到对应行并立即动手修复。表中每一条报错文本都出自我们的真实运行记录，每一行也标注了阐释其背后机制的章节。[错误参考](#s-ref-errors)按字母顺序列出了同样的这批字符串。

## 从状态码与延迟开始排查 {#s-symptom-cause-fix-start-from-the-status-code-and-the-delay}

[图 8.3](#fig-8-3) 对单次发往 Actor 的请求失败做了分流。阅读响应体之前，先看一眼这次失败耗时多久：0.1 s 以内返回的失败来自一次主动判定；5 s 左右返回的失败则来自一次等待超时。

```figure
id: fig-8-3
kind: decision
title: 从失败请求定位根因
claim: 失败请求的延迟与响应体足以把共享 500 和 503 状态码的六种不同根因区分开来。
caption: 从上到下阅读。每一行先给出客户端观测到的失败表现，接着给出我们实证确认的根因，最后给出修复命令。数据来自 capture/lab/I-capacity/01-unplanned-full-pool-503.tsv、capture/lab/B-lifecycle/20-trace-ops.tsv、capture/lab/D-durability/30-local-loss.tsv、capture/lab/J-container-death/10-trace.tsv 与 capture/lab/E-dependency-loss/20-analysis.txt。
```

## 发往 Actor 的请求失败 {#s-symptom-cause-fix-a-request-to-an-actor-fails}

除非表内行另有注明，本手册记录的错误响应体均来自 Envoy 数据面。在 agentgateway 上状态码完全相同但响应体不同，具体差异见表格之后的小节。

| 症状 | 状态码与延迟 | 实证确认的根因 | 修复方式 | 章节 |
|---|---|---|---|---|
| `actor lab-c/b0-5 unavailable: no worker has room for the actor` | 5.06 s 后返回 503 | Worker 池中每个 Worker 的 CPU 都已被运行中的 Actor 占满，路由器用尽了 5 s 驻留预算。 | 挂起没有任务的 Actor，或扩容 Worker。也可重试：等待过程中第 2 s 空出来的 Worker 就能接住后续请求。 | [4.4](#s-request-parking), [4.5](#s-sizing-a-pool) |
| 同一段文本，出现在节点刚重启之后不久 | 5.06 s 后返回 503 | 控制平面把重启前的所有 Worker 标为不可用，而新 Worker 尚未重新注册完毕。在我们的第二次测试中该窗口持续 10 至 30 s。 | 先重试等待一分钟，再考虑扩容 Worker。 | [4.3](#s-placement), [8.2](#s-when-a-dependency-is-down) |
| `actor xa/x2 unavailable: no worker has room for the actor`，对应模板没有黄金标签的新建 Actor | 5.06 s 后返回 503 | 模板的 `workerSelector` 未匹配到任何 WorkerPool。Substrate 允许创建该模板，但实际报错文本与池满完全相同。 | 核对 selector 与池标签是否一致；重新创建一个带正确标签的新模板（模板创建后不可修改）。 | [3.6](#s-atespaces) |
| 先 504 空响应体，随后 5 至 8 s 后返回 `actor lab-n/u1 unavailable`，Actor 处于 `ACTOR_STATE_RESUMING` | 10 s 后返回 504，随后 503 | 已挂起 Actor 所在的节点已停机，但 Actor 仍绑定在该节点上：首次请求后在 `ACTOR_STATE_RESUMING` 停留了 5 分 33 s，并在停机命令后 5 分 44 s 变为 crashed，全程不会迁往其他节点。 | 故障期间切勿发送 `revert`：19 次中有 19 次被拒，否则会让 Actor 卡在 `ACTOR_STATE_REVERTING`。可用停机前打好的标签创建新 Actor（实测 1.2 s），或等节点恢复后再回退。 | [8.2](#s-when-a-dependency-is-down), [4.3](#s-placement) |
| 向节点正常的已挂起 Actor 发送首个请求返回 504 空响应体，Actor 处于 `ACTOR_STATE_RESUMING` | 10.05 s 后返回 504 | 快照较大且存储桶较远或较慢，导致恢复耗时超过 10 s。Envoy 停止继续等待路由器，但后台恢复仍在继续。 | 稍作停顿后重发请求，且不要执行 `revert`。在 32 轮测试中，32 次后续请求都成功返回了 200 与完整状态。 | [4.4](#s-request-parking), [8.1](#s-postgres-and-the-object-store) |
| Postgres 故障后发往某一个运行中 Actor 的每个请求都返回 504 空响应体，而其他 Actor 应答正常 | 10.01 s 后返回 504 | 根因未明。路由器记录了该 Actor 的 `ResumeActor` 调用但没有任何结果返回。我们在跨机器数据库的 2 次故障中遇到过 1 次。 | 对 `atenet-router` Deployment 执行 `kubectl rollout restart`，下一个请求在 0.33 s 内返回 200 与状态。执行 resume 或 suspend 命令均无效。 | [8.2](#s-when-a-dependency-is-down) |
| `AssignWorker prerequisite not met for Actor: lab-c/r1 (got: ACTOR_STATE_CRASHED, want ACTOR_STATE_SUSPENDED)` | 0.07 s 内返回 503 | Actor 已崩溃，Substrate 只能恢复处于挂起状态的 Actor。 | 执行 `kubectl ate revert actor`，然后重新发送请求。 | [3.5](#s-crashed-and-revertactor) |
| `error resuming actor lab-c/x1` | 0.08 s 内返回 500 | 快照只存在于单个节点上，而节点本地副本已经丢失；这次请求导致 Actor 进入崩溃态。 | 执行 `kubectl ate revert actor`；最近一次持久化快照之后的调用状态会丢失。 | [3.4](#s-snapshot-fidelity-and-where-a-snapshot-lives), [3.5](#s-crashed-and-revertactor) |
| `error resuming actor lab-c/r1`，出现在节点刚重启之后不久 | 0.41 s 内返回 500 | 请求在 Worker 重新注册完毕前到达，把已挂起的 Actor 打成了崩溃态。 | 执行 `kubectl ate revert actor`，并在所有 Worker 重新激活前暂缓放行请求。 | [8.2](#s-when-a-dependency-is-down) |
| `error resuming actor lab-e/e-run`，伴随一次客户端超时之后出现 | 0.3 至 8.3 s 后返回 500 | Postgres 离线，`ate-api-server` 无法读取 Actor 记录。 | 恢复数据库。普通请求通常几秒内恢复，新建恢复约半分钟后复原。 | [8.2](#s-when-a-dependency-is-down) |
| `error resuming actor sc-lab/t-128`，突发流量下且 `ate-api-server` 扩至 4 副本之后 | 0.66 至 1.35 s 后返回 500 | 内置 Postgres 耗尽了全部 100 个连接。API server 日志出现 `FATAL: remaining connection slots are reserved for roles with the SUPERUSER attribute (SQLSTATE 53300)` 或 `FATAL: sorry, too many clients already`，部分 Actor 随之崩溃。 | 将 `ate-api-server` 缩回 2 副本，并回退崩溃的 Actor。调高数据库连接上限的实验已排入下一版。 | [4.5](#s-sizing-a-pool) |
| `actor lab-e/e-run unavailable`，后面没有任何附加文本 | 3 至 5 s 后返回 503 | 路由器未收到 `ate-api-server` 的响应。我们在 `ate-api-server` 离线时见过它，在 Postgres 离线时（无论运行中还是已挂起 Actor）也见过完全相同的文本。 | 同时检查 `ate-api-server` Pod 是否就绪以及 Postgres 是否在线，文本本身无法区分这两者。 | [8.2](#s-when-a-dependency-is-down) |
| `upstream connect error or disconnect/reset before headers. reset reason: connection termination` | 约 0.06 s 内返回 503 | 沙箱内的主进程已经退出，但 Actor 状态仍显示 `ACTOR_STATE_RUNNING`。 | 用 `--mode sync` 执行挂起（该操作会失败并把 Actor 标为崩溃），随后执行回退。 | [3.5](#s-crashed-and-revertactor) |
| 同一段文本，出现在正在进行的在途请求上，随后 Actor 变成 `ACTOR_STATE_SUSPENDED` | 在执行挂起那一刻返回 503（本例 2.2 s 后） | 某处在该请求尚未结束时挂起了该 Actor。挂起不会等待在途请求完成，且挂起调用自身会报告成功。 | 重新发送该请求即可自动恢复 Actor；切记只挂起空闲状态的 Actor。 | [3.3](#s-suspendactor-and-resumeactor) |
| 同一段文本，且该 Actor 所在 Worker 显示 `WORKER_STATE_UNAVAILABLE` | 0.50 至 5.07 s 后返回 503 | 运行中 Actor 所在的节点已停机。较长的延迟将该行与进程退出区分开来。在我们长达 10 min 的探测中，该 Actor 状态一直显示 `ACTOR_STATE_RUNNING`。 | 切勿发送 `revert` 或 `delete`：执行 `revert` 会因 `while calling atelet Terminate` 失败并将 Actor 卡在 `ACTOR_STATE_REVERTING`。可用先前打的标签创建新 Actor，或等节点恢复后再回退。 | [8.2](#s-when-a-dependency-is-down), [3.5](#s-crashed-and-revertactor) |
| `AssignWorker prerequisite not met for Actor: lab-n/q2 (got: ACTOR_STATE_REVERTING, want ACTOR_STATE_SUSPENDED)` | 0.06 s 内返回 503 | 在 Actor 所在节点停机期间发起了回退操作，导致回退卡在半途未能完成。 | 先让节点上线并等待其 `atelet` 就绪，然后再发一次回退（某次测试中 0.2 s 即成功）。停机期间重发回退在 5 次测试里 3 到 28 次全部失败。 | [3.5](#s-crashed-and-revertactor), [8.2](#s-when-a-dependency-is-down) |
| 同一段文本，其中变为 `got: ACTOR_STATE_DELETING` | 0.07 s 内返回 503 | 在 Actor 所在节点停机期间执行了 `delete`，未能完成。此时若用同名新建 Actor 会报错 `AlreadyExists`。 | 让节点恢复上线；在此之前该名称将一直处于占用状态。 | [8.2](#s-when-a-dependency-is-down) |
| agentgateway 上返回 `ingress failed`，状态码为 500、504 或 503 | 0.04 至 5.0 s | Postgres 或 `ate-api-server` 离线。在 agentgateway 上这两者的响应体完全相同，甚至连未知 Actor 也是这段话。 | 检查 `ate-api-server` Pod 是否就绪且 Postgres 是否在线。实测运行中 Actor 在 Postgres 就绪 21 s 后恢复应答。 | [8.2](#s-when-a-dependency-is-down) |
| Envoy 上返回 `actor ate-demo-counter/does-not-exist not found`，agentgateway 上返回 `ingress failed` | 0.02 s 内返回 404 | 该 atespace 中不存在指定名称的 Actor。 | 检查 `ate-target-actor` 请求头拼写。 | [6.1](#s-the-router-and-ingress) |

### 在 agentgateway 上，请看状态码与响应头 {#s-symptom-cause-fix-on-agentgateway-read-the-status-code-and-the-header}

在 agentgateway 数据面上，响应体本身并不说明原因：Substrate 的所有入口失败一律返回 `ingress failed`，仅有一个例外 {{agentgateway}}——Worker 池满时会直接返回 `no worker has room for the actor`，但前面不带 `actor ... unavailable:`。

| 在 agentgateway 上你拥有的线索 | 从哪里获取 | 它能告诉你什么 |
|---|---|---|
| HTTP 状态码 | 响应本身 | 与上表相同的状态码：404、503、504、500、401 与 403。 |
| 响应头 `ate-error-reason` | 响应本身 | 网关提供的原因代码：v1.7.0 在等待队列满时设为 `LOT_FULL`，在 `ate-api-server` 未响应时设为 `API_UNAVAILABLE`。 |
| 日志行 `substrate ResumeActor failed` | `atenet-router` 的日志 | 来自 `ate-api-server` 的完整 gRPC 状态码与错误消息，例如 `Actor ate-demo-counter/does-not-exist not found`。 |
| Actor 状态 | `kubectl ate get actors` | 与 Envoy 上一样，可将崩溃的 Actor 与满载的池区分开来。 |

上述响应头规则来自源码：我们在 agentgateway 上的录制保留了状态码与响应体，但未保存响应头；日志行则来自我们的实测——在返回 404 `ingress failed` 时，网关日志中记录了完整原始消息。因此在 agentgateway 上请务必匹配状态码与响应头，切勿匹配响应体文本。

上表有三行共享 `error resuming actor` 文本，可通过 Actor 状态加以区分：若因节点本地副本丢失或重启后请求过早到达而触发，Actor 会处于 `ACTOR_STATE_CRASHED`；若因数据库暂时离线而触发，运行中 Actor 仍保持 `ACTOR_STATE_RUNNING`，后续请求会直接成功。

沙箱内进程退出是最隐蔽的一种故障：Actor 状态依然停留在 RUNNING，单看 Actor 列表完全看不出任何异常。

```listing
title: 进程已退出的 Actor
source: capture/lab/J-container-death/10-trace.tsv
lang: text
note: 连续三行记录；Actor j1 收到一个导致其进程以退出码 3 退出的请求。
---
2026-11-12T11:30:45.229Z	j1	exit-request	200	0.065314	exiting with code 3
2026-11-12T11:30:47.441Z	j1	state	ACTOR_STATE_RUNNING	kind-control-plane	SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen2:kind-control-plane
2026-11-12T11:30:47.518Z	j1	call	503	0.058459	upstream connect error or disconnect/reset before headers. reset reason: connection termination
```

**我们实测**了这一现象：环境为 x86 服务器虚拟机（24 vCPU，47 GB，嵌套 KVM），测试了三个 Actor。第一个在 14 s 内的 6 次采样中全部显示 RUNNING，而每次请求都返回此 503；另外两个在 20 分 36 秒内分别经历了 81 次与 80 次采样依然显示 RUNNING，20 次请求也全部返回此 503。在每次测试中，都是直到执行挂起报错 `workflow failed at step CallAteletSuspend: actor lab-c/j1 crashed`（或对应其他 Actor 名称）之后状态才发生转变。在此之前，每个已死 Actor 依然占用着所在 Worker 的 1 个 CPU。

内核因内存超限（OOM）杀死的进程则不同：在我们的测试中，那个 Actor 在 4 s 后的第二次采样中就已显示为 `ACTOR_STATE_CRASHED`。

**我们的立场：** 不要干等 Substrate 自己发现死进程。当你的编排框架收到这条 503 响应体时，立刻核对两件事：Actor 状态仍为 `ACTOR_STATE_RUNNING`，且所在 Worker 处于 active。确认后由编排框架主动依次执行挂起与回退。如果所在 Worker 已是 `WORKER_STATE_UNAVAILABLE`，说明是节点停机，此时绝不能执行回退。

## 安装失败 {#s-symptom-cause-fix-the-install-fails}

| 症状 | 实证确认的根因 | 修复方式 | 章节 |
|---|---|---|---|
| `unknown flag: --platform`，紧接着 `Error: while building the envoy-dataplane image: exit status 125` | 从源码安装会使用 `docker buildx` 构建 Envoy 镜像，而 Ubuntu 24.04 自带的默认 Docker 包未包含 buildx 插件。 | 改用预构建发布镜像安装；若必须从源码构建，先安装 `docker-buildx`。 | [2.1](#s-install-with-ate-setup) |
| `kubectl ate get workers -A` 报错 `Error: unknown flag "-A"` | Worker 并不隶属于单个 atespace，该命令默认列出所有命名空间的 Worker。可用过滤参数为 `-n`、`-l`、`-a`（按承载特定 atespace 的 Actor 过滤）与 `--sandbox-class`。 | 不加标志直接运行 `kubectl ate get workers`。 | [2.2](#s-kubectl-ate) |

```listing
title: 未安装 buildx 时从源码安装的报错
source: capture/lab/A-quickstart/20-deploy-ate-system.FAILED-no-buildx.log
lang: text
note: 日志末尾的两行，中间夹杂的 Docker 用法提示已截去。
---
unknown flag: --platform
…
Error: while building the envoy-dataplane image: exit status 125
```

这一步在运行 163 s 后才失败，报错来得很晚。文档列出的前置工具只有 Go、kubectl 与 Docker，并没有提到 buildx。

## Actor 无法访问外部主机 {#s-symptom-cause-fix-the-actor-cannot-reach-a-host}

| 症状 | 数据面 | 实证确认的根因 | 修复方式 | 章节 |
|---|---|---|---|---|
| 任何域名都返回 `status: NXDOMAIN` | 两者均如此 | 出口策略没有任何规则包含该主机；DNS 中继只解析白名单允许的域名。 | 添加包含完整主机名的出口规则。 | [6.3](#s-the-dns-relay) |
| HTTP 403，`egress denied` | Envoy | 请求目标地址没有任何规则放行。 | 将该主机加入策略，并通过域名而非裸 IP 调用。 | [6.2](#s-egresspolicy-and-default-deny) |
| HTTP 403，`actor egress policy denied` | agentgateway | 与上行同一根因，两种数据面使用了不同的报错文本。 | 相同的修复方式。 | [6.2](#s-egresspolicy-and-default-deny) |
| 连接被重置（connection reset），无 HTTP 响应 | Envoy | 该 Actor 完全没有配置任何出口策略。 | 为该 Actor 创建出口策略。 | [6.2](#s-egresspolicy-and-default-deny) |
| `egress_policy.rules[2].tls_passthrough.ports: Required value` | CLI | 透传规则没有默认端口。 | 在规则中显式补充 `ports` 字段。 | [6.2](#s-egresspolicy-and-default-deny) |
| `lacks the metadata.uid and metadata.version preconditions` | CLI | 更新策略必须指明待替换的当前版本号。 | 先通过 `get egress-policy -o yaml` 拷贝这两个字段再提交更新。 | [6.2](#s-egresspolicy-and-default-deny) |
| 配置了 `https` 规则的主机返回 HTTP 503 `upstream connection failed` | agentgateway | 目标主机使用了私有 CA 签发的证书，网关日志记录 `invalid peer certificate: UnknownIssuer`。 | 将包含你私有 CA 的根证书文件挂载覆盖代理容器中的根证书文件，并在每次安装器运行后重新应用。 | [6.4](#s-tls-interception) |
| HTTP 503，`upstream connect error or disconnect/reset before headers. reset reason: remote connection failure` | Envoy | 与上行同一根因，Envoy 日志记录为 `CERTIFICATE_VERIFY_FAILED`。 | 相同的修复方式。 | [6.4](#s-tls-interception) |
| 刚才还能通的连接突然返回 HTTP 403 | 两者均如此 | 对应规则刚被移除。即使在复用的连接上，下一条请求也会被拒绝——在 agentgateway 上约 1 s 后生效，在 Envoy 上约 5 至 9 s 后生效。 | 加回该规则，或按预期接受拒绝。 | [6.6](#s-the-dataplane-choice) |
| 修改了 Kubernetes Secret，但上游依然收到旧密钥 | agentgateway | 网关会缓存已获取的凭据长达 300 s。三次变更实测新值分别在 100.6 至 280.5 s 后才送达。 | 耐心等待 5 分钟，并在此窗口内保持旧密钥在上游依然有效。 | [6.5](#s-credential-injection) |
| 同样的模型调用比从普通 Pod 发起多花 0.6 s | 两者均如此 | 客户端在 `https` 规则下新建了一条 HTTPS 连接，与拦截端点的 TLS 握手耗时约 0.6 s。 | 复用持久连接；实测在已建立连接上同一请求只需 10 至 12 ms。 | [6.4](#s-tls-interception), [7.2](#s-agentgateway) |

被策略拦截的主机表面上看极像 DNS 故障，很容易把排查方向带偏到网络团队。在 kagent 测试中，使用短 Service 名 `mock-llm.kagent:8080` 返回了 403，而使用同一 Service 的完整域名则正常返回 200。出口策略只精确匹配 Actor 请求时使用的那个名字，因此请务必按规则里写的完整名称发起调用。

## 客户端无法连接或命令被拒 {#s-symptom-cause-fix-a-client-cannot-connect-or-a-command-is-refused}

| 症状 | 实证确认的根因 | 修复方式 | 章节 |
|---|---|---|---|
| `tlsv13 alert certificate required` | 客户端未向 agentgateway 路由器提供客户端证书。 | 为客户端签发一张来自集群签发机构的证书。 | [5.1](#s-client-authentication) |
| Envoy 返回 `certificate unknown`，agentgateway 直接重置连接 | 客户端身份不在入口白名单中。 | 通过 `--ingress-allowed-spiffe-ids` 将其 SPIFFE ID 加入白名单。 | [5.1](#s-client-authentication) |
| `Error: failed to connect to ate-api-server: no ready api pods in ate-system` | 没有处于就绪状态的 API Pod。一次测试中原因是 Postgres 离线；另一次测试发生在节点重启后 18 至 157 s 之间，当时 API Pod 尚未就绪。 | 先于 API server 检查 Postgres；若刚经历节点重启，则等待 API Pod 就绪。 | [8.2](#s-when-a-dependency-is-down) |
| `Unauthenticated desc = invalid bearer token` | `--token-file` 指向的文件内容不是有效令牌，或该 Kubernetes 令牌缺少 `api.ate-system.svc` 受众（audience）。 | 重新生成带有 `--audience api.ate-system.svc` 的令牌。 | [5.1](#s-client-authentication) |
| `PermissionDenied desc = permission denied: principal "user:system%3Aserviceaccount%3Aate-users%3Aalice" lacks "can_list_actors" on "atespace:lab-v"` | 令牌有效，但没有任何访问策略授予该主体允许此调用的角色。 | 将该主体加入对应 atespace 的访问策略；若作用域为 `global:root` 则需授予全局角色。 | [5.2](#s-access-policies) |
| `FailedPrecondition desc = actor must be ACTOR_STATE_SUSPENDED to change its actor template (got: ACTOR_STATE_RUNNING)` | 对运行中的 Actor 执行了 `kubectl ate update actor --template`。 | 先挂起该 Actor，再执行更新。 | [3.1](#s-actortemplate-and-the-golden-snapshot) |
| `InvalidArgument desc = actor_template.golden_egress_policy: Forbidden` | 该模板使用了预览特性，但服务端或客户端缺少对应的开启标志。报错信息未写明特性名称。 | 在服务端配置 `--preview` 带上特性名，并在调用 `kubectl ate` 时传入 `--preview`。 | [8.5](#s-limits-at-v1-0-0) |
| `create actor --template` 报错 `FailedPrecondition desc = Tag not found` | 该模板对应的黄金标签被 `kubectl ate delete tag` 删掉了。`get actor-templates` 仍列出该标签 ID 且 `ERROR` 列为空。 | 创建一个新模板；绝不要删除被模板引用且作用域为 `TAG_SCOPE_PUBLISHED` 的标签。 | [3.4](#s-snapshot-fidelity-and-where-a-snapshot-lives) |
| `failed to create tag: ... must be ACTOR_STATE_SUSPENDED to be tagged (got: ACTOR_STATE_RESUMING)` | 该 Actor 绑定在一台已停机的节点上，事故发生后再补建标签已经晚了。 | 务必在 Actor 处于挂起态且所在节点正常在线时提前创建标签。 | [8.2](#s-when-a-dependency-is-down) |
| `failed to revert actor: ... while calling atelet Terminate` | Actor 所在节点已停机。回退需要连接该节点上的 `atelet`，而该 Actor 现在卡在了 `ACTOR_STATE_REVERTING`。 | 停止重发回退；待节点恢复上线后，再执行一次回退。 | [3.5](#s-crashed-and-revertactor), [8.2](#s-when-a-dependency-is-down) |
| `failed to suspend actor: ... MarkSuspending prerequisite not met ... (got: ACTOR_STATE_RESUMING, want ACTOR_STATE_RUNNING)` 或 `failed to resume actor: ... worker ... assigned to actor ... is unavailable` | 该 Actor 绑定在已停机节点上的某个 Worker 上。 | 故障期间没有任何命令能救回它。使用预先创建的标签重建，或等待节点恢复。 | [8.2](#s-when-a-dependency-is-down) |
| `SSL: no alternative certificate subject name matches target hostname 'atenet-router.ate-system.svc.cluster.local'` | 客户端使用了长域名访问路由器，而路由器证书仅对短域名有效。 | 改用 `atenet-router.ate-system.svc` 发起请求。 | [6.1](#s-the-router-and-ingress) |
| `Unable to connect to the server: EOF` | Kubernetes API server 离线，但 Actor 仍在正常处理请求。 | 等待其恢复，并从集群内部发起 Actor 健康探测。 | [8.2](#s-when-a-dependency-is-down) |
| kagent CLI 报错 `bind: address already in use` | 每次调用 kagent CLI 都会在 8083 端口各自开启一个端口转发，并发调用时会发生端口冲突。 | 在后台常驻一个端口转发进程，让 CLI 统一指向该端口。 | [7.1](#s-kagent-on-substrate) |

```listing
title: 并发启动多个 kagent CLI 调用时的报错
source: capture/lab/K-kagent/latency/D-par-5.err
lang: text
note: 第一行错误仅截取末尾部分；同时启动的 8 次调用中有 5 次出现了相同报错。
---
… Error listen tcp4 127.0.0.1:8083: bind: address already in use unable to create listener: Error listen tcp6 [::1]:8083: bind: address already in use]
error: unable to listen on any of the requested ports: [{8083 8083}]): exit status 1
```

**我们实测**了 kagent CLI 的表现（环境为 x86 服务器虚拟机，16 vCPU，31 GB，在 kagent 实验中）：使用一个常驻端口转发后零失败，创建一个 Session 的中位耗时从每次重建端口转发时的 0.39 s（n=20）降至 0.17 s（n=32）。

## 找不到匹配行时怎么收集现场 {#s-symptom-cause-fix-when-no-row-matches}

在向他人求助或提交 issue 之前，先收集好四项信息：失败请求的状态码、耗时（秒）以及完整响应体；通过 `kubectl ate get actor -o yaml` 打印的 Actor 对象（含当前状态与每份快照）；通过 `kubectl ate logs actor --source lifecycle` 导出的生命周期日志；以及通过 `kubectl ate get worker` 获取的 Worker 列表（显示各池剩余容量）。

```takeaways
- 同时记录每次失败请求的耗时与响应体，因为相同的状态码对应着多种不同根因。
- 只要报错文本中提到 `ACTOR_STATE_CRASHED`，就执行 `kubectl ate revert actor`。
- 把 `upstream connect error` 响应体视作沙箱内死进程，先挂起再回退该 Actor。
- 动手前先查看 Worker 状态：对停机节点上的 Actor，既不要挂起也不要回退。
- 遇到 `no worker has room` 时先重试一会，不要急着盲目扩容 Worker。
- 在 Actor 内部见到 NXDOMAIN 时，先排查是否缺少出口规则，再去怀疑 DNS 本身。
- 一台机器上配置了多个集群时，别忘了给 `kubectl ate` 传入 `--context`。
```

Sources: capture/lab/summary/node-loss-x86.json, capture/lab/summary/bursts-one-node-x86.json, capture/lab/Z-bursts/10-run/40-errors/10-ate-api-server-59dcf8d6bf-srn4n.log, capture/lab/Z-bursts/10-run/37-router-errors.log, capture/lab/summary/network-x86.json, capture/lab/summary/rotation-x86.json, capture/lab/summary/dependency-loss-agw-x86.json, capture/lab/P-node-loss/40-balt-suspend-resume-delete.tsv, capture/lab/P-node-loss/74-second-revert.tsv, capture/lab/P-node-loss/80-tag-rescue.tsv, capture/lab/P-node-loss/96-golden-tag-deleted.txt, capture/lab/Q-network/g-dependency-loss-agw/12-probe-incluster.tsv, capture/lab/Q-network/i-model-gateway/20-results-agentgateway.txt, capture/lab/Q-network/i-model-gateway/20-results-envoy.txt, capture/lab/Q-network/m-router-ports/agentgateway/10-port-probes.tsv, capture/lab/L-gaps/multinode/70-stop-after-upload.tsv, capture/lab/L-gaps/multinode/75-stop-after-upload-revert.tsv, capture/lab/L-gaps/multinode/80-stop-before-upload.tsv, capture/lab/L-gaps/multinode/90-stop-while-running.tsv, capture/lab/L-gaps/restart/10-poll.tsv, capture/lab/I-capacity/01-unplanned-full-pool-503.tsv, capture/lab/I-capacity/13-parking-trace.tsv, capture/lab/B-lifecycle/20-trace-ops.tsv, capture/lab/D-durability/30-local-loss.tsv, capture/lab/D-durability/40-node-reboot.tsv, capture/lab/D-durability/44-r1-after-reboot.yaml, capture/lab/J-container-death/10-trace.tsv, capture/lab/E-dependency-loss/20-analysis.txt, capture/lab/E-dependency-loss/14-T1-cli-during.txt, capture/lab/E-dependency-loss/16-T3-kubectl-during.txt, capture/lab/A-quickstart/20-deploy-ate-system.FAILED-no-buildx.log, capture/lab/A-quickstart/02-steps.tsv, capture/lab/A-quickstart/60-state.log, capture/lab/F-egress/envoy/20-results.txt, capture/lab/F-egress/agentgateway/20-results.txt, capture/lab/F-egress/envoy/19-first-run-update-refused.txt, capture/lab/F-egress/envoy/19b-second-run-passthrough-ports-required.txt, capture/lab/G-dataplane/envoy/ingress-auth/, capture/lab/G-dataplane/agentgateway/ingress-auth/, capture/lab/K-kagent/latency/D-par-5.err, capture/lab/K-kagent/latency/timings.tsv, capture/lab/K-kagent/probes/egress-errors-sample.txt, capture/lab/summary/failures-x86.json, capture/lab/summary/parking-x86.json, capture/lab/V-validation/06-template-move/10-move.tsv, capture/lab/V-validation/07-cross-namespace-pool/10-cross.tsv, capture/lab/V-validation/08-access-control/10-access.tsv, capture/lab/V-validation/10-preview-feature/10-preview.tsv, capture/lab/V-validation/11-process-exit-long-watch/10-watch.tsv, capture/lab/V-validation/12-suspend-during-request/10-inflight.tsv, capture/lab/N-demos/failure-drill/drill-run.log; cmd/kubectl-ate/internal/cmd/worker.go, cmd/kubectl-ate/internal/cmd/actor.go, cmd/atenet/internal/router/ingress/errors.go 与 cmd/ateapi/internal/controlapi/workflow_revert.go（对应 v1.0.0）; agentgateway v1.7.0 crates/agentgateway/src/proxy/mod.rs 与 crates/agentgateway/src/http/substrate/ingress.rs（`ingress failed` 响应体与 `ate-error-reason` 响应头）; capture/lab/G-dataplane/agentgateway/ingress-auth/51-rightid-results.txt, capture/lab/G-dataplane/agentgateway/ingress-auth/52-router-log-agentgateway.log., capture/lab/summary/remote-store-x86.json, capture/lab/summary/remote-postgres-x86.json, capture/lab/X-remote-store-pg/50-pg-tests/37-follow-up.txt, capture/lab/X-remote-store-pg/50-pg-tests/42-x-run-router-restart.txt
