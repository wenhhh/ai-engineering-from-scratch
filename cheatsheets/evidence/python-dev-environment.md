# Evidence: cheatsheets/python-dev-environment.md

缩写: P0 = phases/00-setup-and-tooling. D1 = P0/01-dev-environment/docs/en.md, V = P0/01-dev-environment/code/verify.py, D6 = P0/06-python-environments/docs/en.md, E = P0/06-python-environments/code/env_setup.sh, D8 = P0/08-editor-setup/docs/en.md, S = P0/08-editor-setup/code/vscode/settings.json, D13 = P0/13-python-for-ai-engineering/docs/en.md.

## 四层工具栈架构 (architecture, 4 nodes, 3 edges)
- 1. 系统底座：OS、shell、git、编辑器、GPU 驱动: D1:31
- 2. 包管理器：uv、pnpm、cargo、juliaup: D1:30
- 3. 语言运行时：Python 3.11+、Node 20+、Rust、Julia: D1:29
- 4. AI/ML 库：PyTorch、JAX、transformers: D1:29
- 依赖连线：自底向上安装，上层依赖下层: D1:34

## 安装基础工具链 (command-table, 7)
- `xcode-select --install`: D1:47-48
- apt 安装 build-essential git curl wget unzip: D1:51-52
- `wsl --install -d Ubuntu-24.04` 启用 WSL2: D1:54-55
- uv 安装脚本: D1:63
- `uv python install 3.12`: D1:65
- `fnm install 22` 与 `fnm use 22` 用于 TypeScript 课程: D1:87, 91-92
- `npm install -g pnpm`: D1:94

## 创建项目虚拟环境 (task-table, 8)
- 推荐 uv venv 与 `source .venv/bin/activate`: D6:54, 64-65
- `uv init my-ai-project` 与 `uv add torch numpy matplotlib`: D6:74-79
- `python3 -m venv .venv`: D6:87
- Windows 激活脚本 `.venv\Scripts\activate`: D6:89
- `conda create -n myproject python=3.12` 与 `conda activate myproject`: D6:109-110
- `uv pip install -e ".[torch,llm]"`: D6:165
- `uv pip compile pyproject.toml -o requirements.lock`: D6:177
- `uv pip install -r requirements.lock`: D6:178

## 带可选分组的 pyproject.toml (annotated-code, 13 lines)
- [project] name、version、requires-python ">=3.11"、dependencies: D6:144-153
- 可选依赖组 torch 与 llm: D6:155-157
- 注释中标注各可选组安装命令: D6:163-164

## 校验学习路线环境 (command-table, 7)
- `--route beginner` 默认检查 python 与 git: V:172-175, 227-230
- ml-foundations 额外要求 numpy: V:178-180
- agent-skills 要求 python、git、node、npx: V:202-204
- llm-engineering、agents、mcp、certification 要求 python 与 git: V:184-186, 190-192, 196-198, 212-214
- `--show-later` 一并检查后续可选工具: V:232-236, D1:183-185
- PASS、FAIL、LATER 状态及未就绪返回退出码 1: V:243-248, 290-291
- env_setup.sh 在仓库根目录建 `.venv` 并校验: D6:250-253, E:6, 18-19

## 安装 PyTorch 并检查 GPU (annotated-code, 6 lines)
- `nvidia-smi` 查看驱动 CUDA 版本: D6:238
- cu124 安装命令: D1:138
- macOS 安装带 MPS 的标准版: D1:141-144
- `torch.version.cuda` 显示 PyTorch CUDA 版本: D6:239
- `torch.__version__` 验证安装成功: D1:228
- `which python` 必须显示 .venv/bin/python: D6:197

## VS Code 推荐设置 (defaults, 8)
- typeCheckingMode "basic" 提前发现参数类型错误: S:2, D8:104
- formatOnSave true 启用 Black: S:9, D8:105
- black-formatter.args 行宽 88: S:15, D8:106
- rulers [88, 120] 标示长文档字符串: S:19, D8:106
- notebook.output.scrolling true: S:40, D8:107
- files.autoSave "afterDelay" 与 files.autoSaveDelay 1000: S:27-28
- terminal.integrated.scrollback 10000: S:44
- ruff.lint.run "onSave": S:17

## 故障排查 (troubleshooting, 8)
- 忘记激活虚拟环境导致包缺失: D6:213-218
- 全局安装导致 `which python` 指向 /usr/bin/python: D6:185-198
- pip 混入 conda 需先装 conda 再装 pip: D6:115, 201-211
- CUDA 不匹配要求 PyTorch CUDA <= 驱动 CUDA: D6:235-242
- Mac 上 `--index-url .../cuXXX` 失败应装标准版: D1:141
- fnm 缺 unzip 报错执行 `sudo apt install -y unzip`: D1:99
- Rosetta 2 下 `arch` 打印 i386 需用 `arch -arm64 brew install fnm`: D1:101-104
- macOS 找不到 `code` 需执行 Install 'code' command in PATH: D8:54

## 隐蔽的 Python 常见陷阱 (annotated-code, 10 lines)
- `independent = list(weights)` 避免引用共享: D13:112, 55
- 列表推导式网格对比 `[[0] * 3] * 2`: D13:116-122, 132
- 使用 `bucket=None` 默认值而非 `bucket=[]`: D13:250-259, 273
- `field(default_factory=lambda: [64, 32])`: D13:293, 316
- `random.Random(seed).shuffle(order)` 私有生成器: D13:694, 715
- `zip(a, b, strict=True)` 长度不匹配抛 ValueError: D13:768, 810
- 每轮重新调用 `batches()`: D13:744-746, 759
- `raise ValueError(...) from None`: D13:448, 467
- main 守卫让测试安全导入 main.py: D13:495, 507

## 常见问题 (qa, 5)
- 全程单一环境不可行，需分阶段独立环境: D6:117-121
- 共享集群或无系统 CUDA 时用 conda: D6:98-102
- 不提交 .venv，写入 .gitignore，提交 pyproject.toml 与锁文件: D6:227-233
- Mac 无 CUDA 属正常，使用 MPS 后端: D1:141
- (3, 2) 与 (3,) 尾维不等需用 keepdims=True: D13:1008-1010

## 实用提示 (tips, 5)
- 从仓库根目录运行命令: D1:161-162
- 先修复第一行失败检查: D1:226
- 后续工具按课程需要再装: D1:201-202
- CSV 读写传 encoding="utf-8" 与 newline="": D13:511, 555
- 先划分再标准化，仅在训练集拟合: D13:717, 814

## 编辑器与 SSH 常用命令 (command-table, 6)
- `code --install-extension <id>`: D8:61, 206
- `code --list-extensions`: D8:206
- `ssh-keygen -t ed25519 -C ...`: D8:149
- `ssh-copy-id user@your-gpu-box-ip`: D8:150
- Remote-SSH: Connect to Host: D8:137, 142
- 分屏终端运行 `watch -n 1 nvidia-smi`: D8:133
