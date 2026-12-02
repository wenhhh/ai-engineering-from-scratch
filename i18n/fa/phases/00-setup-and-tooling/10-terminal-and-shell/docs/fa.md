# 终端与命令解释器(ترمینال و شل)

> 终端是AI 工程师日常工作的地方──先熟悉这里──

**Type:** Learn
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~35 分钟

## 学习目标 (هدف های یادگیری)

- در فرمان خط استفاده از لوله ها`grep`选、处理训练日志
- 创建带多个窗格(Pane) 长久 tmux 会话,同时运行训练和GPU 监控
- استفاده کنید`htop``nvtop`و`nvidia-smi` سیستم های نظارت و GPU  منابع
- استفاده از SSH`scp`و`rsync`فایل های انتقال بین دستگاه های محلی و دور

## 问题(مشکل)

زمان شما در یک ترمینل بیشتر از هر ویرایشگر دیگری است: تمرینات عملیاتی، نظارت بر GPU، ردیابی روزنامه، استفاده از دور SSH 会话、管理环境―― هر نوع AI 工作流程 به سمت پوسته استفاده می شود.

本课介绍 AI 工作需要的终端技能――不讲 Unix 历史,不深入 Bash 脚本,只讲你需要的内容――

## مفهوم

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

یک پایان همزمان سه کار انجام دهید. شما می توانید جدا شوید.

```figure
s0-shell-pipeline
```

## 动手实现(بنیادش کنید)

### 第1 步: پوسته خود را بشناسید

检查正在运行哪种贝:

```bash
echo $SHELL
```

استفاده از سیستم های بیشتر`bash`یا`zsh`هر دو از این دو قشر استفاده می کنند.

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

### 第2 步:管道与重定向 (پای 2: لوله کشی و هدایت مجدد)

لوله ها چندین دستور متصل می شوند، برای پردازش日志、选输出和串联工具── شما اغلب از آن استفاده می کنید──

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

چهار نوع خط و لوله که باید در اختیار داشته باشی:

| 符号 | 作用 |
|--------|-------------|
| `>` | 将标准输出（stdout）写入文件，覆盖已有内容 |
| `>>` | 将标准输出追加到文件 |
| `2>` | 将标准错误（stderr）写入文件 |
| `2>&1` | 将标准错误发送到与标准输出相同的位置 |
| `\|` | 将一个命令的标准输出作为下一个命令的标准输入（stdin） |

### 第 3 步:后台进程( مرحله 3: فرآیندهای پس زمینه)

تمرینات چند ساعت طول می کشد.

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

`&``nohup`و`screen`-بله .`tmux`区别:

| 方法 | 关闭终端后继续运行？ | 能重新附加？ |
|--------|-------------------------|---------------|
| `command &` | 否 | 否 |
| `nohup command &` | 是 | 否（查看日志文件） |
| `screen` / `tmux` | 是 | 是 |

اگه چند دقيقه طول بکشه از اين کار استفاده کن

### 第4 步:tmux( مرحله 4:tmux)

tmux می تواند با چندین پنجره ایجاد شود.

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

### 第5 步: استفاده از htop 和 nvtop 监控( مرحله 5: نظارت با htop و nvtop)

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

استفاده ی عادی`htop`快捷键:
- `F6`یا`>`:按列排序(按内存排序可寻找内存泄漏(ممموری لیک))
- `F5`:切换树状视图,查看子进程(برنامه کودک)
- `F9`: پایان پروسه
- `/`: جستجوی فرآیند名称

### 第 6 步: از طریق SSH 连接远程 GPU 机器(پایۀ 6: SSH برای جعبه های GPU از راه دور)

租用云端 GPU(Lambda、RunPod、Vast.ai) 时,通过SSH 连接。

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

### 第7 步:AI 工作中的实用别名( مرحله 7: مستعار مفید برای کار AI)

 将以下内容加入 `~/.bashrc`یا`~/.zshrc`:

```bash
source phases/00-setup-and-tooling/10-terminal-and-shell/code/shell_aliases.sh
```

همچنین می توان فقط قسمت مورد نیاز را کپی کرد.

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

完整集合见 `code/shell_aliases.sh`

### 第8 步:常见 AI 终端操作模式( مرحله 8: الگوهای رایج پایانه AI)

در این روش، این روش ها به طور مکرر مورد استفاده قرار می گیرند:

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

## 实际应用(استفاده کنید)

در این دوره، موارد زیر مورد استفاده قرار می گیرد:

| 工具 | 使用场景 |
|------|----------------|
| tmux | 每次训练运行（阶段 3 及以后） |
| `tail -f` + `grep` | 监控训练日志 |
| `nohup` / `&` | 快速执行后台任务 |
| `htop` / `nvtop` | 排查训练缓慢、内存不足（Out of Memory，OOM）错误 |
| SSH + `rsync` | 在云端 GPU 上工作 |
| 管道与重定向 | 处理实验结果 |
| 别名 | 节省重复输入命令的时间 |

## تمرینات

1. نصب تمیکس, ایجاد شامل سه پنجره`htop`، یکی دیگه`watch -n1 date`, ,第三运行 پایتون 脚本──分离会话后再添加──
2. .`code/shell_aliases.sh`中的别名加入 shell 配置,用 `source ~/.zshrc`(یا `~/.bashrc`) دوباره بارگذاری شده
3. استفاده کنید`for i in $(seq 1 100); do echo "epoch $i loss: $(echo "scale=4; 1/$i" | bc)"; sleep 0.1; done > fake_train.log`创建模拟训练日志,再用 `grep``tail`و`awk`فقط به ارزش تلف شدن
4. برای سرور هایی که می توانید از آن بازدید کنید، SSH را تنظیم کنید یا از آن استفاده کنید.`localhost`تمرین زبان زبان فا ِ

### 提示(مسلحات)

**练习 1。**پیش استفاده`tmux new -s practice`启动会话,按前键 `Ctrl+B`دوباره`"`و`%`切分窗格,并用 `Ctrl+B`+ جهت کلید در پنجره در تغییر`Ctrl+B`بعدش`d`از هم جدا شو، کار کن`tmux ls`، دوباره استفاده کن`tmux attach -t practice`重新附加;三个程序 در حال حاضر هنوز در حال اجرا است.

**练习 2。**.`code/shell_aliases.sh`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `~/.zshrc`یا`~/.bashrc`末尾، سپس برای اجرای این پرونده`source`◊ برای یکی از این ها`alias`یا`type <name>`، تایید قنچه اش شده

**练习 3。**پیش تر`tail -5 fake_train.log`查看日志行格式──随后用 `grep loss`过,并用 `awk '{print $NF}'` فقط آخرین ردیف را چاپ کنید؛ محصول باید به 100 ̊ مقدار کوچک در حال تغییر باشد.

**练习 4。** 将本课的`Host gpu`配置块复制到 `~/.ssh/config`،把 `HostName`و`User`改为你的服务器地址(或 `localhost`✿ ✿ ✿`ssh -G gpu` چاپ SSH  تمام تنظیمات استفاده خواهد شد؛ اگر شما یک سرور SSH قابل دسترسی و قابل اعتماد را در کلید خود را، قابل اجرا است `ssh gpu`验证连通:

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 命令解释器（Shell） | “终端” | 解释命令的程序，例如 bash、zsh、fish |
| tmux | “终端复用器（Terminal Multiplexer）” | 让你在一个窗口内运行多个终端会话，并支持分离和重新附加的程序 |
| 管道（Pipe） | “那根竖线” | 将一个命令的输出作为另一个命令输入的 `\|` 运算符 |
| 进程标识符（Process ID，PID） | “进程 ID” | 分配给每个运行进程的唯一编号，用于监控或终止该进程 |
| nohup | “不挂断（No Hangup）” | 让命令不受挂断信号影响，因此关闭终端不会终止它 |
| 安全外壳协议（Secure Shell，SSH） | “连接服务器” | 在远程机器上运行命令的加密协议 |
