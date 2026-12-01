# Python 环境(Environments Python)

> É um problema que não se pode resolver.

**Type:** Build
**Languages:** Shell
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## Objectivos de aprendizagem)

- Utilização `uv`- Não.`venv`Ou `conda`创建隔离的虚拟环境
- 编写包含可选依赖组的 `pyproject.toml`,并生成锁文件 (Lockfile) para garantir a reprodução
- 诊断并修复常见问题: 全局安装、混用 pip/conda、CUDA 版本不匹配
- Estratégias ambientais de execução por fases, dependentes dos conflitos

## 问题(O problema)

Você instalou PyTorch 2.4 para um projeto de micro-ajuste, outro projeto, porque bloqueou a versão de construção da CUDA, e precisa de PyTorch 2.1.

É a mesma situação que ocorre frequentemente no trabalho de aprendizagem artificial (AI/machine learning, ML), por razões que incluem:

- PyTorch、JAX 和 TensorFlow cada um de nós acompanhado com seu próprio CUDA 绑定(Binding)
- 模型库会锁定特定框架版本 (em inglês)
- - Não .`pip install`会覆盖先前安装的内容 会覆盖先前安装的内容 会覆盖先前安装的内容 会覆盖先前安装的内容 会覆盖先前安装的内容 会覆盖先前安装的内容 会覆盖先前安装的内容 会覆盖先前安装的内容 会覆盖先前安装的内容 会覆盖先安装的内容 会覆盖先安装的内容 会覆盖先安装的内容 会覆盖先安装的内容 会覆盖先安装的内容 会覆盖先安装的内容 会覆盖先安装的内容 会覆盖先安装的内容 会覆覆盖先安装的内容 会覆覆盖先安装的内容 会覆覆覆覆覆覆覆覆覆覆覆覆覆覆覆的内容 会覆覆覆覆覆覆覆覆覆覆的内容 会覆覆覆覆覆覆的内容 会覆覆覆的内容 会覆覆的内容 会覆覆覆的内容
- CUDA 11.8 Construir com CUDA 12.x Driver incapacidade de compatibilidade

解決方法: Cada projeto utiliza um ambiente independente, possui um conjunto próprio.

## 概念(O conceito)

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

## 动手实现(Construir)

### 方案 1:uv venv,推(Option 1: uv venv (Recomendado))

`uv`É a mais rápida Python 包管理器 (Paket Manager), em comparação com pip 快 10100 倍── vai ser um ambiente virtual, Python 版本和依赖解析 (Reseolução de dependência) integrado em um instrumento de gestão──

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh

uv python install 3.12

cd your-project
uv venv
source .venv/bin/activate
```

- Não.

```bash
uv pip install torch numpy
```

Um passo de criação`pyproject.toml`Projecto:

```bash
uv init my-ai-project
cd my-ai-project
uv add torch numpy matplotlib
```

### 方案 2:venv,内置工具(Option 2: venv (Inbuilt-in))

Se não puder instalar`uv`, pode usar Python auto `venv`- Não .

```bash
python3 -m venv .venv
source .venv/bin/activate  # Linux/macOS
.venv\Scripts\activate     # Windows

pip install torch numpy
```

É mais do que ...`uv`- Não, não. Mas, se o Python for instalado, é possível.

### 方案 3:conda,按需使用(Option 3: conda (Quando você precisar))

Conda pode gerenciar CUDA 工具包、cuDNN 和 C 库等等非 Python depende。

- 需要特定版本的 CUDA 工具包, mas não quer instalar no âmbito do sistema
- Utilize compartimentar grupo, não pode instalar sistema
- 某库的安装说明要求使用公寓

```bash
# Install miniconda (not the full Anaconda)
curl -LsSf https://repo.anaconda.com/miniconda/Miniconda3-latest-Linux-x86_64.sh -o miniconda.sh
bash miniconda.sh -b

conda create -n myproject python=3.12
conda activate myproject

conda install pytorch torchvision torchaudio pytorch-cuda=12.4 -c pytorch -c nvidia
```

记住一条规则: Se usar conda 管理某环境,就用 conda 管理该环境中的所有包──在 conda 环境中混用 `pip install`O que pode causar conflitos de dependência difíceis de eliminar.

### 本课程:按阶段管理环境(Para este curso: Estratégia por fase)

Você pode criar um ambiente para todo o conjunto de cursos, mas não o faça.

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

`code/env_setup.sh`O Centro de Escritos irá criar a base do ambiente do curso.

## pyproject.toml 基础(pyproject.toml Basics)

Cada Python Project deve ter um .`pyproject.toml`, usando um documento substituído .`setup.py`- Não.`setup.cfg`和 `requirements.txt`- Não.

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

Então, instale:

```bash
uv pip install -e ".[torch]"    # base + PyTorch
uv pip install -e ".[llm]"     # base + LLM SDKs
uv pip install -e ".[torch,llm]" # everything
```

## 锁文件(Lockfiles)

锁文件将每个依赖 (incluindo传递依赖) 转变依赖 (Transitive Dependence)) será bloqueado até a versão certa, para garantir a repetibilidade: qualquer pessoa que passe por um arquivo bloqueado será colocada no mesmo pacote.

```bash
# uv generates uv.lock automatically when using uv add
uv add numpy

# pip-tools approach
uv pip compile pyproject.toml -o requirements.lock
uv pip install -r requirements.lock
```

Depois de outros terem sido colocados em armazém, o processo de instalação de arquivos será feito para obter a mesma versão.

## 常见错误(Erros comuns)

### 1. Instalação global)

```bash
pip install torch  # BAD: installs to system Python

source .venv/bin/activate
pip install torch  # GOOD: installs to virtual environment
```

检查包安装到了哪里:

```bash
which python       # should show .venv/bin/python, not /usr/bin/python
which pip           # should show .venv/bin/pip
```

### 2. 混用 pip 和 conda(Mixing pip e conda)

```bash
conda create -n myenv python=3.12
conda activate myenv
conda install pytorch -c pytorch
pip install some-other-package   # BAD: can break conda's dependency tracking
conda install some-other-package # GOOD: let conda manage everything
```

Se é necessário usar um tubo no condomínio, primeiro tudo o que é necessário para instalar o tubo, e depois reinstalar o tubo.

### 3. 忘记激活环境(Esquecer de ativar)

```bash
python train.py           # uses system Python, missing packages
source .venv/bin/activate
python train.py           # uses project Python, packages found
```

shell 提示符应显示环境名称:

```text
(.venv) $ python train.py
```

### 4. 将 .venv  submeter até git(Compromete .venv até git)

```bash
echo ".venv/" >> .gitignore
```

O ambiente virtual é normalmente de 200 MB2GB.`pyproject.toml`E os documentos são fechados.

### 5. CUDA 版本不匹配(CUDA versão não coincide)

```bash
nvidia-smi                # shows driver CUDA version (e.g., 12.4)
python -c "import torch; print(torch.version.cuda)"  # shows PyTorch CUDA version

# These must be compatible.
# PyTorch CUDA version must be <= driver CUDA version.
```

## 实际应用(Use It)

运行配置脚本, criar um ambiente de aula:

```bash
bash phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh
```

Isto vai ser criado no inventário de armazenamento .`.venv`,并安装、验证核心依赖──

## 练习(Exercícios)

1. 运行 `env_setup.sh`, confirmar todos os exames através
2. Criação de um segundo ambiente virtual, em que se instalem diferentes versões de numpy, confirmando dois ambientes separados uns dos outros
3. Para um mesmo tempo, precisamos de PyTorch e Antropic SDK para projetos de redação.`pyproject.toml`
4. Portanto, a instalação de um pacote não é ativada, observe a sua localização e depois descarregue.

### 提示(Pensas)

**练习 1。**Desde o depósito de dados`bash phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh`◊ passo a passo ler saída; se um programa de verificação falhar, corrigir o programa e reiniciar o script até que o programa de verificação seja aprovado.

**练习 2。**Em novos documentos`uv venv`Crear um segundo ambiente, ativá-lo, e especificar a versão número de instalação de uma versão anterior numpy (por exemplo)`numpy==1.26.4`■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■`python -c "import numpy; print(numpy.__version__)"`As duas versões de produção devem ser diferentes.

**练习 3。**Em primeiro lugar, a Comissão propôs que os projectos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de projetos de desenvolvimento de projetos de desenvolvimento de projetos de projetos de desenvolvimento de projetos de desenvolvimento de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de desenvolvimento de projetos de desenvolvimento de projetos de desenvolvimento de desenvolvimento de projetos de desenvolvimento de desenvolvimento de projetos de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de projetos de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de desenvolvimento de`dependencies`A seguir:`torch`和 `anthropic`在新环境中运行 `uv pip install -e .`Ou `uv sync`Quando os dois paquetes podem ser introduzidos sem qualquer erro, o documento é configurado corretamente.

**练习 4。**退出所有虚拟环境,运行 `pip install --user <small package>`, e depois executar`pip show <package>`Não vejo`Location`Uma linha... Continuar a usar.`pip uninstall <package>`Descarrega-o, refaça-o uma vez.`pip show`确认已被移除── já foi retirado

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 虚拟环境（Virtual Environment） | “一个 venv” | 包含 Python 解释器和包的隔离目录，独立于系统 Python |
| 锁文件（Lockfile） | “锁定的依赖” | 列出所有包及其确切版本的文件，保证不同机器安装结果一致 |
| pyproject.toml | “新版 setup.py” | 标准 Python 项目配置文件，替代 setup.py/setup.cfg/requirements.txt |
| 传递依赖（Transitive Dependency） | “依赖的依赖” | 包 B 依赖 C；如果安装的 A 依赖 B，那么 C 就是 A 的传递依赖 |
| CUDA 版本不匹配（CUDA Mismatch） | “我的 GPU 不工作了” | 编译 PyTorch 所用的 CUDA 版本与 GPU 驱动支持的版本不同 |
