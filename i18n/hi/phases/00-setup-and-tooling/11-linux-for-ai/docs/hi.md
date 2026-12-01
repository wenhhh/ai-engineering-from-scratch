# 面向AI के लिए लिनक्स(Linux for AI)

> अधिकांश एआई काम लिनक्स पर चलती है। आपको पर्याप्त ज्ञान प्राप्त करने की आवश्यकता है, ताकि आपरेशन में बाधाएं न हो सकें।

**Type:** Learn
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 浏览 लिनक्स 文件系统(फाइल सिस्टम), से आदेश行执行基本文件操作
- उपयोग `chmod`和 `chown`管理文件权限(अनुमति), हलअनुमति अस्वीकार (权限被拒绝)错误
- उपयोग `apt`安装系统包,为新GPU 机器配置 AI 工作环境
-  पहचान  macOS  से Linux  में संक्रमण के दौरान, दूरस्थ मशीनों के काम में आम अंतर और फंदे

## 问题(प्रश्न)

आप macOS या Windows पर ऊपर विकसित हैं। लेकिन एक बार SSH के माध्यम से  कनेक्ट करने के बादल के GPU 机器、 भाड़े के लिए Lambda 实例 实例 机器, या शुरू EC2 机器, आप में प्रवेश किया है उबंटू ∙ टर्मिनल एकमात्र ऑपरेटिंग इंटरफ़ेस है, कोई खोजक ∙ संसाधन प्रबंधक, न ही कोई ग्राफिक उपयोगकर्ता इंटरफ़ेस  ग्राफिक उपयोगकर्ता इंटरफ़ेस, GUI                                                                                                                                                                                                             

यह एक अस्तित्व गाइड है, जो केवल दूरस्थ लिनक्स मशीनों पर एआई के काम के लिए आवश्यक संचालन को कवर करता है, अतिरिक्त विस्तार नहीं करता है।

## 文件系统布局(फाइल सिस्टम लेआउट)

लिनक्स सभी सामग्री को एक ही जड़ सूची में व्यवस्थित करेगा ।`/`नीचे, कोई नहीं `C:\`या `/Volumes`आपका वास्तविक संपर्क का सूची इस प्रकार हैः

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

你的主目录(Home निर्देशिका) है `~`या `/home/your-username` लगभग सभी काम यहाँ किए जाते हैं

## 基本命令(अवश्यक आदेश)

निम्नलिखित 13 आदेश दूरस्थ जीपीयू मशीनों पर अधिकांश दैनिक संचालन को कवर करते हैं।

### 切换位置(चलने के आसपास)

```bash
pwd                         # Where am I?
ls                          # What's here?
ls -la                      # What's here, including hidden files with details?
cd /path/to/dir             # Go there
cd ~                        # Go home
cd ..                       # Go up one level
```

### 文件与目录(फाइल और निर्देशिकाएँ)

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

`rm -rf`会永久删除内容,不可撤销──按回车前务必再次核对路径──

### 读取文件(फाइल पढ़ने)

```bash
cat file.txt                # Print entire file
head -20 file.txt           # First 20 lines
tail -20 file.txt           # Last 20 lines
tail -f log.txt             # Follow a log file in real time (Ctrl+C to stop)
less file.txt               # Scroll through a file (q to quit)
```

### 搜索(खोज)

```bash
grep "error" training.log           # Find lines containing "error"
grep -r "learning_rate" .           # Search all files in current directory
grep -i "cuda" config.yaml          # Case-insensitive search

find . -name "*.py"                 # Find all Python files under current dir
find . -name "*.ckpt" -size +1G     # Find checkpoint files larger than 1GB
```

## 权限(अनुमति)

लिनक्स में प्रत्येक फ़ाइल में एक मालिक है।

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

 अनुमति अस्वीकार  अधिकार अस्वीकार किया गया) जब, लगभग हमेशा अधिकार समस्याएँ हैं`chmod +x`या `sudo`解決──

## 包管理(पैकजेज मैनेजमेंट,अपना)

उबंटू 使用 `apt`, इसके द्वारा स्थापित सिस्टम क्लास सॉफ्टवेयर

```bash
sudo apt update             # Refresh the package list (always do this first)
sudo apt install -y htop    # Install a package (-y skips confirmation)
sudo apt install -y build-essential  # C compiler, make, etc. Needed by many Python packages
sudo apt install -y tmux    # Terminal multiplexer (keep sessions alive after disconnect)

apt list --installed        # What's installed?
sudo apt remove htop        # Uninstall
```

नई GPU 机器上常需安装的包:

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

## user के साथ sudo(उपयोगकर्ता और sudo)

आप आमतौर पर सामान्य उपयोगकर्ता के रूप में लॉगिन करते हैं। कुछ ऑपरेशन को रूट करने की आवश्यकता होती है।

```bash
whoami                      # What user am I?
sudo command                # Run a single command as root
sudo su                     # Become root (exit to go back, use sparingly)
```

云端 GPU  के उदाहरण में, आप आमतौर पर एकमात्र उपयोगकर्ता होते हैं, और पहले से ही sudo  अधिकारों का मालिक होते हैं।

## 进程与系统d (प्रक्रिया और प्रणाली)

 प्रशिक्षण लटकना उठाना  या आवश्यकता जाँच चल रही प्रक्रिया में:

```bash
htop                        # Interactive process viewer (q to quit)
ps aux | grep python        # Find running Python processes
kill 12345                  # Gracefully stop process with PID 12345
kill -9 12345               # Force kill (use when graceful doesn't work)
nvidia-smi                  # GPU processes and memory usage
```

systemd 管理服务,也就是后台守护进程(डेमॉन) ・运行推理服务器(इन्फरेंस सर्वर)

```bash
sudo systemctl start nginx          # Start a service
sudo systemctl stop nginx           # Stop it
sudo systemctl restart nginx        # Restart it
sudo systemctl status nginx         # Check if it's running
sudo systemctl enable nginx         # Start automatically on boot
```

## 磁盘空间(डिस्क स्थान)

GPU मशीनों की डिस्क स्थान आमतौर पर सीमित है, मॉडल और डेटा संग्रह जल्द ही इसे भर देंगे।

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

## 网络操作(नेटवर्क)

आप आदेश से मॉडल डाउनलोड, फ़ाइलों का संचरण और एपीआई को अनुकूलित करेंगे.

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

传输大型内容时, प्राथमिकता `rsync`और `scp` यह केवल संचरण परिवर्तन के साइट को संभाल सकता है,并能处理连接中断

## tmux:保持会话运行(tmux: सत्रों को जीवित रखें)

 SSH connect remote machine 后,合上笔记本电脑会终止训练──tmux इस स्थिति से बचना संभव है──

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

## विंडोज उपयोगकर्ता के लिए WSL2(WSL2 विंडोज उपयोगकर्ताओं के लिए)

यदि विंडोज का उपयोग किया जाता है, तो डबल बूट (Dual Boot) (डबल बूट) (Dual Boot) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट)) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट) (डबल बूट)) (डबल बूट) (डबल) (डबल बूट) (डबल)) (डबल) (डबल)) (डबल) (डबल)) (डबल)) (डबल) (ड)) (डबल)) (ड) (ड)) (ड) (ड) (डबल) (ड))) (ड) (ड) (ड) (ड)) (ड)) (ड) (ड) (ड)) (ड)) (ड) (ड))

```bash
# In PowerShell (admin)
wsl --install -d Ubuntu-24.04

# After restart, open Ubuntu from Start menu
sudo apt update && sudo apt upgrade -y
```

WSL2 运行真正的Linux内核──本课所有操作都能在其中使用──在 WSL 内部, आपके Windows 文件位于 `/mnt/c/Users/YourName/`

GPU 直通(GPU Passthrough) के साथ Windows 端安装的 NVIDIA 驱动工作──安装 Windows NVIDIA 驱动, बजाय लिनक्स 驱动, WSL2 में CUDA उपयोग कर सकते हैं──

## macOS से Linux तक का सामान्य दृश्य

macOS से संक्रमण के दौरान, निम्नलिखित अंतर आपको आसानी से समस्याएं उत्पन्न करते हैंः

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

## 速查表(त्वरित संदर्भ कार्ड)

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

## 练习(अनुশীলन)

1. SSH के माध्यम से connect any Linux 机器( या WSL2 खोलें), मुख्य सूची में प्रवेश करें`touch`उनमें से तीन रिक्त फाइलों का निर्माण, पुनः उपयोग `ls -la`列出它们──
2. उपयोग योग्य स्थापना `htop`,运行并找出占用内存最多的进程──
3. 启动 tmux 会话,其中运行 `sleep 300`, अलग से मिलने, से मिलने, फिर से जोड़ना
4. उपयोग `df -h`检查可用磁盘空间, पुनः उपयोग `du -sh ~/.cache/*`找出缓存中占用空间的内容──
5. उपयोग `scp`फ़ाइलों को स्थानीय से दूरस्थ मशीनों पर स्थानांतरित करने के लिए, पुनः उपयोग करें।`rsync`完成同样传输, तुलना करें प्रयोग अनुभव

### 提示(सूझाव)

**练习 1。**उपयोग `cd ~``mkdir`创建目录并 `cd` प्रवेश, फिर उपयोग `touch`创建三个文件名──在 `ls -la`इन तीनों फ़ाइलों का आकार 0 है और आपके उपयोगकर्ता नाम के लिए मालिक है या नहीं।

**练习 2。**उपयोग `sudo apt install -y htop`इसे स्थापित करें, दबाएँ`F6`(या क्लिक करें)`MEM%`排序──排在列表最顶端的进程即内存占用最多的进程──

**练习 3。**प्रयोग本课中 `tmux new -s train`,运行 `sleep 300`, पुनः按 `Ctrl+B`后按 `d` 分离──运行 `tmux ls`查看会话,然后运行 `tmux attach -t train`; उनमें से `sleep`仍应在运行──

**练习 4。**运行 `df -h`और अपने मुख्य कैडस्ट्रे में फ़ाइल सिस्टम के लिए संग्रहण देखें`Avail`列──接着运行 `du -sh ~/.cache/* | sort -h`, इस प्रकार सबसे बड़ी जगह का उपयोग करने के लिए सूची अंतिम पंक्ति में खड़ी होगी

**练习 5。**पूर्व प्रयोग`scp file.txt user@host:~/`复制文件, पुनः उसी फ़ाइल को निष्पादित करें `rsync -avP file.txt user@host:~/`                                                                                                                                                                                                                                                              `rsync`आदेश: दूरस्थ फ़ाइल में परिवर्तन नहीं होने के कारण, यह लगभग कोई डेटा ट्रांसफर नहीं करेगा।
