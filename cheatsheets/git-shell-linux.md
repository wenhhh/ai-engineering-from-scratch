---
id: git-shell-linux
title: 面向 AI 开发的 Git、Shell 与 Linux
code: GS
subtitle: 提交与建分支、管道过滤训练日志、用 tmux 保活任务、向 GPU 服务器传文件与排查 Linux 报错。
hue: 25
sources: phases/00-setup-and-tooling/02-git-and-collaboration, phases/00-setup-and-tooling/10-terminal-and-shell, phases/00-setup-and-tooling/11-linux-for-ai
source_hash: 33bae92371a3e28d
---

## Git 工作区流转模型
type: architecture
from: phases/00-setup-and-tooling/02-git-and-collaboration/docs/en.md

```arch
node | wd | 1,1 | 工作区 | 本地文件 | client
node | sa | 2,1 | 暂存区 | 待提交改动 | queue
node | lr | 3,1 | 本地仓库 | 提交历史 | store
node | r | 4,1 | 远程仓库 | 个人 Fork | store
edge | wd | sa | git add
edge | sa | lr | git commit
edge | lr | r | git push
edge | r | lr | git fetch
edge | lr | wd | git pull
```

## Git 常用任务
type: task-table
from: phases/00-setup-and-tooling/02-git-and-collaboration/docs/en.md
span: 2

| 任务 | 代码 |
|---|---|
| 设置提交身份 | `git config --global user.name "Your Name"` |
| 保存提交改动 | `git add file.py` 然后 `git commit -m "<message>"` |
| 备份推送到远端 | `git push origin main` |
| 为实验新建分支 | `git checkout -b experiment/new-optimizer` |
| 合并回主分支 | `git checkout main` 然后 `git merge experiment/new-optimizer` |
| 在个人 Fork 上开发 | `git checkout -b my-progress` 然后 `git push -u origin my-progress` |
| 查看某阶段提交记录 | `git log --oneline -- phases/00-setup-and-tooling` |
| 查看单次提交涉及的文件 | `git show --stat <hash>` |

## 管道与重定向
type: command-table
from: phases/00-setup-and-tooling/10-terminal-and-shell/docs/en.md

| 命令或符号 | 作用 |
|---|---|
| `>` | 将 stdout 写入文件（覆盖） |
| `>>` | 将 stdout 追加到文件末尾 |
| `2>` | 将 stderr 写入文件 |
| `2>&1` | 将 stderr 合并到 stdout 同一去向 |
| `\|` | 将 stdout 作为下一条命令的 stdin |
| `python train.py > train_full.log 2>&1` | 标准输出与错误流合并写入同一文件 |
| `python train.py 2>&1 \| tee train.log` | 保存日志的同时实时输出到屏幕 |

## 过滤训练日志
type: annotated-code
lang: bash
from: phases/00-setup-and-tooling/10-terminal-and-shell/docs/en.md

```bash
cat train.log | grep "loss" | wc -l                   # 统计含 loss 的行数
grep "loss:" train.log | awk '{print $NF}' > losses.txt  # 仅提取最后一列
tail -f train.log | grep --line-buffered "ERROR"      # 实时追踪报错行
grep "final_accuracy" results/*.log | sort -t= -k2 -n -r  # 最佳实验排最前
diff <(grep "accuracy" exp1.log) <(grep "accuracy" exp2.log)
find . -name "*.py" | xargs wc -l | tail -1           # 统计项目 Python 总行数
env | grep -i cuda                                    # 运行前检查环境变量
```

## tmux 会话管理
type: task-table
from: phases/00-setup-and-tooling/10-terminal-and-shell/docs/en.md, phases/00-setup-and-tooling/11-linux-for-ai/docs/en.md

| 任务 | 代码 |
|---|---|
| 启动命名会话 | `tmux new -s training` |
| 上下水平分屏 | `Ctrl+B` 再按 `"` |
| 左右垂直分屏 | `Ctrl+B` 再按 `%` |
| 在窗格间切换焦点 | `Ctrl+B` 再按方向键 |
| 脱离会话（后台继续运行） | `Ctrl+B` 再按 `d` |
| 重新接入会话 | `tmux attach -t training` |
| 列出所有会话 | `tmux ls` |
| 关闭指定会话 | `tmux kill-session -t training` |

## Linux 文件、权限与软件包
type: command-table
from: phases/00-setup-and-tooling/11-linux-for-ai/docs/en.md
span: 2

| 命令 | 作用 |
|---|---|
| `mkdir -p a/b/c` | 递归创建多级目录 |
| `rm -rf my-dir/` | 强制删除目录（操作不可撤销） |
| `find . -name "*.ckpt" -size +1G` | 查找大于 1GB 的检查点文件 |
| `grep -r "learning_rate" .` | 在当前目录递归搜索文本 |
| `chmod +x train.sh` | 为脚本添加可执行权限 |
| `chmod 755 deploy.sh` | 所有者读写执行，其余用户可读可执行 |
| `sudo apt update && sudo apt install -y build-essential git curl wget tmux htop unzip python3-venv` | 新 GPU 服务器常用基础软件包 |
| `sudo systemctl status nginx` | 查看服务状态；另支持 `start`、`stop`、`restart`、`enable` |

## 远程 GPU 服务器操作
type: annotated-code
lang: bash
from: phases/00-setup-and-tooling/10-terminal-and-shell/docs/en.md, phases/00-setup-and-tooling/11-linux-for-ai/docs/en.md

```bash
ssh -i ~/.ssh/my_gpu_key user@gpu-box-ip       # 使用私钥登录
scp model.pt user@gpu-box-ip:~/models/          # 上传文件到远端
scp user@gpu-box-ip:~/results/metrics.json ./   # 从远端下载文件
rsync -avz --progress ./data/ user@remote:/data/  # 仅传输变化字节并支持断点续传
ssh -L 8888:localhost:8888 user@gpu-box-ip      # 将远端 Jupyter 映射到本地 8888
# ~/.ssh/config 中配置 Host gpu、HostName、User、IdentityFile
ssh -G gpu                                      # 打印 SSH 实际生效配置
ssh gpu                                         # 使用短别名快速连接
```

## 故障排查
type: troubleshooting
from: phases/00-setup-and-tooling/11-linux-for-ai/docs/en.md, phases/00-setup-and-tooling/10-terminal-and-shell/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 提示 "Permission denied" | 缺少文件权限位 | 执行 `chmod +x` 或使用 `sudo` |
| 合上笔记本后训练任务中断 | SSH 会话断开导致进程终止 | 在 `tmux` 会话内运行长任务 |
| macOS 上 `sed -i 's/a/b/' file` 报错 | macOS 的 sed 要求 `-i` 后带 `''` | 改用 `sed -i '' 's/a/b/' file` |
| Bash 脚本语法报错 | 存在 Windows `\r\n` 换行符 | 执行 `dos2unix` 转换换行符 |
| 仅在 Linux 上报文件未找到 | 文件系统区分大小写 | 区分 `Model.py` 与 `model.py` |
| 找不到 `pbcopy` 命令 | 远程 SSH 环境下不可用 | 改用 `cat` 或 `less` 查看复制 |
| WSL2 中检测不到 CUDA | 错在 WSL 内装了 Linux 驱动 | 应在宿主机 Windows 安装 NVIDIA 驱动 |
| 磁盘空间爆满 | 模型权重与缓存占满 | 先 `du -sh *` 定位，再清理缓存 |

## 课程实用别名
type: concepts
from: phases/00-setup-and-tooling/10-terminal-and-shell/code/shell_aliases.sh, phases/00-setup-and-tooling/10-terminal-and-shell/docs/en.md

- **加载别名**: `source phases/00-setup-and-tooling/10-terminal-and-shell/code/shell_aliases.sh`。
- **`gpu`, `gpumem`, `gpuprocs`**: 以 CSV 格式查看 GPU 状态、显存与进程。
- **`ae`, `uvvenv`**: 激活 `.venv`，或用 `uv` 新建并激活虚拟环境。
- **`watchloss`, `taillog <pattern>`**: 实时跟踪 `logs/*.log` 中匹配模式的输出。
- **`trainenv <name>`**: 创建带 `nvidia-smi` 与 `htop` 窗格的 tmux 会话。
- **`syncto <host> <remote_path>`**: 用 rsync 推送至远端；`syncfrom` 负责拉回。
- **`bigmodels`, `memhogs`**: 查找体积最大的模型文件与内存占用最高进程。

## 常见问题
type: qa
from: phases/00-setup-and-tooling/10-terminal-and-shell/docs/en.md, phases/00-setup-and-tooling/11-linux-for-ai/docs/en.md, phases/00-setup-and-tooling/02-git-and-collaboration/docs/en.md

- **用 `&`、`nohup` 还是 tmux？** `nohup` 和 tmux 都能在关闭终端后保活，但只有 tmux 支持随时重新接入交互。
- **传大文件用 `rsync` 还是 `scp`？** 大文件一律用 `rsync`，它支持断点续传且只发送增量变化字节。
- **为什么要 Fork 课程仓库？** 只有维护者能向主仓库推送，你自己的 Fork 才是你的 `origin`。
- **需要学 rebase 或 submodules 吗？** 本课程日常学习完全不需要使用它们。
- **应该直接用 root 运行吗？** 不要，仅在确实需要权限的命令前使用 `sudo`。

## 实用技巧
type: tips
from: phases/00-setup-and-tooling/02-git-and-collaboration/docs/en.md, phases/00-setup-and-tooling/10-terminal-and-shell/docs/en.md, phases/00-setup-and-tooling/11-linux-for-ai/docs/en.md

- 将 `*.pt`、`*.pth` 和 `*.safetensors` 加入 `.gitignore`。
- 每次用 `apt` 安装软件包前先运行 `sudo apt update`。
- 任何耗时超过几分钟的任务都放在 tmux 中运行。
- 执行 `rm -rf` 前务必反复核对目标路径。
- macOS 默认读取 `~/.zshrc`，绝大多数 Linux 服务器默认读取 `~/.bashrc`。

## 运行、监控与磁盘清理
type: command-table
from: phases/00-setup-and-tooling/10-terminal-and-shell/docs/en.md, phases/00-setup-and-tooling/11-linux-for-ai/docs/en.md
span: 2

| 命令 | 作用 |
|---|---|
| `watch -n1 nvidia-smi` | 每秒刷新一次 GPU 利用率 |
| `nvidia-smi --query-compute-apps=pid,name,used_memory --format=csv` | 列出占用 GPU 的进程明细 |
| `htop` | `F6` 排序、`F5` 树状视图、`F9` 杀进程、`/` 搜索 |
| `nohup python train.py > train.log 2>&1 &` | 关闭终端后仍继续运行的后台任务 |
| `df -h` | 查看所有挂载磁盘的剩余空间 |
| `du -sh ~/.cache` | 查看 pip 与 Hugging Face 模型缓存总大小 |
| `du -h --max-depth=1 / 2>/dev/null \| sort -hr \| head -20` | 找出根目录占用空间最大的前 20 项 |
| `pip cache purge` 与 `sudo apt clean` | 清理包管理器残留缓存 |
