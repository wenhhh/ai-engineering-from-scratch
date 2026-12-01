---
id: python-dev-environment
title: AI 开发用 Python 环境配置
code: PD
subtitle: 安装 uv、为每个项目创建独立虚拟环境、使用锁文件固定依赖、校验环境并配置 VS Code 与避坑。
hue: 210
sources: phases/00-setup-and-tooling/01-dev-environment, phases/00-setup-and-tooling/06-python-environments, phases/00-setup-and-tooling/08-editor-setup, phases/00-setup-and-tooling/13-python-for-ai-engineering
source_hash: 864cbe529bd7f6a2
---

## 四层工具栈架构
type: architecture
from: phases/00-setup-and-tooling/01-dev-environment/docs/en.md

```arch
node | sys | 1,1 | 1. 系统底座 | OS, shell, git, GPU 驱动 | process
node | pkg | 2,1 | 2. 包管理器 | uv, pnpm, cargo, juliaup | store
node | run | 3,1 | 3. 语言运行时 | Python 3.11+, Node 20+, Rust, Julia | process
node | lib | 4,1 | 4. AI/ML 库 | PyTorch, JAX, transformers | model
edge | sys | pkg | 先安装
edge | pkg | run |
edge | run | lib |
```

## 安装基础工具链
type: command-table
from: phases/00-setup-and-tooling/01-dev-environment/docs/en.md
span: 2

| 命令 | 作用 |
|---|---|
| `xcode-select --install` | 安装 macOS 编译工具与 git |
| `sudo apt install -y build-essential git curl wget unzip` | 安装 Ubuntu 或 Debian 基础工具 |
| `wsl --install -d Ubuntu-24.04` | Windows 系统：使用 WSL2 子系统 |
| `curl -LsSf https://astral.sh/uv/install.sh \| sh` | 安装高速 Python 包管理器 uv |
| `uv python install 3.12` | 安装 Python 3.12 运行时 |
| `fnm install 22` then `fnm use 22` | 为 TypeScript 课程安装 Node.js 22 |
| `npm install -g pnpm` | 全局安装 pnpm 包管理器 |

## 创建项目虚拟环境
type: task-table
from: phases/00-setup-and-tooling/06-python-environments/docs/en.md
span: 2

| 任务 | 代码 |
|---|---|
| 使用 uv 创建环境（推荐） | `uv venv` then `source .venv/bin/activate` |
| 用 pyproject.toml 初始化新项目 | `uv init my-ai-project` then `uv add torch numpy matplotlib` |
| 使用内置 venv 模块 | `python3 -m venv .venv` |
| 在 Windows 上激活环境 | `.venv\Scripts\activate` |
| 创建 Conda 虚拟环境 | `conda create -n myproject python=3.12` then `conda activate myproject` |
| 安装可选依赖分组 | `uv pip install -e ".[torch,llm]"` |
| 生成精确依赖锁文件 | `uv pip compile pyproject.toml -o requirements.lock` |
| 从锁文件复现安装依赖 | `uv pip install -r requirements.lock` |

## 带可选分组的 pyproject.toml
type: annotated-code
lang: toml
from: phases/00-setup-and-tooling/06-python-environments/docs/en.md

```toml
[project]
name = "ai-engineering-from-scratch"
version = "0.1.0"
requires-python = ">=3.11"            # 课程最低 Python 版本要求
dependencies = [
    "numpy>=1.26",
    "matplotlib>=3.8",
    "jupyter>=1.0",
    "scikit-learn>=1.4",
]
[project.optional-dependencies]
torch = ["torch>=2.3", "torchvision>=0.18"]   # 运行 uv pip install -e ".[torch]"
llm = ["anthropic>=0.39", "openai>=1.50"]     # 运行 uv pip install -e ".[llm]"
```

## 校验学习路线环境
type: command-table
from: phases/00-setup-and-tooling/01-dev-environment/docs/en.md, phases/00-setup-and-tooling/01-dev-environment/code/verify.py, phases/00-setup-and-tooling/06-python-environments/docs/en.md, phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh

| 命令 | 作用 |
|---|---|
| `verify.py --route beginner` | 默认路线，检查 python 与 git |
| `--route ml-foundations` | 额外检查 numpy 是否就绪 |
| `--route agent-skills` | 检查 python、git、node 与 npx |
| `--route llm-engineering`, `agents`, `mcp`, `certification` | 检查 python 与 git |
| `--show-later` | 一并检查后续阶段与可选工具 |
| `[PASS]`, `[FAIL]`, `[LATER]` | 各探针状态，遇到 FAIL 时以退出码 1 结束 |
| `bash .../code/env_setup.sh` | 在仓库根目录创建 `.venv` 并执行校验 |

## 安装 PyTorch 并检查 GPU
type: annotated-code
lang: bash
from: phases/00-setup-and-tooling/01-dev-environment/docs/en.md, phases/00-setup-and-tooling/06-python-environments/docs/en.md

```bash
nvidia-smi                                    # 查看显卡驱动支持的 CUDA 版本
uv pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124
uv pip install torch torchvision torchaudio   # macOS：安装带 MPS 加速的标准版
python -c "import torch; print(torch.version.cuda)"   # 查看 PyTorch 编译的 CUDA 版本
python -c "import torch; print(torch.__version__)"    # 验证 PyTorch 安装成功
which python                                  # 必须指向 .venv/bin/python
```

## VS Code 推荐设置
type: defaults
from: phases/00-setup-and-tooling/08-editor-setup/docs/en.md, phases/00-setup-and-tooling/08-editor-setup/code/vscode/settings.json

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `python.analysis.typeCheckingMode` | `"basic"` | 运行前提前捕获参数类型错误 |
| `editor.formatOnSave` | `true` | 保存文件时自动运行 Black 格式化 |
| `black-formatter.args` | `["--line-length", "88"]` | Black 默认按 88 列换行 |
| `editor.rulers` | `[88, 120]` | 120 列标尺提示过长文档字符串 |
| `notebook.output.scrolling` | `true` | 折叠冗长的训练输出日志 |
| `files.autoSave` | `"afterDelay"` | `files.autoSaveDelay` 默认 1000 毫秒 |
| `terminal.integrated.scrollback` | 10000 | 集成终端保留的历史输出行数 |
| `ruff.lint.run` | `"onSave"` | 每次保存时自动运行 Ruff 代码检查 |

## 故障排查
type: troubleshooting
from: phases/00-setup-and-tooling/01-dev-environment/docs/en.md, phases/00-setup-and-tooling/06-python-environments/docs/en.md, phases/00-setup-and-tooling/08-editor-setup/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 运行时提示找不到已安装的包 | 未激活虚拟环境 | 执行 `source .venv/bin/activate` |
| `which python` 显示 `/usr/bin/python` | 安装到了全局环境 | 先激活虚拟环境再重新安装 |
| Conda 环境依赖损坏 | 在 conda 中混用了 `pip install` | 先装 conda 包，最后再装 pip 包 |
| 未能调用 GPU 加速 | PyTorch CUDA 高于系统驱动版本 | 确保 PyTorch CUDA <= 驱动 CUDA 版本 |
| Mac 上安装 Torch 失败 | 使用了 `--index-url .../cuXXX` 源 | 去掉 CUDA 索引地址直接装标准版 |
| `Not installing fnm due to missing dependencies.` | 系统缺少 `unzip` | 执行 `sudo apt install -y unzip` |
| `Cannot install under Rosetta 2` | 终端运行在 `i386` 模拟模式 | 使用 `arch -arm64 brew install fnm` |
| macOS 终端找不到 `code` 命令 | 未将命令安装到 PATH | 在面板执行 "Install 'code' command in PATH" |

## 隐蔽的 Python 常见陷阱
type: annotated-code
lang: python
from: phases/00-setup-and-tooling/13-python-for-ai-engineering/docs/en.md, phases/00-setup-and-tooling/13-python-for-ai-engineering/code/main.py

```python
independent = list(weights)                  # 直接赋值不会拷贝列表
grid = [[0] * 3 for _ in range(2)]           # 切勿写成 [[0] * 3] * 2
def add_good(item, bucket=None): ...         # 绝不使用可变默认值 bucket=[]
hidden: list[int] = field(default_factory=lambda: [64, 32])
random.Random(seed).shuffle(order)           # 使用独立局部随机生成器
sum(x * y for x, y in zip(a, b, strict=True))  # 长度不一致时抛出 ValueError
for epoch in range(2):
    sizes = [len(b) for b in batches(range(10), 4)]  # 每轮创建新生成器
raise ValueError(f"label must be an integer, got {text!r}") from None
if __name__ == "__main__":                   # 让测试可直接导入模块而不触发演示
```

## 常见问题
type: qa
from: phases/00-setup-and-tooling/06-python-environments/docs/en.md, phases/00-setup-and-tooling/13-python-for-ai-engineering/docs/en.md, phases/00-setup-and-tooling/01-dev-environment/docs/en.md

- **全套课程只建一个环境行吗？** 不行。不同阶段依赖版本冲突，应采用分阶段独立环境策略。
- **什么时候使用 Conda？** 需要独立管理 CUDA 工具链且无系统级安装，或在共享集群上。
- **要把 `.venv` 提交到 Git 吗？** 不要。将 `.venv/` 加入 `.gitignore`，仅提交 `pyproject.toml` 与锁文件。
- **Mac 上没有 CUDA 正常吗？** 正常。Mac 应使用 Apple 自带的 MPS GPU 后端。
- **为什么 `(3, 2)` 和 `(3,)` 广播会报错？** 末尾维度 2 与 3 不匹配，归约时加上 `keepdims=True`。

## 实用提示
type: tips
from: phases/00-setup-and-tooling/01-dev-environment/docs/en.md, phases/00-setup-and-tooling/06-python-environments/docs/en.md, phases/00-setup-and-tooling/13-python-for-ai-engineering/docs/en.md

- 务必从仓库根目录运行所有课程命令。
- 先解决预检输出中第一行报错，再看后面的检查项。
- 后续工具等到具体课程要求时再按需安装。
- 打开文本文件统一传入 `encoding="utf-8"`，打开 CSV 文件传入 `newline=""`。
- 务必先划分数据集再做标准化，统计量只在训练集上拟合。

## 编辑器与 SSH 常用命令
type: command-table
from: phases/00-setup-and-tooling/08-editor-setup/docs/en.md

| 命令 | 作用 |
|---|---|
| `code --install-extension <id>` | 按扩展 ID 安装 VS Code 插件 |
| `code --list-extensions` | 列出所有已安装的扩展 ID |
| `ssh-keygen -t ed25519 -C "<email>"` | 生成 Ed25519 SSH 密钥对 |
| `ssh-copy-id user@your-gpu-box-ip` | 配置 GPU 服务器免密登录 |
| `Remote-SSH: Connect to Host` | 像本地目录一样打开远程 GPU 工作区 |
| `watch -n 1 nvidia-smi` | 在分屏终端中每秒刷新 GPU 状态 |
