---
id: sentinel-is-not-the-key
title: 密钥变量显示 proxy-managed，调用却照样成功
card: sandboxes
kind: concept
level: 1
roles: [agentic-ai-engineer, applied-ai-engineer, forward-deployed-ai-engineer]
rounds: [screen, debugging]
tags: [sandbox, secrets, proxy, sentinel, credentials]
minutes: 6
lessons: []
manuals: [docker-sandboxes-101#s-sbx-secret-set-import-and-set-custom, docker-sandboxes-101#s-sbx-and-docker-agent]
practice: []
cheatsheet: [docker-sandboxes]
related: [sandboxes/hypervisor-is-the-boundary]
updated: 2026-11-03
---

沙箱里的智能体打印环境变量时，模型服务商的密钥变量值显示为 `proxy-managed`，`GH_TOKEN` 则是一串形似真令牌的 `gho_sbxproxymanaged...`。此前开发者曾在 `~/.zshrc` 里导出过真实密钥，失败后又改用 `-e KEY=value` 传参。请解释智能体实际拿到了什么、真实密钥存放在哪里，以及请求是如何带着有效密钥抵达服务商的。

## Short answer

智能体手里拿到的只是一个占位符，绝不是真实密钥。占位哨兵共有三种格式：服务商密钥用的 `proxy-managed`、模拟令牌形态的 `gho_sbxproxymanaged00000000000000000000`（用于 `GH_TOKEN`），以及自定义密钥用的 `sbx-cs-<rand>`。真实密钥存放在宿主机安全库中（macOS 钥匙串、Windows 凭据管理器或 Linux Secret Service），当请求离开虚拟机后、且仅当目标主机正是该密钥绑定的主机时，宿主机代理才会把占位符替换成真实值。自 v0.35.0 起沙箱不再读取宿主机环境变量，而 `-e` 传入的只是普通明文变量，并不是安全密钥。

## Full answer

### 三种正规注入路径，以及一种不安全的路径

`sbx secret set` 支持通过 `-t`、标准输入、`--command` 或 `--ref` 将密钥存到 13 个预设服务名称下，并用 `--refresh` 设置缓存有效期（默认 55 分钟）。`sbx secret import` 会扫描一次宿主机环境变量，展示每个候选项的末尾 4 位预览，由你确认后入库。`sbx secret set-custom` 则允许把自定义密钥绑定到指定 `--host` 目标和自定义的 `--env` 变量名。

第四种方式 `-e KEY=VALUE` 根本不是密钥通道。变量会以纯文本形式留在智能体会话中，日后执行 `sbx template save` 时还会随容器文件系统里的其他文件一并被打包复制出去。

### 宿主机接收端实测看到了什么

实录测试将自定义密钥绑定到 `host.docker.internal` 和 `localhost`，并在宿主机 `127.0.0.1:18080` 启动一个接收端，随后从沙箱内分三次在请求的不同位置放入占位符发包。接收端在 `Bearer` 认证里、`X-Demo` 请求头里以及整个 `Authorization` 字段中都收到了真实密钥。由此可见，只要走的是代理通道且发往绑定的主机，即使在普通 HTTP 明文请求的任何位置，代理都会执行子串级替换。

第四次请求改发往 `NO_PROXY` 中的主机名，curl 绕开了正向代理，结果透明拦截路径直接阻断了请求且未做任何密钥替换。另外，新增的自定义密钥不会推送到已经在运行的旧沙箱，只对新建沙箱生效；但删除密钥会立即在所有运行中沙箱上生效。

### 唯一能跨界签名的凭据路径

SSH agent 转发默认处于开启状态。客户机可见 `SSH_AUTH_SOCK=/run/ssh-agent.sock`，通过 3129 端口网关连接宿主机。私钥始终留在宿主机上，但沙箱内任意进程都可以请求该 agent 代为签名。可通过配置 `ssh.agentForwardingEnabled` 关闭并重启守护进程禁用它。

## Follow-ups

- **Level 1:** 为什么在宿主机 Shell 配置文件里 `export` 密钥对沙箱内毫无作用？ Expected: 自 v0.35.0 起沙箱默认不读取宿主机环境变量，必须改用 `sbx secret set` 或 `sbx secret import` 入库。
- **Level 2:** 用 `-e API_KEY=...` 传密钥除了不够方便之外，还有什么实质风险？ Expected: 密钥明文直接暴露给智能体，还会被任何基于该沙箱保存出来的模板完整复制，且不经过代理替换保护。
- **Level 2:** 如果占位符出现在发往已绑定主机的 URL 查询字符串里，服务端最终会收到什么？ Expected: 真实密钥，因为代理做的是覆盖整个请求体的子串级替换。
- **Level 3:** 为什么绑定自定义密钥时必须写精确主机名，而不是宽泛的通配模式？ Expected: 只要目标主机匹配绑定规则，代理就会替你填上真实密钥；过宽的绑定等于让智能体有能力把密钥外泄到你意料之外的服务器。

## Wrong answers

- "智能体必须拿到真实密钥，不然调用服务商肯定失败。" 请求离开虚拟机后才由代理在出站网关处把哨兵换为真密钥，实录中沙箱内仅持有 `proxy-managed` 就正常收到了模型响应。
- "沙箱里的 `GH_TOKEN` 是真令牌泄漏进去了。" 那只是为了通过各类工具格式校验而生成的占位哨兵，真令牌一直留在宿主机安全库里。
- "在宿主机 export 一下环境变量，沙箱会自动继承。" 这条路在 v0.35.0 就已关闭，还这么写的教程已经过时了。

## Taught in

手册中的 [密钥管理章节](../../../manuals/docker-sandboxes-101/sections/3-5-sbx-secret-set-import-and-set-custom.md) 记录了三类哨兵格式与接收端实测日志，[开篇章节](../../../manuals/docker-sandboxes-101/sections/1-1-sbx-and-docker-agent.md) 指明了谁持有密钥库和代理。
