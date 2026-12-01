# 开发环境 (Dev Medio ambiente)

> 工具会塑造你的思考方式―― Una vez configurado, ponerlo en marcha―

**Type:** Build
**Languages:** Python, Node.js, Rust
**Prerequisites:** 无
**Time:** ~45 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde la configuración de Python 3.11+、Node.js 20+ 和 Rust 工具链(Toolchain)
- 配置虚拟环境(Entorno virtual) y包管理器(Package Manager), realizar la construcción de
- 验证能否通过 CUDA/MPS 使用图形处理器(Graphics Processing Unit,GPU),并运行一次张量(Tensor)测试运算
- Comprender sistemas 包 运行时(Runtime) AI 库 四层技术

## 问题(El problema)

Ustedes van a utilizar Python, TypeScript, Rust y Julia, en 500 clases más de aprendizaje de ingeniería artificial. Si el ambiente tiene problemas, cada clase se convertirá en un instrumento, en lugar de un conocimiento de aprendizaje.

Muchas personas saltaron la configuración ambiental, y luego pasaron unas horas buscando errores, conflictos de versiones y CUDA.

## 概念(El concepto)

La IA  Ingeniería Ambiental se divide en cuatro niveles:

```mermaid
graph TD
    A["4. AI/机器学习（ML）库\nPyTorch、JAX、transformers 等"] --> B["3. 语言运行时\nPython 3.11+、Node 20+、Rust、Julia"]
    B --> C["2. 包管理器\nuv、pnpm、cargo、juliaup"]
    C --> D["1. 系统基础\n操作系统、shell、git、编辑器、GPU 驱动"]
```

Nos instalamos de abajo hacia arriba, cada uno de los niveles depende de la capa de abajo.

```figure
s0-env-stack
```

## 动手实现(Construirlo)

### 第 1 步: sistemas基础(Pase 1: Fundamento del sistema)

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

### Paso 2: Python con uv)

Nosotros usamos`uv`Es más rápido que el pip 10100 veces,并能自动管理虚拟环境──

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

### 第 3 步: Configurar Node.js con pnpm(Pase 3: Node.js con pnpm)

Utilizado en el tipo de programación de tipo de escritura, incluyendo el sistema inteligente (Agent) 模型上下文协议 (MCP) servidor y aplicación web (Web 应用)).

```bash
curl -fsSL https://fnm.vercel.app/install | bash
fnm install 22
fnm use 22

npm install -g pnpm

node -e "console.log('Node', process.version)"
```

fnm 安装器会先检查 `unzip`La falta de que dependa, se le sugiere.`Not installing fnm due to missing dependencies.`No se ha vuelto a publicar. Se encuentra en Linux, en macOS, en MacOS, en MacOS, en MacOS, en MacOS.`unzip`Ubuntu、Debian 和 WSL2 可通过步骤 1 的 apt 命令安装它(跳过这个步骤时,运行 `sudo apt install -y unzip`)。

**macOS / Apple Silicon（M1/M2/M3/M4）：**Si se instala el procedimiento`Error: Cannot install under Rosetta 2 in ARM default prefix (/opt/homebrew)`停止,说明终端运行在Rosetta 2 下(`arch`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `i386`), mientras que Homebrew es el original arm64  versión.`fnm install 22`开始重新运行:

```bash
arch -arm64 brew install fnm
echo 'eval "$(fnm env --use-on-cd)"' >> ~/.zshrc
source ~/.zshrc
```

### Se trata de un proyecto de investigación que se desarrolla en el ámbito de la seguridad social.

Se utiliza para cursos de alto rendimiento, por ejemplo, la teoría de la inferencia y el desarrollo de sistemas.

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

rustc --version
cargo --version
```

### Paso 5: Julia (opcional)

Utilizando un curso de matemáticas de cálculo intenso, aprovechar las ventajas de Julia.

```bash
curl -fsSL https://install.julialang.org | sh

julia -e 'println("Julia ", VERSION)'
```

### 第 6 步: Configurar GPUs (si tiene uno)

**NVIDIA (Linux / Windows):**

```bash
nvidia-smi

# Install PyTorch with CUDA
uv pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124
```

**macOS / Apple Silicon（M1/M2/M3/M4）：**Mac no apoya CUDA, es normal, no es un fallo.**不要**传入 `--index-url .../cuXXX`(Estas ruedas 包 sólo se aplica para Linux / Windows, por lo tanto se instalará)

```bash
uv pip install torch torchvision torchaudio
```

验证( se aplica a todas las plataformas):

```python
import torch
print(f"CUDA available: {torch.cuda.is_available()}")           # False on macOS — expected
print(f"MPS available:  {torch.backends.mps.is_available()}")   # True on Apple Silicon
if torch.cuda.is_available():
    print(f"GPU: {torch.cuda.get_device_name(0)}")
```

没有 GPU也没关系──la mayoría de los cursos se pueden ejecutar en un procesador central (CPU) ──para los cursos de gran cantidad de entrenamiento, se puede utilizar Google Colab o GPU de nube──

### Paso 7: Verifique la ruta que desea comenzar)

Todos los mandamientos de esta clase deben funcionar en el registro de almacenamiento, es decir, incluir
`README.md`Y `phases/`Su nombre es el de la familia de los "Profesores".
开始选路需要的项目──默认跳过后续才会使用的工具,让新学员看到
Una conclusión clara, no una advertencia completa.

开始完整的初学者学习序列:

```bash
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route beginner
```

También puedo sólo revisar tu ruta de aprendizaje:

```bash
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route ml-foundations
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route llm-engineering
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route agents
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route mcp
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route agent-skills
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route certification
```

Si quieres y una vez pre-check también check
及后续课程使用的依赖, por favor añada `--show-later`◊ Posterior herramienta falta no lo impedirá
Tú comienzas a elegir el camino.

Cada inspección necesaria que falla dará un camino de inspección o un error de entrada, así como
具体修复命令──智能体技能(Agent Skills) y el certificado también mostrará
需要手动执行的宿主检查, porque Python 脚本无法证明 AI 宿主已经
发现某项技能,也无法证明所选技能作用域可写──

Después de la primera prueba del curso, se imprimirá la primera sección de la instrucción:

```text
Ready to start Beginner course.
Next: python3 phases/01-math-foundations/01-linear-algebra-intuition/code/vectors.py
```

## 实际应用(Use It)

Su entorno está listo, podemos empezar a revisar el camino.
El programa requiere tiempo de reinstalación, no necesariamente para preparar todo el conjunto de técnicas y retrasar la primera clase.
Todo el curso se utilizará hasta los siguientes instrumentos:

| 语言 | 使用阶段 | 包管理器 |
|----------|---------|-----------------|
| Python | 阶段 1–12（机器学习（Machine Learning，ML）、深度学习（Deep Learning，DL）、自然语言处理（Natural Language Processing，NLP）、视觉、音频、大语言模型（Large Language Model，LLM）） | uv |
| TypeScript | 阶段 13–17（工具、智能体、智能体群（Swarm）、基础设施） | pnpm |
| Rust | 阶段 12、15–17（对性能要求高的系统） | cargo |
| Julia | 阶段 1（数学基础） | Pkg |

## 交付成果(Envío)

Este curso produce un guión de verificación, cualquiera puede usarlo para revisar su propio ambiente.

`outputs/prompt-env-check.md`提供一个提示词(Prompt), para ayudar a la IA 助手诊断环境问题──

## 练习(Ejercicios)

1. 运行验证脚本并修复所有失败项 运行验证脚本并修复所有失败项 运行验证脚本并修复所有失败项 运行验证脚本并修复所有失败项
2. Para este curso crear Python  ambiente virtual y instalar PyTorch
3. Usar cuatro idiomas para escribir "Hola mundo" y hacer un programa de forma progresiva

### 提示(Intigo)

**练习 1。**Desde el registro de almacenamiento`python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route beginner`, primero revisar la primera línea de la inspección fallida, volver a procesar la siguiente línea. Cuando vuelvas a ejecutar el guión y todos los controles necesarios sean completos, el examen está terminado.

**练习 2。**En el registro de almacenamiento`uv venv`Crear un entorno virtual, activarlo, volver a cumplir con el paso 6 en el orden de su hardware instalar PyTorch.`python -c "import torch; print(torch.__version__)"`• Si imprimir la publicación, indicar el éxito de la instalación.

**练习 3。**Utiliza概念(El concepto) 技术里四运行时:Python、基于Node.js的TypeScript、Rust 和 Julia──各自写一个小文件并分别使用`python3`¿Qué es esto?`npx tsx`(Node.js 无法直接运行) (Node.js 无法直接运行) (Node.js 无法直接运行) (Node.js 无法直接运行) (Node.js 无法直接运行) (Node.js 无法直接运行)`.ts`文件) 、`cargo run`O `rustc`y también`julia`执行── cada vez que se ejecuta, debe imprimir su mensaje y terminar el proceso.
