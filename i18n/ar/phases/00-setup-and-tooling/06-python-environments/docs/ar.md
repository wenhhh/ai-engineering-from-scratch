# بيثون 环境(بيثون بيئات)

> يعتمد على جهنم (إدمان الجحيم)

**Type:** Build
**Languages:** Shell
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 學习目標 (تعليم أهداف)

- استخدام `uv`.`venv`أو`conda`创建隔离的虚拟环境
- 编写包含可选依赖组的 `pyproject.toml`,并生成锁文件(Lockfile) لضمان قابلية التكديل
- 诊断并修复常见问题:全局安装、混用 pip/conda、CUDA 版本不匹配
- استراتيجية بيئية تتميز بتقسيم المشاريع على مراحل تتمثل في الصراع

## مشكلة (المشكلة)

أنت على مشروع صغير تم تثبيت PyTorch 2.4 . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

هذا هو الوضع الذي يحدث في العمل في الآلات التعلم الآلي، ويتضمن أسباب:

- PyTorch、JAX 和 TensorFlow كل من ضم مع CUDA الخاص بك 绑定(Binding)
- 模型库会锁定特定框架版本
-  全局`pip install`会覆盖先前安装 المحتوى
- CUDA 11.8  تشكيل مع CUDA 12.x  المحركات غير قادرة على التوافق

حل: كل مشروع يستخدم بيئة منفصلة، تمتلك مجموعة خاصة به.

## مفهوم (المفهوم)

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

## 动手实现(بنيها)

### 方案 1:vv,推(الخيار 1:v (توصيبه))

`uv`هو أسرع Python 包管理器 (مدير الحزمة) ،比 pip 快 10100 倍── سوف يكون بيئة افتراضية、Python 版本和依赖解析(Dependency Resolution) مدمج في أداة واحدة للإدارة──

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh

uv python install 3.12

cd your-project
uv venv
source .venv/bin/activate
```

انزلا:

```bash
uv pip install torch numpy
```

قدم إقامة مع`pyproject.toml`من المشاريع:

```bash
uv init my-ai-project
cd my-ai-project
uv add torch numpy matplotlib
```

### 方案 2:env,内置工具(خيار 2:env (المبني)

إذا لم يتم تثبيتها`uv`، يمكن استخدام Python 自带的`venv`:

```bash
python3 -m venv .venv
source .venv/bin/activate  # Linux/macOS
.venv\Scripts\activate     # Windows

pip install torch numpy
```

انها مقارنة`uv`لكن إذا قمت بتثبيت بايثون يمكنك استخدامها

### 方案 3:conda,按需使用: الخيار 3: conda (عندما تحتاجها)

يمكن لـ Conda إدارة CUDA 工具包、cuDNN 和 C 库等 غير Python يعتمد على:

- تحتاج إلى إصدار معين من CUDA  المعدات، ولكن لا تريد تثبيتها في النظام
- استخدام المجموعة المشتركة، لا يمكن تركيب نظام
- 某库的安装说明要求使用公寓

```bash
# Install miniconda (not the full Anaconda)
curl -LsSf https://repo.anaconda.com/miniconda/Miniconda3-latest-Linux-x86_64.sh -o miniconda.sh
bash miniconda.sh -b

conda create -n myproject python=3.12
conda activate myproject

conda install pytorch torchvision torchaudio pytorch-cuda=12.4 -c pytorch -c nvidia
```

记住一条规则: إذا كنت تستخدم الحيّة 管理某环境,就用 الحيّة 管理该环境中的所有包──在户外 环境中混用 `pip install`، سيؤدي إلى صراع في التبعية

### 本课程:按阶段管理环境 ((للمقرر: استراتيجية المرحلة)

يمكنك إنشاء بيئة لمجموعة كاملة من الدورات، ولكن لا تفعل ذلك.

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

`code/env_setup.sh`وخلق الكتب الإعدادية للبيئة الأساسية لهذا البرنامج.

## pyproject.toml 基础(pyproject.toml أساسيات)

كل مشروع Python يجب أن يكون له`pyproject.toml`، مع ملف بديل`setup.py`.`setup.cfg`和 `requirements.txt`.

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

ثمّ إضافة:

```bash
uv pip install -e ".[torch]"    # base + PyTorch
uv pip install -e ".[llm]"     # base + LLM SDKs
uv pip install -e ".[torch,llm]" # everything
```

## 锁文件(ملفات القفل)

锁文件将每个依赖 (include传递依赖) 转移依赖) 锁定到确切版本,以保证可复现性: أي شخص من خلال تثبيت الملفات المُحلقة، سيتم الحصول على نفس الحزمة تماماً.

```bash
# uv generates uv.lock automatically when using uv add
uv add numpy

# pip-tools approach
uv pip compile pyproject.toml -o requirements.lock
uv pip install -r requirements.lock
```

بعد أن يتم إرسال الملفات إلى مخزن آخرين، يمكن الحصول على نفس النسخة من خلال إرسال الملفات.

## 常见错误(خطأ شائع)

### 1. 全局安装 ((تثبيت عالمي)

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

### 2. 混用 pip 和 conda(خلاط المياه والكود)

```bash
conda create -n myenv python=3.12
conda activate myenv
conda install pytorch -c pytorch
pip install some-other-package   # BAD: can break conda's dependency tracking
conda install some-other-package # GOOD: let conda manage everything
```

إذا كان يجب استخدام بعض الحزم فقط من خلال الحزمة ، أولاً ، ووضع كل الحزمة ، وأخيراً ، ووضع الحزمة مرة أخرى.

### 3. 忘记激活环境(نسى تنشيطها)

```bash
python train.py           # uses system Python, missing packages
source .venv/bin/activate
python train.py           # uses project Python, packages found
```

shell 提示符应显示环境名称:

```text
(.venv) $ python train.py
```

### 4. 将 .venv 提交到 git(التزام .venv إلى git)

```bash
echo ".venv/" >> .gitignore
```

الحجم المميز للمحيط الافتراضي عادة ما يكون 200MB2GB.`pyproject.toml`و أوراق القفل

### 5. (CUDA 版本不匹配(انطباع نسخة (CUDA)

```bash
nvidia-smi                # shows driver CUDA version (e.g., 12.4)
python -c "import torch; print(torch.version.cuda)"  # shows PyTorch CUDA version

# These must be compatible.
# PyTorch CUDA version must be <= driver CUDA version.
```

## 实际应用(استعمل ذلك)

运行配置脚本,创建课程环境:

```bash
bash phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh
```

هذا سوف يُنشأ في قائمة المخزن`.venv`,并安装、验证核心依赖――

## 练习(تمارين)

1. 运行 `env_setup.sh`, تأكيد كل المراقبة
2. إنشاء بيئة افتراضية ثانية، وتثبيت إصدارات مختلفة من بينها، وتحديد البيئتين منفصلة عن بعضها البعض
3. وذلك في الوقت نفسه يحتاجون إلى كتابة مشروعات PyTorch و SDK Anthropic`pyproject.toml`
4. فيتمّ إعداد المجموعة الكاملة لتثبيت الحزمة، ثمّ تحميلها

### 提示(معلومات)

**练习 1。**من مخزن الجذور`bash phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh`◊ كل مرة تقرأ النتائج إذا فشلت عملية التفتيش، قم بإعادة تشغيل الكتب بعد إصلاحها حتى يتم إجراء جميع عمليات التفتيش.

**练习 2。**في الملفات الجديدة`uv venv`创建第二环境,激活它,并指定版本号安装比旧版本的numpy(例如 `numpy==1.26.4`■ ■ في بيئتين مختلفة`python -c "import numpy; print(numpy.__version__)"`يجب أن تكون الإصدارات المختلفة

**练习 3。**مثال على هذا المشروع`dependencies`أسفل`torch`和 `anthropic`在新环境中运行 `uv pip install -e .`أو`uv sync`عندما يتم إدخال كل الحمولتين دون إشارة خطأ، فإن الملفات هي إعداد صحيحة.

**练习 4。**退出所有虚拟环境,运行 `pip install --user <small package>`، ثم تنفيذ `pip show <package>`لم تُشاهد`Location`-إستمرّ في استخدامها`pip uninstall <package>`إزالتها، إعادة التنقل مرة أخرى`pip show`تأكيد تم نقله

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 虚拟环境（Virtual Environment） | “一个 venv” | 包含 Python 解释器和包的隔离目录，独立于系统 Python |
| 锁文件（Lockfile） | “锁定的依赖” | 列出所有包及其确切版本的文件，保证不同机器安装结果一致 |
| pyproject.toml | “新版 setup.py” | 标准 Python 项目配置文件，替代 setup.py/setup.cfg/requirements.txt |
| 传递依赖（Transitive Dependency） | “依赖的依赖” | 包 B 依赖 C；如果安装的 A 依赖 B，那么 C 就是 A 的传递依赖 |
| CUDA 版本不匹配（CUDA Mismatch） | “我的 GPU 不工作了” | 编译 PyTorch 所用的 CUDA 版本与 GPU 驱动支持的版本不同 |
