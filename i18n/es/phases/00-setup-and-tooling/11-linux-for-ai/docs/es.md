# 面向 AI de Linux (Linux para AI)

> La mayoría de las operaciones de IA se realizan en Linux.

**Type:** Learn
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 学习目标 (Objetivos de aprendizaje)

- 浏览 Linux 文件系统(File System), desde orden行执行基本文件操作
- Uso `chmod`Y `chown`管理文件权限(Permiso), resolverPermiso rechazado(权限被拒绝) error
- Uso `apt`Instalar un sistema de procesamiento para nuevas GPUs
- 识别 转向Linux 时, 区别与陷在远程机器工作中常见的差异与陷

## 问题(El problema)

Usted está en macOS o Windows en el desarrollo. Pero una vez que se conecta a la nube de la GPU de la terminal SSH ⋅ alquila Lambda ⋅ ejemplo o inicia EC2 ⋅ máquina, ya entró en Ubuntu. El terminal es la única interfaz de operación, sin Finder ⋅ recursos administradores, ni interfaz gráfica de usuario ⋅ Interfaz gráfica de usuario, GUI ⋅ si no se realiza el proceso de instalación y gestión de la orden de un sistema de archivos, sólo puede un lado para el pago de GPU ⋅ en blanco, un lado para la búsqueda de cómo resolver archivos en Linux ⋅

Este es un manual de supervivencia, que sólo cubre las operaciones necesarias para realizar el trabajo de IA en máquinas Linux remotas, sin hacer expansiones adicionales.

## 文件系统布局(Layout del sistema de archivos)

Linux organizará todo el contenido en un único directorio raíz .`/`¡No hay nada!`C:\`O `/Volumes` 你实际会接触的目录如下:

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

Su principal directorio (Home Directory) es`~`O `/home/your-username` Prácticamente todo el trabajo se lleva a cabo aquí

## 基本命令 (Comando esencial)

Los siguientes 13 comandos cubren la mayoría de las operaciones diarias en las máquinas de GPU remotas:

### 切换位置(Moving Around)

```bash
pwd                         # Where am I?
ls                          # What's here?
ls -la                      # What's here, including hidden files with details?
cd /path/to/dir             # Go there
cd ~                        # Go home
cd ..                       # Go up one level
```

### 文件与目录 (Files y directorios)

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

`rm -rf`Se puede eliminar el contenido permanente, no se puede revocar.

### 读取文件(Leer archivos)

```bash
cat file.txt                # Print entire file
head -20 file.txt           # First 20 lines
tail -20 file.txt           # Last 20 lines
tail -f log.txt             # Follow a log file in real time (Ctrl+C to stop)
less file.txt               # Scroll through a file (q to quit)
```

### 搜索(Buscar)

```bash
grep "error" training.log           # Find lines containing "error"
grep -r "learning_rate" .           # Search all files in current directory
grep -i "cuda" config.yaml          # Case-insensitive search

find . -name "*.py"                 # Find all Python files under current dir
find . -name "*.ckpt" -size +1G     # Find checkpoint files larger than 1GB
```

## 权限(Permisos)

Cada archivo en Linux tiene un propietario y un permiso de acceso. Cuando el guión no puede ejecutarse o el directorio no puede escribirse, se encuentra con estos conceptos.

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

Cuando se niega el permiso, casi siempre se trata de un problema de derecho.`chmod +x`O `sudo`¿Qué es eso?

## 包管理(Gestión de paquetes,apto)

Ubuntu `apt`, a través de la cual se instala un sistema de software de clase.

```bash
sudo apt update             # Refresh the package list (always do this first)
sudo apt install -y htop    # Install a package (-y skips confirmation)
sudo apt install -y build-essential  # C compiler, make, etc. Needed by many Python packages
sudo apt install -y tmux    # Terminal multiplexer (keep sessions alive after disconnect)

apt list --installed        # What's installed?
sudo apt remove htop        # Uninstall
```

Nuevo paquete de GPU  Máquinas de instalación constante:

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

## User户与 sudo(Usuarios y sudo)

Usted normalmente se registra como usuario ordinario. Algunas operaciones requieren de la raíz.

```bash
whoami                      # What user am I?
sudo command                # Run a single command as root
sudo su                     # Become root (exit to go back, use sparingly)
```

En el caso de la GPU de nube, usualmente eres el único usuario, y ya tienes los derechos de sudo. No uses sudo en tu root, sólo cuando lo necesites.

## 进程与系统d

训练挂起 () 或需要检查正在运行程序时:

```bash
htop                        # Interactive process viewer (q to quit)
ps aux | grep python        # Find running Python processes
kill 12345                  # Gracefully stop process with PID 12345
kill -9 12345               # Force kill (use when graceful doesn't work)
nvidia-smi                  # GPU processes and memory usage
```

sistemad 管理服务,也就是后台守护进程(Daemon) ・・・运行推理服务器(Inference Server) 时会使用到它:

```bash
sudo systemctl start nginx          # Start a service
sudo systemctl stop nginx           # Stop it
sudo systemctl restart nginx        # Restart it
sudo systemctl status nginx         # Check if it's running
sudo systemctl enable nginx         # Start automatically on boot
```

## 磁盘空间(Espacio en disco)

El espacio en el disco de las máquinas GPU es normalmente limitado, los modelos y los conjuntos de datos pronto se llenarán.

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

## 网络操作(Red)

Usted va a descargar el modelo de orden, transmitir archivos y modificar API.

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

传输大型内容时, prioridad `rsync`Y no`scp`◊ Sólo transmite los cambios de la letra,并能处理连接中断──

## Mantener las sesiones vivas)

通过SSH 连接远程机器后,合上笔记本电脑会终止训练――tmux se puede evitar esta situación――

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

## Windows usuario de WSL2(WSL2 para usuarios de Windows)

Si se utiliza Windows, WSL2 puede proporcionar un verdadero Linux  ambiente, sin necesidad de configurar dos sistemas para iniciar (Dual Boot) 

```bash
# In PowerShell (admin)
wsl --install -d Ubuntu-24.04

# After restart, open Ubuntu from Start menu
sudo apt update && sudo apt upgrade -y
```

WSL2 运行真正的Linux内核──本课所有操作都能在其中使用──在 WSL 内部, tus Windows 文件位于 `/mnt/c/Users/YourName/`¿Qué es eso?

GPU 直通(GPU Passthrough) se combina con Windows 端安装的 NVIDIA 驱动工作──安装 Windows NVIDIA 驱动, en lugar de Linux 驱动, en WSL2 se puede utilizar CUDA──

## Desde macOS a Linux de la trampa común (Gotchas: macOS a Linux)

Desde macOS, las siguientes diferencias te hacen encontrar problemas fácilmente:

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

## 速查表(Tarjeta de referencia rápida)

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

## 练习(Ejercicios)

1.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `touch`En el cual creamos tres documentos vacíos, reutilizar.`ls -la`Los he sacado.
2. Utilizado para el montaje`htop`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , y , , , , , , , , , , , , , , , , , , , , , , , , y , , , , , , , , , , , , , , y , , , , , , , , , , , , , , , y , , , , , , , , , , , , , y , , , , , , , , , , , , y , , , , , , , , , , , , , , y , , , , , y , , , , , , , y , , , , y , , , , , , y , , , , , , y , , , , , , y , , y , , , , , , y , , , , , y , , , , , , y , , , , , , , , y , , y , , , , , y , , , , , , y , , , , y , , y , , , y , , y , , , , , ,
3. 启动 tmux 会话, trong trong trong trong运行 `sleep 300`, separarse de una reunión, encontrarse, volver a añadir.
4. ¿ Qué ?`df -h`检查可用磁盘空间, reutilización `du -sh ~/.cache/*`找出缓存中占用空间的内容──
5. ¿ Qué ?`scp`Transmitir los archivos desde el lugar a la máquina remota, reutilizar.`rsync`完成同样传输, comparar uso experiencia

### 提示(Intigo)

**练习 1。**Uso `cd ~`¿Qué es esto?`mkdir`创建目录并 `cd`Entrar, luego usar.`touch`创建三个文件名──在 `ls -la`En el medio de la salida, compruebe si estos tres archivos muestran un tamaño de 0 y un nombre de usuario de su propietario.

**练习 2。**Uso `sudo apt install -y htop`Instala y inicia, por favor.`F6`(or punto de la lista)`MEM%`排序──排在列表最顶端的进程即占内存最多的进程──

**练习 3。**Uso本课中                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `tmux new -s train`,运行 `sleep 300`, re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re`Ctrl+B`后按 `d`Se separó.`tmux ls`查看会话, luego运行 `tmux attach -t train`; entre ellos `sleep` todavía debería estar en funcionamiento

**练习 4。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `df -h`Y ver el archivo de su directorio principal del sistema de archivos`Avail`列──接着运行 `du -sh ~/.cache/* | sort -h`, así ocupar el mayor espacio de la lista se encuentra en la última línea.

**练习 5。**Préviene`scp file.txt user@host:~/`复制文件, volver a ejecutar el mismo documento `rsync -avP file.txt user@host:~/`紧接下第二次运行这条 `rsync`命令:Debido a que el archivo no ha cambiado, casi no transmite ningún dato.
