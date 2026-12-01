# Evidence: cheatsheets/git-shell-linux.md

缩写: P0 = phases/00-setup-and-tooling. G = P0/02-git-and-collaboration/docs/en.md, T = P0/10-terminal-and-shell/docs/en.md, A = P0/10-terminal-and-shell/code/shell_aliases.sh, L = P0/11-linux-for-ai/docs/en.md.

## Git 工作区流转模型 (architecture, 4 nodes, 5 edges)
- 工作区: G:27
- 暂存区: G:28
- 本地仓库: G:29
- 远程仓库: G:30
- git add、git commit、git push、git fetch、git pull: G:31-35
- 远程仓库即你的个人 Fork: G:78

## Git 常用任务 (task-table, 8)
- git config --global user.name: G:52
- git add file.py 与 git commit -m: G:60-61
- git push origin main: G:62
- git checkout -b experiment/new-optimizer: G:68
- git checkout main 与 git merge experiment/new-optimizer: G:72-73
- git checkout -b my-progress 与 git push -u origin my-progress: G:84, 111
- git log --oneline -- phases/00-setup-and-tooling: G:115
- git show --stat <hash>: G:115

## 管道与重定向 (command-table, 7)
- `>` 覆盖写入 stdout: T:104
- `>>` 追加写入 stdout: T:105
- `2>` stderr 写入文件: T:106
- `2>&1` stderr 合并至 stdout: T:107
- `|` 将 stdout 作为 stdin: T:108
- python train.py > train_full.log 2>&1: T:97
- python train.py 2>&1 | tee train.log: T:292

## 过滤训练日志 (annotated-code, 7 lines)
- 统计 loss 行数: T:82
- awk '{print $NF}' > losses.txt: T:85
- tail -f 配合 --line-buffered "ERROR": T:88
- sort -t= -k2 -n -r: T:91
- 对比两份日志的 diff: T:295
- 统计 Python 文件总行数: T:307
- env | grep -i cuda: T:314

## tmux 会话管理 (task-table, 8)
- tmux new -s training: T:156
- Ctrl+B 再按 " 水平分屏: T:159, L:245
- Ctrl+B 再按 % 垂直分屏: T:162, L:244
- Ctrl+B 再按方向键: T:165, L:246
- Ctrl+B 再按 d 脱离并保持后台运行: T:168, L:238
- tmux attach -t training: T:171
- tmux ls: T:174
- tmux kill-session -t training: T:177

## Linux 文件、权限与软件包 (command-table, 8)
- mkdir -p a/b/c: L:59
- rm -rf my-dir/ 不可撤销: L:68, 71
- find . -name "*.ckpt" -size +1G: L:91
- grep -r "learning_rate" .: L:87
- chmod +x train.sh: L:109
- chmod 755 deploy.sh: L:110
- 新 GPU 服务器 apt 安装命令: L:132-143
- systemctl status、start、stop、restart、enable: L:173-177

## 远程 GPU 服务器操作 (annotated-code, 8 lines)
- ssh -i ~/.ssh/my_gpu_key: T:234
- scp 上传与下载: T:237, 240
- rsync -avz --progress 仅传变化字节: L:225, 229
- ssh -L 8888:localhost:8888 映射本地 8888: T:246-247
- ~/.ssh/config 中的 Host gpu、HostName、User、IdentityFile: T:250-254
- ssh -G gpu 打印生效配置: T:347
- ssh gpu: T:257

## 故障排查 (troubleshooting, 8)
- Permission denied，用 chmod +x 或 sudo: L:116
- 合上笔记本断开任务，改用 tmux: L:233
- macOS sed 需在 -i 后加空字符串: L:278
- Windows \r\n 破坏 bash 脚本，用 dos2unix: L:280
- 区分大小写文件系统，Model.py 与 model.py: L:279
- 无 pbcopy / pbpaste 时用 cat 或 less: L:274-275
- WSL2 中使用 CUDA 需在 Windows 装驱动: L:265
- 模型与数据集占满磁盘，用 du -sh * 并清缓存: L:182, 188, 196-203

## 课程实用别名 (concepts, 7)
- source shell_aliases.sh: T:265
- gpu、gpumem、gpuprocs: A:9, 11, 12
- ae、uvvenv: A:30, 33
- watchloss、taillog: A:37, 41-44
- 带 nvidia-smi 与 htop 窗格的 trainenv: A:65-73
- syncto、syncfrom: A:78-100
- bigmodels、memhogs: A:50, 137-139

## 常见问题 (qa, 5)
- &、nohup 与 tmux 保活与重连对比表: T:134-142
- 大文件优先用 rsync 而非 scp: L:224, 229
- 仅维护者可推主库，Fork 为个人 origin: G:78
- 无需 rebase、cherry-pick 或 submodules: G:101
- 仅在需要时用 sudo: L:156

## 实用技巧 (tips, 5)
- 将 .pt、.pth、.safetensors 加入 .gitignore: G:106, 113
- 先执行 sudo apt update: L:123
- 超过几分钟的任务用 tmux: T:142
- 执行 rm -rf 前核对路径: L:71
- macOS 用 ~/.zshrc，Linux 用 ~/.bashrc: L:276

## 运行、监控与磁盘清理 (command-table, 8)
- watch -n1 nvidia-smi: T:213
- nvidia-smi --query-compute-apps: T:216
- htop F6、F5、F9、/: T:220-223
- nohup python train.py > train.log 2>&1 & 关闭终端保活: T:119, 139
- df -h: L:185
- du -sh ~/.cache（pip 与 huggingface）: L:189
- du -h --max-depth=1 找最大占用目录: L:193
- pip cache purge 与 sudo apt clean: L:200, 203
