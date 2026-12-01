# `sbx kit pack`、`sbx kit push --sign` 与 `sbx kit verify`

> `sbx kit` 系列命令负责对 v1 与 v2 制品进行打包、签名、推送、验签与溯源展示，而 `kit add` 则可向运行中的沙箱追加混入套件。

你编写了一个安装 `tree` 并在工作区放入 `HELLO.md` 的 v2 混入套件。同事希望不必克隆你的仓库就能直接使用它，安全团队则要求验证究竟是谁签署了这个制品。只要套件是 v1 或 v2 格式，`sbx kit` 命令就能同时满足这两个需求。

读完本节后，你可以校验并打包一个 v2 套件，说出 `push --sign` 会向清单附加哪些内容，并完成签名验证及向运行中的沙箱追加混入。

## spec.yaml 与 files/ {#s-sbx-kit-pack-push-sign-and-verify-spec-yaml-and-files}

**混入（v2 Mixin）：** 一个包含 `spec.yaml`（其中 `schemaVersion` 为 `"2"`、`kind` 为 `mixin`）以及可选 `files/` 目录树的文件夹 {{docs-sbx Use existing kits}}。采集套件编写了一个示例：

```listing
title: 采集套件编写的 v2 混入
source: capture/fixtures/kits/hello-mixin/spec.yaml
lang: yaml
---
schemaVersion: "2"
kind: mixin
name: hello-mixin
description: Installs tree and adds a greeting file to the workspace.
setup:
  install:
    - command: apt-get update && apt-get install -y tree
      user: "0"
      description: Install tree
permissions:
  network:
    allow:
      - example.com
```

`files/workspace/HELLO.md` 含有一行文本，`sbx kit inspect` 将其识别为权限模式 420 的工作区文件（[见实录](manuals/docker-sandboxes-101/capture/out/12-inspect.json)）。内置智能体均采用 v2 语法，其规范原文位于 `docker/sbx-kits-contrib` 仓库的 `SPEC-v2.md` {{docs-sbx Top-level fields}}。

## validate 与 pack {#s-sbx-kit-pack-push-sign-and-verify-validate-and-pack}

`sbx kit validate REFERENCE` 接收目录、ZIP 包或 git 引用，加上 `--json` 会返回校验结论与警告列表 {{help-sbx sbx kit validate}}：

```listing
title: 先校验，再打包
source: capture/out/12-validate.json
lang: json
---
{
  "reference": "./fixtures/kits/hello-mixin",
  "kind": "directory",
  "valid": true,
  "warnings": []
}
```

```listing
title: pack 生成的 ZIP 包内容
source: capture/out/12-pack.txt
lang: text
---
$ sbx kit pack ./fixtures/kits/hello-mixin -o $CAPTURE/work/hello-mixin.zip
Packed artifact to $CAPTURE/work/hello-mixin.zip
[exit 0]

$ zip listing of work/hello-mixin.zip (size, name)
       0  files/
       0  files/workspace/
      22  files/workspace/HELLO.md
     297  spec.yaml
```

执行 `pack` 时，目录内必须包含合法的 `spec.yaml`，并可附带 `files/` 目录 {{help-sbx sbx kit pack}}。生成的 ZIP 包同样可通过校验且报告 `kind: "zip"`（[见实录](manuals/docker-sandboxes-101/capture/out/12-validate-zip.json)）。而 v3 目录在两条命令下都会失败，前文[描述符一节](#s-syntax-docker-sandbox-kit-3-and-kit-yaml)已经展示过。[图 4.3](#fig-4-3) 绘制了完整流转路径，其中采集套件未实测执行的步骤以虚线框标出。

```figure
id: fig-4-3
kind: flow
title: 从 spec.yaml 到带签名制品并进入沙箱
claim: v2 套件在宿主机完成校验与打包后，通过推送与签名附带两份引用制品，从仓库验签后再由 create 或 kit add 消费。
caption: 请逐行阅读。实线框来自 validate、pack、run 与 kit-add 实录；虚线框依据 sbx kit sign、push、verify 与 provenance 的帮助文本绘制，未作实测运行。
```

## sign、push --sign 与 pull {#s-sbx-kit-pack-push-sign-and-verify-sign-push-sign-and-pull}

由于没有配置镜像仓库和签名身份，采集套件未运行以下三条命令，内容均据帮助文本说明。`sbx kit sign` 默认采用无密钥模式，从 CI 提供商或浏览器登录获取 OIDC 令牌；它绝不会读取 `SIGSTORE_ID_TOKEN` 环境变量，以防能篡改环境变量的进程指定签名身份 {{help-sbx sbx kit sign}}。配合 `--key` 可用未加密的 PEM 私钥签名；针对本地目录签名时，会在 `spec.yaml` 同级生成分离签名束 `kit.sig.bundle` {{help-sbx sbx kit sign}}。

`sbx kit push DIRECTORY REFERENCE` 根据 `schemaVersion` 决定制品格式：`"1"` 对应 ZIP，`"2"` 对应把 spec 放在 config blob 中的 tar+gzip 层 {{help-sbx sbx kit push}}。加上 `--sign` 后，推送会签名清单并将 Sigstore 签名束作为 OCI referrer 附加到套件上 {{help-sbx sbx kit push}}。每次推送还会额外附加一份 SLSA 溯源证明（provenance attestation）作为 OCI referrer {{help-sbx sbx kit push}}，但该溯源证明仅在传入 `--sign` 时才会被签名 {{help-sbx sbx kit push}}。`--tlog-upload=false` 可避免将私有套件写入 Rekor 公开透明日志。`pull` 要求目标镜像仓库支持 HTTPS {{help-sbx sbx kit pull}}。

同一条命令也可按镜像引用对已发布的 v3 镜像进行签名；以源码目录或 Git 引用形式分享的 v3 套件则无法签名 {{docs-sbx Sign and verify kits}}。

## verify、provenance 与套件准入设置 {#s-sbx-kit-pack-push-sign-and-verify-verify-provenance-and-the-settings-that-admit-a-kit}

`sbx kit verify` 对公钥验签接收 `--key PUB`，对无密钥签名则需同时传入 `--certificate-identity` 与 `--certificate-oidc-issuer`。`--insecure-ignore-tlog` 允许校验未上传透明日志的私有无密钥签名，对基于密钥的验签无影响 {{help-sbx sbx kit verify}}。`sbx kit provenance REFERENCE` 打印溯源证明，仅当签名验证通过且其 subject 与套件摘要一致时才报告 `VERIFIED` {{help-sbx sbx kit provenance}}。

有六项设置决定沙箱准许安装哪些套件，实录宿主机上全部保持默认值：

```listing
title: 套件准入相关设置的默认值
source: capture/out/02-settings.txt
lang: text
note: description 列已截断。
---
kit.allowExtractedAgents             true                               bool     default             Admit the pinned kit references that replace fo…
kit.allowLocalKits                   true                               bool     default             Allow installing kits from local directories or…
kit.allowedSources                   ["docker.io/"]                     json     default             JSON array of allowed kit source prefixes (e.g.…
kit.ignoreTransparencyLog            false                              bool     default             Verify keyless kit signatures without requiring…
kit.requireSignature                 false                              bool     default             Require a valid signature from a trusted signer…
kit.trustedSigners                   [{"identityRegexp":"^.*@docker\…   json     default             JSON array of trusted signer policies (key-base…
```

当 `kit.requireSignature` 为 `true` 时，`sbx` 会拒绝未签名套件、签名不匹配 `kit.trustedSigners` 的套件以及 ZIP 格式套件 {{docs-sbx Require signed kits}}。默认的 `kit.trustedSigners` 策略信任经由 Google 签发者验证的 `@docker.com` 员工身份 {{docs-sbx kit.trustedSigners}}。[设置参考表](#s-ref-settings-keys-environment-variables-and-paths)列出了每个键对应的环境变量名。

## kit add 与构建器 {#s-sbx-kit-pack-push-sign-and-verify-kit-add-and-the-builder}

`sbx kit add SANDBOX REFERENCE` 会在附加混入后重建容器，并在容器替换过程中保留套件持有的卷（如智能体会话状态） {{help-sbx sbx kit add}}。以下实录展示了成功与被拒两种情形：

```listing
title: kit add 接受 env-mixin 而拒绝 hello-mixin
source: capture/out/12-kit-add.txt
lang: text
---
$ sbx kit add m101-demo ./fixtures/kits/env-mixin
Recreating sandbox "m101-demo" to apply augmented kit list...
  Swap container m101-demo-swap-<id> started (id=<sha256>).
Kit "env-mixin" added to sandbox "m101-demo"
[exit 0]

$ sbx exec m101-demo sh -c 'env | grep M101_FROM_KIT'
M101_FROM_KIT=yes
[exit 0]
```

```listing
title: 包含 files 的混入会被拒绝
source: capture/out/12-kit-add-files.txt
lang: text
---
$ sbx kit add m101-demo ./fixtures/kits/hello-mixin
error: kit "hello-mixin" declares files, which the kit-add recreate flow does not yet apply; recreate the sandbox from scratch via `sbx rm` + `sbx create --kit` to use this kit
[exit 1]
```

缺少 recreate-aware 标签的旧沙箱会被直接报错拒绝 {{help-sbx sbx kit add}}，`long-running@1` 也无法通过这种方式追加 {{rel-sbx v0.47.0}}。若改用 `sbx create shell --kit ./fixtures/kits/hello-mixin` 从头创建，则完整应用了同一混入：一条安装命令、一个工作区文件以及一条网络放行规则（[见实录合集](manuals/docker-sandboxes-101/capture/out)）。

v3 套件的源码构建号称运行在名为 `sbx-kit-builder` 的共享构建器沙箱中，首次使用时由 `sbx` 创建 {{help-sbx sbx kit builder}}。`sbx kit builder status` 用于查询其状态，`history` 则透传至 `docker buildx history`：

```listing
title: 尚未执行任何构建前的构建器状态
source: capture/out/13-kit-builder-status.txt
lang: text
---
$ sbx kit builder status
Builder:      not created (the first source-form kit build creates it)
Builder kit:  docker.io/docker/sbx-kit-builder:1
Kit registry: 127.0.0.1:5411 — reachable
[exit 0]
```

```takeaways
- 在 `pack` 或 `push` 之前先运行 `sbx kit validate`，并传入与创建沙箱时相同的 `--kit-arg` 参数。
- 推送时加上 `--sign`，验签时核对预期的公钥或身份与签发者。
- 开启 `kit.requireSignature` 前务必先配置 `kit.trustedSigners`，否则默认只放行 Docker 官方身份。
- 追加环境变量、命令或网络放行时可用 `sbx kit add`；若混入声明了文件，则需重建沙箱。
```

Sources: 参考来源：help-sbx sbx kit add, builder, pack, provenance, pull, push, sign, validate, verify (research/sources/help-sbx.md); docs-sbx Kits v2, Build and distribute kits, kit settings (research/sources/docs-sandboxes.md); rel-sbx v0.47.0 (research/sources/sbx-releases.md); research/conflicts-register.md row C13; capture/fixtures/kits/hello-mixin/spec.yaml, capture/fixtures/kits/env-mixin/spec.yaml; capture/out/02-settings.txt, 12-inspect.json, 12-validate.json, 12-validate-zip.json, 12-pack.txt, 12-run-kit.txt, 12-policy-kit.txt, 12-kit-add.txt, 12-kit-add-files.txt, 13-kit-builder-status.txt
