# पायथन 环境(पायथन वातावरण)

> 依赖地狱 (निर्भरता नरक) 确实存在──虚拟环境 (虚拟环境) 虚拟环境 (虚拟环境) 就是解药──

**Type:** Build
**Languages:** Shell
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 学习目标 (शिक्षा उद्देश्य)

- उपयोग `uv``venv`या `conda`创建隔离的虚拟环境
- 编写包含可选依赖组的 `pyproject.toml`,并生成锁文件(लॉकफाइल) को सुनिश्चित करने के लिए可复现性(पुनर्निमाण)
- 诊断并修复常见问题:全局安装、混用 pip/conda、CUDA  संस्करण असंगत
- संघर्ष पर निर्भर परियोजनाओं के कार्यान्वयन के लिए चरणबद्ध पर्यावरण रणनीति

## 问题(प्रश्न)

आप एक माइक्रो-ट्यूनिंग परियोजना के लिए PyTorch 2.4 स्थापित करते हैं। अगला सप्ताह, एक अन्य परियोजना के लिए, क्योंकि CUDA  निर्माण संस्करण लॉक किया गया है, PyTorch 2.1 की आवश्यकता होती है।

यही कारण है कि यह अक्सर एआई/मशीन लर्निंग (ML) में होता है।

- PyTorch、JAX 和 TensorFlow अलग अलग अपने स्वयं के CUDA  बंधन(बंद)
- 模型库会锁定特定框架版本
- 全局 `pip install`会覆盖先前安装 की सामग्री
- CUDA 11.8  निर्माण CUDA 12.x  ड्राइवर असमर्थ उपयोग, उलट

समाधानः प्रत्येक परियोजना का उपयोग स्वतंत्र रूप से अलग वातावरण, अपने स्वयं के एक सेट है।

## 概念(कन्सेप्ट)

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

## 动手实现(यह निर्माण)

### 方案 1:uv venv,推(विकल्प 1: uv venv (अनुशंसित))

`uv`️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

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

एक कदम निर्माण के साथ `pyproject.toml`के परियोजनाएं:

```bash
uv init my-ai-project
cd my-ai-project
uv add torch numpy matplotlib
```

### 方案 2:venv,内置工具(विकल्प 2:venv (बनाया गया)

यदि स्थापित नहीं किया जा सकता `uv`, पायथन से स्वयं का उपयोग कर सकते हैं `venv`:

```bash
python3 -m venv .venv
source .venv/bin/activate  # Linux/macOS
.venv\Scripts\activate     # Windows

pip install torch numpy
```

यह तुलना `uv`धीमी गति से, लेकिन जब तक आप पायथन स्थापित कर सकते हैं।

### 方案 3:conda,按需使用(विकल्प 3:conda (जब आपको इसकी आवश्यकता हो)

Conda को CUDA 工具包、cuDNN 和 C 库等等 को प्रबंधित किया जा सकता है, जो कि Python पर निर्भर नहीं करता हैः

- 需要特定版本的 CUDA 工具包, लेकिन सिस्टम के दायरे में स्थापित नहीं करना चाहता
- उपयोग साझा समूह, स्थापित नहीं किया जा सकता
- 某库的安装说明要求使用公寓

```bash
# Install miniconda (not the full Anaconda)
curl -LsSf https://repo.anaconda.com/miniconda/Miniconda3-latest-Linux-x86_64.sh -o miniconda.sh
bash miniconda.sh -b

conda create -n myproject python=3.12
conda activate myproject

conda install pytorch torchvision torchaudio pytorch-cuda=12.4 -c pytorch -c nvidia
```

记住一条规则: यदि आप किसी वातावरण का प्रबंधन करते हैं, तो उस वातावरण में सभी वस्तुओं का प्रबंधन करें।`pip install`, निर्भरता संघर्ष को दूर करना मुश्किल होगा।

### 本课程:按阶段管理环境(इस कोर्स के लिएः प्रति चरण रणनीति)

आप पूरे पाठ्यक्रम के लिए एक वातावरण बना सकते हैं, लेकिन ऐसा न करें। विभिन्न चरणों में विभिन्न निर्भरताएं होती हैं, कभी-कभी वे संघर्ष करते हैं।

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

`code/env_setup.sh`मध्यपाठिकालय इस पाठ्यक्रम के आधारभूत वातावरण का निर्माण करेगा।

## pyproject.toml 基础(pyproject.toml मूल बातें)

प्रत्येक पायथन परियोजनाओं में एक होना चाहिए`pyproject.toml`, एक फ़ाइल के साथ प्रतिस्थापित `setup.py``setup.cfg`和 `requirements.txt`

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

फिर स्थापित करेंः

```bash
uv pip install -e ".[torch]"    # base + PyTorch
uv pip install -e ".[llm]"     # base + LLM SDKs
uv pip install -e ".[torch,llm]" # everything
```

## 锁文件(लॉकफ़ाइल)

锁文件将每一个依赖 (transitive dependence) 锁定到确切版本,以保证可复现性: किसी भी व्यक्ति द्वारा लॉक फ़ाइल स्थापित, सभी को पूरी तरह से एक ही पैकेज प्राप्त होगा।

```bash
# uv generates uv.lock automatically when using uv add
uv add numpy

# pip-tools approach
uv pip compile pyproject.toml -o requirements.lock
uv pip install -r requirements.lock
```

लॉक फाइल को जमा कर दिया जाएगा। अन्य लोग इसे जमा कर देंगे।

## 常见错误(आम गलतियाँ)

### 1. 全局安装 (विश्व स्तर पर स्थापित)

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

### 2. 混用 पाइप 和 conda(मिश्रण पाइप और conda)

```bash
conda create -n myenv python=3.12
conda activate myenv
conda install pytorch -c pytorch
pip install some-other-package   # BAD: can break conda's dependency tracking
conda install some-other-package # GOOD: let conda manage everything
```

यदि कॉन्डा में पाइप का उपयोग करना आवश्यक हो तो कुछ पैक केवल पाइप के माध्यम से ही स्थापित हो सकते हैं, पहले सभी कॉन्डा 包 को स्थापित करें, अंतिम पुनः स्थापित करें पाइप 包 ⋅

### 3. 忘记激活环境(सक्रिय करना भूलना)

```bash
python train.py           # uses system Python, missing packages
source .venv/bin/activate
python train.py           # uses project Python, packages found
```

shell 提示符应显示环境名称:

```text
(.venv) $ python train.py
```

### 4. 将 .venv 提交到 git(Committing .venv to git)

```bash
echo ".venv/" >> .gitignore
```

虚拟环境大小通常为200MB2GB──它们只适用于本机,不能直接移植到其他机器──应改为提交`pyproject.toml`और लॉक फाइलों

### 5. CUDA  संस्करण不匹配(CUDA संस्करण असंगत)

```bash
nvidia-smi                # shows driver CUDA version (e.g., 12.4)
python -c "import torch; print(torch.version.cuda)"  # shows PyTorch CUDA version

# These must be compatible.
# PyTorch CUDA version must be <= driver CUDA version.
```

## 实际应用(इसे उपयोग करें)

运行配置脚本,创建课程环境:

```bash
bash phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh
```

यह भंडारण में रैंक सूची में बनाया जाएगा ।`.venv`,并安装、验证核心依赖──

## 练习(अनुশীলन)

1. 运行 `env_setup.sh`, सभी जांच की पुष्टि
2. दूसरा आभासी वातावरण बनाना, जिसमें विभिन्न संस्करणों की स्थापना की जाए, दो वातावरणों को एक दूसरे से अलग करना
3. एक साथ PyTorch और मानव SDK के लिए परियोजनाओं को लिखने की आवश्यकता है ।`pyproject.toml`
4. इसलिए, एक बैग को स्थापित करने के लिए, इसे स्थापित करने के लिए, और फिर इसे उतारने के लिए।

### 提示(सूझाव)

**练习 1。**भंडारणमूल सूची से运行 `bash phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh`◊ प्रत्येक चरण में आउटपुट पढ़ें; यदि कोई जांच विफल हो जाती है, तो उस पर सुधार करें और पूरी जांच के बाद पुनः कार्यवाही करें।

**练习 2。**नए दस्तावेजों में उपयोग`uv venv`创建第二环境,激活它,并指定版本号安装较旧版本的 numpy(例如 `numpy==1.26.4`)― दो वातावरणों में अलग-अलग परिचालन`python -c "import numpy; print(numpy.__version__)"`; आउटपुट दो संस्करणों को अलग होना चाहिए।

**练习 3。**इस परियोजना के लिए एक उदाहरण है।`dependencies`नीचे सूचीबद्ध`torch`和 `anthropic`在新环境中运行 `uv pip install -e .`या `uv sync`; जब दो पैकेज में कोई त्रुटि नहीं होती है, तो फाइल सही रूप से तैनात होती है।

**练习 4。**退出所有虚拟环境,运行 `pip install --user <small package>`, फिर निष्पादित `pip show <package>``Location`एक पंक्ति `pip uninstall <package>` इसे उतारना, फिर से एक बार चलाना `pip show`确认已被移除──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 虚拟环境（Virtual Environment） | “一个 venv” | 包含 Python 解释器和包的隔离目录，独立于系统 Python |
| 锁文件（Lockfile） | “锁定的依赖” | 列出所有包及其确切版本的文件，保证不同机器安装结果一致 |
| pyproject.toml | “新版 setup.py” | 标准 Python 项目配置文件，替代 setup.py/setup.cfg/requirements.txt |
| 传递依赖（Transitive Dependency） | “依赖的依赖” | 包 B 依赖 C；如果安装的 A 依赖 B，那么 C 就是 A 的传递依赖 |
| CUDA 版本不匹配（CUDA Mismatch） | “我的 GPU 不工作了” | 编译 PyTorch 所用的 CUDA 版本与 GPU 驱动支持的版本不同 |
