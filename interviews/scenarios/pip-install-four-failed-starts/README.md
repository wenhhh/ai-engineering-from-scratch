---
id: pip-install-four-failed-starts
title: pip 安装后的四次启动失败
card: scenarios
kind: incident
level: 2
roles: [inference-engineer, forward-deployed-ai-engineer, applied-ai-engineer]
rounds: [debugging, screen]
tags: [startup, cuda-toolkit, jit-kernels, flashinfer, pip-install, image]
minutes: 20
lessons: []
manuals: [sglang-101#s-operating-sglang, vllm-101#s-troubleshoot-by-symptom]
practice: []
cheatsheet: []
related: [scenarios/startup-oom-shared-gpu]
updated: 2026-11-03
system:
  version: SGLang 0.5.22 from pip, and vLLM 0.31.0 from a uv install
  model: Qwen/Qwen3-8B
  hardware: a node with two L4 GPUs, an NVIDIA driver and no CUDA toolkit
source:
  - manuals/sglang-101/capture/gpu/incidents/l4-toolchain-failures.txt
  - manuals/vllm-101/capture/gpu/incidents/l4-vllm-flashinfer-jit.txt
  - manuals/sglang-101/sections/7-1-operating-sglang.md
  - manuals/vllm-101/sections/7-1-troubleshoot-by-symptom.md
---

## Situation

某平台团队拿到一台装有两张 L4 显卡的新节点。宿主机运行 Ubuntu 24.04 并装有显卡驱动，此外没有任何 CUDA 工具包组件。他们通过 pip 安装了 SGLang，安装过程没有报任何错。但第一次执行 `sglang serve` 就因一条缺少头文件的 C 编译器消息而崩溃。他们修好了这个问题并再次启动，却冒出了一个新错误。他们把那个也修好。忙活了一个下午后，他们一共遇到了四次启动失败和四条不同的报错，每条都来自不同的组件。

同一节点上的另一个团队通过 uv 安装尝试启动 vLLM。他们的服务器在一次内核编译之后紧接着报出 `Engine core initialization failed` 并退出。现在两个团队都认定是这台节点的驱动有问题，并提交了重装系统镜像的工单。你在节点下线前受命审查这些日志。

## Evidence

- [前两次启动：先缺 Python 头文件，再缺 CUDA 编译器](evidence/attempts-1-and-2.txt)
- [第三次启动：编译器与头文件版本不匹配](evidence/attempt-3-header-mismatch.txt)
- [第四次启动：链接器找不到 CUDA 运行时库](evidence/attempt-4-no-libcudart.txt)
- [同一主机上的另一款引擎：采样器选择与 JIT 编译](evidence/other-engine-jit-build.txt)
- [另一款引擎：引擎核心初始化失败及其背后的三个软件包](evidence/other-engine-core-failed.txt)
- [四次失败背后的同一个事实以及各自的修复方法](evidence/the-four-repairs.txt)
- [另一款引擎上采样器编译失败的排查条目](evidence/the-sampler-entry.txt)

## Questions

1. 四条报错点名了四个组件。这四次失败背后共同的事实是什么？
2. 推理服务引擎为什么会需要 Python 头文件，又是技术栈中的哪一部分索要了它？
3. 第三次失败只在第二次被修好之后才出现。那次修复究竟引发了什么？
4. 第二款引擎在同一宿主机上撞上了完全相同的预处理器检查。它是同一个原因吗，对于只跑贪心解码的基准测试有什么单变量变通办法？
5. 对于重装镜像的工单你会给团队什么答复，生产环境的根本修复又是什么？

## Walkthrough

1. **看清每次启动的第一条报错，而不是整段调用栈。** 第一次尝试停在 `triton/backends/nvidia/driver.c` 里的 `Python.h: No such file or directory`。Triton 会在服务器启动时针对 Python 头文件编译一个小型 C 辅助模块，而系统自带的 Python 没有头文件。手册为此换用了来自 `uv` 且自带头文件的 Python 构建版本。第二次尝试停在 `Could not find nvcc and default cuda_home='/usr/local/cuda' doesn't exist`。pip wheel 包里其实在 site-packages 下的 `nvidia/cu13` 目录带着一个 13.4 版本的 `nvcc`，但没有任何环境变量指向它，因此手册将 `CUDA_HOME` 指向了那个目录。
2. **看清一个修复如何暴露出下一个失败。** 有了可用的编译器之后，FlashInfer 开始用那个 `nvcc` 搭配它自带打包的头文件来编译注意力内核，结果两者版本不匹配。Ninja 构建停在了同一行预处理器检查上：`CUDA compiler and CUDA toolkit headers are incompatible`。手册通过安装 `flashinfer-jit-cache` 解决了这个问题，该包里装有针对 SM 8.9 提前编好的内核，从而无需在宿主机上现编。
3. **将第四个报错看作链接器问题。** SGLang 的 JIT 内核使用 `-lcudart` 从 `$CUDA_HOME/lib64` 链接运行时库。然而 wheel 包里只有 `lib/libcudart.so.13`，因此 `ld` 找不到 `libcudart.so`。手册构造了一个带有 `lib64` 目录并在其中存放该库文件的 `CUDA_HOME`。第五次启动终于成功响应了请求。
4. **用第三次失败来对照检查第二款引擎。** vLLM 为 top-p 和 top-k 采样选择了 FlashInfer，并开始编译 `sampling` JIT 模块。编译同样停在了同一个头文件版本检查上，引擎核心始终没能拉起来。报错下方的软件包列表用三行指明了原因：内核库 `flashinfer_python-0.7.0.post1`、头文件 `nvidia_cuda_cccl-13.3.4.3.1` 和编译器 `nvidia_cuda_nvcc-13.4.92` 来自三个版本号互不匹配的软件包。vLLM 手册给出了两个方案：一套与 PyTorch 编译环境匹配的完整工具包，或者设置 `VLLM_USE_FLASHINFER_SAMPLER=0` 跳过采样器编译，这对跑贪心基准测试已经足够。
5. **点破背后的唯一事实。** SGLang、Triton 和 FlashInfer 都会在启动时在目标机器上现场编译内核，而编译器需要一整套完整的工具链。显卡驱动自始至终没有出现在任何一条报错里。手册中的 GB10 从未踩过这个坑，因为它的 DGX 操作系统在 `/usr/local/cuda` 下预装了完整的工具包。

## Resolution

取消重装节点。日志中没有任何地方指向驱动。每一条报错指向的都是编译器、头文件集合或链接器，全都是首次启动时触发的内核编译环节。

对于生产环境，应当直接从固定版本的容器镜像运行 SGLang，或者在装有完整 CUDA 工具包的宿主机上运行。经过上述四步修复后，在只有驱动的宿主机上走 pip 路径也能跑通，但手册警告说每次升级 SGLang 都可能还要再修一遍。对于 vLLM，同样使用容器镜像或与 PyTorch 构建匹配的 CUDA 工具包；只有当你急需在缺少工具链的宿主机上跑一次贪心基准测试时，才设置 `VLLM_USE_FLASHINFER_SAMPLER=0`。修复有效的证明是第五次启动成功对外服务请求，由此沉淀出的手册立场是：唯有在具备完整工具包的宿主机上，才在容器镜像之外运行。

## Wrong turns

- "驱动坏了，重装节点系统。" 没有任何一条报错提到驱动。四条错误分别来自 C 编译器、CUDA 编译器查找、头文件版本检查以及链接器。
- "pip install 没报错就完成安装了，说明环境已就绪。" pip 安装阶段并不编译内核。首次启动时才会编译，工具链也正是在那时才被真正检验。
- "在系统里安装发行版自带的 CUDA 工具包并保留这些 wheel。" 工具包必须与 PyTorch 的 CUDA 构建版本匹配。在这个节点上，nvcc 13.4 就已经和头文件产生了版本冲突。
- "修好一个错误就宣布节点准备就绪。" 每修好一个错误都会暴露出下一个缺失环节。必须跑通一次完整启动并成功处理一个请求之后，才能关闭工单。

## Generalize

一个会在启动时现场编译内核的推理引擎，相当于把第二步安装推迟到了你真正提供服务的机器上、首次启动的那一刻去执行。当这一步失败时，先读第一行报错并追问究竟是哪个工具失败了：是编译器本身、它读取的头文件，还是链接器。要么补齐整套工具链，要么直接使用已经打包好工具链的容器镜像。真正的驱动故障会用驱动自己的语言在内核日志里报错，而不会藏在构建日志中。

## Taught in

SGLang 手册在[运维页面的 pip 安装部分](../../../manuals/sglang-101/sections/7-1-operating-sglang.md#what-pip-install-leaves-out)记录了这四次启动及修复方法，而 vLLM 手册则为[缺少编译器](../../../manuals/vllm-101/sections/7-1-troubleshoot-by-symptom.md#the-first-start-stops-with-a-message-that-nvcc-is-missing)和[采样器编译](../../../manuals/vllm-101/sections/7-1-troubleshoot-by-symptom.md#the-sampler-fails-to-compile-after-you-set-cuda-home)提供了对应的排查条目。
