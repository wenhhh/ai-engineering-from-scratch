# 面向 AI  لینوکس

> بیشتر AI 工作运行在Linux 上. شما نیاز به تسلط به دانش کافی برای جلوگیری از مانع عملیات دارید.

**Type:** Learn
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 学习目标 (هدف های یادگیری)

- 浏览 Linux 文件系统(File System) ، از دستور行执行基本文件操作
- استفاده کنید`chmod`و`chown`管理文件权限(محصولی) ، حلمحصولی رد شده(محصولی رد شده)
- استفاده کنید`apt`نصب سیستم包, برای GPU جدید  ماشین آلات تنظیم AI  محیط کار
- تشخیص تفاوت ها و تله های معمول در کار در دستگاه های دور در زمان انتقال از macOS به لینوکس

## 问题(مشکل)

شما در macOS یا Windows بالا توسعه می یابد. اما هنگامی که از طریق SSH  اتصال به GPU  دستگاه های ابر  نمونه استخدام Lambda  نمونه یا راه اندازی EC2  ماشین، وارد Ubuntu شده است. پایان تنها رابط کاربری است، بدون Finder  منابع مدیر، و همچنین هیچ تصویر کاربر رابط کاربری                                                                                                                                                                                                                                                                                                                                                                                                                                                          

این یک راهنمای زنده ماندن است که فقط شامل عملیات مورد نیاز AI در ماشین های لینوکس دور است و گسترش اضافی ندارد.

## 文件系统布局(فايل سيستم طرح)

لینوکس تمام محتواها را در یک فهرست اصلی سازماندهی خواهد کرد`/`下، هیچ`C:\`یا`/Volumes`                                                                                                                                                                                                                                                              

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

شما اينجا هستين`~`یا`/home/your-username` تقریبا تمام کار ها در اینجا انجام می شوند

## دستورات اساسی

در زیر 13 دستور شامل اکثر عملیات روزانه دستگاه های GPU دور است.

### 切换位置(حرکت در اطراف)

```bash
pwd                         # Where am I?
ls                          # What's here?
ls -la                      # What's here, including hidden files with details?
cd /path/to/dir             # Go there
cd ~                        # Go home
cd ..                       # Go up one level
```

### 文件与目录(فایل ها و دایرکتوری ها)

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

`rm -rf`به طور دائمی حذف محتوا، قابل لغو نیست.

### 读取文件(پایلهای خواندن)

```bash
cat file.txt                # Print entire file
head -20 file.txt           # First 20 lines
tail -20 file.txt           # Last 20 lines
tail -f log.txt             # Follow a log file in real time (Ctrl+C to stop)
less file.txt               # Scroll through a file (q to quit)
```

### 搜索(بحث کردن)

```bash
grep "error" training.log           # Find lines containing "error"
grep -r "learning_rate" .           # Search all files in current directory
grep -i "cuda" config.yaml          # Case-insensitive search

find . -name "*.py"                 # Find all Python files under current dir
find . -name "*.ckpt" -size +1G     # Find checkpoint files larger than 1GB
```

## 权限(حالا اجازه میدم)

هر فایل در لینوکس دارای مالک است و مجوز دارد. وقتی که اسکریپت نمی تواند اجرا شود یا فهرست نمی تواند نوشته شود، شما با این مفاهیم مواجه می شوید.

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

وقتی اجازه رد می شود (حقیقت رد می شود) ، تقریبا همیشه مشکل حقیقت است.`chmod +x`یا`sudo`حلش کن

## 包管理(دارس بسته بندی، مناسب)

Ubuntu 使用 `apt`، از طریق آن نصب سیستم درجه نرم افزار

```bash
sudo apt update             # Refresh the package list (always do this first)
sudo apt install -y htop    # Install a package (-y skips confirmation)
sudo apt install -y build-essential  # C compiler, make, etc. Needed by many Python packages
sudo apt install -y tmux    # Terminal multiplexer (keep sessions alive after disconnect)

apt list --installed        # What's installed?
sudo apt remove htop        # Uninstall
```

بسته نصب شده برای دستگاه های جدید GPU:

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

## user با sudo(استفاده کنندگان و sudo)

شما معمولا به عنوان کاربر عادی وارد می شوید. برخی از عملیات ها نیاز به محدودیت های روت دارند.

```bash
whoami                      # What user am I?
sudo command                # Run a single command as root
sudo su                     # Become root (exit to go back, use sparingly)
```

در مثال GPU های ابر، شما معمولا تنها کاربر هستید و قبلاً دارای مجوز sudo هستید.

## 进程与系统 (د)

訓練 دارنده شدن                                                                                                                                                                                                                                                             

```bash
htop                        # Interactive process viewer (q to quit)
ps aux | grep python        # Find running Python processes
kill 12345                  # Gracefully stop process with PID 12345
kill -9 12345               # Force kill (use when graceful doesn't work)
nvidia-smi                  # GPU processes and memory usage
```

سیستمد 管理服务,也就是后台守护进程(Daemon) ・运行推理服务器(Inference Server) وقتی به آن استفاده می شود:

```bash
sudo systemctl start nginx          # Start a service
sudo systemctl stop nginx           # Stop it
sudo systemctl restart nginx        # Restart it
sudo systemctl status nginx         # Check if it's running
sudo systemctl enable nginx         # Start automatically on boot
```

## 磁盘空间(دسک اسپیس)

فضای دیسک دستگاه GPU معمولا محدود است، مدل ها و مجموعه داده ها به زودی پر خواهند شد.

```bash
df -h                       # Disk usage for all mounted drives
df -h /home                 # Disk usage for /home specifically

du -sh *                    # Size of each item in current directory
du -sh ~/.cache             # Size of your cache (pip, huggingface models land here)
du -sh /data/checkpoints/   # Check how big your checkpoints are

# Find the biggest space hogs
du -h --max-depth=1 / 2>/dev/null | sort -hr | head -20
```

روش های 常见节省空间:

```bash
# Clear pip cache
pip cache purge

# Clear apt cache
sudo apt clean

# Remove old checkpoints you don't need
rm -rf checkpoints/epoch_01/ checkpoints/epoch_02/
```

## 网络操作(شبکه سازی)

شما از دستورات و مدل ها و فایل های انتقال و استفاده از API ها استفاده می کنید.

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

传输大型内容时, اولویت استفاده `rsync`و نه`scp` فقط می تواند از تغییرات انتقال داده شود،并能处理连接中断

## # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # #

通过 SSH 连接远程机器后,合上笔记本电脑会终止训练――tmux می توان از این وضعیت جلوگیری کرد――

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

长时间训练任务务必在tmux内运行,每次都应如此──

## WSL2 برای کاربران ویندوز

اگر با استفاده از ویندوز، WSL2 می تواند یک محیط لینوکس واقعی را ارائه دهد، بدون نیاز به تنظیم دو سیستم فعال شود.

```bash
# In PowerShell (admin)
wsl --install -d Ubuntu-24.04

# After restart, open Ubuntu from Start menu
sudo apt update && sudo apt upgrade -y
```

WSL2 运行真正的Linux内核──本课所有操作都能在其中使用──在 WSL 内部,你的Windows 文件位于 `/mnt/c/Users/YourName/`

GPU 直通(GPU Passthrough) همراه با ویندوز 端安装的 NVIDIA 驱动工作──安装 ویندوز NVIDIA 驱动,而不是 لینوکس 驱动,WSL2 می توان از CUDA استفاده کرد──

## از macOS تا لینوکس (Gotchas: macOS تا لینوکس)

در زمان انتقال از macOS، تفاوت های زیر به راحتی باعث می شود شما با مشکلات مواجه شوید:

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

## 速查表(بازدید سریع)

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

## تمرینات

1. 通过 SSH 连接任意Linux 机器(或打开 WSL2), وارد اصلی目录──创建项目文件,用 `touch`در اين مورد سه تا پرونده خالی بسازيد و دوباره استفاده کنيد`ls -la`.اونها رو از اينجا بيرون آوردم
2. استفاده مناسب نصب`htop`,运行并找出占用内存最大的进程──
3. 启动 tmux 会话, در میان آنها运行 `sleep 300`, جدا از جلسه , در ملاقات , دوباره اضافه شده
4. استفاده کن`df -h` چکش قابل استفاده فضای دیسک، دوباره استفاده کنید `du -sh ~/.cache/*`找出缓存中占用空间的内容──
5. استفاده کن`scp`پرونده ها رو از دستگاه هاي محلی به دستگاه هاي دور منتقل ميکنيم و دوباره استفاده ميکنيم`rsync`完成同样传输,比较使用体验──

### 提示(مسلحات)

**练习 1。**استفاده کنید`cd ~``mkdir`创建目录并 `cd`وارد شد و بعدش استفاده کرد`touch`创建三个文件名──在 `ls -la`در میان خروجی بررسی کنید که آیا این سه فایل نشان دهنده ی اندازه ی 0 و مالکیت برای نام کاربر شما هستند.

**练习 2。**استفاده کنید`sudo apt install -y htop`نصب و شروعش کن`F6`(یا点击列名)按 `MEM%`排序──排在列表顶端的进程即占内存最大的进程──

**练习 3。**استفاده از本课中`tmux new -s train`،运行`sleep 300`، دوباره`Ctrl+B`بعدش`d`. جدا شدن`tmux ls`查看会话,然后运行 `tmux attach -t train`؛ از جمله`sleep`هنوز هم باید در راه باشد

**练习 4。**运行 `df -h`و بررسی پرونده های سیستم در فهرست اصلی شما`Avail`列──接着运行 `du -sh ~/.cache/* | sort -h`، به این ترتیب بیشترین فضای را در آخرین خط قرار می دهد.

**练习 5。**پیش استفاده`scp file.txt user@host:~/`复制文件,再对同一文件执行 `rsync -avP file.txt user@host:~/`✿紧接下第二次运行 这条`rsync`دستور: به خاطر اینکه فایل های دور نهفته تغییر نکرده، تقریبا هیچ داده ای را منتقل نمی کند.
