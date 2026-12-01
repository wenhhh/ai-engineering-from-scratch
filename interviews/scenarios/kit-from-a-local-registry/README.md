---
id: kit-from-a-local-registry
title: 本地镜像仓库的套件与三次拒绝
card: scenarios
kind: incident
level: 2
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [debugging, design-review]
tags: [sandbox, kits, oci, buildx, allowlist]
minutes: 20
lessons: []
manuals: [docker-sandboxes-101#s-syntax-docker-sandbox-kit-3-and-kit-yaml, docker-sandboxes-101#s-sbx-kit-pack-push-sign-and-verify, docker-sandboxes-101#s-ref-sources-and-the-conflicts-register]
practice: []
cheatsheet: []
related: []
updated: 2026-11-03
system:
  version: sbx v0.47.0
  model: none; shell commands inside the sandbox
  hardware: one Mac with the microVM runtime
source:
  - manuals/docker-sandboxes-101/capture/out/28-kit-inspect.txt
  - manuals/docker-sandboxes-101/capture/out/28-kit-inspect-source.txt
  - manuals/docker-sandboxes-101/capture/out/28-buildx.txt
  - manuals/docker-sandboxes-101/capture/out/28-buildx-docker-driver.txt
  - manuals/docker-sandboxes-101/capture/out/13-kit-v3-validate.txt
  - manuals/docker-sandboxes-101/capture/out/12-validate.txt
  - manuals/docker-sandboxes-101/sections/4-1-syntax-docker-sandbox-kit-3-and-kit-yaml.md
  - manuals/docker-sandboxes-101/sections/4-3-sbx-kit-pack-push-sign-and-verify.md
  - manuals/docker-sandboxes-101/sections/r-7-sources-and-the-conflicts-register.md
---

## Situation

某平台团队编写了他们的第一个 v3 套件（kit），这是一个带有一条允许访问主机规则的 Shell 工作负载，并将其推送到了团队自己的镜像仓库。在采集中，位于 `localhost:15000` 的本地仓库充当了这一角色。随后三条命令接连失败。对已推送的引用执行 `sbx kit inspect` 时，提示套件因来源不在允许列表中而无法安装；对源码目录执行 `sbx kit inspect` 时尝试构建，却因导出器报错而中止；对同一目录执行 `sbx kit validate` 时，则提示该套件是 v3 源码套件且加载路径上没有套件构建器。一名工程师得出结论称 v3 套件在当前版本中无法工作，提议将其重写为 v2 混入（mixin）。

你拿到了这三次失败输出、使用两个不同构建器驱动执行推送的构建日志，以及同一目录树中一个 v2 混入的校验输出。

## Evidence

- [被拒绝的 inspect 建议的两项设置及其退出码](evidence/the-refused-inspect.txt)
- [对 v3 源码目录执行 sbx kit inspect](evidence/inspect-of-the-source-directory.txt)
- [使用 docker-container 构建器开始的构建日志](evidence/the-driver-that-worked.txt)
- [docker-container 构建的导出与推送步骤](evidence/what-the-container-driver-exported.txt)
- [使用宿主机守护进程默认驱动进行的同一构建](evidence/what-the-default-driver-exported.txt)
- [对 v3 源码套件执行 sbx kit validate](evidence/validate-on-the-v3-directory.txt)
- [对 v2 混入执行 sbx kit validate](evidence/validate-on-the-v2-mixin.txt)

## Questions

1. 三次失败、一个结论。在查看构建日志之前，先按发出消息的组件对这些失败进行归类。
2. 哪些 `sbx kit` 命令接受 v3 套件，哪些不接受？
3. 两次构建使用了不同的驱动。各自导出了什么，哪个结果才是真正的套件？
4. 允许列表（allowlist）拒绝保护了什么，提示建议的两项设置中你应当应用哪一项？
5. 在修复这三项原因后，套件如何进入沙箱运行，手册又坦承它没有采集到什么？

## Walkthrough

1. **区分不同代际的套件工具。** `sbx kit validate` 对 v2 混入返回 `VALID`，却将 v3 目录作为缺少构建器的 v3 源码套件拒绝了。手册针对冲突 C13 的裁定指出，`validate`、`pack`、`push` 和 `pull` 属于 v1 和 v2 的工具链。v3 套件本身就是 OCI 镜像，使用 Docker 工具构建并推送。因此 `validate` 失败并不是缺陷：这个命令本就不是为 v3 套件设计的。
2. **对照驱动阅读两份构建日志。** 成功的构建运行在 `docker-container` 构建器上。它的导出步骤写入了镜像层、清单、配置、证明清单以及清单列表，随后推送了清单。另一次构建运行在宿主机守护进程的 `docker` 驱动上；它的导出写入了一个镜像、为其命名并用 docker 推送，没有任何清单列表，也没有任何证明。手册随后检查了镜像仓库：默认驱动推送的是不带任何注解的 Docker schema 2 清单，而没有描述符注解的镜像在任何消费端看来都不是一个套件。第二次推送表面上成功了，产出的却是一个没有任何沙箱能用的东西。
3. **在此背景下解读源码目录 inspect 的失败。** 对目录执行 `sbx kit inspect` 试图使用宿主机守护进程构建该套件，而 `docker` 驱动不支持 OCI 导出器。修复方法与第 2 步相同：换用 `docker-container` 构建器，或使用报错信息中提到的 containerd 镜像存储。
4. **阅读准入规则。** 对已推送引用的拒绝来自 `kit.allowedSources`，正如冲突 C40 所记录，该项自 v0.34.0 起默认为 `docker.io/`。报错信息建议了两个值。应当添加仓库前缀 `localhost:15000/m101/`，而不要设为 `*`：报错自身就明确指出不建议允许任意远程来源。成功构建日志中的描述符行点明了前端版本 `3.0.0-m.8`（一个里程碑版本），因此工单中也应记录所固定的前端版本。
5. **通过引用运行。** v3 工作负载通过 `sbx run` 或 `sbx create` 将引用放在智能体名称的位置来消费，且一个沙箱不能混用 v3 套件与 v1 或 v2 套件。手册坦率说明，由于采集套件从不修改 `sbx settings`，因此没有任何采集记录展示 sbx 实际运行 v3 套件。汇报时应如实说明这一点。

## Resolution

这里总共有三个相互独立的配置原因，没有一个是版本损坏：其中 `sbx kit` 制品命令属于 v1 和 v2 工具链，因此对 v3 目录运行 `validate` 本身就是用错了命令。默认的 `docker` 构建驱动无法导出 OCI 镜像，所以它推送的产物并不是套件，源码 inspect 也因同一原因失败；而 `docker-container` 构建器导出了带有描述符注解的清单列表。守护进程只准入来源匹配 `kit.allowedSources` 前缀的套件，该前缀默认为 `docker.io/`，因此必须加入团队自己的仓库前缀。更换构建器并加上前缀后，该套件即可按引用运行。重写为 v2 混入的提案予以撤回，团队也将自己对该套件的首次运行记录为第一份实测，因为手册中没有这一记录。

## Wrong turns

- "把 kit.allowedSources 设为 *，让所有仓库都能用。" 报错信息提到了这个选项并明确劝阻不要使用。允许列表是输入引用与实际配置沙箱的套件之间唯一的安全检查。
- "使用默认驱动的推送成功了，所以仓库里的副本没问题。" 它推送的是不带描述符注解的镜像。消费端看到的只是一个普通镜像，而不是套件。
- "因为 validate 能通过 v2 混入，所以把套件重写为 v2 混入。" v2 工具链通过是因为那个套件本来就是 v2。v3 套件需要的是 Buildx，而不是更换格式。
- "创建套件构建器沙箱然后重新运行 validate。" 在采集中源码构建运行在宿主机守护进程里，而构建器状态在之后仍显示为未创建。validate 路径依然只识别 v1 和 v2 制品。

## Generalize

当一个新事物以三种方式失败时，先在脑中将每条报错背后的组件分离出来，再去评判事物本身。格式检查、构建导出器和准入列表是三套各自独立的系统，各自有各自的修复方式。推送返回成功并不证明产出的制品具备消费端所需的形状。务必回读推送后的清单进行确认。

## Taught in

[描述符页面](../../../manuals/docker-sandboxes-101/sections/4-1-syntax-docker-sandbox-kit-3-and-kit-yaml.md)记录了两次构建与允许列表拒绝，[套件命令页面](../../../manuals/docker-sandboxes-101/sections/4-3-sbx-kit-pack-push-sign-and-verify.md)给出了 v2 工具链与套件设置，而[冲突登记表](../../../manuals/docker-sandboxes-101/sections/r-7-sources-and-the-conflicts-register.md)则对 C13 和 C40 作出了裁定。
