# 面向 AI của Linux(Linux cho AI)

> Hầu hết AI 工作运行在Linux上. Bạn cần nắm vững đủ kiến thức, tránh bị cản trở.

**Type:** Learn
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 浏览 Linux 文件系统(File System), từ lệnh行执行基本文件操作
- Sử dụng `chmod`和 `chown`管理文件权限(Luận phép), giải quyếtLuận phép bị từ chối(权限被拒绝) 错误
- Sử dụng `apt` 安装系统包, cho GPU mới 机器配置 AI 工作环境
- 识别 khi chuyển từ macOS sang Linux, sự khác biệt và bẫy thường thấy trong việc làm máy tính từ xa

## 问题(Vấn đề)

Bạn đang phát triển trên macOS hoặc Windows. Nhưng một khi qua SSH  kết nối máy tính GPU của đám mây ∞ thuê Lambda ∞ ví dụ hoặc khởi động máy tính EC2, bạn đã vào Ubuntu. ∞ kết thúc là giao diện hoạt động duy nhất, không có Finder ∞ quản lý tài nguyên, cũng không có giao diện người dùng hình ảnh ∞ Graphical User Interface, GUI ∞ Nếu không thực hiện các lệnh duyệt các hệ thống file ∞ cài đặt và quản lý, bạn chỉ có thể trả phí GPU ∞, một bên tìm kiếm ∞ làm thế nào để giải quyết các file ∞ trong Linux.

Đây là một hướng dẫn sống, chỉ bao gồm các hoạt động cần thiết để thực hiện AI trên máy Linux xa, không làm việc mở rộng thêm.

## 文件系统布局(Tình bố trí hệ thống tệp)

Linux sẽ tổ chức tất cả nội dung trong danh mục gốc duy nhất .`/`下, không có `C:\`Hoặc`/Volumes` 你实际会接触的目录如下:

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

Bạn chủ danh mục (Home Directory) là`~`Hoặc`/home/your-username`Hầu như mọi công việc đều được thực hiện ở đây.

## 基本命令 (Định lệnh thiết yếu)

Dưới đây là 13 lệnh bao gồm hầu hết các hoạt động hàng ngày trên máy GPU từ xa:

### 切换位置(Hãy di chuyển xung quanh)

```bash
pwd                         # Where am I?
ls                          # What's here?
ls -la                      # What's here, including hidden files with details?
cd /path/to/dir             # Go there
cd ~                        # Go home
cd ..                       # Go up one level
```

### 文件与目录(Tệp và thư mục)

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

`rm -rf`会永久删除内容,不可撤销.

### 读取文件(Đọc tập tin)

```bash
cat file.txt                # Print entire file
head -20 file.txt           # First 20 lines
tail -20 file.txt           # Last 20 lines
tail -f log.txt             # Follow a log file in real time (Ctrl+C to stop)
less file.txt               # Scroll through a file (q to quit)
```

### 搜索(Thiên cứu)

```bash
grep "error" training.log           # Find lines containing "error"
grep -r "learning_rate" .           # Search all files in current directory
grep -i "cuda" config.yaml          # Case-insensitive search

find . -name "*.py"                 # Find all Python files under current dir
find . -name "*.ckpt" -size +1G     # Find checkpoint files larger than 1GB
```

## 权限(Tình phép)

Mỗi file trong Linux đều có chủ sở hữu và quyền hạn. Khi script không thể thực hiện hoặc danh mục không thể viết, bạn sẽ gặp những khái niệm này.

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

Khi quyền được từ chối, hầu như luôn là vấn đề quyền.`chmod +x`Hoặc`sudo`解决.

## 包管理(Quản lý gói, thích hợp)

Ubuntu 使用 `apt`, thông qua nó cài đặt hệ thống lớp phần mềm.

```bash
sudo apt update             # Refresh the package list (always do this first)
sudo apt install -y htop    # Install a package (-y skips confirmation)
sudo apt install -y build-essential  # C compiler, make, etc. Needed by many Python packages
sudo apt install -y tmux    # Terminal multiplexer (keep sessions alive after disconnect)

apt list --installed        # What's installed?
sudo apt remove htop        # Uninstall
```

Bao gồm các bộ máy GPU mới:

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

## 用户与 sudo(Users và sudo)

Bạn thường đăng nhập với danh tính người dùng thông thường. Một số hoạt động cần quyền root.

```bash
whoami                      # What user am I?
sudo command                # Run a single command as root
sudo su                     # Become root (exit to go back, use sparingly)
```

Trong trường hợp GPU của điện toán đám mây, bạn thường là người dùng duy nhất, và đã sở hữu quyền sudo. Đừng sử dụng sudo khi cần thiết.

## 进程与系统d

训练挂起 () hoặc cần kiểm tra đang chạy trong quá trình:

```bash
htop                        # Interactive process viewer (q to quit)
ps aux | grep python        # Find running Python processes
kill 12345                  # Gracefully stop process with PID 12345
kill -9 12345               # Force kill (use when graceful doesn't work)
nvidia-smi                  # GPU processes and memory usage
```

systemd 管理服务,也就是后台守护进程(Daemon) ・・・运行推理服务器(Inference Server)

```bash
sudo systemctl start nginx          # Start a service
sudo systemctl stop nginx           # Stop it
sudo systemctl restart nginx        # Restart it
sudo systemctl status nginx         # Check if it's running
sudo systemctl enable nginx         # Start automatically on boot
```

## 磁盘空间(Trong đĩa)

Không gian đĩa của máy GPU thường hạn chế, mô hình và tập dữ liệu sẽ sớm được lấp đầy.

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

## 网络操作(Tình mạng)

Bạn sẽ từ lệnh để tải về mô hình, truyền tải các tệp và điều chỉnh API.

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

传输大型内容时, ưu tiên sử dụng `rsync`Không`scp`Nó chỉ truyền tải các biến đổi,并能 xử lý kết nối中断.

## Tmux: giữ cuộc họp hoạt động

Thông qua SSH  kết nối máy tính từ xa, hợp tác trên máy tính để kết thúc tập luyện.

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

长时间训练任务务必在tmux内运行, mỗi lần đều nên vậy.

## Windows người dùng của WSL2(WSL2 cho người dùng Windows)

Nếu sử dụng Windows, WSL2 có thể cung cấp thực tế Linux  môi trường, không cần thiết lập hai hệ thống khởi động (Dual Boot) 👇

```bash
# In PowerShell (admin)
wsl --install -d Ubuntu-24.04

# After restart, open Ubuntu from Start menu
sudo apt update && sudo apt upgrade -y
```

WSL2 运行真正的Linux内核──本课所有操作都能在其中使用──在 WSL 内部,你的Windows 文件位于 `/mnt/c/Users/YourName/`

GPU 直通(GPU Passthrough) được kết hợp với Windows 端安装的 NVIDIA 驱动工作──安装 Windows NVIDIA 驱动, thay vì Linux 驱动, trong WSL2 bạn có thể sử dụng CUDA──

## Từ macOS đến Linux (được gọi là macOS đến Linux)

Từ macOS  chuyển tiếp, các khác biệt sau đây dễ dàng khiến bạn gặp vấn đề:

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

## 速查表(Quick Reference Card)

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

## 练习(Các bài tập)

1. Thông qua SSH  kết nối bất kỳ Linux 机器(或打开 WSL2), vào mục tiêu chính.`touch`Trong đó tạo ra ba file trống, sử dụng lại`ls -la`Đưa chúng ra.
2. 用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `htop`,运行并 tìm ra các quá trình chiếm nhiều bộ nhớ nhất.
3. 启动 tmux 会话, trong đó运行 `sleep 300`, chia rẽ, gặp lại, tái thêm.
4. 用 `df -h`检查可用磁盘空间, tái sử dụng `du -sh ~/.cache/*`Tìm ra nội dung trong kho lưu trữ chiếm không gian.
5. 用 `scp`Chuyển tập tin từ địa phương đến máy bay từ xa, sử dụng lại.`rsync`完成同样传输,比较使用体验──

### 提示(Công cớ)

**练习 1。**Sử dụng `cd ~``mkdir`创建目录并 `cd`进入, sau đó dùng `touch`创建三个文件名──在 `ls -la`Trong đầu ra kiểm tra xem ba tệp này có hiển thị kích thước là 0 và chủ sở hữu là tên người dùng của bạn không.

**练习 2。**Sử dụng `sudo apt install -y htop`Lắp đặt và khởi động nó,按 `F6`(hoặc click vào danh sách)`MEM%`排序──排在列表顶端的进程即占内存最多的进程──

**练习 3。**使用本课中 `tmux new -s train`,运行 `sleep 300`, tái theo`Ctrl+B`后按 `d`分离――运行 `tmux ls`查看会话, rồi运行 `tmux attach -t train`; trong số đó `sleep` vẫn nên trong hành trình

**练习 4。**运行 `df -h`Và xem lưu trữ của các thư mục chính của bạn hệ thống tài liệu đối phó`Avail`列──接着运行 `du -sh ~/.cache/* | sort -h`, để chiếm không gian lớn nhất danh mục sẽ xếp vào hàng cuối cùng.

**练习 5。**Trước dùng`scp file.txt user@host:~/`复制文件, tái đối với cùng một文件执行 `rsync -avP file.txt user@host:~/`紧接下第二次运行这条 `rsync`命令: Vì các file không thay đổi, nó hầu như không truyền bất kỳ dữ liệu nào.
