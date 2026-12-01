# rea doctor 与 Ghidra 提供器

> rea doctor 会针对 Ghidra 作用域运行九项检查，只有当安装目录、版本、analyzeHeadless、原生反编译器和 JDK 21 全部通过时，该提供器才可用。

你用 `npm` 安装了 rea、用 Homebrew 安装了 Ghidra，但首次运行 `rea function` 却以 `provider_unavailable` 告终。报错信息提示你运行 `rea doctor`。该报告在 Ghidra 作用域下包含九项检查，每项都有名称、`ok` 标志以及它找到的路径或版本。第一项失败的检查就会指出修复方法。

读完本节后，你可以读懂 doctor 报告、说出失败的检查项名称，并根据其中的修复建议修好安装环境。

## Ghidra 提供器的前置要求 {#s-rea-doctor-and-the-ghidra-provider-what-the-ghidra-provider-needs}

**Ghidra provider（Ghidra 提供器）：** 通过 `analyzeHeadless` 驱动现有 Ghidra 安装的 rea 适配器。它需要从环境变量获取两个绝对路径 `GHIDRA_INSTALL_DIR` 和 `JAVA_HOME`，并拒绝相对路径。策略中固定了版本号：`SUPPORTED_GHIDRA_VERSION = "12.1.4"` 与 `SUPPORTED_GHIDRA_JAVA_MAJOR = 21`。在实际运行中，提供器接受 Ghidra 12.1.x 以及版本落在安装目录 `application.java.min` 和 `application.java.max` 声明范围内的 64 位完整 JDK {{install Ghidra}}。安装目录下还必须包含对应宿主机平台的原生反编译器，路径为 `Ghidra/Features/Decompiler/os/<platform>/`。REA 不会构建或安装原生工具，也不会修改 Gatekeeper 隔离属性 {{install Ghidra}}。

在捕获所用 Mac 上，Homebrew 已将这两个工具安装到位：

```listing
title: 捕获所用 Mac 上的 Ghidra 与 JDK 路径
source: capture/out/00-versions.txt
lang: text
note: 仅截取 Ghidra 与 Java 区块。rea、node、clang、llvm-objdump、macOS 与 WABT 区块已省略。
---
…
GHIDRA_INSTALL_DIR=/opt/homebrew/Cellar/ghidra/12.1.4/libexec
application.build.date=2026-Sep-21 2017 GMT
application.version=12.1.4
application.release.name=PUBLIC

JAVA_HOME=/opt/homebrew/opt/openjdk@21
$ /opt/homebrew/opt/openjdk@21/bin/java -version
openjdk version "21.0.12.1" 2026-08-18
OpenJDK Runtime Environment Homebrew (build 21.0.12.1)
OpenJDK 64-Bit Server VM Homebrew (build 21.0.12.1, mixed mode, sharing)
[exit 0]
…
```

安装文档对任意宿主机都给出了相同的步骤：解压 Ghidra、在 REA 之外安装 JDK，并导出这两个绝对路径 {{install Ghidra}}。在使用 Homebrew 的 Mac 上，命令如下：

```bash
export GHIDRA_INSTALL_DIR=/opt/homebrew/Cellar/ghidra/12.1.4/libexec
export JAVA_HOME=/opt/homebrew/opt/openjdk@21
rea doctor --provider ghidra --format json
```

`--provider ghidra` 将报告缩小到单一作用域。如果不加该参数，报告还会覆盖 Hopper、IDA、JADX 和 Kuna 提供器、已安装的技能以及本机上的智能体注册情况。

## 九项检查 {#s-rea-doctor-and-the-ghidra-provider-the-nine-checks}

```listing
title: Ghidra 作用域的 doctor 报告
source: capture/out/01-doctor-ghidra.json
lang: json
note: 仅保留报告头部、第一项检查以及读取安装目录的两项检查。其余六项检查已省略。
---
{
  "healthy": true,
  "environment_healthy": false,
  "scope": {
    "mode": "explicit",
    "clients": [],
    "providers": [
      "ghidra"
    ],
    "skill": false,
    "target": null
  },
  "scope_checks": [
    {
      "name": "node",
      "ok": true,
      "classification": "healthy",
      "detail": "22.22.0",
      "details": {
        "runtime": "node",
        "version": "22.22.0"
      }
    },
    …
    {
      "name": "ghidra-native_decompiler",
      "ok": true,
      "classification": "healthy",
      "detail": "/opt/homebrew/Cellar/ghidra/12.1.4/libexec/Ghidra/Features/Decompiler/os/mac_arm_64/decompile reports mach-o arm64, which matches darwin/arm64"
    },
    {
      "name": "ghidra-java",
      "ok": true,
      "classification": "healthy",
      "detail": "21.0.12.1; 64-bit; JDK; /opt/homebrew/Cellar/openjdk@21/21.0.12.1/libexec/openjdk.jdk/Contents/Home; accepted a 64-bit full JDK 21 or newer"
    }
  ]
}
```

`inspectGhidraInstallation` 在不导入任何文件的情况下运行这八项 Ghidra 检查，顺序依次为 `configuration`、`platform`、`architecture`、`installation`、`version`、`headless`、`native_decompiler` 和 `java`，doctor 会为每项名称加上 `ghidra-` 前缀。排在最前面的则是 `node` 检查。下表列出了每项检查读取的内容及失败时返回的错误码。

| 检查项 | 读取内容 | 在捕获所用 Mac 上 | 失败错误码 |
|---|---|---|---|
| `node` | Node 版本 | `22.22.0` | `missing_dependency` |
| `ghidra` | `GHIDRA_INSTALL_DIR`，须已设置且为绝对路径 | `/opt/homebrew/Cellar/ghidra/12.1.4/libexec` | `not_configured` |
| `ghidra-platform` | 宿主机操作系统 | `darwin` | `unsupported_host` |
| `ghidra-architecture` | 宿主机 CPU | `arm64` | `unsupported_host` |
| `ghidra-installation` | 安装目录下的 `Ghidra/application.properties` | 该属性文件 | `executable_missing` |
| `ghidra-version` | 将 `application.version` 与 12.1.x 比对 | `12.1.4` | `unsupported_version` 或 `version_unresolved` |
| `ghidra-headless` | `support/analyzeHeadless`，Windows 上为 `.bat` | `support/analyzeHeadless` | `executable_missing` |
| `ghidra-native_decompiler` | `Ghidra/Features/Decompiler/os/mac_arm_64/decompile` 及其可执行文件头 | `mach-o arm64`，与 `darwin/arm64` 匹配 | `executable_missing` |
| `ghidra-java` | JDK、比对主版本与 `application.java.min`、64 位、`javac` 存在 | `21.0.12.1`，64 位，JDK | 针对每项失败属性返回对应错误码 |


原生反编译器检查会读取 `decompile` 二进制文件的可执行文件头并与宿主机比对。因此，为其他平台构建的二进制文件即使目录名看起来正确，也会被报告为不兼容 {{install Ghidra}}。doctor 会检查平台、架构与 Ghidra 12.1.x 版本，同时还会检查 `support/analyzeHeadless` 或 `support/analyzeHeadless.bat`、安装目录声明的 Java 主版本范围、64 位 JDK 以及 `javac` 或 `javac.exe` {{install Ghidra}}。[图 2.2](#fig-2-2) 按顺序画出了这九项检查。

```figure
id: fig-2-2
kind: flow
title: rea doctor 针对 Ghidra 作用域的九项检查
claim: rea doctor 按固定顺序为 Ghidra 作用域运行九项检查，在捕获所用 Mac 上每一项都携其找到的路径或版本通过检查。
caption: 先从左到右、再向下阅读，底部的两个方框为报告的两个判定结果。取自 capture/out/01-doctor-ghidra.json 与 00-commands.txt，顺序取自对应版本标签下的 src/ghidra/GhidraInstallation.ts。
```

## healthy 与 environment_healthy {#s-rea-doctor-and-the-ghidra-provider-healthy-and-environment-healthy}

报告包含两个判定结论。`healthy` 是所选作用域的判定结果——此处为显式作用域（`explicit`），且 `providers: ["ghidra"]`——`scope_checks` 只列出该作用域内的检查项。`environment_healthy` 则是针对全环境审查集的判定结果。只有当提供器之外的每项检查都通过、每个已配置的提供器都通过，且至少有一个提供器可用时，它才为 true。

在捕获所用 Mac 上，`healthy` 为 true，而 `environment_healthy` 为 false。因为 Hopper、IDA 和 Kuna 在该机器上未配置，公式会忽略它们，而 Ghidra 已配置且通过了检查。因此，false 判定来自 Ghidra 作用域之外的某项检查。该检查位于捕获命令的 `--filter-output` 所过滤掉的集合中，其中列出了该用户的技能安装与智能体注册情况（[捕获说明](manuals/reverse-engineering-101/capture/README.md)）。退出状态遵循作用域结论：`rea doctor` 返回了 0（[捕获文件](manuals/reverse-engineering-101/capture/out/00-commands.txt)），因为缺少可选提供器只会针对不使用它们的任务产生一条提示 {{cli Output and exit status}}。

## 当检查失败时 {#s-rea-doctor-and-the-ghidra-provider-when-a-check-fails}

捕获套件并未录制失败的 doctor 报告，因为测试机上已经安装了 Ghidra。不过源码说明了失败时的输出内容：如果未设置 `GHIDRA_INSTALL_DIR`，`configuration` 检查会失败，其详细信息为 `GHIDRA_INSTALL_DIR is not set`，修复建议为 `Set GHIDRA_INSTALL_DIR to an extracted Ghidra 12.1.x release directory.`。如果给定了相对路径，则详细信息为 `GHIDRA_INSTALL_DIR must be absolute`。

在此类机器上执行 `rea function --provider ghidra` 会在提供器选择阶段失败，错误码为 `provider_unavailable`，类别为 `unavailable`，`retryable: true`。错误消息为 `The selected analysis provider is unavailable. Review the reported local diagnostics or run rea doctor, then retry.`。其 `details.rejections[].diagnostics.checks[]` 包含与 doctor 相同的八项检查。[第 2.3 节](#s-rea-capabilities) 将展示 `rea capabilities` 中的这些诊断信息，[错误参考](#s-ref-errors)列出了所有错误码。

有一项检查无法在 rea 内部修复。macOS 上的每条 Ghidra 记录都带有如下限制说明：“macOS sessions require a matching executable Ghidra native decompiler; REA checks for it but does not build native components or change Gatekeeper quarantine state.”（[捕获文件](manuals/reverse-engineering-101/capture/out/06-function-percent-change.json)）。如果 Homebrew 安装的 `decompile` 缺失或被隔离，你需要修复 Ghidra 本身，而不是 rea。

```takeaways
- 在执行第一条 rea 命令前，将 `GHIDRA_INSTALL_DIR` 和 `JAVA_HOME` 导出为绝对路径。
- 运行 `rea doctor --provider ghidra --format json` 并在 `scope_checks` 中查找第一项 `ok: false`。
- 根据该检查项给出的修复建议修好安装环境，然后重新运行 doctor。
- 将 `environment_healthy` 理解为整台机器的报告，而将 `healthy` 视为你所选作用域的判定结果。
```

Sources: 本节来源：install Ghidra (rea docs/installation.md); cli Output and exit status (rea docs/cli.md); rea at 27dc42d: src/config/environment.ts, src/ghidra/GhidraInstallationPolicy.ts, src/ghidra/GhidraReleasePolicy.ts, src/ghidra/GhidraInstallation.ts, src/ghidra/GhidraDoctor.ts, src/application/Doctor.ts, src/application/DoctorDiagnostics.ts, src/application/DoctorProviderIds.ts, src/domain/providerSelectionError.ts, src/domain/analysisErrorProjection.ts; capture/README.md; capture/out/00-commands.txt, 00-versions.txt, 01-doctor-ghidra.json, 06-function-percent-change.json
