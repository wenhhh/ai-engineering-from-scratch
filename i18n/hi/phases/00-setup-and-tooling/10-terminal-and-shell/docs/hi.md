# 终端与命令解释器(टर्मिनल और शेल)

> 终端是AI 工程师日常工作的地方──先熟悉这里──

**Type:** Learn
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~35 分钟

## 学习目标 (शिक्षा उद्देश्य)

- में आदेश行中使用管道(पाइप) 、重定向(पुनर्निर्देशन) और `grep`选、处理训练日志
- 创建带多个窗格(Pane) के持久 tmux 会话,同时运行训练和GPU 监控
- उपयोग `htop``nvtop`和 `nvidia-smi` निगरानी प्रणाली एवं GPU  संसाधन
- SSH का प्रयोग करें`scp`和 `rsync`स्थानीय और दूरस्थ मशीनों के बीच संचरण फ़ाइलें

## 问题(प्रश्न)

आप किसी भी संपादक की तुलना में टर्मिनल में अधिक समय बिताएंगेः चलाने के लिए प्रशिक्षण, निगरानी GPU, ट्रैकिंग जर्नल, दूरस्थ एसएसएच का उपयोग करना, बैठक, प्रबंधन वातावरण। प्रत्येक प्रकार की एआई कार्यप्रवाह को खोल में उपयोग किया जाएगा। यदि यहां दक्षता कम है, तो अन्य जगह भी तेजी से नहीं उठती है।

इस वर्ग में एआई के लिए आवश्यक अंत कौशल का परिचय दिया गया है।

## 概念(कन्सेप्ट)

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

एक अंत में एक साथ तीन चीजें करना है। आप अलग हो सकते हैं।

```figure
s0-shell-pipeline
```

## 动手实现(यह निर्माण)

### 第 1 步: अपने खोल को जानें

检查正在运行哪种贝:

```bash
echo $SHELL
```

大多数系统使用 `bash`या `zsh`, दोनों ही हो सकते हैं. इस पाठ्यक्रम के आदेश इन दोनों शैल के बीच में सभी उपयोग कर सकते हैं.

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

### 第2 步:管道与重定向 (चरण 2: पाइपिंग और पुनर्निर्देशन)

管道 कई आदेश कनेक्ट करेगा, इसे संसाधित करने के लिए日志、选输出和串联工具──आप इसे अक्सर उपयोग करेंगे──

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

चार प्रकार के पुनर्निर्देशन और ट्यूबों को आप को समझना होगाः

| 符号 | 作用 |
|--------|-------------|
| `>` | 将标准输出（stdout）写入文件，覆盖已有内容 |
| `>>` | 将标准输出追加到文件 |
| `2>` | 将标准错误（stderr）写入文件 |
| `2>&1` | 将标准错误发送到与标准输出相同的位置 |
| `\|` | 将一个命令的标准输出作为下一个命令的标准输入（stdin） |

### 第 3 步:后台进程(चरण 3: पृष्ठभूमि प्रक्रियाएं)

प्रशिक्षण चलाने में कुछ घंटे लगते हैं. आप अंत तक नहीं रहना चाहते हैं.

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

`&``nohup`和 `screen`/`tmux`区别:

| 方法 | 关闭终端后继续运行？ | 能重新附加？ |
|--------|-------------------------|---------------|
| `command &` | 否 | 否 |
| `nohup command &` | 是 | 否（查看日志文件） |
| `screen` / `tmux` | 是 | 是 |

बस कुछ मिनट से अधिक समय के लिए चलना, हम उपयोग करते हैं Tmux.

### 第 4 步:tmux(चरण 4:tmux)

tmux को कई खिड़कियों के साथ बनाया जा सकता है। यह प्रबंधन प्रशिक्षण संचालन के लिए सबसे व्यावहारिक उपकरण है।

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

### 第 5 步: htop 和 nvtop 监控 का उपयोग करना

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

常用 `htop`快捷键:
- `F6`या `>`:按列排序(按内存排序可寻找内存泄漏(मेमोरी लीक))
- `F5`:切换树状视图,查看子进程(बच्चे की प्रक्रिया)
- `F9`:终止进程
- `/`: खोज प्रक्रिया नाम

### 第 6 步: SSH के माध्यम से 连接远程 GPU 机器(चरण 6: दूरस्थ GPU बॉक्स के लिए SSH)

租用云端 GPU(Lambda、RunPod、Vast.ai) 时,通过SSH 连接──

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

### 第 7 步:AI 工作中的实用别名(चरण 7: AI काम के लिए उपयोगी उपनाम)

निम्नलिखित सामग्री जोड़ें`~/.bashrc`या `~/.zshrc`:

```bash
source phases/00-setup-and-tooling/10-terminal-and-shell/code/shell_aliases.sh
```

यह भी केवल आवश्यक भाग को कॉपी कर सकता है।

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

### 第8 步:常见AI 终端操作模式(चरण 8: आम AI टर्मिनल पैटर्न)

निम्नलिखित क्रियाओं में प्रयोग किया जाता हैः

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

## 实际应用(इसे उपयोग करें)

इस पाठ्यक्रम में विभिन्न उपकरणों के उपयोग के अवसर इस प्रकार हैंः

| 工具 | 使用场景 |
|------|----------------|
| tmux | 每次训练运行（阶段 3 及以后） |
| `tail -f` + `grep` | 监控训练日志 |
| `nohup` / `&` | 快速执行后台任务 |
| `htop` / `nvtop` | 排查训练缓慢、内存不足（Out of Memory，OOM）错误 |
| SSH + `rsync` | 在云端 GPU 上工作 |
| 管道与重定向 | 处理实验结果 |
| 别名 | 节省重复输入命令的时间 |

## 练习(अनुশীলन)

1. स्थापना, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, निर्माण, और निर्माण, निर्माण, और निर्माण, निर्माण, निर्माण, और निर्माण, और निर्माण, निर्माण, निर्माण, और निर्माण, और निर्माण, और निर्माण, और निर्माण, निर्माण, निर्माण, निर्माण, और निर्माण, और निर्माण, और निर्माण, और निर्माण, और निर्माण, और निर्माण, और निर्माण, और निर्माण, और निर्माण, और निर्माण, और निर्माण, और`htop`, एक और परिचालन `watch -n1 date`, तृतीय运行 पायथन 脚本──分离会话后再添加──
2. `code/shell_aliases.sh`中的别名加入 shell 配置,用 `source ~/.zshrc`(या `~/.bashrc`) पुनः लोड करना
3. उपयोग `for i in $(seq 1 100); do echo "epoch $i loss: $(echo "scale=4; 1/$i" | bc)"; sleep 0.1; done > fake_train.log`创建模拟训练日志, पुनः उपयोग `grep``tail`和 `awk`केवल हानि का मूल्य प्राप्त करना
4. आप SSH 条目, या उपयोग करने के लिए सर्वर का उपयोग कर सकते हैं`localhost`练习语法。

### 提示(सूझाव)

**练习 1。**पूर्व प्रयोग`tmux new -s practice`启动会话,按前键 `Ctrl+B`पुनः`"`和 `%`切分窗格,并用 `Ctrl+B`अतिरिक्त दिशाएँ खिड़की में बदलती हैं।`Ctrl+B`后按 `d`अलग से, काम करते हैं`tmux ls`, पुनः उपयोग `tmux attach -t practice`पुनःसंपादन; तीन प्रक्रियाएँ वर्तमान में भी चल रही हैं।

**练习 2。**`code/shell_aliases.sh`सामग्री जोड़ा गया`~/.zshrc`या `~/.bashrc`末尾, फिर इस फ़ाइल को निष्पादित करने के लिए `source`                                                                                                                                                                                                                                                              `alias`या `type <name>`, खोल की पुष्टि 已识别它──

**练习 3。**अग्र运行 `tail -5 fake_train.log`查看日志行格式──随后用 `grep loss`过,并用 `awk '{print $NF}'` केवल अंतिम पंक्ति को प्रिंट करें; आउटपुट 100 ̊ के रूप में होना चाहिए।

**练习 4。** 将本课的`Host gpu`配置块复制到 `~/.ssh/config`, `HostName`和 `User`改为你的服务器地址(或 `localhost`आपके उपयोगकर्ता नाम)。运行 `ssh -G gpu` छपाई SSH  उपयोग करने के लिए पूरी तरह से विन्यास; यदि आप एक पहुँच योग्य और विश्वास है कि आप की कुंजी के SSH  सर्वर, चलाने के लिए उपलब्ध `ssh gpu`验证连通──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 命令解释器（Shell） | “终端” | 解释命令的程序，例如 bash、zsh、fish |
| tmux | “终端复用器（Terminal Multiplexer）” | 让你在一个窗口内运行多个终端会话，并支持分离和重新附加的程序 |
| 管道（Pipe） | “那根竖线” | 将一个命令的输出作为另一个命令输入的 `\|` 运算符 |
| 进程标识符（Process ID，PID） | “进程 ID” | 分配给每个运行进程的唯一编号，用于监控或终止该进程 |
| nohup | “不挂断（No Hangup）” | 让命令不受挂断信号影响，因此关闭终端不会终止它 |
| 安全外壳协议（Secure Shell，SSH） | “连接服务器” | 在远程机器上运行命令的加密协议 |
