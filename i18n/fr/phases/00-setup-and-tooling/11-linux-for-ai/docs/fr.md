# 面向 AI de Linux (Linux pour l'IA)

> La plupart des travaux d'IA fonctionnent sur Linux. Vous devez avoir suffisamment de connaissances pour éviter les obstacles à l'exploitation.

**Type:** Learn
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## Objectifs d'apprentissage)

- 浏览 Linux 文件系统(File System), de l'ordre à l'exécution des opérations de base de fichiers
- Utilisation `chmod`et `chown`管理文件权限(Permission), résoudrePermission refusée(权限被拒绝) err err err
- Utilisation `apt`Installation du système, pour un nouveau GPU  machine configuration AI  travail environnement
- Identification des différences et des pièges courants dans le travail sur des machines à distance lors du passage de macOS à Linux

## 问题(Le problème)

Vous êtes en macOS ou Windows. Mais une fois que vous avez connecté SSH à un système de processeur de serveur cloud, vous avez utilisé Lambda, exemple ou démarre EC2 machine, vous êtes entré dans Ubuntu. Le terminal est la seule interface d'exploitation, sans Finder, sans gestionnaire de ressources, sans interface utilisateur graphique. Si vous ne pouvez pas suivre les instructions de navigation dans le système de fichiers, l'installation et le processus de gestion, vous ne pouvez que payer pour le GPU, et vous ne pouvez pas trouver de solution de fichiers en Linux.

Il s'agit d'un guide de survie, qui ne couvre que les opérations nécessaires à l'IA sur des machines Linux éloignées, sans s'étendre à l'extérieur.

## 文件系统布局(Layout du système de fichiers)

Linux organisera tout le contenu dans un seul répertoire de racines .`/`Je ne suis pas là.`C:\`Ou `/Volumes`你实际会接触的目录如下:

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

Vous êtes un homme de la famille.`~`Ou `/home/your-username`La plupart des travaux se déroulent ici.

## Les commandes essentielles

Voici 13 commandes couvrant la plupart des opérations quotidiennes sur les machines de GPU à distance:

### 切换位置(Mouvement autour)

```bash
pwd                         # Where am I?
ls                          # What's here?
ls -la                      # What's here, including hidden files with details?
cd /path/to/dir             # Go there
cd ~                        # Go home
cd ..                       # Go up one level
```

### 文件与目录(Fichiers et répertoires)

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

`rm -rf`Il est nécessaire de vérifier à nouveau le chemin de la route.

### 读取文件(Lire des fichiers)

```bash
cat file.txt                # Print entire file
head -20 file.txt           # First 20 lines
tail -20 file.txt           # Last 20 lines
tail -f log.txt             # Follow a log file in real time (Ctrl+C to stop)
less file.txt               # Scroll through a file (q to quit)
```

### 搜索(Cercher)

```bash
grep "error" training.log           # Find lines containing "error"
grep -r "learning_rate" .           # Search all files in current directory
grep -i "cuda" config.yaml          # Case-insensitive search

find . -name "*.py"                 # Find all Python files under current dir
find . -name "*.ckpt" -size +1G     # Find checkpoint files larger than 1GB
```

## Les permissions

Chaque fichier de Linux a un propriétaire et un permis de travail. Lorsque le script ne peut pas être exécuté ou que le répertoire ne peut pas être écrit, vous rencontrez ces concepts.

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

Lorsque le permis est refusé, il s'agit presque toujours d'un problème de droit.`chmod +x`Ou `sudo`- Je veux le résoudre.

## 包管理(Gestion des colis, adapté)

Ubuntu 使用 `apt`, par l'intermédiaire de l'installation de logiciels de classe système.

```bash
sudo apt update             # Refresh the package list (always do this first)
sudo apt install -y htop    # Install a package (-y skips confirmation)
sudo apt install -y build-essential  # C compiler, make, etc. Needed by many Python packages
sudo apt install -y tmux    # Terminal multiplexer (keep sessions alive after disconnect)

apt list --installed        # What's installed?
sudo apt remove htop        # Uninstall
```

Nouveau GPU 机器 常需安装的包:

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

## Utilisateur et sudo)

Vous êtes habituellement enregistré comme utilisateur ordinaire. Certaines opérations nécessitent des droits de root.

```bash
whoami                      # What user am I?
sudo command                # Run a single command as root
sudo su                     # Become root (exit to go back, use sparingly)
```

Dans l'exemple du GPU du cloud, vous êtes généralement le seul utilisateur et possédez déjà des autorisations sudo.

## 进程与系统d

训练挂起 () 或需要检查正在运行程序时:

```bash
htop                        # Interactive process viewer (q to quit)
ps aux | grep python        # Find running Python processes
kill 12345                  # Gracefully stop process with PID 12345
kill -9 12345               # Force kill (use when graceful doesn't work)
nvidia-smi                  # GPU processes and memory usage
```

systèmed 管理服务,也就是后台守护进程(Daemon) ・・・运行推理服务器(Inference Server)

```bash
sudo systemctl start nginx          # Start a service
sudo systemctl stop nginx           # Stop it
sudo systemctl restart nginx        # Restart it
sudo systemctl status nginx         # Check if it's running
sudo systemctl enable nginx         # Start automatically on boot
```

## 磁盘空间 (espace disque)

L'espace disque d'un GPU est généralement limité, les modèles et les données seront bientôt remplis.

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

## 网络操作(Réseaux)

Vous allez télécharger des modèles, transférer des fichiers et modifier l'API.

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

传输大内容时, priorité utilisée `rsync`Il n'y a pas de`scp`Il ne peut traiter que les caractères de transmission, et il ne peut traiter les interruptions de connexion.

## Tmux: garder les séances en vie)

通过SSH 连接远程机器后,合上笔记本电脑会终止训练――tmux Peut être évité cette situation――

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

Les tâches de formation de longue durée doivent être effectuées dans le temps.

## WSL2 pour les utilisateurs de Windows

Si vous utilisez Windows, WSL2 peut fournir un véritable Linux environnement, sans avoir besoin de configurer deux systèmes pour démarrer.

```bash
# In PowerShell (admin)
wsl --install -d Ubuntu-24.04

# After restart, open Ubuntu from Start menu
sudo apt update && sudo apt upgrade -y
```

WSL2 运行真正的Linux内核──本课所有操作都能在其中使用──在 WSL 内部, votre Windows 文件位于 `/mnt/c/Users/YourName/`Il y a une autre.

GPU 直通(GPU Passthrough) est compatible avec Windows 端安装的NVIDIA 驱动工作──安装 Windows NVIDIA 驱动, et non Linux 驱动, dans WSL2 vous pouvez utiliser CUDA──

## De macOS à Linux (Gotchas: macOS à Linux)

Lors de la transition vers macOS, les différences suivantes vous font facilement rencontrer des problèmes:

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

## 速查表(Carte de référence rapide)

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

## 练习(Les exercices)

1. 通过 SSH 连接任意 Linux 机器(或打开 WSL2), entrer dans le répertoire principal.`touch`Dans lequel créer trois fichiers vides, reutiliser `ls -la`Je les ai mises en place.
2. Uzal apt installation `htop`, et de trouver le plus grand nombre de processus en mémoire.
3. 启动 tmux 会话, trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong trong`sleep 300`Je suis en train de faire une nouvelle rencontre.
4. - Je veux le faire .`df -h`检查可用磁盘空间, encore une fois `du -sh ~/.cache/*`找出缓存中占用空间的内容──
5. - Je veux le faire .`scp`Transférer les fichiers de la localisation à la machine à distance, à nouveau.`rsync`完成同样传输, comparer l'utilisation expérience

### 提示(Des conseils)

**练习 1。**Utilisation `cd ~`- Je suis là.`mkdir`创建目录并 `cd` entrer, puis utiliser `touch`创建三个文件名──在 `ls -la`Vérifiez si ces trois fichiers montrent une taille de 0 et que le propriétaire est votre nom d'utilisateur.

**练习 2。**Utilisation `sudo apt install -y htop`Installez et démarrez.`F6`(ou cliquez sur le nom)`MEM%`Le processus le plus haut de la liste est celui qui occupe le plus de mémoire.

**练习 3。**Utilisation dans les cours`tmux new -s train`,运行 `sleep 300`, à nouveau`Ctrl+B`后按 `d`Je suis en train de faire une course.`tmux ls`Je vais voir la vidéo.`tmux attach -t train`; parmi lesquels `sleep`Il faut encore en faire.

**练习 4。**运行  référencement`df -h`Il est possible de trouver des informations sur les données de votre dossier principal.`Avail`- Je suis en train de faire le tour.`du -sh ~/.cache/* | sort -h`, ainsi occuper le plus grand espace de l'enregistrement se trouve dans la dernière ligne.

**练习 5。**Précédent `scp file.txt user@host:~/`复制文件, ré-exécuter le même document `rsync -avP file.txt user@host:~/`Il y a une deuxième fois que je fais ça.`rsync`命令: Comme le fichier de bout en bout n'a pas changé, il ne transmet pratiquement aucune donnée.
