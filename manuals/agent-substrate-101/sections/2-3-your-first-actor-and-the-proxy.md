# 你的第一个 Actor 与 kubectl ate proxy

> `kubectl ate proxy` 是专供本机使用的工具：它通过 Kubernetes API server 建立隧道，因此当 API server 宕机时它会失效，而此时 Actor 流量仍在继续。

安装已经完成，你想亲眼看看一个 Actor 如何响应。快速入门给了你两条命令和一个 `curl`，一切正常。接着你把同样的 proxy 命令放进了测试脚本。集群控制面一重启，所有请求全部超时，而 Actor 本身其实安然无恙。

学完本节后，你可以创建一个 Actor、通过 `kubectl ate proxy` 访问它，并将其挂起。你还能说明为什么 proxy 不能承载真实业务流量，以及真实客户端应该如何替代它。

## 创建 Actor {#s-your-first-actor-and-the-proxy-create-the-actor}

计数器示例创建了名为 `ate-demo-counter` 的 atespace，并在其中创建了名为 `counter` 的模板。用该模板创建一个 Actor：

```bash
kubectl ate create actor my-counter-1 -a ate-demo-counter --template counter
```

该命令会打印出新建的 Actor。在我们的运行中，其状态为 `ACTOR_STATE_SUSPENDED`，Worker Pod 为 `<none>`，版本为 1。[第 2.2 节](#s-kubectl-ate)展示了该输出。

新建的 Actor 不占用任何 Worker，也没有启动任何进程。create 调用只是向 Postgres 写入了一行记录，并将该 Actor 指向其模板的黄金快照。在其中一项测试里，我们在一个只有 3 个 Worker 的池中创建了 131 个尚未运行过的 Actor。

## 启动代理 {#s-your-first-actor-and-the-proxy-start-the-proxy}

在单独的终端里启动代理。它会在前台持续运行：

```bash
kubectl ate proxy actor my-counter-1 -a ate-demo-counter
```

```listing
title: 代理启动后的输出
source: capture/lab/B-lifecycle/01-proxy.log
lang: text
---
Proxying 127.0.0.1:8000 -> ate-demo-counter/my-counter-1:80
```

若不指定端口参数，代理会将本地 8000 端口转发到 Actor 的 80 端口。要自定义端口，可添加 `local:remote` 格式的端口对，例如 `8080:80` {{docs}}。除非传入 `--address`，否则代理仅监听在 `127.0.0.1` 上 {{code}}。

**代理：** `kubectl ate proxy actor` 是一个本地监听器，负责通过 `atenet-router` 将 TCP 流量转发给单个 Actor。它为你完成三件事：打开通往路由器的端口转发；获取身份为 `atenet-client` 的客户端证书；以及向路由器指明目标 Actor。

安装时必须允许该身份。这正是 [第 2.1 节](#s-install-with-ate-setup) 中的安装命令通过 `--ingress-allowed-spiffe-ids` 传入 `atenet-client` 名称的原因。若缺少该标志，路由器不会放行任何客户端，代理也就无法触达任何 Actor {{docs}}。

## 发送请求 {#s-your-first-actor-and-the-proxy-send-requests}

在第二个终端中发送请求：

```bash
curl -X POST http://localhost:8000/
```

连续发送几次。以下是我们记录的前三次请求：

```listing
title: 前三次请求记录
source: capture/lab/B-lifecycle/10-trace.tsv
lang: text
note: 节选自追踪记录中的三行。各列依次为时间、事件、状态码、耗时（秒）和响应体。
---
2026-11-12T10:14:21.837Z	call-1	200	0.358379	preserved memory count: 1 | preserved file counter: 1 | preserved rootfs counter: 1
2026-11-12T10:14:21.944Z	call-2	200	0.090770	preserved memory count: 2 | preserved file counter: 2 | preserved rootfs counter: 2
2026-11-12T10:14:22.030Z	call-3	200	0.066903	preserved memory count: 3 | preserved file counter: 3 | preserved rootfs counter: 3
```

计数器示例维护着三个计数：一个在内存中，一个在文件里，一个在根文件系统中。这里三者同步递增。后续当快照保存的范围小于完整内存时，这三者的区别就会显现出来，[第 3.4 节](#s-snapshot-fidelity-and-where-a-snapshot-lives)会用到它们。

第一次请求唤醒恢复了该 Actor。现在它占用了某个 Worker：

```listing
title: 运行 my-counter-1 的 Worker
source: capture/lab/B-lifecycle/13-workers.txt
lang: text
note: 省略了警告输出行。
---
NAME                                   POOL      STATE                 ACTORS   CPU(MILLICORES)   MEMORY        POD                                         AGE
ec15263e-4c0f-45eb-adc1-53f5f60c2331   counter   WORKER_STATE_ACTIVE   1/1000   1000/1000         512Mi/960Mi   ate-demo-counter/counter-7cc7dcd596-ffxwt   74s
```

请看 `CPU(MILLICORES)` 这一列。这一个 Actor 就占用了其所在 Worker 全部 1000 millicores 中的 1000 millicores。真正卡住容量的并不是 `ACTORS` 列中 1000 的数量上限，而是 CPU。因此，拥有 3 个 Worker 的示例池只能同时运行 3 个计数器 Actor，第 4 个必须等待。[第 4.5 节](#s-sizing-a-pool)会依据这些列来规划资源池容量。

## 手动挂起 Actor {#s-your-first-actor-and-the-proxy-suspend-it-yourself}

停止发送请求并观察该 Actor。它会一直保持在 `ACTOR_STATE_RUNNING`，Substrate 不会自动将它挂起。

**我们实测**过一次 24 vCPU、47 GB 内存 x86 服务器客户机上的情况。在 900 秒内我们未发送任何请求，并每 15 秒读取一次状态，全部 60 次采样结果均为 `ACTOR_STATE_RUNNING`。随后发送的下一次请求耗时 0.080 秒，并返回计数 6。

要释放 Worker，需要主动挂起该 Actor：

```bash
kubectl ate suspend actor my-counter-1 -a ate-demo-counter
```

**我们实测**过一次同一台客户机上的挂起操作。该命令在 0.40 秒内返回，状态变为 `ACTOR_STATE_SUSPENDED`。随后通过代理发送的下一次请求耗时 0.36 秒，并返回了下一个计数值，说明内存状态也恢复了回来。

这种默认挂起是异步的。新快照保存在节点本地，尚未上传到对象存储。[第 3.3 节](#s-suspendactor-and-resumeactor)解释了异步与同步两种模式，[第 3.5 节](#s-crashed-and-revertactor)则展示了节点副本丢失时会失去什么。

## proxy 依赖 Kubernetes API server {#s-your-first-actor-and-the-proxy-the-proxy-depends-on-the-kubernetes-api-server}

proxy 通过 Kubernetes 端口转发连向路由器，每一个字节都要经过 kube-apiserver。而集群内部的客户端不需要这一跳。[图 2.3](#fig-2-3) 将这两条路径并排对比。

```figure
id: fig-2-3
kind: comparison
title: kube-apiserver 宕机时通往同一 Actor 的两条路径
claim: 当 kube-apiserver 宕机 86 秒时，proxy 无法处理任何请求，而直接调用路由器的 Pod 成功处理了所有请求。
caption: A 列为操作员机器上的 kubectl ate proxy；B 列为集群内持有客户端证书的 Pod。两者每秒向同一个运行中的 Actor 发送一次请求。数据来自 capture/lab/summary/dependency-loss-x86.json。
```

**我们实测**过一次 16 vCPU、23 GB 内存 x86 服务器客户机上的两条路径，以每秒 1 次请求的速率持续测试。我们让 kube-apiserver 下线 86 秒。在这段时间内，经由 proxy 的 81 次请求全部失败（成功 0 次），每一次都撞上了客户端 9 秒超时限制；而来自集群内 Pod 的 86 次请求全部成功。在 kube-apiserver 恢复就绪后的 21 秒内，proxy 仍在继续失败。

```listing
title: 分析报告中的 kube-apiserver 故障记录
source: capture/lab/E-dependency-loss/20-analysis.txt
lang: text
note: 节选自第三次故障分析段落。计数窗口从故障前 10 秒开始，到故障后 90 秒结束。
---
== T3 kube-apiserver: down at +0 s, restore action at +86 s, dependency ready at +91 s
  proxy/running (VM, kubectl ate proxy)
     codes from -10 s: 200x9 000x105 200x59
     first failure at +0 s, last failure at +112 s (= +26 s from restore action, +21 s from dependency ready); failed 105 of 173
     failure latency p50 9.00 s max 9.00 s
     105x code=000 body=''
  incluster/running (pod, mTLS to router)
     codes from -10 s: 200x186
     no failures
```

因此，不要用 proxy 去判断 Substrate 的健康状况，也不要把 proxy 放在正式产品和 Actor 之间。proxy 反映的是你本机到集群的链路，只有直接调用路由器的 Pod 才能反映 Substrate 本身的状态。

## 真实客户端需要什么 {#s-your-first-actor-and-the-proxy-what-a-real-client-needs}

真实的客户端是一个 Pod。它需要三样东西，我们在测试中使用的 Pod 完整展示了这三点：

```listing
title: 调用路由器的客户端 Pod
source: capture/lab/E-dependency-loss/prober.yaml
lang: yaml
note: 省略了容器定义和卷挂载部分。
---
kind: Pod
…
metadata: {name: e-prober, namespace: ate-system, labels: {app: e-prober}}
…
  serviceAccountName: atenet-client
…
      - podCertificate: {credentialBundlePath: credential-bundle.pem, keyType: ECDSAP256, signerName: podidentity.podcert.ate.dev/identity}
…
      - clusterTrustBundle: {labelSelector: {matchLabels: {podcert.ate.dev/canarying: live}}, path: trust-bundle.pem, signerName: servicedns.podcert.ate.dev/identity}
```

1. **受允许的身份。** 该 Pod 以 `ate-system` 中的 ServiceAccount `atenet-client` 运行。这正是 `--ingress-allowed-spiffe-ids` 中配置的身份。安装程序不会自动创建这个 ServiceAccount，因此由我们手动创建。
2. **客户端证书。** `podCertificate` 卷向 Kubernetes 申请带有该身份的证书；`clusterTrustBundle` 卷则保存用于校验路由器的 CA 证书。
3. **目标请求头。** 每个请求都要在 `ate-target-actor` 请求头中指明目标 Actor，格式为 atespace、斜杠、再加上 Actor 名称。

该 Pod 发出的请求命令如下：

```bash
curl --cacert /run/ca/trust-bundle.pem \
  --cert /run/id/credential-bundle.pem --key /run/id/credential-bundle.pem \
  -X POST -H 'ate-target-actor: lab-e/e-run' \
  https://atenet-router.ate-system.svc:443/
```

白名单中的任意客户端都可以通过路由器访问任意 Actor {{docs}}。允许列表决定谁能进入路由器，而不限制每个客户端可以调用哪些 Actor。[第 5.1 节](#s-client-authentication)和[第 6.1 节](#s-the-router-and-ingress)分别深入介绍了身份认证与路由器。

```takeaways
- 可以自由创建 Actor，因为新建的 Actor 不占用任何 Worker。
- 通过 kubectl ate get workers 的 CPU 列查看一个 Worker 能同时运行多少个 Actor。
- 当 Actor 的工作完成后，由你主动将其挂起。
- 仅在你自己的本机上使用 kubectl ate proxy。
- 从携带客户端证书调用 atenet-router 的 Pod 中测试 Substrate 的健康状态。
```

Sources: 见 capture/lab/summary/failures-x86.json、capture/lab/summary/dependency-loss-x86.json、capture/lab/A-quickstart/50-create-actor.log、capture/lab/B-lifecycle/01-proxy.log、capture/lab/B-lifecycle/10-trace.tsv、capture/lab/B-lifecycle/13-workers.txt、capture/lab/B-lifecycle/20-trace-ops.tsv、capture/lab/E-dependency-loss/20-analysis.txt、capture/lab/E-dependency-loss/10-timeline.tsv、capture/lab/E-dependency-loss/12-probe-proxy.tsv、capture/lab/E-dependency-loss/12-probe-incluster.tsv、capture/lab/E-dependency-loss/prober.yaml、capture/lab/E-dependency-loss/loop.sh、capture/lab/E-dependency-loss/00-setup.log、capture/lab/_scripts/b1-lifecycle-idle.sh；以及 v1.0.0 下的 docs/reference/kubectl-ate.md、docs/reference/api-guide.md、cmd/ate-setup/commands.md 与 cmd/kubectl-ate/internal/cmd/proxy.go。
