# Python 环境(Entornos de Python)

> Es un lugar de vida muy difícil para los niños.

**Type:** Build
**Languages:** Shell
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 学习目标 (Objetivos de aprendizaje)

- Uso `uv`¿Qué es esto?`venv`O `conda`Crear un entorno virtual separado
- 编写包含可选依赖组的 `pyproject.toml`,并生成锁文件(Lockfile) para garantizar la capacidad de reproducción)
- 诊断并修复常见问题: 全局安装、混用 pip/conda、CUDA 版本不匹配
- Estrategias ambientales de ejecución en fases de proyectos en conflicto

## 问题(El problema)

Usted para un proyecto de micro-ajuste ha instalado PyTorch 2.4──下周, otro proyecto porque ha bloqueado la versión de construcción de CUDA necesita PyTorch 2.1──

Esto es lo que ocurre con frecuencia en el trabajo de aprendizaje automático, por razones que incluyen:

- PyTorch、JAX 和 TensorFlow cada uno de ellos con su propio CUDA 绑定(Binding)
- 模型库会锁定特定框架版本 模型库会锁定特定框架版本 模型库会锁定特定框架版本
- Todo el mundo`pip install`会覆盖先前安装 contenido de la página web
- CUDA 11.8  Construir con CUDA 12.x  Draición no puede ser compatible con uso, contrario

 solución: cada proyecto utiliza un entorno independiente, posee su propio paquete.

## 概念(El concepto)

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

## 动手实现(Construirlo)

### 方案 1:uv venv,推(Opción 1: uv venv (Recomendado))

`uv`Es la más rápida Python 包管理器 (en inglés) de la actualidad, más rápida que Pip 快 10100 倍──.

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh

uv python install 3.12

cd your-project
uv venv
source .venv/bin/activate
```

El equipo de montaje:

```bash
uv pip install torch numpy
```

Un paso creando con`pyproject.toml`de proyectos:

```bash
uv init my-ai-project
cd my-ai-project
uv add torch numpy matplotlib
```

### 方案 2:venv,内置工具(Opción 2: venv (construido en))

Si no puedo instalarlo`uv`, puede usar Python de su propio `venv`¿Qué es esto ?

```bash
python3 -m venv .venv
source .venv/bin/activate  # Linux/macOS
.venv\Scripts\activate     # Windows

pip install torch numpy
```

Es más que ...`uv`Es lento, pero si instalas Python puedes usarlo.

### 方案 3:conda,按需使用(Opción 3: conda (Cuando lo necesites))

Conda puede administrar CUDA 工具包、cuDNN 和 C 库等等 不是Python 依依──下列情况可以使用它:

-  necesita una versión específica de CUDA  toolbox, pero no quiere instalar en el sistema
- Utiliza compartido grupo, no puede instalar
- 某库的安装说明要求使用公寓

```bash
# Install miniconda (not the full Anaconda)
curl -LsSf https://repo.anaconda.com/miniconda/Miniconda3-latest-Linux-x86_64.sh -o miniconda.sh
bash miniconda.sh -b

conda create -n myproject python=3.12
conda activate myproject

conda install pytorch torchvision torchaudio pytorch-cuda=12.4 -c pytorch -c nvidia
```

记住一条规则: si usas el condado 管理某环境, usas el condado 管理该环境中的所有包──在 condado 环境中混用 `pip install`, que causará conflictos de dependencias difíciles de eliminar.

### 本课程:按阶段管理环境(Para este curso: Estrategia por fase)

Puedes crear un ambiente para todo el conjunto de cursos, pero no lo hagas.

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

`code/env_setup.sh`El Centro de Escritura creará el entorno básico de este curso.

## pyproject.toml 基础(pyproject.toml Basics)

Cada proyecto Python debería tener uno .`pyproject.toml`, con un documento sustituido .`setup.py`¿Qué es esto?`setup.cfg`Y `requirements.txt`¿Qué es eso?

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

Luego se instala:

```bash
uv pip install -e ".[torch]"    # base + PyTorch
uv pip install -e ".[llm]"     # base + LLM SDKs
uv pip install -e ".[torch,llm]" # everything
```

## 锁文件(Files de bloqueo)

锁文件将每个依赖 (incluyendo transmisión dependiente) 锁定到确切版本,以保证可复现性: cualquier persona que a través de la instalación de un archivo bloqueado, obtendrá el mismo paquete.

```bash
# uv generates uv.lock automatically when using uv add
uv add numpy

# pip-tools approach
uv pip compile pyproject.toml -o requirements.lock
uv pip install -r requirements.lock
```

Después de que otros lo hagan, se puede obtener la misma versión.

## 常见错误(Erroros comunes)

### 1. Todo el mundo está instalando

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

### 2. 混用 pip 和 conda(Mixing pip y conda)

```bash
conda create -n myenv python=3.12
conda activate myenv
conda install pytorch -c pytorch
pip install some-other-package   # BAD: can break conda's dependency tracking
conda install some-other-package # GOOD: let conda manage everything
```

Si hay que usar un tubo en el condado, primero todo el condado, y luego todo el condado.

### 3. 忘记激活环境(Olvidar activar)

```bash
python train.py           # uses system Python, missing packages
source .venv/bin/activate
python train.py           # uses project Python, packages found
```

shell 提示符应显示环境名称:

```text
(.venv) $ python train.py
```

### 4. 将 .venv  enviar a git(Comprometiendo .venv a git)

```bash
echo ".venv/" >> .gitignore
```

虚拟环境大小通常为200MB2GB──它们 sólo se aplican a la máquina, no pueden ser directamente transferidas a otras máquinas──应改为提交 `pyproject.toml`Y los documentos de la cárcel.

### 5. CUDA  versión no coincide(cuda versión no coincide)

```bash
nvidia-smi                # shows driver CUDA version (e.g., 12.4)
python -c "import torch; print(torch.version.cuda)"  # shows PyTorch CUDA version

# These must be compatible.
# PyTorch CUDA version must be <= driver CUDA version.
```

## 实际应用(Use It)

运行配置脚本, crear un entorno de clases:

```bash
bash phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh
```

Esto se creará en el registro de almacenamiento .`.venv`,并安装,验证核心依赖――

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `env_setup.sh`, confirman todos los controles
2. Crear un segundo ambiente virtual, en el que se instalen diferentes versiones de la numpy, confirmar dos ambientes separados entre sí
3. Para una programación simultánea de PyTorch y SDK Antropico`pyproject.toml`
4. Por lo tanto, todo el equipo debe instalar un paquete, observar su posición de montaje y luego desmontar.

### 提示(Intigo)

**练习 1。**Desde el registro de almacenamiento`bash phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh`◊ por la ejecución de la lectura de la salida; si el proyecto de inspección falla, se puede volver a ejecutar el guión después de la reparación hasta que el proyecto de inspección sea aprobado.

**练习 2。**En el nuevo archivo`uv venv`Crear un segundo ambiente, activarlo, y especificar la versión número de instalación de la versión anterior numpy(por ejemplo `numpy==1.26.4`)― en dos entornos`python -c "import numpy; print(numpy.__version__)"`Las dos versiones de la versión deben ser diferentes.

**练习 3。**El ejemplo de este proyecto se encuentra en el punto de partida, en`dependencies`¿ Qué pasa ?`torch`Y `anthropic`◊ en el nuevo entorno`uv pip install -e .`O `uv sync`Cuando los dos paquetes pueden entrar sin información, el archivo es configurado correctamente.

**练习 4。**退出所有虚拟环境,运行 `pip install --user <small package>`, y luego ejecutar `pip show <package>`No lo veo.`Location`Una línea...`pip uninstall <package>`Descargarlo, volver a hacerla una vez más.`pip show`确认已被移除──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 虚拟环境（Virtual Environment） | “一个 venv” | 包含 Python 解释器和包的隔离目录，独立于系统 Python |
| 锁文件（Lockfile） | “锁定的依赖” | 列出所有包及其确切版本的文件，保证不同机器安装结果一致 |
| pyproject.toml | “新版 setup.py” | 标准 Python 项目配置文件，替代 setup.py/setup.cfg/requirements.txt |
| 传递依赖（Transitive Dependency） | “依赖的依赖” | 包 B 依赖 C；如果安装的 A 依赖 B，那么 C 就是 A 的传递依赖 |
| CUDA 版本不匹配（CUDA Mismatch） | “我的 GPU 不工作了” | 编译 PyTorch 所用的 CUDA 版本与 GPU 驱动支持的版本不同 |
