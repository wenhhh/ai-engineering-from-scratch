# 开发环境 (Dev环境)

> 工具会塑造你的思考方式.

**Type:** Build
**Languages:** Python, Node.js, Rust
**Prerequisites:** 无
**Time:** ~45 分钟

## 学习目标 (学习目标)

- 从零配置 Python 3.11+、Node.js 20+ 和 Rust 工具链(工具链)
- 配置虚拟环境 (虚拟环境) 和包管理器 (包管理器) 实现可复现构建
- 验证能否通过CUDA/MPS使用图形处理器 (图形处理器),并运行一次张量 (张量) 测试运算
- 了解系统,包运行时,运行时间,AI 库 这四层技术

## 问题问题问题

你即将使用Python,TypeScript,Rust 和 Julia,在500多节中学习AI工程,如果环境有问题,每课都会变得与工具相比,而不是学习知识.

很多人跳过环境配置,然后花了几个小时查找导入错误,版本冲突和CUDA驱动缺失.

## 概念:概念

工程环境分为四层:

```mermaid
graph TD
    A["4. AI/机器学习（ML）库\nPyTorch、JAX、transformers 等"] --> B["3. 语言运行时\nPython 3.11+、Node 20+、Rust、Julia"]
    B --> C["2. 包管理器\nuv、pnpm、cargo、juliaup"]
    C --> D["1. 系统基础\n操作系统、shell、git、编辑器、GPU 驱动"]
```

我们自从安装,每个层都依赖于下层.

```figure
s0-env-stack
```

## 动手实现(建立它)

### 第1步:系统基础 (第一步:系统基础)

检查系统并安装基础工具.

```bash
# macOS
xcode-select --install
brew install git curl wget

# Ubuntu/Debian
sudo apt update && sudo apt install -y build-essential git curl wget unzip

# Windows (use WSL2)
wsl --install -d Ubuntu-24.04
```

### 第2步:用 uv 配置Python(步骤2:Python与 uv)

我们使用`uv`它们比快10100倍,并能自动管理虚拟环境.

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh

uv python install 3.12

uv venv
source .venv/bin/activate  # or .venv\Scripts\activate on Windows

uv pip install numpy matplotlib jupyter
```

验证:

```python
import sys
print(f"Python {sys.version}")

import numpy as np
print(f"NumPy {np.__version__}")
a = np.array([1, 2, 3])
print(f"Vector: {a}, dot product with itself: {np.dot(a, a)}")
```

### 第3步:配置 Node.js 与 pnpm(步骤3: Node.js 与 pnpm)

基于TypeScript 课程,包括智能体 (智能体) 模型上下文协议 (模型文本协议,MCP) 服务器和Web应用.

```bash
curl -fsSL https://fnm.vercel.app/install | bash
fnm install 22
fnm use 22

npm install -g pnpm

node -e "console.log('Node', process.version)"
```

首先检查`unzip`缺少依赖时,会提示`Not installing fnm due to missing dependencies.`并退出. 它在Linux上解压ZIP文件,在macOS上通过家庭安装.macOS自带.`unzip`通过步骤 1 的适合命令安装它`sudo apt install -y unzip`

**macOS / Apple Silicon（M1/M2/M3/M4）：**如果安装程序因`Error: Cannot install under Rosetta 2 in ARM default prefix (/opt/homebrew)`停止,说明终端运行在罗塞塔2下`arch`输出`i386`),而 Homebrew 是原生的 arm64 版本.`fnm install 22`开始重新运行上述命令:

```bash
arch -arm64 brew install fnm
echo 'eval "$(fnm env --use-on-cd)"' >> ~/.zshrc
source ~/.zshrc
```

### 第4步: (第4步:)

用于高性能要求的课程,例如推理 (推理) 和系统开发.

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

rustc --version
cargo --version
```

### 第5步:朱莉亚可选(第5步:朱莉亚 (可选))

通过数学运算密集的课程,发挥朱莉亚的优势.

```bash
curl -fsSL https://install.julialang.org | sh

julia -e 'println("Julia ", VERSION)'
```

### 第6步:配置GPU (如果有)

**NVIDIA (Linux / Windows):**

```bash
nvidia-smi

# Install PyTorch with CUDA
uv pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124
```

**macOS / Apple Silicon（M1/M2/M3/M4）：**马克不支持CUDA,这是正常的情况,不是故障.**不要**传入`--index-url .../cuXXX`(这些轮子仅适用于Linux/Windows,因此会安装失败) ――安装普通版本,其中包含果的MPS(金属)GPU 后端(后端):

```bash
uv pip install torch torchvision torchaudio
```

验证(适用于所有平台):

```python
import torch
print(f"CUDA available: {torch.cuda.is_available()}")           # False on macOS — expected
print(f"MPS available:  {torch.backends.mps.is_available()}")   # True on Apple Silicon
if torch.cuda.is_available():
    print(f"GPU: {torch.cuda.get_device_name(0)}")
```

没有GPU也没关系. 大多数课程可在中央处理器 (中央处理器,CPU) 上运行.

### 第7步:验证要开始的学习路线(第7步:验证你想开始的路线)

本课程所有命令都应运行在仓库根目录中,也就是包含
`README.md`和 `phases/`的目录──预检(前) 仅检查
开始选择路线需要的项目.默认跳过后续才会使用的工具,让新学员看到
没有一个明确的结论,而是一个满屏警告.

开始完整的初学者学习序列:

```bash
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route beginner
```

也可以检查你想学习的路线:

```bash
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route ml-foundations
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route llm-engineering
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route agents
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route mcp
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route agent-skills
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route certification
```

如果希望同一次预检也检查可选工具
及后续课程使用的依赖,请添加`--show-later`◎后续工具缺失不会阻止
你开始选择路线.

每次失败的必需检查都会提供检查的路径或输入错误,以及
具体修复命令──智能体技能(代理技能) 和认证路线还会显示
需要手动执行的宿主检查,因为Python脚本无法证明AI已经完成了.
发现某种技能,也无法证明所选技能作用域可写.

学生路线预检通过后,将印出第一节可运行课程的确切命令:

```text
Ready to start Beginner course.
Next: python3 phases/01-math-foundations/01-linear-algebra-intuition/code/vectors.py
```

## 实际应用 (使用它)

你的环境已经准备好了,我们可以开始检查的路线.
课程需要重新安装,不必为了配备整套技术而耽误第一课.
整个课程将使用以下工具:

| 语言 | 使用阶段 | 包管理器 |
|----------|---------|-----------------|
| Python | 阶段 1–12（机器学习（Machine Learning，ML）、深度学习（Deep Learning，DL）、自然语言处理（Natural Language Processing，NLP）、视觉、音频、大语言模型（Large Language Model，LLM）） | uv |
| TypeScript | 阶段 13–17（工具、智能体、智能体群（Swarm）、基础设施） | pnpm |
| Rust | 阶段 12、15–17（对性能要求高的系统） | cargo |
| Julia | 阶段 1（数学基础） | Pkg |

## 交付成果(发送它)

任何人都可以使用它来检查自己的环境配置.

`outputs/prompt-env-check.md`提供一个提示词,用于帮助AI 助手诊断环境问题.

## 练习(练习)

1. 运行验证脚本并修复所有失败项
2. 为本课程创建Python 虚拟环境并安装PyTorch
3. 用四种语言编写"好世界"程序,并逐步运行

### 提示(提示)

**练习 1。**从仓库根目录运行`python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route beginner`首先修复第一行失败检查,再去处理下一行.

**练习 2。**在仓库根目录中使用`uv venv`创建虚拟环境,激活它,再按照第6步对应你的硬件的命令安装PyTorch──在环境中运行`python -c "import torch; print(torch.__version__)"`印发本号说明安装成功

**练习 3。**使用概念 (概念) 技术里四个运行时:Python、基于 Node.js 的TypeScript、Rust 和 Julia──各自写一个小文件并分别使用`python3`,我知道.`npx tsx`(Node.js 无法直接运行`.ts`文件)`cargo run`或`rustc`及`julia`执行. 每次运行都必须印出你的消息,并退出码.
