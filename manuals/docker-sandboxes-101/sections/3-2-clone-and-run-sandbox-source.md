# --clone 与 /run/sandbox/source

> 直接绑定模式让智能体直接操作你的文件，`:ro` 与无挂载模式缩减可见范围，而 `--clone` 则为它提供一份私有克隆，提交成果通过 git remote 取回。

你让一个智能体通宵处理代码仓库。第二天早上 `git diff` 干干净净，但在 `.git/hooks/pre-commit` 里多出了一个新文件——任何 diff 都不会显示它。三种工作区模式决定了智能体能修改你目录树中的多少内容；使用 `--clone` 时，它连一个字节都改不到。

读完本节后，你可以为代码仓库选择合适的工作区模式，并从克隆模式的沙箱中拉取智能体的提交。

## 三种工作区模式 {#s-clone-and-run-sandbox-source-three-workspace-modes}

**直接挂载（Direct mount）：** 将工作区路径按完全相同的绝对路径以读写方式挂载到微虚拟机中 {{help-sbx sbx create claude}}。在 `m101-demo` 内，智能体的 `pwd` 为 `$CAPTURE/fixtures/repo`，与宿主机路径字符串一致，`git log` 也能列出宿主机的两次提交 `c7dfd56 second` 与 `086df68 first`（[见实录](manuals/docker-sandboxes-101/capture/out/04-workspace.txt)）。

挂载底层使用 virtiofs（如[微虚拟机边界一节](#s-sbx-diagnose-and-the-microvm-boundary)所示），旧版插件的文件同步机制已被移除（[冲突 C5](#s-ref-sources-and-the-conflicts-register)）。首个路径之后可以附加更多路径，加上 `:ro` 即为只读挂载。只读参数也可以指向单个文件，让你在沙箱可写的工作区中单独锁住某一个敏感文件不被改写 {{help-sbx sbx create claude}}。

**无挂载（Mountless）：** `sbx create` 不传路径时，微虚拟机不绑定任何宿主机目录。智能体在模板自带的工作目录中活动，Docker 官方模板对应 `/home/agent/workspace` {{docs-sbx Workspace isolation}}。`m101-policy` 就是这样创建的，`sbx create` 输出了 `workspace none · no workspace bind mount`（[见实录](manuals/docker-sandboxes-101/capture/out/09-create.txt)）。注意，不带路径执行 `sbx run` 会改为挂载当前目录，[sbx run、create、stop 与 rm 一节](#s-sbx-run-create-stop-and-rm)对此已作提醒。

直接挂载模式需要人工复核。官方文档列出了智能体可能篡改的高风险文件：Git 钩子、CI 配置、`package.json` 脚本以及 `.claude/settings.json`，并特别提醒钩子文件不会出现在 `git diff` 中 {{docs-sbx Workspace isolation}}。2026-05-26 一位 Docker Captain 披露了这条隐蔽通道，这也正是克隆模式诞生的原因 {{blog 2026-05-26 B16}}。

## 克隆模式 {#s-clone-and-run-sandbox-source-clone-mode}

**--clone：** 创建沙箱时传入的标志，让智能体在容器内部的宿主机 Git 仓库私有克隆副本上工作，而宿主机原仓库以只读方式挂载 {{help-sbx sbx create}}。该标志于 v0.31.0 取代了 `--branch`，如今再传 `--branch` 会直接报错 `--branch is no longer supported; use --clone instead` {{rel-sbx v0.31.0}}（[冲突 C6](#s-ref-sources-and-the-conflicts-register)）。重新接入已有的克隆模式沙箱时，该标志为空操作 {{help-sbx sbx run}}。采集脚本使用该标志创建了 `m101-clone`：

```listing
title: 创建一个克隆模式的沙箱
source: capture/out/08-clone-create.txt
lang: text
note: 镜像拉取过程与第二行 sbx ls 记录已删节。
---
$ sbx create --clone shell $CAPTURE/fixtures/repo-clone --name m101-clone
✓ Git repository detected: $CAPTURE/fixtures/repo-clone
…
  Git daemon: git://127.0.0.1:<port>/repo-clone
  Remote: sandbox-m101-clone
✓ Created sandbox m101-clone
  mount  $CAPTURE/fixtures/repo-clone → /run/sandbox/source (ro, source)
…
SANDBOX      AGENT   STATUS    PORTS                        WORKSPACE
m101-clone   shell   running   127.0.0.1:<port>->9418/tcp4   $CAPTURE/fixtures/repo-clone
```

进入沙箱内部，有三项事实格外醒目（[见实录](manuals/docker-sandboxes-101/capture/out/08-clone-inside.txt)）：私有克隆同样位于路径 `$CAPTURE/fixtures/repo-clone`，底层是 `/dev/vde` ext4 卷，其 `origin` 指向 `/run/sandbox/source`。而源挂载为 `host on /run/sandbox/source type virtiofs (ro,nosuid,nodev,relatime)`，执行 `touch /run/sandbox/source/x` 会因 `Read-only file system` 失败。在内部做出的提交 `81e11df from sandbox` 也无法推送回 `origin`：`git push` 会报 `remote unpack failed: unable to create temporary object directory`（[见实录](manuals/docker-sandboxes-101/capture/out/08-clone-commit.txt)）。文档标明了边界：克隆模式阻止智能体修改宿主机仓库 {{docs-sbx Clone mode}}，但它依然可以读取，因此仓库下未被跟踪的 `.env` 文件在沙箱内仍可读。

## 取回提交 {#s-clone-and-run-sandbox-source-getting-commits-back}

微虚拟机内的 git-daemon 监听 9418 端口，由 sbx 将其发布到一个宿主机回环端口。随后 CLI 会在宿主机仓库的 `.git/config` 中写入一个远程仓库条目：

```listing
title: 宿主机上的沙箱远程仓库：fetch 前后对照
source: capture/out/08-clone-host.txt
lang: text
note: core.* 配置行、ls-remote 输出与 fetch 警告已删节。
---
$ git -C $CAPTURE/fixtures/repo-clone remote -v
sandbox-m101-clone	git://127.0.0.1:<port>/repo-clone (fetch)
sandbox-m101-clone	git://127.0.0.1:<port>/repo-clone (push)
…
file:.git/config	remote.sandbox-m101-clone.fetch=+refs/heads/*:refs/remotes/sandbox-m101-clone/*
file:.git/config	remote.sandbox-m101-clone.fetch=+refs/heads/*:refs/sandboxes/m101-clone/*
…
$ git -C $CAPTURE/fixtures/repo-clone fetch sandbox-m101-clone
…
   c7dfd56..81e11df  main       -> sandbox-m101-clone/main
   c7dfd56..81e11df  main       -> refs/sandboxes/m101-clone/main
…
81e11df from sandbox
c7dfd56 second
086df68 first
```

两条 fetch refspec 意味着一次 fetch 会同时更新两个引用：`refs/remotes/sandbox-m101-clone/main` 与 `refs/sandboxes/m101-clone/main`。执行 `sbx rm` 会移除远程仓库条目和守护进程，并打印恢复命令 `git branch <local-name> refs/sandboxes/m101-clone/<branch>`；在实录中，`refs/sandboxes/m101-clone/main` 在沙箱被删除后依然留存（[见实录](manuals/docker-sandboxes-101/capture/out/08-clone-rm.txt)）。`sbx stop` 会停止该守护进程，重启后会分配新端口并重写 remote URL {{docs-sbx Use Git with sandboxes}}。fetch 输出中关于 `/root/.config/git/attributes` 的警告来自微虚拟机内守护进程的运行用户，不会产生实际影响。`sbx kit add` 会把克隆存放在具名工作区卷上 {{help-sbx sbx kit add}}（即前文的 ext4 设备），`sbx rm` 则负责清理这些 Git 工作树 {{help-sbx sbx rm}}。

[图 3.2](#fig-3-2) 跟踪了一次提交从克隆回到宿主机引用的完整流向。

```figure
id: fig-3-2
kind: flow
title: 一次提交从私有克隆回到宿主机的过程
claim: 宿主机仓库以只读方式挂载进微虚拟机的 /run/sandbox/source，智能体向私有克隆提交修改，再由 git-daemon 将该克隆作为宿主机远程仓库提供拉取。
caption: 请从左侧宿主机仓库向右阅读至克隆副本，再向下阅读至宿主机引用。青色实线箭头表示同时写入两条引用的 fetch 操作，玫瑰色虚线箭头表示被只读挂载拒绝的 push 操作。来自 capture/out/08-clone-inside.txt、08-clone-commit.txt 与 08-clone-host.txt。
```

```takeaways
- 对任何你不放心开放 `.git/hooks` 或构建脚本权限的智能体，使用 `--clone`。
- 模式必须在 `sbx create` 时选定，因为无法给已存在的沙箱事后追加 `--clone`。
- 执行 `sbx rm` 前先拉取 `sandbox-<name>`，或事后从 `refs/sandboxes/<name>/*` 恢复分支。
- 不要把 `.env` 留在被克隆的仓库目录下，因为只读源挂载依然会让它暴露给沙箱。
```

Sources: 参考来源：help-sbx sbx create, sbx create claude, sbx run, sbx rm, sbx kit add (research/sources/help-sbx.md); docs-sbx Isolation layers, Architecture, Use Git with sandboxes, Usage (research/sources/docs-sandboxes.md); rel-sbx v0.31.0 (research/sources/sbx-releases.md); research/conflicts-register.md rows C5, C6; blog B16 (2026-05-26) from research/plan.md; capture/out/04-workspace.txt, 08-clone-create.txt, 08-clone-inside.txt, 08-clone-commit.txt, 08-clone-host.txt, 08-clone-rm.txt, 09-create.txt
