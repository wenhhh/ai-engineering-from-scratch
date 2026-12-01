# 面向人工智能的Linux (人工智能的Linux)

> 许多人工智能工作都在Linux上运行.

**Type:** Learn
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 学习目标 (学习目标)

- 浏览 Linux 文件系统 (文件系统),从命令行执行基本文件操作
- 使用 `chmod`和 `chown`管理文件权限(许可),解决许可被拒绝(权限被拒绝) 错误
- 使用 `apt`安装系统包,为新GPU 机器配置AI 工作环境
- 识别从macOS转向Linux时,在远程机器工作中常见的差异与陷

## 问题问题问题

你在 macOS 或 Windows 上开发.但是一旦通过 SSH 连接云端 GPU 机器,租用 Lambda 实例或启动 EC2 机器,就进入了 Ubuntu.终端是唯一的操作界面,没有Finder,资源管理器,也没有图形用户界面.如果没有从命令行浏览文件系统,安装和管理过程中,就只能为空 GPU 索付费,一边搜索如何在 Linux 中解压文件.

这是一个生存指南,只覆盖在远程Linux机器上进行人工智能工作所需的操作,而不是额外扩展.

## 文件系统布局(文件系统布局)

Linux将所有内容都在唯一的根目录中组织`/`下,没有`C:\`或`/Volumes`你实际会接触的目录如下:

```mermaid
graph TD
    root["/"] --> home["home/your-username/<br/>你的文件：克隆仓库、运行训练"]
    root --> tmp["tmp/<br/>临时文件，重启时清空"]
    root --> usr["usr/<br/>系统程序与库"]
    root --> etc["etc/<br/>配置文件"]
    root --> varlog["var/log/<br/>日志：出错时查看"]
    root --> mnt["mnt/ 或 /media/<br/>外接磁盘与卷（Volume）"]
    root --> proc["proc/ 和 /sys/<br/>虚拟文件：内核（Kernel）与硬件信息"]
```

你的主目录 (主目录) 是`~`或`/home/your-username`几乎所有的工作都在这里进行.

## 基本命令 (基本命令)

以下13个命令覆盖了远程GPU机器的大部分日常操作.

### 切换位置(移动)

```bash
pwd                         # Where am I?
ls                          # What's here?
ls -la                      # What's here, including hidden files with details?
cd /path/to/dir             # Go there
cd ~                        # Go home
cd ..                       # Go up one level
```

### 文件与目录 (文件和目录)

```bash
mkdir my-project            # Create a directory
mkdir -p a/b/c              # Create nested directories in one shot

cp file.txt backup.txt      # Copy a file
cp -r src/ src-backup/      # Copy a directory (recursive)

mv old.txt new.txt          # Rename a file
mv file.txt /tmp/           # Move a file

rm file.txt                 # Delete a file (no trash, it's gone)
rm -rf my-dir/              # Delete a directory and everything inside
```

`rm -rf`总是要重新审核路径.

### 读取文件(阅读文件)

```bash
cat file.txt                # Print entire file
head -20 file.txt           # First 20 lines
tail -20 file.txt           # Last 20 lines
tail -f log.txt             # Follow a log file in real time (Ctrl+C to stop)
less file.txt               # Scroll through a file (q to quit)
```

### 搜索(搜索)

```bash
grep "error" training.log           # Find lines containing "error"
grep -r "learning_rate" .           # Search all files in current directory
grep -i "cuda" config.yaml          # Case-insensitive search

find . -name "*.py"                 # Find all Python files under current dir
find . -name "*.ckpt" -size +1G     # Find checkpoint files larger than 1GB
```

## 权限(许可证)

在Linux中,每个文件都有所有者 (所有者) 和权限位 (许可 बिट) ⋅当脚本无法执行或目录无法编写时,你就会遇到这些概念──

```bash
ls -l train.py
# -rwxr-xr-- 1 user group 2048 Mar 19 10:00 train.py
#  ^^^             owner permissions: read, write, execute
#     ^^^          group permissions: read, execute
#        ^^        everyone else: read only
```

常见修复方法:

```bash
chmod +x train.sh           # Make a script executable
chmod 755 deploy.sh         # Owner: full, others: read+execute
chmod 644 config.yaml       # Owner: read+write, others: read only

chown user:group file.txt   # Change who owns a file (needs sudo)
```

出现 许可被拒绝(权限被拒绝) 当,几乎总是权限问题――大多数情况都能通过`chmod +x`或`sudo`解决了.

## 包管理(包装管理,适合)

 ubuntu 使用`apt`通过它安装系统级软件.

```bash
sudo apt update             # Refresh the package list (always do this first)
sudo apt install -y htop    # Install a package (-y skips confirmation)
sudo apt install -y build-essential  # C compiler, make, etc. Needed by many Python packages
sudo apt install -y tmux    # Terminal multiplexer (keep sessions alive after disconnect)

apt list --installed        # What's installed?
sudo apt remove htop        # Uninstall
```

新GPU机器上常需安装的包:

```bash
sudo apt update && sudo apt install -y \
    build-essential \
    git \
    curl \
    wget \
    tmux \
    htop \
    unzip \
    python3-venv
```

## 用户与 sudo(用户和 sudo)

你通常以普通用户身份登录.

```bash
whoami                      # What user am I?
sudo command                # Run a single command as root
sudo su                     # Become root (exit to go back, use sparingly)
```

在云端GPU的例子中,你通常是唯一的用户,并且已经拥有 sudo 权限.

## 进程与系统d

训练挂起或需要检查正在运行程序时:

```bash
htop                        # Interactive process viewer (q to quit)
ps aux | grep python        # Find running Python processes
kill 12345                  # Gracefully stop process with PID 12345
kill -9 12345               # Force kill (use when graceful doesn't work)
nvidia-smi                  # GPU processes and memory usage
```

系统d 管理服务,也就是后台守护进程 (Daemon) 运行推理服务器 (Inference Server) 时会使用它:

```bash
sudo systemctl start nginx          # Start a service
sudo systemctl stop nginx           # Stop it
sudo systemctl restart nginx        # Restart it
sudo systemctl status nginx         # Check if it's running
sudo systemctl enable nginx         # Start automatically on boot
```

## 磁盘空间 (磁盘空间)

 GPU 机器的磁盘空间通常有限,模型和数据集很快就会填满.

```bash
df -h                       # Disk usage for all mounted drives
df -h /home                 # Disk usage for /home specifically

du -sh *                    # Size of each item in current directory
du -sh ~/.cache             # Size of your cache (pip, huggingface models land here)
du -sh /data/checkpoints/   # Check how big your checkpoints are

# Find the biggest space hogs
du -h --max-depth=1 / 2>/dev/null | sort -hr | head -20
```

常见节省空间的方法:

```bash
# Clear pip cache
pip cache purge

# Clear apt cache
sudo apt clean

# Remove old checkpoints you don't need
rm -rf checkpoints/epoch_01/ checkpoints/epoch_02/
```

## 网络操作(网络)

你将从命令行下载模型,传输文件和调用API.

```bash
# Download files
wget https://example.com/model.bin                   # Download a file
curl -O https://example.com/data.tar.gz              # Same thing with curl
curl -s https://api.example.com/health | python3 -m json.tool  # Hit an API, pretty-print JSON

# Transfer files between machines
scp model.bin user@remote:/data/                     # Copy file to remote machine
scp user@remote:/data/results.csv .                  # Copy file from remote to local
scp -r user@remote:/data/checkpoints/ ./local-dir/   # Copy directory

# Sync directories (faster than scp for large transfers, resumes on failure)
rsync -avz --progress ./data/ user@remote:/data/
rsync -avz --progress user@remote:/results/ ./results/
```

传输大型内容时,优先使用`rsync`而不是`scp`△它只传输变化的字节,并能处理连接中断.

## 保持会话运行

通过SSH 连接远程机器后,合上笔记本电脑会终止训练――一点可以避免这种情况――

```bash
tmux new -s train           # Start a new session named "train"
# ... start your training, then:
# Ctrl+B, then D            # Detach (training keeps running)

tmux ls                     # List sessions
tmux attach -t train        # Reattach to session

# Inside tmux:
# Ctrl+B, then %            # Split pane vertically
# Ctrl+B, then "            # Split pane horizontally
# Ctrl+B, then arrow keys   # Switch between panes
```

长时间训练任务必必在tmux内运行,每次都应如此――

## 对于Windows用户的WSL2

如果使用Windows,WSL2可以提供真正的Linux环境,无需配置双系统启动.

```bash
# In PowerShell (admin)
wsl --install -d Ubuntu-24.04

# After restart, open Ubuntu from Start menu
sudo apt update && sudo apt upgrade -y
```

在WSL内部,您的Windows文件位于`/mnt/c/Users/YourName/`,我知道.

通过GPU 通过) 配合Windows端安装的NVIDIA 驱动工作──安装Windows NVIDIA 驱动,而不是Linux 驱动,在WSL2中可以使用CUDA──

## 通过 macOS 到 Linux 的常见陷

在 macOS 转换时,以下差异很容易让你遇到问题:

| macOS | Linux | 说明 |
|-------|-------|-------|
| `brew install` | `sudo apt install` | 包名称有时不同。`brew install htop` 与 `sudo apt install htop` 的包名相同，但 `brew install readline` 对应的是 `sudo apt install libreadline-dev`。 |
| `open file.txt` | `xdg-open file.txt` | 但远程机器通常没有 GUI，应使用 `cat` 或 `less`。 |
| `pbcopy` / `pbpaste` | 不可用 | SSH 中没有这种通过管道读写剪贴板的方式。 |
| `~/.zshrc` | `~/.bashrc` | macOS 默认使用 zsh，大多数 Linux 服务器使用 bash。 |
| `/opt/homebrew/` | `/usr/bin/`, `/usr/local/bin/` | 二进制程序位于不同位置。 |
| `sed -i '' 's/a/b/' file` | `sed -i 's/a/b/' file` | macOS sed 在 `-i` 后需要空字符串，Linux 不需要。 |
| 不区分大小写的文件系统 | 区分大小写的文件系统 | 在 Linux 上，`Model.py` 和 `model.py` 是两个不同文件。 |
| 换行符 `\n` | 换行符 `\n` | 两者相同。但 Windows 使用 `\r\n`，会破坏 bash 脚本，可运行 `dos2unix` 修复。 |

## 速查表(快速参考卡)

```text
目录导航：      pwd, ls, cd, find
文件操作：      cp, mv, rm, mkdir, cat, head, tail, less
搜索：          grep, find
权限：          chmod, chown, sudo
包管理：        apt update, apt install
进程：          htop, ps, kill, nvidia-smi
服务：          systemctl start/stop/restart/status
磁盘：          df -h, du -sh
网络：          curl, wget, scp, rsync
会话：          tmux new/attach/detach
```

```figure
s0-process-fork
```

## 练习(练习)

1. 通过SSH 连接任何Linux机器 (或打开WSL2),进入主目录.`touch`在其中创建三个空文件,再使用`ls -la`列出它们.
2. 用适合安装`htop`运行并找出最多的内存占用过程.
3. 启动tmux 会话,在其中运行`sleep 300`分离会话,列见话,再重新添加.
4. 用`df -h`检查可用磁盘空间,再使用`du -sh ~/.cache/*`找出缓存中占用空间的内容.
5. 用`scp`将文件从本地传输到远程机器,再使用`rsync`完成同样传输,比较使用体验.

### 提示(提示)

**练习 1。**使用 `cd ~`,我知道.`mkdir`创建目录并`cd`进入,然后使用`touch`创建三个文件名.`ls -la`查看这些文件是否显示为0个大小,并且拥有者为您的用户名.

**练习 2。**使用 `sudo apt install -y htop`装机并启动,按`F6`按下`MEM%`排序――排列列表最顶端的进程是占据内存最多的进程――

**练习 3。**使用本课中`tmux new -s train`运行`sleep 300`按下`Ctrl+B`后按 `d`分离.运行.`tmux ls`查看会话,然后运行`tmux attach -t train`其中的`sleep`仍应在运行.

**练习 4。**运行`df -h`查看您的主目录文件系统的应对`Avail`列──接着运行`du -sh ~/.cache/* | sort -h`现在,我们在最后一行中找到最大的目录.

**练习 5。**先用`scp file.txt user@host:~/`复制文件,再对同一个文件执行`rsync -avP file.txt user@host:~/`紧接着第二次运行这条`rsync`命令:由于远端文件没有发生变化,它几乎不会传输任何数据.
