# 图表索引

> 按顺序汇总本手册的全部图表，以及每张图注所提出的单一核心论断。

每行均可点击跳转到对应图表，核心论断取自该图表块的 `claim:` 字段。图中的实测数据源自[我们的实验记录](manuals/agent-substrate-101/capture/lab)，统计图表则直接读取[汇总文件](manuals/agent-substrate-101/capture/lab/summary)。其中图 1.2b 与图 6.6 例外，它们直接读取原始记录文件。图表色调沿用导读部分的约定：

- 蓝色表示 Substrate 控制面：`ate-api-server`、`ate-controller` 与 `ate-idp-server`
- 紫色表示 Worker 与沙箱：`atelet`、Worker Pod、gVisor 与 microVM
- 绿色表示 Actor，即你运行的工作负载
- 梅红色表示智能体框架与模型调用：kagent 与模型
- 橄榄色表示客户端与集群外部主机
- 靛蓝色表示数据面：`atenet-router`、`atenet-egress`、Envoy 与 agentgateway
- 琥珀色表示生命周期状态或状态之间的转换步骤
- 青色表示持久状态：Postgres、对象存储与快照
- 玫瑰色表示故障：崩溃的 Actor、500、503 或丢失的调用
- 灰色表示 Substrate 外部：Kubernetes、节点与运维人员

```figure-index
```

Sources: front.md 与 sections/ 下各文件的 figure 块；manual.json（palette）
