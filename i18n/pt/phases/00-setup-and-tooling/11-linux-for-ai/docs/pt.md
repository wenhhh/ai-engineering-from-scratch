# 面向 AI's Linux (Linux para a IA)

> A maioria das operações de IA são operadas no Linux.

**Type:** Learn
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## Objectivos de aprendizagem)

- 浏览 Linux 文件系统(File System), de comando para executar o documento básico
- Utilização `chmod`和 `chown`管理文件权限(Permissão), resolverPermissão negada(权限被拒绝) err err err err
- Utilização `apt`Instalação de sistemas, para nova GPU  máquina de configuração de IA  ambiente de trabalho
- Identificação de diferenças e armadilhas comuns no trabalho em máquinas remotas quando o macOS se transfere para Linux

## 问题(O problema)

Você está em macOS ou Windows. Você está desenvolvido. Mas uma vez que você conecta o sistema de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de computadores de comput

Este é um guia de sobrevivência, que só abrange as operações necessárias para realizar a IA em máquinas Linux remotas, sem expansão adicional.

## 文件系统布局(Layout do sistema de arquivos)

O Linux irá organizar todo o conteúdo no único diretório raiz .`/`Não há nada.`C:\`Ou `/Volumes`你实际会接触的目录如下:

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

Seu principal diretório (Home Directory) é`~`Ou `/home/your-username`Quase todo o trabalho é feito aqui.

## 基本命令 (Comandos essenciais)

Os seguintes 13 comandos cobrem a maioria das operações diárias em máquinas de GPU remotas:

### 切换位置(Movendo-se em volta)

```bash
pwd                         # Where am I?
ls                          # What's here?
ls -la                      # What's here, including hidden files with details?
cd /path/to/dir             # Go there
cd ~                        # Go home
cd ..                       # Go up one level
```

### 文件与目录 (Arquivos e diretórios)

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

`rm -rf`Será eliminado o conteúdo, não pode ser revogado.

### 读取文件(Ler Arquivos)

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

## Permissões

Cada documento no Linux tem um proprietário e uma limitação de direitos. Quando o script não pode ser executado ou o catálogo não pode ser escrito, você vai encontrar esses conceitos.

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

Quando a permissão é negada, quase sempre há problemas de permissão.`chmod +x`Ou `sudo`- Resolve.

## 包管理(Gestão de embalagens,apto)

Ubuntu 使用 `apt`, através da instalação de software de classe sistema.

```bash
sudo apt update             # Refresh the package list (always do this first)
sudo apt install -y htop    # Install a package (-y skips confirmation)
sudo apt install -y build-essential  # C compiler, make, etc. Needed by many Python packages
sudo apt install -y tmux    # Terminal multiplexer (keep sessions alive after disconnect)

apt list --installed        # What's installed?
sudo apt remove htop        # Uninstall
```

Nova GPU 机器上常需安装的包:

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

## User户与 sudo(User e sudo)

Você normalmente faz login como usuário comum. Algumas operações exigem o root.

```bash
whoami                      # What user am I?
sudo command                # Run a single command as root
sudo su                     # Become root (exit to go back, use sparingly)
```

Em exemplo de GPUs de nuvem, você é normalmente o único usuário, e já possui o sudo  direitos. Não use o sudo apenas quando necessário.

## 进程与系统d (processos e sistemas)

訓練掛起 () 或需要检查正在运行程序时:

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

## Espaço de disco

O espaço no disco de uma máquina GPU é geralmente limitado, o modelo e o conjunto de dados logo serão preenchidos.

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

## 网络操作(Networking)

Você vai fazer o download de modelos, transferência de arquivos e API.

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

传输大型内容时, prioridade `rsync`Não é`scp`                                                                                                                                                                                                                                                              

## Tmux: manter a sessão viva)

通过SSH 连接远程机器后,合上笔记本电脑会终止训练──tmux pode evitar esta situação──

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

## Windows usuário de WSL2(WSL2 para usuários de Windows)

Se usar o Windows, o WSL2 pode fornecer um verdadeiro ambiente Linux, sem necessidade de configurar dois sistemas para iniciar o sistema.

```bash
# In PowerShell (admin)
wsl --install -d Ubuntu-24.04

# After restart, open Ubuntu from Start menu
sudo apt update && sudo apt upgrade -y
```

WSL2 运行真正的Linux内核──本课所有操作都能在其中使用──在 WSL 内部, seu Windows 文件位于 `/mnt/c/Users/YourName/`- Não.

GPU 直通(GPU Passthrough) acompanhado de Windows 端安装的NVIDIA 驱动工作──安装 Windows NVIDIA 驱动, em vez de Linux 驱动, em WSL2 pode usar CUDA──

## De macOS para Linux (Gotchas: macOS para Linux)

Desde macOS                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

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

## 速查表(Carte de referência rápida)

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

## 练习(Exercícios)

1.  através de SSH  conectar qualquer Linux 机器 , ou abrir WSL2), entrar no principal catálogo , criar projetos 文件, us `touch`Entre eles, criar três documentos vazios, reutilizar.`ls -la`- Não.
2. Utilizado para o equipamento .`htop`, operar e encontrar os processos que ocupam a maior parte da memória.
3. 启动 tmux 会话, trong trong trong trong运行 `sleep 300`, separar-se, encontrar-se, reaplicar-se.
4. - Não .`df -h`检查可用磁盘空间, reutilize `du -sh ~/.cache/*`找出缓存中占用空间的内容──
5. - Não .`scp`Transmitir os arquivos de local para máquinas remotas, reutilizar.`rsync`完成同样传输, comparar experiência de uso.

### 提示(Pensas)

**练习 1。**Utilização `cd ~`- Não.`mkdir`创建目录并 `cd`Entrar, depois usar.`touch`创建三个文件名──在 `ls -la`Verifique se esses três arquivos mostram tamanho de 0 e o proprietário é seu nome de usuário.

**练习 2。**Utilização `sudo apt install -y htop`Instalação e inicialização, press `F6`(or点击列名)`MEM%`排序──排在列表最顶端的进程即占内存最多的进程──

**练习 3。**Utilize本课中 `tmux new -s train`,运行 `sleep 300`, re-`Ctrl+B`后按 `d`- Não.`tmux ls`- Não, não.`tmux attach -t train`; entre os `sleep`Ainda deve estar em funcionamento.

**练习 4。**运行 `df -h`Não olha para o arquivo do seu principal catálogo de sistemas de arquivos`Avail`列──接着运行 `du -sh ~/.cache/* | sort -h`, assim, o maior espaço de catálogo será colocado na última linha.

**练习 5。**Primeiro uso`scp file.txt user@host:~/`复制文件,再对同一文件执行 `rsync -avP file.txt user@host:~/`紧接下第二次运行这条 `rsync`命令:Dado que o arquivo de distância não mudou, ele quase não transmitirá nenhum dados.
