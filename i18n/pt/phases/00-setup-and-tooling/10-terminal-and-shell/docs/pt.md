# 终端与命令解释器 (Terminal & Shell)

> O terminal é o local do trabalho diário de engenheiros de IA.

**Type:** Learn
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~35 分钟

## Objectivos de aprendizagem)

- Em ordem de execução, usar o tubo.`grep`选、处理训练日志
- 创建带多个窗格(Pane) 长久 tmux 会话, simultáneamente运行训练和GPU 监控
- Utilização `htop`- Não.`nvtop`和 `nvidia-smi` sistemas de monitoramento e recursos de GPU
- Utilize SSH`scp`和 `rsync`Ficha de transmissão entre máquinas locais e remotas

## 问题(O problema)

Você gasta mais tempo no terminal do que em qualquer editor: executar treinamento, monitorar GPUs, rastrear diários, usar o SSH remoto, gerenciar ambientes.

Este curso apresenta os habilidades finais de IA  trabalho precisa. Não fala Unix  história, não entra em profundidade no Bash 脚本, apenas fala o que você precisa.

## 概念(O conceito)

```mermaid
graph TD
    subgraph tmux["tmux 会话（Session）：training"]
        subgraph top["顶部一行"]
            P1["窗格（Pane）1：运行训练<br/>python train.py<br/>训练轮次（Epoch）12/100 ..."]
            P2["窗格 2：GPU 监控<br/>watch -n1 nvidia-smi<br/>GPU: 78% | 显存: 14/24G"]
        end
        P3["窗格 3：日志与实验<br/>tail -f logs/train.log | grep loss"]
    end
```

Uma terminação simultaneamente fazer três coisas. Você pode separar-se de uma conversa.

```figure
s0-shell-pipeline
```

## 动手实现(Construir)

### 第 1 步: Conheça a sua concha

检查正在运行哪种贝:

```bash
echo $SHELL
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `bash`Ou `zsh`, ambos podem ser usados.

需要掌握的要点:

```bash
# Move around
cd ~/projects/ai-engineering-from-scratch
pwd
ls -la

# History search (most useful shortcut you'll learn)
# Ctrl+R then type part of a previous command
# Press Ctrl+R again to cycle through matches

# Clear terminal
clear   # or Ctrl+L

# Cancel a running command
# Ctrl+C

# Suspend a running command (resume with fg)
# Ctrl+Z
```

### 第 2 步:管道与重定向 (estápio 2: canalização e redirecionamento)

O tubo irá ligar vários comandos, para processar o diário, escolher as saídas e os instrumentos de ligação.

```bash
# Count how many times "loss" appears in a log
cat train.log | grep "loss" | wc -l

# Extract just the loss values from training output
grep "loss:" train.log | awk '{print $NF}' > losses.txt

# Watch a log file update in real time, filtering for errors
tail -f train.log | grep --line-buffered "ERROR"

# Sort experiments by final accuracy
grep "final_accuracy" results/*.log | sort -t= -k2 -n -r

# Redirect stdout and stderr to separate files
python train.py > output.log 2> errors.log

# Redirect both to the same file
python train.py > train_full.log 2>&1
```

Precisas de ter quatro tipos de canais e canais:

| 符号 | 作用 |
|--------|-------------|
| `>` | 将标准输出（stdout）写入文件，覆盖已有内容 |
| `>>` | 将标准输出追加到文件 |
| `2>` | 将标准错误（stderr）写入文件 |
| `2>&1` | 将标准错误发送到与标准输出相同的位置 |
| `\|` | 将一个命令的标准输出作为下一个命令的标准输入（stdin） |

### 第 3 步:后台进程(Passo 3: Processos de antecedência)

O treino vai demorar algumas horas. Não queres continuar a trabalhar.

```bash
# Run in background (output still goes to terminal)
python train.py &

# Run in background, immune to hangup (closing terminal won't kill it)
nohup python train.py > train.log 2>&1 &

# Check what's running in background
jobs
ps aux | grep train.py

# Bring a background job to foreground
fg %1

# Kill a background process
kill %1
# or find its PID and kill that
kill $(pgrep -f "train.py")
```

`&`- Não.`nohup`和 `screen`- Não .`tmux`É um problema.

| 方法 | 关闭终端后继续运行？ | 能重新附加？ |
|--------|-------------------------|---------------|
| `command &` | 否 | 否 |
| `nohup command &` | 是 | 否（查看日志文件） |
| `screen` / `tmux` | 是 | 是 |

Se for para mais de alguns minutos, vamos usar o Tmux.

### 第 4 步:tmux(Passo 4: tmux)

Tmux pode ser criado com várias janelas de terminal permanente. É o instrumento mais prático para executar treinamento de gestão.

```bash
# Install
# macOS
brew install tmux
# Ubuntu
sudo apt install tmux

# Start a named session
tmux new -s training

# Split horizontally
# Ctrl+B then "

# Split vertically
# Ctrl+B then %

# Navigate between panes
# Ctrl+B then arrow keys

# Detach (session keeps running)
# Ctrl+B then d

# Reattach
tmux attach -t training

# List sessions
tmux ls

# Kill a session
tmux kill-session -t training
```

典型 AI 工作流程会话:

```bash
tmux new -s train

# Pane 1: start training
python train.py --epochs 100 --lr 1e-4

# Ctrl+B, " to split, then run GPU monitor
watch -n1 nvidia-smi

# Ctrl+B, % to split vertically, tail the logs
tail -f logs/experiment.log

# Now detach with Ctrl+B, d
# SSH out, go get coffee, come back
# tmux attach -t train
```

### 第 5 步: usar htop 和 nvtop 监控(Passo 5: Monitoramento com htop e nvtop)

```bash
# System processes (better than top)
htop

# GPU processes (if you have NVIDIA GPU)
# Install: sudo apt install nvtop (Ubuntu) or brew install nvtop (macOS)
nvtop

# Quick GPU check without nvtop
nvidia-smi

# Watch GPU usage update every second
watch -n1 nvidia-smi

# See which processes are using the GPU
nvidia-smi --query-compute-apps=pid,name,used_memory --format=csv
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `htop`快捷键:
- `F6`Ou `>`:按列排序(按内存排序可寻找内存泄漏(Memory Leak))
- `F5`:切换树状视图,查看子进程(Caminho infantil)
- `F9`: Terminando o processo
- `/`: busca processo nome

### 第 6 步: através de SSH 连接远程 GPU 机器(Step 6: SSH para caixas de GPU remotas)

租用云端 GPU(Lambda、RunPod、Vast.ai) 时, através de SSH 连接。

```bash
# Basic connection
ssh user@gpu-box-ip

# With a specific key
ssh -i ~/.ssh/my_gpu_key user@gpu-box-ip

# Copy files to remote
scp model.pt user@gpu-box-ip:~/models/

# Copy files from remote
scp user@gpu-box-ip:~/results/metrics.json ./

# Sync a whole directory (faster for many files)
rsync -avz ./data/ user@gpu-box-ip:~/data/

# Port forward (access remote Jupyter/TensorBoard locally)
ssh -L 8888:localhost:8888 user@gpu-box-ip
# Now open localhost:8888 in your browser

# SSH config for convenience
# Add to ~/.ssh/config:
# Host gpu
#     HostName 192.168.1.100
#     User ubuntu
#     IdentityFile ~/.ssh/gpu_key
#
# Then just:
# ssh gpu
```

### 第 7 步:AI 工作中的实用别名(Passo 7: Alias úteis para o trabalho da IA)

将以下内容加入 `~/.bashrc`Ou `~/.zshrc`- Não .

```bash
source phases/00-setup-and-tooling/10-terminal-and-shell/code/shell_aliases.sh
```

Também pode apenas copiar o que é necessário.

```bash
# GPU status at a glance
alias gpu='nvidia-smi --query-gpu=index,name,utilization.gpu,memory.used,memory.total,temperature.gpu --format=csv,noheader'

# Kill all Python training processes
alias killtraining='pkill -f "python.*train"'

# Quick virtual environment activate
alias ae='source .venv/bin/activate'

# Watch training loss
alias watchloss='tail -f logs/*.log | grep --line-buffered "loss"'
```

完整集合见 `code/shell_aliases.sh`- Não.

### 第 8 步:常见 AI 终端操作模式(Étap 8: padrões comuns de terminais de IA)

Os seguintes operações em prática são repetidas:

```bash
# Run training, log everything, notify when done
python train.py 2>&1 | tee train.log; echo "DONE" | mail -s "Training complete" you@email.com

# Compare two experiment logs side by side
diff <(grep "accuracy" exp1.log) <(grep "accuracy" exp2.log)

# Find the largest model files (clean up disk space)
find . -name "*.pt" -o -name "*.safetensors" | xargs du -h | sort -rh | head -20

# Download a model from Hugging Face
wget https://huggingface.co/model/resolve/main/model.safetensors

# Untar a dataset
tar xzf dataset.tar.gz -C ./data/

# Count lines in all Python files (see how big your project is)
find . -name "*.py" | xargs wc -l | tail -1

# Check disk space (training data fills disks fast)
df -h
du -sh ./data/*

# Environment variable check before training
env | grep -i cuda
env | grep -i torch
```

## 实际应用(Use It)

Os seguintes casos de utilização de todas as ferramentas neste curso:

| 工具 | 使用场景 |
|------|----------------|
| tmux | 每次训练运行（阶段 3 及以后） |
| `tail -f` + `grep` | 监控训练日志 |
| `nohup` / `&` | 快速执行后台任务 |
| `htop` / `nvtop` | 排查训练缓慢、内存不足（Out of Memory，OOM）错误 |
| SSH + `rsync` | 在云端 GPU 上工作 |
| 管道与重定向 | 处理实验结果 |
| 别名 | 节省重复输入命令的时间 |

## 练习(Exercícios)

1. Instalação, criação contém três janelas.`htop`, outro operário `watch -n1 date`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,
2. - Não .`code/shell_aliases.sh`中的别名加入 shell 配置,用 `source ~/.zshrc`(ou `~/.bashrc`) Recarregamento:
3. Utilização `for i in $(seq 1 100); do echo "epoch $i loss: $(echo "scale=4; 1/$i" | bc)"; sleep 0.1; done > fake_train.log`创建模拟训练日志, reutilizar `grep`- Não.`tail`和 `awk`Só se consegue perder valor.
4. Para que você possa visitar servidor Configurar SSH 条目, ou usar `localhost`练习语法。

### 提示(Pensas)

**练习 1。**Primeiro uso`tmux new -s practice`启动会话,按前键 `Ctrl+B`Re-pressão`"`和 `%`切分窗格,并用 `Ctrl+B`Adição de direção em janela.`Ctrl+B`后按 `d`Separar-se, fazer o que quiser.`tmux ls`, reutilizar`tmux attach -t practice`重新附加; três processos neste momento ainda devem estar em funcionamento.

**练习 2。**- Não .`code/shell_aliases.sh`Contato de contato adicionado `~/.zshrc`Ou `~/.bashrc`末尾, então para executar o documento `source`◊ para um deles um novo nome operar `alias`Ou `type <name>`Confirme que o carapaço já o reconheceu.

**练习 3。**Previo funcionamento`tail -5 fake_train.log`查看日志行格式──随后用 `grep loss`过,并用 `awk '{print $NF}'`                                                                                                                                                                                                                                                              

**练习 4。**O que é isso?`Host gpu`配置块复制到 `~/.ssh/config`,把 `HostName`和 `User`改为你的服务器地址 (também conhecido como servidor)`localhost`Com o seu nome de usuário)。运行 `ssh -G gpu`Imprimir SSH  Configuração completa de uso; se você tem um servidor de SSH  acessível e confiável de sua chave, operacional `ssh gpu`验证连通──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 命令解释器（Shell） | “终端” | 解释命令的程序，例如 bash、zsh、fish |
| tmux | “终端复用器（Terminal Multiplexer）” | 让你在一个窗口内运行多个终端会话，并支持分离和重新附加的程序 |
| 管道（Pipe） | “那根竖线” | 将一个命令的输出作为另一个命令输入的 `\|` 运算符 |
| 进程标识符（Process ID，PID） | “进程 ID” | 分配给每个运行进程的唯一编号，用于监控或终止该进程 |
| nohup | “不挂断（No Hangup）” | 让命令不受挂断信号影响，因此关闭终端不会终止它 |
| 安全外壳协议（Secure Shell，SSH） | “连接服务器” | 在远程机器上运行命令的加密协议 |
