# `# syntax=docker/sandbox-kit:3` 与 kit.yaml

> v3 套件本质上是一个普通的 OCI 镜像，其清单注解携带一份严格校验的 YAML 描述符，供 sbx 在创建沙箱时解析。

你的团队希望每个 Codex 沙箱都预装相同的三款工具、允许访问相同的两个域名，并附带同一份指令。套件（kit）把工具、主机规则与凭据声明收拢进单个文件，并以镜像形式分发。

读完本节后，你可以逐行读懂一份 v3 描述符，说明前端构建器向镜像写入了什么内容，并分清哪些命令负责构建、检查与运行它。

## 一份镜像，一条注解 {#s-syntax-docker-sandbox-kit-3-and-kit-yaml-one-image-one-annotation}

**套件（Kit）：** 一个 OCI 镜像，其清单注解 `vnd.docker.sandbox.kit.descriptor` 携带套件的各项声明，而镜像层携带实际文件与环境内容 {{kitspec §1}}。常规工具链可以像普通镜像一样拉取、检查并在 `FROM` 中继承套件；不认识该注解的引擎也会把它当成普通镜像运行 {{kitspec §1}}。

**工作负载（Workload）：** 其镜像层构成根文件系统、且镜像配置带有启动命令的套件，每次组合有且仅有一个工作负载 {{kitspec §1}}。

**混入（Mixin）：** 其镜像层作为叠加层覆盖在工作负载文件系统之上的套件，每次组合可包含零个或多个混入 {{kitspec §1}}。第三种 `kind` 取值 `set` 仅在编写阶段存在，发布时会按其列出的成员展开为 `workload` 或 `mixin` {{kitspec §4}}。

## 逐行解读描述符 {#s-syntax-docker-sandbox-kit-3-and-kit-yaml-the-descriptor-line-by-line}

采集套件编写了一份 v3 描述符：一个包含内联构建配方和单条网络授权的 shell 工作负载：

```listing
title: 采集套件编写的 v3 描述符
source: capture/fixtures/kits/hello-kit/kit.yaml
lang: yaml
---
# syntax=docker/sandbox-kit:3
schemaVersion: "3"
kind: workload
displayName: hello-kit
description: A shell workload with one network grant, in the v3 descriptor form.
version: "1.0.0"
licenses: [Apache-2.0]
build: |
  FROM docker/sandbox-templates:shell
  COPY HELLO.md /home/agent/HELLO.md
capabilities:
  - type: com.docker.sandbox/network-policy@2
    config:
      runtime:
        allow:
          - example.com
```

描述符第一行 `# syntax=docker/sandbox-kit:3` 用于选择构建前端 {{kitspec §1.1}}。`schemaVersion` 必须严格为字符串 `"3"`，`kind` 只能是 `workload`、`mixin` 或 `set` {{kitspec §4}}。`displayName`、`description`、`version` 与 `licenses` 属于可选的展示元数据；这里没有 `name` 字段，因为套件的身份由消费它时使用的镜像引用决定 {{kitspec §1}}。

`build:` 字段包含纯 Dockerfile 文本 {{kitspec §3.2}}，`capabilities` 则是带有 `type` 与 `config` 的声明列表 {{kitspec §7}}。本例中一条 `network-policy@2` 声明在 `runtime` 阶段（即智能体的稳态运行阶段）放行了 `example.com` {{kitcap network-policy@2}}。

解析过程采用严格模式：文档中任何位置出现解析器不认识的字段都会直接报错 {{kitspec §1.2}}。这么做是为了策略安全——如果拼写错误的键被静默忽略，就会导致某条策略在毫无警告的情况下失效 {{kitspec §1.2}}。[图 4.1](#fig-4-1) 将该文件与构建推送后的镜像清单并排对比。

```figure
id: fig-4-1
kind: structure
title: 一份 v3 描述符与承载它的镜像清单
claim: 构建前端将 hello-kit 描述符写入一条清单注解，从中派生出另外六条注解，并在 built-by 中记录自身版本。
caption: 请自左向右阅读。左列为 hello-kit 的 kit.yaml，每条批注说明该行在构建后的去向；右列为本地镜像仓库返回的索引与 arm64 清单，来自 index 与 manifest 实录。青色线条表示前端的写入动作。
```

## 前端发布的清单内容 {#s-syntax-docker-sandbox-kit-3-and-kit-yaml-what-the-frontend-publishes}

运行 `docker buildx build ./my-kit -f ./my-kit/my-kit.yaml -t docker.io/<NAMESPACE>/my-kit:1.0.0 --push` 即可构建并发布套件 {{docs-sbx Publish an image}}。采集套件配合 `docker-container` 构建器将其推送至本地镜像仓库（`28-builder.txt`、`28-buildx.txt`），仓库随后返回了如下清单：

```listing
title: hello-kit 清单中的注解字段
source: capture/out/28-manifest.json
lang: json
note: config、layers 与描述符其余部分已删节。仓库中描述符以单行 JSON 字符串保存，采集套件将其解码并保留了 402 条 provides 中的五条。
---
  "mediaType": "application/vnd.oci.image.manifest.v1+json",
…
  "annotations": {
    "org.opencontainers.image.description": "A shell workload with one network grant, in the v3 descriptor form.",
    "org.opencontainers.image.licenses": "Apache-2.0",
    "org.opencontainers.image.title": "hello-kit",
    "org.opencontainers.image.version": "1.0.0",
    "vnd.docker.sandbox.kit.built-by": "{\"name\":\"docker/sandbox-kit\",\"version\":\"3.0.0-m.8\",\"revision\":\"129be2ff45e8f9463450eb3cf04ddcb52c2b76e5\"}",
    "vnd.docker.sandbox.kit.capabilities": "com.docker.sandbox/network-policy@2",
    "vnd.docker.sandbox.kit.descriptor": {
      "schemaVersion": "3",
…
      "provides": [
        "deb/adduser@3.153",
…
        "... 397 more derived provides entries"
      ],
…
    "vnd.docker.sandbox.kit.schema-version": "3"
```

descriptor 注解以紧凑 JSON 保存发布后的完整描述符 {{kitspec §9.3}}，同时保留了 `build:` 文本。对于工作负载，前端还会读取镜像内的软件包数据库，为每个已安装包生成一条 `deb/` 声明 {{kitspec §9.6}}。`schema-version` 与 `capabilities` 重复提取了两个顶层字段，而 `org.opencontainers.image.*` 键则复制自展示字段 {{kitspec §9.3}}。构建前端还会以 `kit.yaml` 的主干名将源码暂存至 `/usr/share/sandbox/kit/kit` {{kitspec §10}}。

## 哪些命令支持 v3 套件 {#s-syntax-docker-sandbox-kit-3-and-kit-yaml-which-commands-accept-a-v3-kit}

[冲突 C13](#s-ref-sources-and-the-conflicts-register) 梳理了每条命令分别对应哪一代套件格式，采集实录给出了明确答案：

```listing
title: v2 工具链拒绝 v3 源码目录
source: capture/out/13-kit-v3-validate.txt
lang: text
---
$ sbx kit validate ./fixtures/kits/hello-kit
error: kit ./fixtures/kits/hello-kit is a v3 source kit and this load path has no kit builder configured; artifact validation failed
[exit 1]
```

```listing
title: inspect 尝试使用宿主机 Docker 守护进程构建 v3 源码
source: capture/out/13-kit-v3-inspect.txt
lang: text
note: 错误末尾的文档链接已删节，28-kit-inspect-source.txt 复现了同一报错。
---
$ sbx kit inspect ./fixtures/kits/hello-kit --json
   → build kit ./fixtures/kits/hello-kit (sbx-kit-src:kit-<id>)
error: build kit ./fixtures/kits/hello-kit: exit status 1 ERROR: failed to build: OCI exporter is not supported for the docker driver. Switch to a different driver, or turn on the containerd image store, and try again. …
[exit 1]
```

裁定结论：`sbx kit validate`、`pack`、`push` 与 `pull` 均属于 v1/v2 工具链。`pack` 同样因找不到 `spec.yaml` 而拒绝该目录（`13-kit-v3-pack.txt`）。官方文档也给出了一致说明：v3 套件请改用 Buildx，因为 `sbx kit pack`、`push` 与 `pull` 仅服务于 v1 和 v2 套件 {{docs-sbx Publish an image}}。

由于 `sbx run` 与 `sbx create` 允许在智能体名称位置直接传入套件引用 {{rel-sbx v0.42.0}}，v3 套件可通过 `sbx run` 及 `--kit` 消费。不过实录中推送的 hello-kit 仍未能启动沙箱，因为 `kit.allowedSources` 默认为 `["docker.io/"]`（[C40](#s-ref-sources-and-the-conflicts-register)、`02-settings.txt`）{{rel-sbx v0.34.0}}：

```listing
title: sbx 拒绝来自 docker.io 之外的套件
source: capture/out/28-run-kit.txt
lang: text
note: 放行列表后的建议及第二条提示已删节，28-kit-inspect.txt 在 sbx kit inspect 上也记录了相同的拒绝信息。
---
$ sbx create localhost:15000/m101/hello-kit:v1 fixtures/repo-kit --name m101-v3
error: resolve kits: kit "localhost:15000/m101/hello-kit:v1": kit "localhost:15000/m101/hello-kit:v1" cannot be installed — its source is not in your allowlist; current kit.allowedSources: docker.io/; …
  try: sbx settings set kit.allowedSources '["docker.io/","localhost:15000/m101/"]'
…
[exit 1]
```

采集套件遵循不修改 `sbx settings` 的原则，因此没有录制 sbx 实际运行 v3 套件的过程。混用时需注意两条规则：同一沙箱不能同时混用 v3 套件与 v1/v2 套件 {{docs-sbx Version compatibility}}；`claude`、`codex` 等内置智能体名称底层选中的是 v2 套件 {{docs-sbx Version compatibility}}。Docker 官方将其 v3 工作负载发布为 `docker/sbx-kit-*`，例如 `docker.io/docker/sbx-kit-codex:0.155.1` {{docs-sbx Run a kit}}。

## 实录运行与文档页面的分歧之处 {#s-syntax-docker-sandbox-kit-3-and-kit-yaml-where-the-run-and-the-pages-disagree}

实录中有五项结果与规范或文档记载不符，登记表的 [C113 至 C117](#s-ref-sources-and-the-conflicts-register) 逐一记录了它们，下表对照列出双方说法：

| 文档或规范说法 | 实录结果 | 相关文件 |
|---|---|---|
| `docker buildx build -f kit.yaml --push` 即可发布套件 {{docs-sbx Publish an image}} | Desktop 4.94.0 默认的 `docker` 驱动推送了不带任何注解的 Docker schema 2 清单 | `28-buildx-docker-driver.txt`、`28-manifest-docker-driver.json` |
| 只要导出生成了镜像索引，前端就会把四条注解全部复制到索引上 {{kitspec §9.3}} | 镜像索引附带一条 attestation 清单且本身毫无注解，全部八条注解都写在 arm64 清单上 | `28-index.json`、`28-manifest.json` |
| 浮动标签 `docker/sandbox-kit:3` 不会指向里程碑预发布版（规范仓库 README） | `:3` 实际解析到了 2026-10-02 的里程碑版本 `3.0.0-m.8` | `28-buildx.txt` |
| 开发阶段可将本地源码目录直接传给 `sbx` {{docs-sbx Publish an image}} | 对源码目录执行 `sbx kit inspect` 失败：OCI 导出器不支持 `docker` 驱动 | `13-kit-v3-inspect.txt`、`28-kit-inspect-source.txt` |
| 源码构建在名为 `sbx-kit-builder` 的共享构建器沙箱中执行 {{help-sbx sbx kit builder}} | 该构建实际运行在宿主机 Docker 守护进程上，事后查询构建器状态仍显示“not created” | `13-kit-v3-inspect.txt`、`13-kit-builder-status.txt` |

缺少描述符注解的镜像在任何消费端眼中都不是合法套件 {{kitspec §10}}，因此构建时必须使用 `docker-container` 驱动的构建器；而消费端在索引上找不到注解时则会回退读取平台清单 {{kitspec §9.3}}。该规范目前仍标注为实验阶段，正式定稿目标定在 2026 年第四季度。

关于套件卷默认大小，资料间仍存争议（[C12](#s-ref-sources-and-the-conflicts-register)）：v0.39.0 发布说明写的是 512 MB {{rel-sbx v0.39.0}}，而调研笔记记载为 20 GiB，本手册如实并列呈现。规范还提到 `kit-tck validate` 用于评判已发布制品、`kit-tck inspect` 用于回读核验，本手册均未实测运行，[第 7.4 节](#s-kit-tck-diagnose-and-the-claims-this-manual-checked)汇总了本手册实际核验过的论断。

```takeaways
- 编写 v3 描述符时务必以语法指令行和 `schemaVersion: "3"` 开头，并将能力写成列表。
- 务必使用 `docker-container` 构建器构建 v3 套件，因为默认的 `docker` 驱动会丢失清单注解。
- 使用 Docker Hub 之外的镜像仓库套件前，先将仓库前缀加入 `kit.allowedSources`。
- 通过引用启动 v3 工作负载、用 `--kit` 叠加 v3 混入，且切勿跨代混用。
```

Sources: 参考来源：kitspec §1, §1.1, §1.2, §3.2, §4, §7, §9.3, §9.6, §10 (research/sources/SPEC-v3-at-v3.0.0-m.8.md); kitcap network-policy@2 (research/sources/kit-capabilities.md); research/sources/kit-spec-extras.md (README and RELEASES.md of docker/sandbox-kit-spec, for the frontend tag and the milestone dates); docs-sbx Kits, Use kits, Build and distribute kits (research/sources/docs-sandboxes.md); help-sbx sbx kit builder (research/sources/help-sbx.md); rel-sbx v0.34.0, v0.39.0, v0.42.0 (research/sources/sbx-releases.md); research/conflicts-register.md rows C12, C13, C40, and C113 to C117; capture/README.md (the findings of K28); capture/fixtures/kits/hello-kit/kit.yaml; capture/out/02-settings.txt, 13-kit-v3-validate.txt, 13-kit-v3-pack.txt, 13-kit-v3-inspect.txt, 13-kit-builder-status.txt, 28-builder.txt, 28-buildx.txt, 28-buildx-docker-driver.txt, 28-manifest.json, 28-manifest-docker-driver.json, 28-index.json, 28-kit-inspect-source.txt, 28-kit-inspect.txt, 28-run-kit.txt
