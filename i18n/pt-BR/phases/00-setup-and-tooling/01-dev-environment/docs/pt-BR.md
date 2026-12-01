# 开发环境 (Dev Ambiente)

> Uma vez configurado, coloque-o bem.

**Type:** Build
**Languages:** Python, Node.js, Rust
**Prerequisites:** 无
**Time:** ~45 分钟

## Objectivos de aprendizagem)

- Desde zero configuração Python 3.11+、Node.js 20+ 和 Rust 工具链(Toolchain)
- 配置虚拟环境 (Múvel Virtual) 和包管理器 (Manejador de Pacotes), implementar a construção
- 验证能否通过 CUDA/MPS 使用图形处理器(Graphics Processing Unit,GPU),并运行一次张量(Tensor)测试运算
- Não é um problema, mas é um problema.

## 问题(O problema)

Você vai usar Python, TypeScript, Rust e Julia, em 500 mais de sessões para aprender engenharia de IA.

Muitas pessoas saltaram a configuração ambiental, depois passaram algumas horas procurando por erros, conflitos de versão e falta de CUDA.

## 概念(O conceito)

A IA  Ingeniería Ambiental está dividida em quatro níveis:

```mermaid
graph TD
    A["4. AI/机器学习（ML）库\nPyTorch、JAX、transformers 等"] --> B["3. 语言运行时\nPython 3.11+、Node 20+、Rust、Julia"]
    B --> C["2. 包管理器\nuv、pnpm、cargo、juliaup"]
    C --> D["1. 系统基础\n操作系统、shell、git、编辑器、GPU 驱动"]
```

Nós montamos de baixo para cima, cada camada depende de uma camada abaixo dela.

```figure
s0-env-stack
```

## 动手实现(Construir)

### 第 1 步: sistema基础(Passo 1: Fundamento do Sistema)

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

### 第 2 步:用 uv 配置 Python(Passo 2: Python com uv)

Nós usamos`uv`O que é o sistema de gestão virtual?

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

### 第 3 步: Configurar Node.js com pnpm(Passo 3: Node.js com pnpm)

Utilizado para o tipo de programação, incluindo o sistema inteligente (Agent) 模型上下文协议 (MCP) servidor e aplicação da Web.

```bash
curl -fsSL https://fnm.vercel.app/install | bash
fnm install 22
fnm use 22

npm install -g pnpm

node -e "console.log('Node', process.version)"
```

fnm 安装器会先检查 `unzip`- Não, não.`Not installing fnm due to missing dependencies.`Não saiu. É no Linux, em MacOS, através do Homebrew.`unzip`Ubuntu、Debian 和 WSL2 可通过步骤 1 的 apt 命令安装它(跳过这个步骤时,运行 `sudo apt install -y unzip`)。

**macOS / Apple Silicon（M1/M2/M3/M4）：**Se instalá-lo`Error: Cannot install under Rosetta 2 in ARM default prefix (/opt/homebrew)`停止,说明终端运行在Rosetta 2 下(`arch`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `i386`), enquanto Homebrew é o original arm64  版本──强制以 arm64 安装 fnm,将其接入贝,然后从 `fnm install 22`開始重新运行 上述命令:

```bash
arch -arm64 brew install fnm
echo 'eval "$(fnm env --use-on-cd)"' >> ~/.zshrc
source ~/.zshrc
```

### 第 4 步:Rust ((estápio 4: Rust)

Utilizado para cursos de alto desempenho, por exemplo, de teoria e desenvolvimento de sistemas.

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

rustc --version
cargo --version
```

### 第 5 步:Julia,可选(Passo 5: Julia (Optional))

Usando um curso de matemática e cálculo intenso, aproveite as vantagens de Julia.

```bash
curl -fsSL https://install.julialang.org | sh

julia -e 'println("Julia ", VERSION)'
```

### 第 6 步: Configuração de GPUs (se você tem um)

**NVIDIA (Linux / Windows):**

```bash
nvidia-smi

# Install PyTorch with CUDA
uv pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124
```

**macOS / Apple Silicon（M1/M2/M3/M4）：**Mac não suporta a CUDA, é normal, não é falha.**不要**传入 `--index-url .../cuXXX`(Estas rodas 包 apenas se aplicam ao Linux/Windows, portanto, será instalado)

```bash
uv pip install torch torchvision torchaudio
```

验证(applies for所有平台):

```python
import torch
print(f"CUDA available: {torch.cuda.is_available()}")           # False on macOS — expected
print(f"MPS available:  {torch.backends.mps.is_available()}")   # True on Apple Silicon
if torch.cuda.is_available():
    print(f"GPU: {torch.cuda.get_device_name(0)}")
```

没有 GPU也没关系── a maioria dos cursos pode ser executada em processador central (CPU) ── para cursos de grande quantidade de treinamento, pode ser usado Google Colab ou GPU cloud-end──

### 第7 步:验证要开始的学习路线(Passo 7: Verifique a rota que você quer começar)

Todas as instruções desta classe devem ser executadas no registro de armazenamento, isto é, incluir
`README.md`和 `phases/`É um dos principais pontos de interesse da indústria.
開始選路需要的項目──默認跳過後續才會使用的工具,讓新學員看到
Uma conclusão clara, não um aviso completo.

开始完整的初学者学习序列:

```bash
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route beginner
```

Também posso apenas verificar o que você quer aprender:

```bash
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route ml-foundations
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route llm-engineering
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route agents
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route mcp
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route agent-skills
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route certification
```

Se quiser e uma vez pre-check também check
及后续课程使用的依赖, por favor, adicione `--show-later`后续工具缺失不会阻止
Começou a escolher a estrada.

Cada inspecção necessária falha dará um caminho de inspecção ou erro de introdução, bem como
具体修复命令──智能体技能(Agent Skills) 和认证路线还会显示
需要手动执行的宿主检查,因为 Python 脚本无法证明 AI 宿主已经完成
Descobrir uma habilidade, também não pode provar que a habilidade escolhida é um domínio de escrita.

Após o pre-exame do curso, será impresso o primeiro parágrafo da instrução:

```text
Ready to start Beginner course.
Next: python3 phases/01-math-foundations/01-linear-algebra-intuition/code/vectors.py
```

## 实际应用(Use It)

O seu ambiente está pronto, podemos começar a fazer a verificação.
O curso precisa de tempo para reinstalação, não necessariamente para preparar o conjunto de técnicas e atrasar a primeira aula.
Todo o curso será utilizado para os seguintes instrumentos:

| 语言 | 使用阶段 | 包管理器 |
|----------|---------|-----------------|
| Python | 阶段 1–12（机器学习（Machine Learning，ML）、深度学习（Deep Learning，DL）、自然语言处理（Natural Language Processing，NLP）、视觉、音频、大语言模型（Large Language Model，LLM）） | uv |
| TypeScript | 阶段 13–17（工具、智能体、智能体群（Swarm）、基础设施） | pnpm |
| Rust | 阶段 12、15–17（对性能要求高的系统） | cargo |
| Julia | 阶段 1（数学基础） | Pkg |

## 交付成果(Enviá-lo)

Esta aula produz um livro de verificação, qualquer um pode executá-lo para verificar sua configuração ambiental.

`outputs/prompt-env-check.md`提供一个提示词(Prompt), para ajudar a AI 助手诊断环境问题──

## 练习(Exercícios)

1. 运行验证脚本并修复所有失败项
2. Para este curso criar Python  ambiente virtual e instalar PyTorch
3. Usar quatro idiomas para escrever "Hello World"

### 提示(Pensas)

**练习 1。**Desde o depósito de dados`python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route beginner`, primeiro corrigir a primeira linha de inspecção falhada, depois voltar a tratar a segunda linha. Quando você voltar a executar o script e todos os exames necessários forem completos, o exame está pronto para ser concluído.

**练习 2。**Em armazém`uv venv`Crear um ambiente virtual, ativá-lo, re-agindo no passo 6 para responder às ordens do seu hardware instalar PyTorch.`python -c "import torch; print(torch.__version__)"`• se imprimir publicação, indicar o sucesso da instalação.

**练习 3。**Utilize概念(The Concept)技术里四运行时:Python、基于 Node.js的TypeScript、Rust 和 Julia──各自写一个小文件并分别使用`python3`- Não.`npx tsx`(Node.js 无法直接运行 `.ts`文件) 、`cargo run`Ou `rustc`E também`julia`Execução: Todas as operações devem ser impresso e encerrado.
