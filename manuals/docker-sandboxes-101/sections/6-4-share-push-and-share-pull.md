# share push 与 share pull

> `share push` 将智能体文件作为带有 docker-agent 注解的 OCI 制品推送到镜像仓库，而 `share pull` 或直接以同一引用调用 `run` 均可从任意仓库将其取回。

同事向你要昨天用过的那个智能体。聊天消息里发过去的 YAML 文件既没有版本号，也没有可供拉取的地址；而镜像仓库引用同时具备这两者，只是还不能证明是谁发布的。Docker Agent 像 Docker 推送镜像一样把智能体文件推送到 OCI 仓库。

学完本节后，你可以推送智能体文件、查看其清单（manifest）、将它拉回本地，并通过仓库引用直接运行。

## 推送到镜像仓库 {#s-share-push-and-share-pull-push-to-a-registry}

**share push:** 将智能体配置文件推送到 OCI 镜像仓库的命令 {{help-agent docker-agent share push}}。实录过程将包含 `filesystem` 与 `shell` 工具集的 `files.yaml` 推送到了运行在 `localhost:15000` 上的 `registry:2` 容器：

```listing
title: 向本地镜像仓库发起的一次推送
source: capture/out/24-share-push.txt
lang: text
---
$ docker-agent share push fixtures/agents/files.yaml localhost:15000/m101/agent:v1
Pushing agent $CAPTURE/fixtures/agents/files.yaml to localhost:15000/m101/agent:v1
Successfully pushed artifact to localhost:15000/m101/agent:v1
[exit 0]
```

该本地仓库使用明文 HTTP，推送过程无需任何 insecure-registry 配置（[实录说明](manuals/docker-sandboxes-101/capture/README.md)）。随后其目录中出现了带有 `v1` 标签的 `m101/agent`，媒体类型为 `application/vnd.oci.image.manifest.v1+json`（[实录输出](manuals/docker-sandboxes-101/capture/out/24-registry.txt)）。

## 清单结构 {#s-share-push-and-share-pull-the-manifest}

```listing
title: m101/agent:v1 的 OCI 清单
source: capture/out/24-manifest.json
lang: json
---
{
  "annotations": {
    "io.docker.agent.version": "v1.149.0",
    "io.docker.cagent.version": "v1.149.0",
    "org.opencontainers.image.created": "<ts>",
    "org.opencontainers.image.description": "OCI artifact containing files.yaml"
  },
  "artifactType": "application/vnd.docker.agent.config.v1+json",
  "config": {
    "mediaType": "application/vnd.docker.container.image.v1+json",
    "size": "<n>",
    "digest": "sha256:<digest>"
  },
  "layers": [
    {
      "mediaType": "application/vnd.docker.image.rootfs.diff.tar.gzip",
      "size": "<n>",
      "digest": "sha256:<digest>"
    }
  ],
  "mediaType": "application/vnd.oci.image.manifest.v1+json",
  "schemaVersion": 2
}
```

**artifactType:** OCI 清单中用于标识制品类型的字段。此处它标明了这是一份 Docker Agent 配置，而 config 与唯一的一层仍沿用 Docker 镜像的媒体类型。`io.docker.agent.version` 记录执行推送的发布版本；`io.docker.cagent.version` 重复了同一版本号，这是因为 v1.23.3 在更名注解的同时保留了旧注解以维持向后兼容 {{rel-agent v1.23.3}}。

智能体通过 `instruction_file` 读取的文件也会一并打包进制品中。推送时文件内容会被写入制品，因此发布后的智能体无需额外依赖即可运行 {{docs-agent Agent Configuration}}。[图](#fig-6-4) 展示了推送流程、清单结构以及两种取回方式。

```figure
id: fig-6-4
kind: structure
title: 作为 OCI 制品存储的智能体文件
claim: 一次 share push 会把 files.yaml 存为带四条注解的 OCI 清单，而 share pull 与 run 都可通过同一引用将其取回。
caption: 上排请从左向右阅读，下方清单字段请自上而下阅读。紫罗兰色标出智能体文件及 docker-agent 写入的注解，灰色标出镜像仓库与清单字段；虚线方框代表本次实录未记录的 --key 校验凭证。来自 capture/out/24-share-push.txt、24-registry.txt、24-manifest.json、24-share-pull.txt 与 24-run-ref.txt。
```

## --key 与 --encrypt {#s-share-push-and-share-pull-key-and-encrypt}

本次实录推送时未传入 `--key`，因此其清单不包含校验凭证。该标志在 v1.132.0 引入 {{rel-agent v1.132.0}}，既可直接内联密钥，也可传入 `file://` 路径 {{help-agent docker-agent share push}}。使用 `--key` 时，校验凭证会写入清单注解，而 YAML 本身始终以明文推送 {{help-agent docker-agent share push}}。PEM 或 OpenSSH 密钥（Ed25519、ECDSA 或 RSA）会生成数字签名；其余值则被视为至少 16 字节的对称密钥并生成 MAC {{help-agent docker-agent share push}}。

`--encrypt` 还会额外嵌入一份完整 YAML 的加密副本，需注意 Ed25519 密钥不支持加密 {{help-agent docker-agent share push}}。自 v1.138.1 起，签名覆盖的对象改为 DSSE 信封中的 in-toto statement，而不再是原始 YAML 字节 {{rel-agent v1.138.1}}。由于帮助文本和本次实录均未列出这些凭证注解的具体键名，本手册不予印出。

在拉取端，`share pull --key` 会校验签名或 MAC，或解密加密副本并与明文比对。若制品未受保护或校验未通过，拉取将直接失败 {{help-agent docker-agent share pull}}。两个命令均支持读取 `DOCKER_AGENT_ENCRYPT_KEY` 来替代该命令行标志。

## 拉取与按引用直接运行 {#s-share-push-and-share-pull-pull-and-run-by-reference}

```listing
title: 拉取到当前工作目录
source: capture/out/24-share-pull.txt
lang: text
---
$ docker-agent share pull localhost:15000/m101/agent:v1 --force  (in work/)
Pulling agent localhost:15000/m101/agent:v1
Agent saved to localhost:15000_m101_agent:v1.yaml
[exit 0]
```

`share pull` 会按仓库引用命名保存的文件，将其中的 `/` 替换为 `_`，`--force` 用于覆盖已有副本。拉取得到的 YAML 与推送的 `files.yaml` 逐字节一致（[实录产物](manuals/docker-sandboxes-101/capture/out/24-share-pull-agent.yaml)）。`run` 也可直接接收仓库引用替代本地路径，实录中的重放运行直接从仓库副本应答：

```listing
title: 直接通过仓库引用运行
source: capture/out/24-run-ref.txt
lang: text
note: 命令行在仓库引用之后已截断。
---
$ docker-agent run --exec --last --working-dir fixtures/repo --fake work/cassettes/18-files localhost:15000/m101/agent:v1 …
README.md has 1 line.
[exit 0]
```

`sub_agents` 条目同样支持仓库引用。每次执行 `docker agent run` 都会向仓库校验标签引用 {{docs-agent Agent Distribution}}，因此若要从缓存直接启动，应将引用固定到摘要（digest），即 `myorg/agent@sha256:…`。`serve api --pull-interval N` 会每隔 N 分钟重新拉取一次引用 {{help-agent docker-agent serve api}}。在本地开发时，`run` 还可直接接收指向智能体文件的纯 `http://localhost` URL，完全无需镜像仓库 {{docs-agent Agent Distribution}}。

访问私有仓库需先执行 `docker login`。Docker Agent 只会针对 `docker.com` 下的 HTTPS URL 自动转发 Docker 令牌，而 `docker.io` 不在此列 {{docs-agent Agent Distribution}}。因此访问 Docker Hub 私有仓库必须执行 `docker login docker.io`。早期资料常提及 Docker Hub 上的 `agentcatalog` 命名空间，但该命名空间已停止维护，v1.116.0 已移除了相关引用 {{rel-agent v1.116.0}}。

```takeaways
- 只要制品会交给其他人运行，推送时就加上 `--key`。
- 拉取时搭配对应的 `--key`，确保未受保护的制品无法通过校验。
- 为仓库中的子智能体固定摘要（digest），保证每次启动行为可复现。
- 查看 `io.docker.agent.version` 即可确认该制品是由哪个版本推送的。
```

Sources: help-agent docker-agent share push, share pull, serve api (research/sources/help-docker-agent.md); docs-agent Agent Configuration, Agent Distribution (research/sources/docs-docker-agent.md); rel-agent v1.23.3, v1.116.0, v1.132.0, v1.138.1 (research/sources/docker-agent-CHANGELOG.md); research/plan.md 第 6 部分; capture/README.md; capture/fixtures/agents/files.yaml; capture/out/24-share-push.txt, 24-registry.txt, 24-manifest.json, 24-share-pull.txt, 24-share-pull-agent.yaml, 24-run-ref.txt
