# 开发环境 (Environnement)

> Les outils vont façonner votre façon de penser. Une fois configuré, mettez-le en place.

**Type:** Build
**Languages:** Python, Node.js, Rust
**Prerequisites:** 无
**Time:** ~45 分钟

## Objectifs d'apprentissage)

- Depuis la configuration de Python 3.11+、Node.js 20+ 和 Rust 工具链(Toolchain)
- 配置虚拟环境 (environnement virtuel) 和包管理器 (environnement virtuel)
- 验证能否通过 CUDA/MPS 使用图形处理器(Graphics Processing Unit,GPU),并运行一次张量(Tensor)测试运算
- Comprendre le système, le contenu, le fonctionnement, le temps de fonctionnement, l'intelligence artificielle, les quatre niveaux de technologie

## 问题(Le problème)

Vous allez utiliser Python, TypeScript, Rust et Julia, dans 500 écoles pour apprendre l'ingénierie de l'IA.

Beaucoup de gens ont sauté sur la configuration environnementale, puis ont passé quelques heures à rechercher des erreurs, des conflits de version et des défauts de CUDA.

## 概念(Le concept)

L'IA environnement de l'ingénierie est divisé en quatre niveaux:

```mermaid
graph TD
    A["4. AI/机器学习（ML）库\nPyTorch、JAX、transformers 等"] --> B["3. 语言运行时\nPython 3.11+、Node 20+、Rust、Julia"]
    B --> C["2. 包管理器\nuv、pnpm、cargo、juliaup"]
    C --> D["1. 系统基础\n操作系统、shell、git、编辑器、GPU 驱动"]
```

Nous avons installé de bas en haut, chaque étage dépend d'une couche en bas.

```figure
s0-env-stack
```

## 动手实现(Cachez-le)

### 第 1 步: système de base

检查系统并安装基础工具──

```bash
# macOS
xcode-select --install
brew install git curl wget

# Ubuntu/Debian
sudo apt update && sudo apt install -y build-essential git curl wget unzip

# Windows (use WSL2)
wsl --install -d Ubuntu-24.04
```

### 第 2 步:用 uv 配置 Python(Étapes 2: Python avec uv)

Nous utilisons`uv`Il est capable de gérer automatiquement l'environnement virtuel.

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

### 第 3 步: Configurer Node.js avec pnpm(Étapes 3: Node.js avec pnpm)

Utilisé dans les cours de typeScript, y compris les logiciels intelligents (Agent) 模型上下文协议 (MCP) Server et Web 应用).

```bash
curl -fsSL https://fnm.vercel.app/install | bash
fnm install 22
fnm use 22

npm install -g pnpm

node -e "console.log('Node', process.version)"
```

fnm installer器会先检查 `unzip`Il y a des problèmes de santé.`Not installing fnm due to missing dependencies.`Il est disponible sur Linux, sur macOS, sur MacOS, sur MacOS, sur MacOS, sur MacOS, sur MacOS.`unzip`Ubuntu、Debian 和 WSL2 可通过步骤 1 的 apt 命令安装它(跳过这个步骤时,运行 `sudo apt install -y unzip`)。

**macOS / Apple Silicon（M1/M2/M3/M4）：**Si l' installation est nécessaire`Error: Cannot install under Rosetta 2 in ARM default prefix (/opt/homebrew)`停止,说明终端运行在Rosetta 2 下(`arch`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `i386`), tandis que Homebrew est un modèle original de l'arm64, 版本.`fnm install 22`開始重新运行:

```bash
arch -arm64 brew install fnm
echo 'eval "$(fnm env --use-on-cd)"' >> ~/.zshrc
source ~/.zshrc
```

### 第 4 步:Rust (étape 4: Rust)

Il est utilisé pour des cours qui exigent des performances élevées, par exemple la théorie de l'inférence et le développement de systèmes.

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

rustc --version
cargo --version
```

### 第 5 步:Julia,可选(Étapes 5: Julia (optionnel))

Avec un cours de mathématiques plus intense, jouez aux avantages de Julia.

```bash
curl -fsSL https://install.julialang.org | sh

julia -e 'println("Julia ", VERSION)'
```

### 第 6 步: Configuration de GPU (si vous en avez un)

**NVIDIA (Linux / Windows):**

```bash
nvidia-smi

# Install PyTorch with CUDA
uv pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124
```

**macOS / Apple Silicon（M1/M2/M3/M4）：**Mac ne soutient pas CUDA, c'est normal, pas un problème.**不要**- Je suis là .`--index-url .../cuXXX`(ces roues 包 适用于Linux/Windows,因此会安装失败)。安装普通版本, dont le MPS d'Apple(Metal) GPU 后端(Backend):

```bash
uv pip install torch torchvision torchaudio
```

验证(appliqué à toutes les plateformes):

```python
import torch
print(f"CUDA available: {torch.cuda.is_available()}")           # False on macOS — expected
print(f"MPS available:  {torch.backends.mps.is_available()}")   # True on Apple Silicon
if torch.cuda.is_available():
    print(f"GPU: {torch.cuda.get_device_name(0)}")
```

没有 GPU也没关系── la plupart des cours peuvent être exécutés sur un processeur central (CPU)── Pour les cours de grande taille, vous pouvez utiliser Google Colab ou GPU du cloud-end──

### 第7 步:验证要开始的学习路线(Étapes 7: Vérifiez la route que vous voulez commencer)

Toutes les commandes de ce cours doivent être mises en œuvre dans le répertoire de base de l'entrepôt, c'est-à-dire contenant
`README.md`et `phases/`Les résultats de la recherche sont les suivants:
开始选路需要的项目──默认跳过后续才会使用的工具,让新学员看到
Une conclusion claire, et non pas une mise en garde.

开始完整的初学者学习序列:

```bash
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route beginner
```

Je peux aussi vérifier ce que tu veux apprendre.

```bash
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route ml-foundations
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route llm-engineering
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route agents
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route mcp
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route agent-skills
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route certification
```

Si vous voulez et une fois pré-examen ou vérifier outils de choix
及 suivants Les dépendances de l'utilisation des cours, s'il vous plaît ajouter `--show-later`后续工具缺失不会阻止
Tu commences à choisir la route.

Chaque inspection nécessaire à l'échec fournira un chemin de contrôle ou une erreur d'importation, ainsi que
具体修复命令──智能体技能(Agent Skills) 和认证路线还会显示
Il faut effectuer manuellement le contrôle de l'hôte, car Python ne peut pas prouver que l'IA est déjà disponible.
Œuvre de recherche et développement

Après avoir passé le premier examen, je vais imprimer les instructions exactes du cours:

```text
Ready to start Beginner course.
Next: python3 phases/01-math-foundations/01-linear-algebra-intuition/code/vectors.py
```

## 实际应用(Utilisez-le)

Votre environnement est prêt, on peut commencer à vérifier le chemin.
Le programme a besoin d'être réinstallé, pas besoin de se préparer à tout le matériel et de se décourager de la première classe.
L'ensemble du cours sera utilisé pour les outils suivants:

| 语言 | 使用阶段 | 包管理器 |
|----------|---------|-----------------|
| Python | 阶段 1–12（机器学习（Machine Learning，ML）、深度学习（Deep Learning，DL）、自然语言处理（Natural Language Processing，NLP）、视觉、音频、大语言模型（Large Language Model，LLM）） | uv |
| TypeScript | 阶段 13–17（工具、智能体、智能体群（Swarm）、基础设施） | pnpm |
| Rust | 阶段 12、15–17（对性能要求高的系统） | cargo |
| Julia | 阶段 1（数学基础） | Pkg |

## 交付成果(Envoyez-le)

Ce cours est un ouvrage de test, tout le monde peut le faire pour vérifier sa propre configuration environnementale.

`outputs/prompt-env-check.md`提供一个提示词(Prompt), pour aider l'IA 助手诊断环境问题──

## 练习(Les exercices)

1. 运行验证脚本并修复所有失败项
2. Pour ce cours Créer Python  Environnement virtuel et installer PyTorch
3. Utilisez quatre langues différentes pour écrire Hello World, et continuez à fonctionner.

### 提示(Des conseils)

**练习 1。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route beginner`, d'abord réparer la première ligne de l'examen raté, puis refaire la dernière ligne.

**练习 2。**Dans le répertoire de stockage`uv venv` Créer un environnement virtuel, l'activer, réagir à la 6e étape de la mise en place de PyTorch `python -c "import torch; print(torch.__version__)"`; si vous imprimez la publication, vous indiquez le succès de l'installation.

**练习 3。**Utilisation 概念 概念 概念 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 `python3`- Je suis là.`npx tsx`(Node.js 无法直接运行 `.ts`文件) 、`cargo run`Ou `rustc`et `julia`Pour chaque opération, il faut imprimer votre message et le mettre à jour.
