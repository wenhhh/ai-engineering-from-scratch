# 面向 AI من لينكس

> معظم أعمال الذكاء الاصطناعي تعمل على لينكس. تحتاج إلى معرفة كافية لتجنب التعوق في العملية.

**Type:** Learn
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 學习目標 (تعليم أهداف)

- 浏览 Linux 文件系统(File System) ، من أمر行执行基本文件操作
- استخدام `chmod`和 `chown`管理文件权限(الافصاح) ، حلالافصاح رفض(الافصاح تم رفضه) خطأ
- استخدام `apt`تنصيب نظام، لـ GPU جديد  آلات تكوين الذكاء الاصطناعي 工作环境
- التعرف على الاختلافات والشوارع المعتادة في العمل على الآلات البعيدة

## مشكلة (المشكلة)

أنت في macOS أو Windows 上开发. ولكن بمجرد مرور SSH                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

هذا هو دليل على البقاء، والذي يغطي فقط العمليات اللازمة للقيام بالعمل الذكية على أجهزة لينكس بعيدة، دون أن يتم توسيعها بشكل إضافي.

## 文件系统布局(تخطيط نظام الملفات)

لينكس سوف تنظم كل المحتوى في المجلد الجذري الوحيد`/`لا يوجد`C:\`أو`/Volumes`你实际会接触的目录如下:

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

(كتابة الرئيسية)`~`أو`/home/your-username`تقريبا كل العمل سوف يتم هنا

## 基本命令(أوامر أساسية)

تلي 13 أمرًا تغطي معظم عمليات اليومية على أجهزة GPU بعيدة المدى.

### 切换位置(تحرك حول)

```bash
pwd                         # Where am I?
ls                          # What's here?
ls -la                      # What's here, including hidden files with details?
cd /path/to/dir             # Go there
cd ~                        # Go home
cd ..                       # Go up one level
```

### 文件与目录(ملفات ومؤشرات)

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

`rm -rf`سوف يتم حذف محتوياتها بشكل دائم، لا يمكن إلغاءها.

### 读取文件(قراءة الملفات)

```bash
cat file.txt                # Print entire file
head -20 file.txt           # First 20 lines
tail -20 file.txt           # Last 20 lines
tail -f log.txt             # Follow a log file in real time (Ctrl+C to stop)
less file.txt               # Scroll through a file (q to quit)
```

### 搜索(بحث)

```bash
grep "error" training.log           # Find lines containing "error"
grep -r "learning_rate" .           # Search all files in current directory
grep -i "cuda" config.yaml          # Case-insensitive search

find . -name "*.py"                 # Find all Python files under current dir
find . -name "*.ckpt" -size +1G     # Find checkpoint files larger than 1GB
```

## 权限(الاجازات)

كل ملف في لينكس لديه مالك (ملك) ومركز تصريح (طفل)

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

عندما يتم رفض السماح (السلطة تم رفضها) ، يكون الأمر دائماً مشكلة السماح.`chmod +x`أو`sudo`حل

## 包管理(إدارة الحزم، تطبيق)

Ubuntu 使用 `apt`، من خلالها تثبيت نظام درجة البرمجيات

```bash
sudo apt update             # Refresh the package list (always do this first)
sudo apt install -y htop    # Install a package (-y skips confirmation)
sudo apt install -y build-essential  # C compiler, make, etc. Needed by many Python packages
sudo apt install -y tmux    # Terminal multiplexer (keep sessions alive after disconnect)

apt list --installed        # What's installed?
sudo apt remove htop        # Uninstall
```

محفظة جديدة لجهازات الجيبو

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

## 用户与 sudo(المستخدمين و sudo)

أنت عادةً تسجل كالمستخدم العادي. بعض العمليات تتطلب الحدود.

```bash
whoami                      # What user am I?
sudo command                # Run a single command as root
sudo su                     # Become root (exit to go back, use sparingly)
```

في مثالات الجيبو في النظام التشغيلي، عادة ما تكون المستخدم الوحيد، ولديه بالفعل السلطة على sudo. لا تستخدم sudo فقط عندما تحتاج.

## 进程与系统 (عمليات ونظم)

訓練挂起 ((Hang) أو تحتاج إلى فحص في عملية التشغيل:

```bash
htop                        # Interactive process viewer (q to quit)
ps aux | grep python        # Find running Python processes
kill 12345                  # Gracefully stop process with PID 12345
kill -9 12345               # Force kill (use when graceful doesn't work)
nvidia-smi                  # GPU processes and memory usage
```

نظامd 管理服务,也就是后台守护进程(دايمون)。运行推理服务器(Inference Server)

```bash
sudo systemctl start nginx          # Start a service
sudo systemctl stop nginx           # Stop it
sudo systemctl restart nginx        # Restart it
sudo systemctl status nginx         # Check if it's running
sudo systemctl enable nginx         # Start automatically on boot
```

## 磁盘空间(مساحة القرص)

مساحة القرص الصوتي لجهاز GPU عادة ما تكون محدودة، والنموذج والكتابات سوف تملأها قريبا.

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

## 网络操作(شبكات)

سوف تقوم بتنزيل النماذج وملفات النقل و تدوين API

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

传输大型内容时,优先使用 `rsync`و لا`scp`                                                                                                                                                                                                                                                              

## (تمرّك: حافظ على جلسات الحياة)

通过 SSH 连接远程机器后,合上笔记本电脑会终止训练──tmux يمكن تجنب هذه الحالة──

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

## Windows User's WSL2(WSL2 للمستخدمين Windows)

إذا استخدمت ويندوز، يمكن أن توفر WSL2 حقيقي لينكس بيئة، لا حاجة لتثبيت نظامين

```bash
# In PowerShell (admin)
wsl --install -d Ubuntu-24.04

# After restart, open Ubuntu from Start menu
sudo apt update && sudo apt upgrade -y
```

WSL2 运行真正的Linux内核──本课所有操作都能在其中使用──在WSL 内部,你的Windows 文件位于 `/mnt/c/Users/YourName/`.

GPU 直通(GPU Passthrough) مع Windows 端安装的NVIDIA 驱动工作──安装 Windows NVIDIA 驱动,而不是 Linux 驱动,WSL2 يمكنك استخدام CUDA──

## من macOS إلى Linux 常见陷(جوتشاس: macOS إلى Linux)

من macOS  انتقال إلى، التفاوتات التالية سهلة جعلك تواجه المشاكل:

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

## 速查表(بطاقة مرجع سريعة)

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

## 练习(تمارين)

1. 通过 SSH 连接任意 Linux 机器(或打开 WSL2), دخول المقال الرئيسي.`touch`في ذلك خلق ثلاثة ملفات فارغة، استعمل مرة أخرى`ls -la`-أخرجهم
2. معتدلة`htop`, , وتحديد أكثر عمليات استغلال الذاكرة
3. 启动 tmux 会话,在其中运行 `sleep 300`, , انفصل عن المحادثة , ليلقاء , إعادة إضافة
4. استخدام`df -h`检查可用磁盘空间,再使用 `du -sh ~/.cache/*`找出缓存中占用空间的内容──
5. استخدام`scp`لنقل الملفات من المحلية إلى آلة بعيدة، لاستخدامها مرة أخرى`rsync`完成同样传输,比较使用体验──

### 提示(معلومات)

**练习 1。**استخدام `cd ~`.`mkdir`创建目录并 `cd`دخول ثم استخدام`touch`创建三个文件名──在 `ls -la`تحقق من ان هذه الملفات الثلاث تظهر حجمها 0 و صاحبها اسم المستخدم الخاص بك.

**练习 2。**استخدام `sudo apt install -y htop`قم بتثبيتها، طبعاً`F6`(أو نقطة الرد)`MEM%`排序──排在列表最顶端的进程即占内存最多的进程──

**练习 3。**استخدام本课中 `tmux new -s train`،运行`sleep 300`, مجدداً`Ctrl+B`后按 `d` 分离──运行 `tmux ls`查看会话, ثم运行 `tmux attach -t train`؛ من بينهم `sleep`لا يزال يجب أن يكون في النشاط

**练习 4。**运行 `df -h`وشاهد الاحتفاظ بنظام الملفات في السجل الرئيسي`Avail`列──接着运行 `du -sh ~/.cache/* | sort -h`، بحيث يحتل أكبر مساحة في المخطوطة في الصف الأخير.

**练习 5。**أول استخدام`scp file.txt user@host:~/`复制文件,再对同一文件执行 `rsync -avP file.txt user@host:~/`紧接下第二次运行这条 `rsync`أوامر: نظراً لأن الملفات البعيدة لم تتغير، فإنه لن ينقل أي بيانات تقريباً.
