# 字thon环境

> 根据地狱的依赖,依赖地狱确实存在.

**Type:** Build
**Languages:** Shell
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 学习目标 (学习目标)

- 使用 `uv`,我知道.`venv`或`conda`创建隔离的虚拟环境
- 编写包含可选依赖组的`pyproject.toml`为了保证可复现性 (可复制性)
- 诊断并修复常见问题:全局安装、混用管/conda、CUDA 版本不匹配
- 基于冲突项目实施的阶段划分环境策略

## 问题问题问题

你为一个微调 (细调) 项目安装了 PyTorch 2.4 周下周,另一个项目因为锁定了CUDA 构建版本而需要 PyTorch 2.1 全局升级将破坏第一个项目;降级将破坏第二个项目.

这就是依赖地狱的情况.

- 鱼、JAX 和光流 各自附带自己的CUDA 绑定(绑定)
- 模型库会锁定特定框架版本
- 全局`pip install`会覆盖先前安装的内容
-  CUDA 11.8 构建与 CUDA 12.x 驱动无法配合使用,反之亦然

解决方法:每个项目使用独立隔离的环境,拥有自己的套装.

## 概念:概念

```mermaid
graph TD
    subgraph without["不使用虚拟环境（Virtual Environment）"]
        SP[系统 Python] --> T24["torch 2.4.0 (CUDA 12.4)\n项目 A 需要此版本"]
        SP --> T21["torch 2.1.0 (CUDA 11.8)\n项目 B 需要此版本"]
        SP --> CONFLICT["冲突：只能存在\n一个 torch 版本"]
    end

    subgraph with["使用虚拟环境"]
        PA["项目 A (.venv/)"] --> PA1["torch 2.4.0 (CUDA 12.4)"]
        PA --> PA2["transformers 4.44"]
        PB["项目 B (.venv/)"] --> PB1["torch 2.1.0 (CUDA 11.8)"]
        PB --> PB2["diffusers 0.28"]
    end
```

```figure
s0-env-isolation
```

## 动手实现(建立它)

### 方案 1:uv venv,推(选择 1:uv venv (建议))

`uv`是最快的Python包管理器 (Paket Manager),比Pip快10100倍. 它将虚拟环境,Python版本和依赖解析 (Dependency Resolution) 集成在一个工具中管理.

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh

uv python install 3.12

cd your-project
uv venv
source .venv/bin/activate
```

装包:

```bash
uv pip install torch numpy
```

一步创建带有`pyproject.toml`的项目:

```bash
uv init my-ai-project
cd my-ai-project
uv add torch numpy matplotlib
```

### 方案 2:内置工具

如果无法安装`uv`通过 Python 进行`venv`其他:

```bash
python3 -m venv .venv
source .venv/bin/activate  # Linux/macOS
.venv\Scripts\activate     # Windows

pip install torch numpy
```

比它`uv`慢,但只要安装Python就能使用.

### 方案3:conda,按需使用:选择3:conda (当你需要它)

基于以下情况,可使用它:

- 需要特定版本的 CUDA 工具包,但不想在系统范围内安装
- 使用共享集群,无法安装系统包
- 某库的安装说明要求使用公寓

```bash
# Install miniconda (not the full Anaconda)
curl -LsSf https://repo.anaconda.com/miniconda/Miniconda3-latest-Linux-x86_64.sh -o miniconda.sh
bash miniconda.sh -b

conda create -n myproject python=3.12
conda activate myproject

conda install pytorch torchvision torchaudio pytorch-cuda=12.4 -c pytorch -c nvidia
```

记住一条规则:如果使用户外管理某个环境,就用户外管理该环境中的所有包装.`pip install`造成难以排斥的依赖冲突.

### 本课程:按阶段管理环境(对于本课程:每阶段战略)

你可以为整个课程创造一个环境,但不要这样做.

策略如下:

```text
ai-engineering-from-scratch/
├── .venv/                    <-- 阶段 0–3 共用的轻量环境
├── phases/
│   ├── 04-neural-networks/
│   │   └── .venv/            <-- PyTorch 环境
│   ├── 05-cnns/
│   │   └── .venv/            <-- 同一个 PyTorch 环境（符号链接或共享）
│   ├── 08-transformers/
│   │   └── .venv/            <-- 可能需要不同的 Transformer 版本
│   └── 11-llm-apis/
│       └── .venv/            <-- API SDK，无需 torch
```

`code/env_setup.sh`中文书本会创建本课程的基础环境.

## 基础 (pyproject.toml基础)

每个Python项目都应该有一个`pyproject.toml`换一个文件`setup.py`,我知道.`setup.cfg`和 `requirements.txt`,我知道.

```toml
[project]
name = "ai-engineering-from-scratch"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = [
    "numpy>=1.26",
    "matplotlib>=3.8",
    "jupyter>=1.0",
    "scikit-learn>=1.4",
]

[project.optional-dependencies]
torch = ["torch>=2.3", "torchvision>=0.18"]
llm = ["anthropic>=0.39", "openai>=1.50"]
```

然后安装:

```bash
uv pip install -e ".[torch]"    # base + PyTorch
uv pip install -e ".[llm]"     # base + LLM SDKs
uv pip install -e ".[torch,llm]" # everything
```

## 锁文件 (锁文件)

锁文件将每个依赖 (包括传递依赖) 锁定到确切版本,以保证可复现性:任何通过锁文件安装,都会得到完全相同的包.

```bash
# uv generates uv.lock automatically when using uv add
uv add numpy

# pip-tools approach
uv pip compile pyproject.toml -o requirements.lock
uv pip install -r requirements.lock
```

通过锁文件安装,可以得到相同的版本.

## 常见错误 (常见错误)

### 1. 全局安装 (全球安装)

```bash
pip install torch  # BAD: installs to system Python

source .venv/bin/activate
pip install torch  # GOOD: installs to virtual environment
```

检查包安装到哪里:

```bash
which python       # should show .venv/bin/python, not /usr/bin/python
which pip           # should show .venv/bin/pip
```

### 2. 混用管 和 conda(混合管和 conda)

```bash
conda create -n myenv python=3.12
conda activate myenv
conda install pytorch -c pytorch
pip install some-other-package   # BAD: can break conda's dependency tracking
conda install some-other-package # GOOD: let conda manage everything
```

如果必须在房间里使用管,首先安装所有房间,最后再安装管.

### 3. 忘记激活环境(忘记激活)

```bash
python train.py           # uses system Python, missing packages
source .venv/bin/activate
python train.py           # uses project Python, packages found
```

 shell 提示符应显示环境名称:

```text
(.venv) $ python train.py
```

### 4. 将.venv 提交到 git(承诺.venv到 git)

```bash
echo ".venv/" >> .gitignore
```

虚拟环境大小通常为200MB2GB. 它们只适用于本机,不能直接移植到其他机器.`pyproject.toml`封锁文件

### 5. 版本不匹配 (CUDA版本不匹配)

```bash
nvidia-smi                # shows driver CUDA version (e.g., 12.4)
python -c "import torch; print(torch.version.cuda)"  # shows PyTorch CUDA version

# These must be compatible.
# PyTorch CUDA version must be <= driver CUDA version.
```

## 实际应用 (使用它)

运行配置脚本,创建课程环境:

```bash
bash phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh
```

这将在仓库根目录创建.`.venv`核实核心依赖

## 练习(练习)

1. 运行`env_setup.sh`确认所有检查通过
2. 创建第二个虚拟环境,在其中安装不同的版本的 numpy,确认两个环境相互分离
3. 为了同时需要PyTorch和人类SDK的项目编写`pyproject.toml`
4. 故意全局安装一个包,观察它的安装位置,然后卸载

### 提示(提示)

**练习 1。**从仓库根目录运行`bash phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh`△逐行阅读输出;如果检查项目失败,修复那项后重新运行脚本,直到全部检查通过.

**练习 2。**在新文件中使用`uv venv`创建第二个环境,激活它,并指定版本号安装比旧版本的 numpy(例如 `numpy==1.26.4`:在两个环境中分别运行`python -c "import numpy; print(numpy.__version__)"`输出的两种版本必须不同.

**练习 3。**以pyproject.toml 基础中的例子为起点,在`dependencies`下列出`torch`和 `anthropic`在新环境中运行`uv pip install -e .`或`uv sync`文件是正确的配置.

**练习 4。**退出所有虚拟环境,运行`pip install --user <small package>`然后执行`pip show <package>`查看`Location`一行. 接着使用.`pip uninstall <package>`卸载它,再运行一次`pip show`确认已被移除.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 虚拟环境（Virtual Environment） | “一个 venv” | 包含 Python 解释器和包的隔离目录，独立于系统 Python |
| 锁文件（Lockfile） | “锁定的依赖” | 列出所有包及其确切版本的文件，保证不同机器安装结果一致 |
| pyproject.toml | “新版 setup.py” | 标准 Python 项目配置文件，替代 setup.py/setup.cfg/requirements.txt |
| 传递依赖（Transitive Dependency） | “依赖的依赖” | 包 B 依赖 C；如果安装的 A 依赖 B，那么 C 就是 A 的传递依赖 |
| CUDA 版本不匹配（CUDA Mismatch） | “我的 GPU 不工作了” | 编译 PyTorch 所用的 CUDA 版本与 GPU 驱动支持的版本不同 |
