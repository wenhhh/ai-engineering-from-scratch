# 为你的 GPU 选择合适的镜像

> 容器镜像决定了你的 GPU 能运行哪些计算内核，因此请根据 GPU 架构代数选型，并固定其摘要（digest）。

Miles 运行在容器镜像内部，镜像中打包了 Miles 本体、打了补丁的 SGLang、训练器依赖库以及预编译的 GPU 内核。正是这些预编译内核将镜像与特定型号的 GPU 绑定在了一起。

读完本节后，你将能够为你的 GPU 选择合适的 Miles 镜像，并准确记录每次运行实际使用的版本。

## 从官方镜像起步 {#s-pick-an-image-start-from-the-official-image}

Miles 团队在 `radixark/miles` 下发布镜像，每个正式版本都有对应标签，同时也维护一个 `latest` 标签。所有镜像均基于 CUDA 13 构建，同时支持 `linux/amd64` 与 `linux/arm64` 架构。

以 v0.1.2 版本为例，该镜像基于 SGLang v0.5.21 并叠加了 Miles 补丁。因此镜像内的 SGLang 并不是标准发行版——查看其版本时应以镜像内实际版本为准，而不要对照上游 SGLang 项目。

## 对照 GPU 检查计算内核支持 {#s-pick-an-image-check-the-kernels-against-your-gpu}

镜像内同时包含 FlashAttention 2 和 FlashAttention 3。其中 FlashAttention 3 仅针对 Hopper 架构构建；在任何其他架构的 GPU 上，只要启用依赖 FlashAttention 3 的配置，启动就会立即报错，详见[第 4.6 节](#s-know-the-true-on-policy-limits)。

Miles 官方文档列出的支持列表涵盖从 A100 到 GB300 的 NVIDIA GPU，以及 AMD MI300X 到 MI355X。我们的 GB10 并不在该列表内，但 arm64 镜像配合 FSDP 训练器和默认的 FlashInfer 注意力后端，依然能在 GB10 上顺利运行。

## 记录每次运行使用的镜像版本 {#s-pick-an-image-record-what-each-run-used}

`latest` 标签是会不断移动的：相隔一周的两次运行，即便使用同一个标签，跑起来的也可能是完全不同的代码。请在每次运行开始时记录三项信息：镜像摘要（digest）、Miles 提交哈希以及 SGLang 版本。[第 1.1 节](#s-run-grpo-on-one-gpu-pull-the-image-and-record-what-you-pulled)给出了这三条命令及我们的实测输出。

我们拉取的 `latest` 镜像内部包含的是 2026-10-15 的 Miles 代码，以及一个开发版的 SGLang 0.5.22，比 v0.1.2 正式版更新。

若要复现某次运行，请务必通过摘要而不是标签来拉取镜像：

```bash
docker pull radixark/miles@sha256:c64fa344e3a86715f03c0a1b6a422c474e0035355591a2f6da87bf52a74c52da
```

```takeaways
- 根据 GPU 架构代数选择镜像，并确认其支持所需的注意力计算内核。
- 为每次运行记录镜像摘要、Miles 提交哈希以及 SGLang 版本。
- 复现历史实验时，通过摘要而非标签拉取镜像。
```

Sources: capture/gpu/out-gb10/image-identity.txt；capture/gpu/out-gb10/engine-settings.txt；Miles Dockerfile、构建脚本与 v0.1.2 发布说明；Miles README 硬件支持列表。
