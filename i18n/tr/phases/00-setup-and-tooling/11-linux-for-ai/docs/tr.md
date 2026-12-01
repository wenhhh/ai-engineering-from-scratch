# 面向 AI'nin Linux'u (İAI için Linux)

> Çoğu AI 工作运行在Linux上──You need to master sufficient knowledge, avoid operation impediments──

**Type:** Learn
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 学习目标(Eğitim hedefleri)

- 浏览 Linux 文件系统(File System), from命令行执行基本文件操作
- Kullanım`chmod`和 `chown`管理文件权限(Yarıklama), çözmeYarıklama reddedildi(yarıklama reddedildi) error
- Kullanım`apt`Yeni GPU için sistem paketleri, AI  çalışma ortamı
- 识别 macOS 转向Linux 时,远程机器工作中常见的差异与陷

## 问题(Problem)

Ancak bir kez SSH üzerinden  Bağlantı bulut GPU  makineleri  Lambda  örnekleri  Kiralama veya EC2  makineleri  Başlatmak, Ubuntu  giriş                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       

Bu, sadece uzaktan Linux makinelerinde AI'nin çalışmalarına ihtiyaç duyulan işlemleri kapsar ve fazladan genişleme yapmaz.

## 文件系统布局(File System Layout)

Linux tüm içeriği tek bir kök defterinde organize edecek .`/`Aşağıda hiç yok.`C:\`Ya da`/Volumes`                                                                                                                                                                                                                                                              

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

Senin başlıklı defter`~`Ya da`/home/your-username`Neredeyse tüm işler burada gerçekleşir.

## 基本命令 (Önemli Komutlar)

Aşağıda 13 emir, uzaktan GPU makinelerindeki günlük işlemlerin çoğunu kapsar.

### 切换位置(Dönüşüm)

```bash
pwd                         # Where am I?
ls                          # What's here?
ls -la                      # What's here, including hidden files with details?
cd /path/to/dir             # Go there
cd ~                        # Go home
cd ..                       # Go up one level
```

### 文件与目录(Fayllar ve Dizinler)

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

`rm -rf`Bu, bir süre sonra da bir süre sonra tekrar tekrar kontrol edilecek şekilde gerçekleşecek.

### 读取文件(Kitap Okuma)

```bash
cat file.txt                # Print entire file
head -20 file.txt           # First 20 lines
tail -20 file.txt           # Last 20 lines
tail -f log.txt             # Follow a log file in real time (Ctrl+C to stop)
less file.txt               # Scroll through a file (q to quit)
```

### 搜索(Arama)

```bash
grep "error" training.log           # Find lines containing "error"
grep -r "learning_rate" .           # Search all files in current directory
grep -i "cuda" config.yaml          # Case-insensitive search

find . -name "*.py"                 # Find all Python files under current dir
find . -name "*.ckpt" -size +1G     # Find checkpoint files larger than 1GB
```

## 权限(İzinler)

Linux'taki her dosyanın sahibi ve yetki sınırları vardır.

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

Çıkış  İzin reddedildi (Izin reddedildi)`chmod +x`Ya da`sudo`Çözmek.

## 包管理(Paket yönetimi,apt)

Ubuntu kullan `apt`, sistem sınıfı yazılımları tarafından kuruluyor.

```bash
sudo apt update             # Refresh the package list (always do this first)
sudo apt install -y htop    # Install a package (-y skips confirmation)
sudo apt install -y build-essential  # C compiler, make, etc. Needed by many Python packages
sudo apt install -y tmux    # Terminal multiplexer (keep sessions alive after disconnect)

apt list --installed        # What's installed?
sudo apt remove htop        # Uninstall
```

Yeni GPU makinesi üzerinde sürekli yüklenmesi gereken paket:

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

## user with sudo(Kullanıcılar ve sudo)

Genellikle normal kullanıcı olarak kaydolun. Bazı işlemler root yöneticisi hakkına ihtiyaç duyar.

```bash
whoami                      # What user am I?
sudo command                # Run a single command as root
sudo su                     # Become root (exit to go back, use sparingly)
```

Bulutüstü GPU'da, genellikle tek kullanıcıysanız ve zaten sudo  hakkına sahipsiniz.

## 进程与系统d (işlemler ve sistem)

訓練掛起 (Hang) 或需要检查正在运行程序时:

```bash
htop                        # Interactive process viewer (q to quit)
ps aux | grep python        # Find running Python processes
kill 12345                  # Gracefully stop process with PID 12345
kill -9 12345               # Force kill (use when graceful doesn't work)
nvidia-smi                  # GPU processes and memory usage
```

Sistemd 管理服务,也就是后台守护进程 (Sistemd 管理服务,也就是后台守护进程)

```bash
sudo systemctl start nginx          # Start a service
sudo systemctl stop nginx           # Stop it
sudo systemctl restart nginx        # Restart it
sudo systemctl status nginx         # Check if it's running
sudo systemctl enable nginx         # Start automatically on boot
```

## 磁盘空间(Disk Alanı)

GPU makinelerinin disk alanı genellikle sınırlıdır, model ve veri kümesi kısa sürede dolup taşır.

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

## 网络操作(Ağcılık)

Bu yüzden, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde, bu şekilde,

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

传输大型内容时, öncelikli kullan `rsync`Hayır.`scp`❖ Sadece değişken şifreyi aktarır, ❖ bağlantı kesimini işleyebilir.

## Sessiyonları Canlı Tutun.

 SSH   连接远程机器后,合上笔记本电脑会终止训练──tmux Böyle bir durumdan kaçınabilirsiniz──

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

## Windows kullanıcıları için WSL2(WSL2)

Windows kullanırsanız, WSL2 gerçek Linux  ortamı sağlayabilir, iki sistem yapılandırılmadan ikili başlatılmalıdır.

```bash
# In PowerShell (admin)
wsl --install -d Ubuntu-24.04

# After restart, open Ubuntu from Start menu
sudo apt update && sudo apt upgrade -y
```

WSL2 运行真正的Linux内核──本课所有操作都能在其中使用──在 WSL 内部,你的Windows 文件位于 `/mnt/c/Users/YourName/`- Evet.

GPU 直通(GPU Passthrough) Windows 端安装的NVIDIA 驱动工作──安装 Windows NVIDIA 驱动,而不是 Linux 驱动,WSL2 içinde CUDA kullanılabilir──

## MacOS'tan Linux'a olan sıkıntılar

MacOS'tan geçiş sırasında, aşağıdaki farklılıklar size sorunlarla karşılaşmanıza yardımcı olabilir:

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

## 速查表(Hızlı İpucu Kartı)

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

## 练习(Eğitimler)

1. 通过 SSH 连接任意 Linux 机器(或打开 WSL2),进入主目录──创建项目文件,用 `touch`Bu üç boş dosya oluşturmak için tekrar kullanın.`ls -la`Onları listelemek.
2. Uzal apt `htop`,运行并找出占用内存最多的进程──
3. 启动 tmux 会话,中中运行 `sleep 300`, ayrılık, görüşme, yeniden ekleme.
4. Kullan .`df -h`Çekilmez disk alanı, tekrar kullan `du -sh ~/.cache/*`找出缓存中占用空间的内容──
5. Kullan .`scp`Dosyaları yerel bir mesafe makinesine aktarmak için tekrar kullanın.`rsync`完成同样传输,比较使用体验──

### 提示(İşaretler)

**练习 1。**Kullanım`cd ~`- Evet.`mkdir`创建目录并 `cd`İçeri gir, sonra kullan.`touch`创建三个文件名──在 `ls -la`Bu üç dosyanın büyüklüğü 0 olup olmadığını ve kullanıcı adınız için sahip olduğunu kontrol edin.

**练习 2。**Kullanım`sudo apt install -y htop`Onu yükle ve başlat.`F6`(or点击列名)`MEM%`排序──排在列表最顶端的进程即内存占用最多的进程──

**练习 3。**Kullanımlılık`tmux new -s train`,运行 `sleep 300`, tekrar`Ctrl+B`后按 `d`Çıkışlar.`tmux ls`查看会话,然后运行 `tmux attach -t train`; bunlardan `sleep`Hâlâ çalışıyorum.

**练习 4。**运行  İşlem`df -h`Ve bakın , başlık defterinizin dosya sisteminin karşılığı .`Avail`列──接着运行 `du -sh ~/.cache/* | sort -h`Bu şekilde en büyük yerin en büyük bölümünün son satırında yer alacağı belirtildi.

**练习 5。**Önceki kullanımı`scp file.txt user@host:~/`复制文件,再对同一文件执行 `rsync -avP file.txt user@host:~/`Bu yazıyı ikinci kez takip edeceğim.`rsync`命令:Devam dosya değişmediği için neredeyse hiçbir veri aktaramaz.
