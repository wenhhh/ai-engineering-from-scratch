# Python 环境(Python محیط ها)

> 依赖地狱 (دپند جهنم)确实存在.

**Type:** Build
**Languages:** Shell
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 学习目标 (هدف های یادگیری)

- استفاده کنید`uv``venv`یا`conda`创建隔离的虚拟环境
- 编写包含可选依赖组的 `pyproject.toml`,并生成锁文件(Lockfile) به منظور تضمین قابل تکرار بودن ((تبریز)
- 诊断并修复常见问题:全局安装、混用 pip/conda、CUDA 版本不匹配
- استراتژی های محیطی که بر اساس پروژه های درگیری به مراحل تقسیم می شوند

## 问题(مشکل)

شما برای یک پروژه کوچک تنظیمات خوب PyTorch 2.4 نصب کرده اید.

این در واقع در این زمینه است که این نوع یادگیری ماشین ها در این زمینه به طور مکرر رخ می دهد.

- PyTorch、JAX 和 TensorFlow هر کدام با CUDA خود را متصل می کنند
- 模型库会锁定特定框架版本
-          `pip install` 会覆盖先前安装的内容
- CUDA 11.8  ساخت و ساز با CUDA 12.x  راننده نمی تواند با استفاده باشد، برعکس

解决方法: هر پروژه با استفاده از محیط جداگانه، دارای یک بسته ی خاص خود است.

## مفهوم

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

## 动手实现(بنیادش کنید)

### 方案 1:uv venv,推(اختیار 1: uv venv (توصیه می شود))

`uv`سریع ترین پیتون 包管理器 (پیکیج مدیر) ، از پیپ 快 10100 倍.

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh

uv python install 3.12

cd your-project
uv venv
source .venv/bin/activate
```

انبساغ:

```bash
uv pip install torch numpy
```

یک قدم ایجاد با داشتن`pyproject.toml`پروژه:

```bash
uv init my-ai-project
cd my-ai-project
uv add torch numpy matplotlib
```

### 方案 2:venv,内置工具(اختیار 2:venv (بنیاد شده))

اگه نتونستم نصب کنم`uv`، میتونم از پایتون استفاده کنم`venv`:

```bash
python3 -m venv .venv
source .venv/bin/activate  # Linux/macOS
.venv\Scripts\activate     # Windows

pip install torch numpy
```

.`uv`آهسته، اما اگه پایتون رو نصب کرد میتونم ازش استفاده کنم

### 方案 3:کنڈا,按需使用(اختیار 3: کنڈا (وقتی به آن نیاز دارید))

Conda می تواند CUDA  ابزار包、cuDNN 和 C 库等 را مدیریت کند غیر از پایتون بستگی دارد.

-  نیاز به نسخه خاصی از CUDA  ابزار بسته, اما نمی خواهد در سیستم نصب
- استفاده از اشتراک گذاری گروه، نمی توان نصب سیستم包
- 某库的安装说明要求使用公寓

```bash
# Install miniconda (not the full Anaconda)
curl -LsSf https://repo.anaconda.com/miniconda/Miniconda3-latest-Linux-x86_64.sh -o miniconda.sh
bash miniconda.sh -b

conda create -n myproject python=3.12
conda activate myproject

conda install pytorch torchvision torchaudio pytorch-cuda=12.4 -c pytorch -c nvidia
```

记住一条规则: اگر با کنتا استفاده کنید 管理某环境,就用 کنتا استفاده کنید 管理该环境中的所有包──在conta 环境中混用`pip install`، باعث می شود که تعتمد های تعمیری را از بین بردن دشوار باشد.

### 本课程:按阶段管理环境(برای این دوره: استراتژی مرحله ای)

شما می توانید برای کل مجموعه ی کلاس ها یک محیط ایجاد کنید، اما این کار را نکنید.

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

`code/env_setup.sh`در میان این کتاب ها، محیط پایه ی این دوره ایجاد می شود.

## pyproject.toml 基础(pyproject.toml اصول)

هر پروژه پایتون باید یکی داشته باشه`pyproject.toml`، با يه پرونده عوضش کن`setup.py``setup.cfg`و`requirements.txt`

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

بعدش نصب شد:

```bash
uv pip install -e ".[torch]"    # base + PyTorch
uv pip install -e ".[llm]"     # base + LLM SDKs
uv pip install -e ".[torch,llm]" # everything
```

## 锁文件(لاکفایل)

锁文件将每个依赖 (包括传递依赖) 锁定到确切版本,以保证可复现性: هر کس از طریق نصب فایل های قفل شده، کاملاً یک بسته را دریافت می کند.

```bash
# uv generates uv.lock automatically when using uv add
uv add numpy

# pip-tools approach
uv pip compile pyproject.toml -o requirements.lock
uv pip install -r requirements.lock
```

پس از اينکه همه اين پرونده ها رو به گيت ارسال کنن، از طريق نصب پرونده ها مي تونن نسخه ي مشابه رو بدست بيارن.

## 常见错误(خطای رایج)

### 1. 整局安装 (تولید جهانی)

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

### 2. 混用 پایپ 和 conda(مکس کردن پایپ و کوندا)

```bash
conda create -n myenv python=3.12
conda activate myenv
conda install pytorch -c pytorch
pip install some-other-package   # BAD: can break conda's dependency tracking
conda install some-other-package # GOOD: let conda manage everything
```

اگر باید در کنتا استفاده کنیم، اول همه کنتا را نصب کنیم، آخر دوباره این کنتا را نصب کنیم.

### 3. 忘记激活环境( فراموش کردن فعال کردن)

```bash
python train.py           # uses system Python, missing packages
source .venv/bin/activate
python train.py           # uses project Python, packages found
```

shell 提示符应显示环境名称:

```text
(.venv) $ python train.py
```

### 4. 将 .venv 提交到 git(تعهد .venv به git)

```bash
echo ".venv/" >> .gitignore
```

环境虚拟大小通常为200MB2GB 它们只适用于本机,不能直接移植到其他机器 应改为提交 `pyproject.toml`و پرونده های بسته شده

### 5. CUDA 版本不匹配( نسخه CUDA مطابقت ندارد)

```bash
nvidia-smi                # shows driver CUDA version (e.g., 12.4)
python -c "import torch; print(torch.version.cuda)"  # shows PyTorch CUDA version

# These must be compatible.
# PyTorch CUDA version must be <= driver CUDA version.
```

## 实际应用(استفاده کنید)

运行配置脚本,创建课程环境:

```bash
bash phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh
```

اين در فهرست مخزن مياد`.venv`,并安装,验证核心依赖

## تمرینات

1. 运行 `env_setup.sh`، تمام چک ها رو تایید کن
2.  ایجاد یک محیط مجازی دوم، در میان آن نصب نسخه های مختلف از numpy، تایید دو محیط از یکدیگر جدا
3. برای یک پروژه همزمان نیاز به PyTorch و SDK انسان نویسی`pyproject.toml`
4. پس از همه جا، یک بسته نصب کنید، محل نصب آن را مشاهده کنید و بعد آن را بردارید.

### 提示(مسلحات)

**练习 1。**از فهرست مخزن`bash phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh`◊ به صورت مرحله ای خواندن و انتشار؛ اگر یک برنامه بازرسی شکست خورده باشد، پس از اصلاح آن برنامه دوباره اجرا شود تا تمام برنامه ها از طریق بررسی عبور کنند.

**练习 2。**در پرونده های جدید`uv venv`创建第二环境, kích hoạt nó,并指定版本号安装较旧版本的 numpy(例如 `numpy==1.26.4`)― در دو محیط مختلف`python -c "import numpy; print(numpy.__version__)"`؛ دو نسخه تولید شده باید متفاوت باشد.

**练习 3。**مثال هایی که در پروژه.toml 基础  در اینجا آمده است، برای شروع، در`dependencies`. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .`torch`و`anthropic`在新环境中运行 `uv pip install -e .`یا`uv sync`وقتی دو بسته وارد می شوند، فایل درست است.

**练习 4。**退出所有虚拟环境,运行 `pip install --user <small package>`، سپس اجرا کنید`pip show <package>`نه نگاه کن`Location`یک行... ادامه استفاده`pip uninstall <package>`اونو بردار، دوباره انجامش بده`pip show`تایید شد که برداشته شده

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 虚拟环境（Virtual Environment） | “一个 venv” | 包含 Python 解释器和包的隔离目录，独立于系统 Python |
| 锁文件（Lockfile） | “锁定的依赖” | 列出所有包及其确切版本的文件，保证不同机器安装结果一致 |
| pyproject.toml | “新版 setup.py” | 标准 Python 项目配置文件，替代 setup.py/setup.cfg/requirements.txt |
| 传递依赖（Transitive Dependency） | “依赖的依赖” | 包 B 依赖 C；如果安装的 A 依赖 B，那么 C 就是 A 的传递依赖 |
| CUDA 版本不匹配（CUDA Mismatch） | “我的 GPU 不工作了” | 编译 PyTorch 所用的 CUDA 版本与 GPU 驱动支持的版本不同 |
