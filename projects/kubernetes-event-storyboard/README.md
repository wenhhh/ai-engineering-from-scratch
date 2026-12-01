# Kubernetes 事件分镜（Kubernetes Event Storyboard）

帮助值班工程师检查导出的 Kubernetes 事件与工作负载快照。对重复事件进行分组，区分观测时间（observation time）与发生时间（occurrence time），并将每条建议的排查方向关联到具体对象标识与发布修订版本（rollout revision）。最终导出用于辅助分析的 HTML 时间线与脱敏 JSON 上下文包。

仅使用标准库。共四个阶段，约八小时。评分器将验证 Go 与 TypeScript 实现。

## 构建步骤

1. [解析事件与工作负载快照](stages/01-parse-snapshots/docs/en.md)
2. [在保留时间戳的前提下分组重复事件](stages/02-group-occurrences/docs/en.md)
3. [将证据关联到工作负载修订版本](stages/03-connect-revisions/docs/en.md)
4. [导出脱敏后的助手上下文包](stages/04-export-storyboard/docs/en.md)

```bash
python3 scripts/project_test.py kubernetes-event-storyboard --init /tmp/kubernetes-event-storyboard-work
python3 scripts/project_test.py kubernetes-event-storyboard --stage 1 --path /tmp/kubernetes-event-storyboard-work --strict
python3 scripts/project_test.py kubernetes-event-storyboard --all --solution --strict
```

在完成实现之前，全新的起始代码会报错失败。运行参考解答永远不会授予学习者结业证书。

## 运行你自己的快照包

```bash
cd projects/kubernetes-event-storyboard/solution
go run . --input fixtures/rollout.json --out /tmp/context-pack.json
node --experimental-strip-types cli.ts /tmp/context-pack.json /tmp/timeline.html
python3 demo.py
```

输入包装了导出的 core/v1 Kubernetes 列表：`{observedAt:"RFC3339",events:{items:[...]},workloads:{items:[...]}}`。工作负载可以包含 Pod、ReplicaSet 和 Deployment。请包含解析修订版本所需的所有者（owner）快照；缺失或冲突的修订版本证据将保持为未知状态。这是一个离线快照适配器，不需要集群凭据或实时集群访问权限。

发生时间范围属于事件序列本身；observedAt 是你采集快照的观测时间。同一事件 UID 多次导出快照中的计数按最大值去重；不同事件 UID 的计数则求和。该上下文包不会恢复丢失的事件，也不证明不同时钟之间的事件先后顺序。

Go CLI 会输出 schema-version-1 的 JSON。TypeScript 会读取该产物，并渲染一个支持响应式布局、经过转义的 HTML 时间线，附带 Warning 筛选器与上下文下载功能。可直接打开 /tmp/timeline.html，或使用本地 HTTP 服务器托管其所在目录。事件消息和工作负载载荷会被省略；对象名称、UID、原因（reason）和修订版本号仍会保留。对外共享该上下文之前，请先审阅这些标识信息。

关于底层对象模型，请参阅 [Core Event API](https://kubernetes.io/docs/reference/kubernetes-api/core/event-v1/) 与 [Kubernetes 对象名称与 UID](https://kubernetes.io/docs/concepts/overview/working-with-objects/names/)。

## 完成凭据

```bash
python3 scripts/project_test.py kubernetes-event-storyboard --all --path /tmp/kubernetes-event-storyboard-work --strict --report /tmp/kubernetes-event-storyboard-result.json
```

本地报告属于未签名的自报凭据。可编辑交互图用于计算演示数值；CLI 则运行你的实际实现。
