# Python 环境(Environnements Python)

> L'enfer de la dépendance existe.

**Type:** Build
**Languages:** Shell
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## Objectifs d'apprentissage)

- Utilisation `uv`- Je suis là.`venv`Ou `conda` Créer un environnement virtuel séparé
- 编写包含可选依赖组的 `pyproject.toml`,并生成锁文件(Lockfile) Pour assurer la rééquivabilité(Réproducibilité)
- 诊断并修复常见问题: 全局安装、混用 pip/conda、CUDA 版本不匹配
- Stratégie environnementale de mise en œuvre de projets en fonction du conflit, répartie en étapes

## 问题(Le problème)

Vous avez installé PyTorch 2.4 pour un petit programme de réglage. Un autre projet a été installé pour la version de construction de CUDA.

C'est la raison pour laquelle il est courant de faire de l'apprentissage automatique.

- PyTorch、JAX 和 TensorFlow sont chacun avec son propre CUDA 绑定(Binding)
- 模型库会锁定特定框架版本
- Tout le monde`pip install`会覆盖先前安装's contenu
- CUDA 11.8  Construire avec CUDA 12.x  Déployer incapable d'être utilisé, vice versa

解決方法: chaque projet utilise un environnement séparé, possède son propre ensemble de paquets.

## 概念(Le concept)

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

## 动手实现(Cachez-le)

### 方案 1:uv venv,推(option 1: uv venv (recommandé))

`uv`Il est le plus rapide Python 包管理器 (en anglais: Python 包管理器) (en anglais: Python 包管理器) (en anglais: Python 包管理器), plus rapide que pip 快 10100 倍── il sera un environnement virtuel、Python 版本和依赖解析 (en anglais: Python 版本和依赖解析) (en anglais: Python 包管理器)

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh

uv python install 3.12

cd your-project
uv venv
source .venv/bin/activate
```

Pour le coup:

```bash
uv pip install torch numpy
```

Un pas en avant avec`pyproject.toml`∙ Les projets:

```bash
uv init my-ai-project
cd my-ai-project
uv add torch numpy matplotlib
```

### 方案 2:venv,内置工具(Option 2: venv (intégré)

Si je ne peux pas l' installer`uv`, peut utiliser Python de soi`venv`- Le numéro de la liste:

```bash
python3 -m venv .venv
source .venv/bin/activate  # Linux/macOS
.venv\Scripts\activate     # Windows

pip install torch numpy
```

Il est plus que `uv`Mais si tu as installé Python, tu peux l'utiliser.

### 方案 3:conda,按需使用(Option 3: conda (Quand vous en avez besoin))

Conda peut gérer CUDA 工具包、cuDNN 和 C 库等等非 Python en fonction de la situation suivante:

- 需要特定版本的 CUDA 工具包, mais ne veut pas être installé dans le cadre du système
- Utilisation de groupe de partage, impossible à installer
- 某库的安装说明要求使用公寓

```bash
# Install miniconda (not the full Anaconda)
curl -LsSf https://repo.anaconda.com/miniconda/Miniconda3-latest-Linux-x86_64.sh -o miniconda.sh
bash miniconda.sh -b

conda create -n myproject python=3.12
conda activate myproject

conda install pytorch torchvision torchaudio pytorch-cuda=12.4 -c pytorch -c nvidia
```

Rappelons que si vous utilisez un condo pour gérer un environnement, vous utilisez un condo pour gérer tout le contenu du condo.`pip install`Il est difficile de déterminer les conflits de dépendance.

### 本课程:按阶段管理环境(Pour ce cours: Stratégie par phase)

Vous pouvez créer un environnement pour tout un ensemble de cours, mais ne le faites pas.

策略 comme suit:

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

`code/env_setup.sh`Le scénario central créera le cadre de base du cours.

## pyproject.toml 基础(pyproject.toml Basics)

Chaque projet Python devrait avoir un.`pyproject.toml`, avec un dossier remplacé .`setup.py`- Je suis là.`setup.cfg`et `requirements.txt`Il y a une autre.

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

Puis on y met:

```bash
uv pip install -e ".[torch]"    # base + PyTorch
uv pip install -e ".[llm]"     # base + LLM SDKs
uv pip install -e ".[torch,llm]" # everything
```

## 锁文件(Fichiers de verrouillage)

锁文件将每个依赖 (incluant la transmission dependence) 锁定到确切版本,以保证可复现性: quiconque passe par le blocage du fichier installé, obtiendra le même package.

```bash
# uv generates uv.lock automatically when using uv add
uv add numpy

# pip-tools approach
uv pip compile pyproject.toml -o requirements.lock
uv pip install -r requirements.lock
```

Après avoir été installé dans le magasin, le même modèle peut être obtenu par le biais de l'installation du fichier.

## 常见错误(Échecs communs)

### 1. L'installation est globale.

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

### 2. 混用 pip 和 conda(Mixing pip et conda)

```bash
conda create -n myenv python=3.12
conda activate myenv
conda install pytorch -c pytorch
pip install some-other-package   # BAD: can break conda's dependency tracking
conda install some-other-package # GOOD: let conda manage everything
```

Si vous devez utiliser des tuyaux dans un condo, vous pouvez les installer en premier, puis les installer à nouveau.

### 3. 忘记激活环境(Oubliant d'activer)

```bash
python train.py           # uses system Python, missing packages
source .venv/bin/activate
python train.py           # uses project Python, packages found
```

shell 提示符应显示环境名称:

```text
(.venv) $ python train.py
```

### 4. 将 .venv  soumettre à git(Commitment .venv à git)

```bash
echo ".venv/" >> .gitignore
```

La taille de l'environnement virtuel est généralement de 200 MB à 2 GB. Elles ne sont applicables qu'à l'appareil, ne peuvent pas être directement portées à d'autres appareils.`pyproject.toml`Et les fichiers sont bloqués.

### 5. CUDA 版本不匹配( version de CUDA ne correspond pas)

```bash
nvidia-smi                # shows driver CUDA version (e.g., 12.4)
python -c "import torch; print(torch.version.cuda)"  # shows PyTorch CUDA version

# These must be compatible.
# PyTorch CUDA version must be <= driver CUDA version.
```

## 实际应用(Utilisez-le)

运行配置脚本, créer un environnement de cours:

```bash
bash phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh
```

Ce sera créé dans le répertoire de stockage.`.venv`,并安装、验证核心依赖──

## 练习(Les exercices)

1. 运行  référencement`env_setup.sh`, confirmer tous les contrôles
2. Créer un deuxième environnement virtuel, en y installant différentes versions de numpy, confirmer deux environnements séparés les uns des autres
3. Pour une fois, il faut écrire des projets de PyTorch et de SDK anthropic.`pyproject.toml`
4. 故意全局安装一个包(不激活 venv), observer sa position d'installation, puis décharger

### 提示(Des conseils)

**练习 1。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `bash phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh`◊ progressivement lire la sortie; si un projet de contrôle échoue, réinitialisez le script après réparation jusqu'à ce que le projet soit entièrement passé.

**练习 2。**Dans un nouveau dossier`uv venv` Créer un deuxième environnement, l'activer,并指定版本号安装比旧版本的 numpy(例如 `numpy==1.26.4`)── dans deux environnements`python -c "import numpy; print(numpy.__version__)"`Les deux versions doivent être différentes.

**练习 3。**L'exemple de l'émission épiproject.toml 基础  pour commencer, dans`dependencies`Je suis là !`torch`et `anthropic`◊ dans un nouvel environnement`uv pip install -e .`Ou `uv sync`Lorsque les deux paquets peuvent être importés sans rapport, le dossier est configuré correctement.

**练习 4。**退出所有虚拟环境,运行 `pip install --user <small package>`, puis exécuté `pip show <package>`Il n' y a pas de problème .`Location`Une ligne...`pip uninstall <package>`Je le dépose, je le reprends.`pip show`确认已被移除──: 确认已被移除──: 确认已被移除──: 确认已被移除──: 确认已被移除──: 确认已被移除──: 确认已被移除──: 确认已已被移除──: 确认已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 虚拟环境（Virtual Environment） | “一个 venv” | 包含 Python 解释器和包的隔离目录，独立于系统 Python |
| 锁文件（Lockfile） | “锁定的依赖” | 列出所有包及其确切版本的文件，保证不同机器安装结果一致 |
| pyproject.toml | “新版 setup.py” | 标准 Python 项目配置文件，替代 setup.py/setup.cfg/requirements.txt |
| 传递依赖（Transitive Dependency） | “依赖的依赖” | 包 B 依赖 C；如果安装的 A 依赖 B，那么 C 就是 A 的传递依赖 |
| CUDA 版本不匹配（CUDA Mismatch） | “我的 GPU 不工作了” | 编译 PyTorch 所用的 CUDA 版本与 GPU 驱动支持的版本不同 |
