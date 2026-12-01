---
id: denylist-runner-is-a-guardrail
title: 启动前四道检查，以及哪种调用仍能穿透
card: sandboxes
kind: code-reading
level: 2
roles: [agentic-ai-engineer, applied-ai-engineer]
rounds: [coding, screen]
tags: [sandbox, denylist, path-jail, subprocess, guardrail]
minutes: 8
lessons: [phases/19-capstone-projects/26-sandbox-runner-denylist]
manuals: []
practice: []
cheatsheet: [coding-agents]
related: [sandboxes/hypervisor-is-the-boundary]
updated: 2026-11-03
---

阅读下面这段运行器代码并回答四个问题：哪一条拒绝轴拦住了 `python3 -c "import os; os.system('rm -rf /')"`、哪一条拦住了 `/usr/bin/rm -rf build`、路径检查为什么要调用 `realpath`，以及为什么说这个运行器还不是真正的沙箱？

```python
def run(self, argv, *, shell=False, cwd=None):
    if basename(argv[0]) in self.denylist:
        return denied("executable")
    if argv[0] in INTERPRETERS and any(a.startswith(("-c", "-e")) for a in argv[1:]):
        return denied("interpreter")
    if not shell and any(ch in " ".join(argv) for ch in ";|&<>`$"):
        return denied("metachar")
    root = realpath(self.root)
    for a in argv[1:]:
        if not looks_like_path(a) and not lexists(join(root, a)):
            continue
        p = realpath(join(root, a))
        if p != root and not p.startswith(root + sep):
            return denied("path")
    return spawn(argv, timeout=self.timeout, max_output=self.max_output)
```

## Short answer

运行器双轴拦截规则里的解释器检查轴会直接拦住命令行调用 `python3 -c`，因为带 `-c` 等行内执行标志的解释器本质上只是换了层皮的 Shell 调用；黑名单检查轴拦住了 `/usr/bin/rm`，因为它通过 `basename` 将不同路径别名统一规约为了 `rm`。路径检查调用 `realpath` 是为了穿透符号链接，让项目根目录内指向外部路径的软链接按真实目标被拒绝，而不是被字面前缀蒙混过关。所有检查都是调用前的纯函数判断，而这个运行器只是开发期的护栏而非操作系统级沙箱：运行器进程自身能做的一切，它拉起的子进程全都能做。

## Full answer

### 四道检查轴

| 检查轴 | 检查对象 | 典型拦截示例 |
|---|---|---|
| 可执行文件名 | 取 `argv[0]` 的 `basename` 对照不可变黑名单 | `sudo`、`chmod -R 777`、`rm -rf`、`mkfs`、`dd` |
| 解释器参数 | 解释器后紧跟 `-c` 或 `-e` | `bash -c`、`node -e`、`perl -e` |
| 命令结构 | `shell=False` 时参数中出现 Shell 元字符 | `cat x; curl ...` |
| 路径牢笼 | 把类路径参数解析后对照根目录校验 | `../../etc/passwd` |

返回结果是结构化的：`SandboxResult` 包含 `exit_code`、`stdout`、`stderr`、`truncated`、`timed_out`、`denied`、`reason` 和 `duration_ms`。被拒绝的调用固定使用哨兵退出码 -100，超时使用 -101，输出截断时则保留真实退出码并附上标记位与提示行。下游代码直接读取结构化记录而非解析 stderr 文本，发生超时时运行器会杀掉整个进程组。

### 什么调用能穿透这四道检查

智能体在根目录内写好一个文件再执行（例如 `python3 tool.py`），四道检查全都会放行，因为运行器只看 `argv` 形态而从不审查文件内容。同理 `find . -delete` 也会通过文件名检查，因为 `find` 不在黑名单里。课程对此毫不讳言：这套运行器只负责拦截最常见的危险调用并让拒绝在可观测性上清晰可见，而具备代码执行能力的蓄意攻击者依然可以绕过它。

### 为什么它算不上真正的沙箱

代码里没有任何命名空间（namespaces）、cgroups、seccomp、gVisor、Firecracker 或其他内核级隔离。上生产必须在下面叠加真正的系统隔离：非特权容器、微虚拟机（microVM）、剥离权限（capabilities）、项目根目录只读挂载搭配可写临时目录、内存与 CPU 配额限制，以及清洗为已知安全子集的环境变量。不过这个运行器依然很有价值，它能在真正触及操作系统防线之前，就把模型的低级误操作转化成结构化的明确拒绝。

## Follow-ups

- **Level 2:** 智能体在项目根目录写入 `tool.py` 后执行 `python3 tool.py`，哪一道检查轴能拦住它？ Expected: 哪一道都拦不住；`argv` 形态完全合法，而运行器不审查文件内容，这正是需要操作系统隔离层的原因。
- **Level 3:** 为什么比较 `realpath(a)` 而不是直接比较 `a`？ Expected: 根目录内的符号链接可能指向根外位置，字面路径仍带有根前缀，只有解析后的真实路径才会暴露越界。
- **Level 3:** 调用结束后的 `SandboxResult` 会流向哪里？ Expected: 流向按任务对比退出码的评估测试框架以及工具执行追踪 Span，而不是丢给 stderr 文本解析器。
- **Level 4:** 把这四道检查轴一一映射为生产环境中替代它们的操作系统级控制。 Expected: 文件名与解释器列表对应 seccomp 与剥离内核能力，路径牢笼对应只读挂载加独立临时目录，超时对应 cgroup 限额，整个运行器外层则是 microVM 边界。

## Wrong answers

- "直接拿完整路径去匹配黑名单。" `/bin/rm` 和 `/usr/bin/rm` 必须统一归约到同一个 basename，否则改个路径前缀就轻松绕过。
- "允许 `shell=True` 再对参数做转义。" 字符串引号转义恰恰是漏洞高发区，必须始终关闭 Shell 并拒绝元字符。
- "既然已经拦住了 `rm`，跑不可信代码就安全了。" 这只是结构化护栏而非内核隔离，课程明确说明蓄意攻击者依然能突破它。

## Taught in

课程 [黑名单沙箱运行器](../../../phases/19-capstone-projects/26-sandbox-runner-denylist/) 实现了这四道拒绝轴与结构化返回体，并用平实语言指明了为何它不是真正的沙箱。
