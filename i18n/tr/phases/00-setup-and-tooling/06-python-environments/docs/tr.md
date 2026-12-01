# Python 环境(Python Çevreleri)

> Dependence Hell) gerçekte var.

**Type:** Build
**Languages:** Shell
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 学习目标(Eğitim hedefleri)

- Kullanım`uv`- Evet.`venv`Ya da`conda`创建隔离的虚拟环境
- 编写包含可选依赖组的 `pyproject.toml`,并生成锁文件(Lockfile)
- 诊断并修复常见问题: 全局安装、混用 pip/conda、CUDA 版本不匹配
- Çatışmalara bağlı projelerin aşama aşama olarak uygulanması için çevre stratejisi

## 问题(Problem)

Bir proje için PyTorch 2.4'i yüklediniz. Bir proje için ise CUDA'nın yapılandırma sürümünü kilitlediğiniz için PyTorch 2.1'i kullanıyorsunuz.

İşte bu durum AI/machine learning (Machine Learning, ML) çalışmalarında sıklıkla görülür.

- PyTorch、JAX 和 TensorFlow her türlü kendi CUDA 绑定(Binding)
- Model Kütüphanesi belirli çerçeve sürümlerini kilitleyecek
- Tüm bölge`pip install`会覆盖先前安装'ın içeriği
- CUDA 11.8 Construction with CUDA 12.x  Sürücüler eşleşemez kullanımı, tersine

Çözüm: Her proje bağımsız olarak ayrı bir ortamda çalışır, kendi paketine sahiptir.

## 概念(Konsep)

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

## 动手实现(Build It)

### 方案 1:uv venv,推(Option 1: uv venv (Tavsiye edilir))

`uv`Bu, Python'un en hızlı Python paket yöneticisi (Paket Yöneticisi) olarak bir araç içinde yönetilecek.

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh

uv python install 3.12

cd your-project
uv venv
source .venv/bin/activate
```

Çıkartma:

```bash
uv pip install torch numpy
```

Bir adım yaratmakla beraber`pyproject.toml`Program:

```bash
uv init my-ai-project
cd my-ai-project
uv add torch numpy matplotlib
```

### 方案 2:venv,内置工具(İsteğe 2: venv (İşini yapılmış)

Eğer yüklenemezse`uv`Python'u kullanabilirim.`venv`- ...

```bash
python3 -m venv .venv
source .venv/bin/activate  # Linux/macOS
.venv\Scripts\activate     # Windows

pip install torch numpy
```

- Daha fazla .`uv`- Yavaş ama Python'u yüklersen kullanırsın.

### 方案 3:conda,按需使用(Option 3: conda (Ne zaman ihtiyacınız olursa)

Conda CUDA 工具包、cuDNN 和 C 库等leri yönetilebilir Python'dan farklı olarak aşağıdaki durumlara bağlı olarak kullanılabilir:

- 需要特定版本的 CUDA 工具包,但不想在系统范围内安装
- Kullanıyorum, yükleyemiyorum.
- 某库的安装说明要求使用公寓

```bash
# Install miniconda (not the full Anaconda)
curl -LsSf https://repo.anaconda.com/miniconda/Miniconda3-latest-Linux-x86_64.sh -o miniconda.sh
bash miniconda.sh -b

conda create -n myproject python=3.12
conda activate myproject

conda install pytorch torchvision torchaudio pytorch-cuda=12.4 -c pytorch -c nvidia
```

记住一条规则: Eğer bir konudaki 管理某环境,就用 conda 管理该环境中的所有包──在conda 环境中混用`pip install`Bu, bağımlılıkların çözülmesi zorlaşan bir çatışmaya yol açar.

### 本课程:按阶段管理环境(Bu Kurs için: Per-Phase Strategy)

Tüm dersler için bir ortam oluşturabilirsiniz, ama bunu yapmayın.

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

`code/env_setup.sh`Ortalama metin kurumunun temel ortamını oluşturur.

## pyproject.toml 基础(pyproject.toml Temel)

Her Python projesi bir tane olmalı .`pyproject.toml`, bir dosya ile değiştir .`setup.py`- Evet.`setup.cfg`和 `requirements.txt`- Evet.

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

Sonra da:

```bash
uv pip install -e ".[torch]"    # base + PyTorch
uv pip install -e ".[llm]"     # base + LLM SDKs
uv pip install -e ".[torch,llm]" # everything
```

## 锁文件(Kilt dosyaları)

锁文件将每个依赖 (transitive dependance) 锁定到确切版本,以保证可复现性: Anyone through lock file installation,都将得到完全相同的包──

```bash
# uv generates uv.lock automatically when using uv add
uv add numpy

# pip-tools approach
uv pip compile pyproject.toml -o requirements.lock
uv pip install -r requirements.lock
```

Bu dosyaların hepsini göndermek için, diğerlerinin de deposu açılınca, aynı versiyonu elde edebilirsiniz.

## 常见错误(Gelip gelen hatalar)

### 1. 全局安装 (dünyanın her yerinde kuruluyor)

```bash
pip install torch  # BAD: installs to system Python

source .venv/bin/activate
pip install torch  # GOOD: installs to virtual environment
```

Kontrolü nerede?

```bash
which python       # should show .venv/bin/python, not /usr/bin/python
which pip           # should show .venv/bin/pip
```

### 2. 混用 pip 和 conda(Kompanyonu karıştırmak)

```bash
conda create -n myenv python=3.12
conda activate myenv
conda install pytorch -c pytorch
pip install some-other-package   # BAD: can break conda's dependency tracking
conda install some-other-package # GOOD: let conda manage everything
```

Eğer bir konda içinde bir boru kullanmak gerekiyorsa, önce bütün boruları yükleyip sonra da tekrar yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip yükleyip,

### 3. 忘记激活环境(Aktıratmayı unutuyorum)

```bash
python train.py           # uses system Python, missing packages
source .venv/bin/activate
python train.py           # uses project Python, packages found
```

shell 提示符应显示环境名称:

```text
(.venv) $ python train.py
```

### 4. 将 .venv  git'e göndermek

```bash
echo ".venv/" >> .gitignore
```

Virtual Environment Size: 200MB2GB. Bu cihazlar sadece kendi cihazlarına uygundur.`pyproject.toml`Ve kilitli bir dosya.

### 5. CUDA 版本不匹配(CUDA versiyon eşleşmez)

```bash
nvidia-smi                # shows driver CUDA version (e.g., 12.4)
python -c "import torch; print(torch.version.cuda)"  # shows PyTorch CUDA version

# These must be compatible.
# PyTorch CUDA version must be <= driver CUDA version.
```

## 实际应用(Use It)

运行配置脚本,创建课程环境:

```bash
bash phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh
```

Bu depoda bir kayda yer alacak .`.venv`,并安装、验证核心依赖──

## 练习(Eğitimler)

1. 运行  İşlem`env_setup.sh`, tüm kontrollerin onaylanmasını sağladı
2. Yeni bir sanal ortam oluşturmak, içinde farklı sürümler kurmak, iki ortamın birbirinden ayrı olduğunu belirlemek
3. Aynı zamanda PyTorch ve Anthropic SDK'nin projelerini yazmak için .`pyproject.toml`
4. Çünkü tüm bölge bir paket yükleyip sonra yüklemeyi izliyor.

### 提示(İşaretler)

**练习 1。**Depo kökenli katalogdan `bash phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh`◊ adım adım okuma çıkışı; eğer bir kontrol programı başarısız olursa, tüm kontroller geçene kadar, bir programı düzeltmek için tekrar çalıştırın.

**练习 2。**Yeni bir dosya kullanın`uv venv`创建第二环境,激活它,并指定版本号安装较旧版本的 numpy(例如 `numpy==1.26.4`)──                                                                                                                                                                                                                                                              `python -c "import numpy; print(numpy.__version__)"`Çıkışın iki versiyonu farklı olmalıdır.

**练习 3。**Bu konuda bir örnek olarak,`dependencies`Aşağı sıralar`torch`和 `anthropic`❖ Yeni bir ortamda çalışmak`uv pip install -e .`Ya da`uv sync`Bu iki paket de yanlış bir şekilde aktarılırsa, dosya doğru şekilde düzenlenir.

**练习 4。**Tüm gerçek ortamı terk et, yürüt`pip install --user <small package>`, sonra da gerçekleştirir `pip show <package>`Görme`Location`Bir yolla devam et.`pip uninstall <package>`Çıkar, tekrar yürüt.`pip show`确认已被移除──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 虚拟环境（Virtual Environment） | “一个 venv” | 包含 Python 解释器和包的隔离目录，独立于系统 Python |
| 锁文件（Lockfile） | “锁定的依赖” | 列出所有包及其确切版本的文件，保证不同机器安装结果一致 |
| pyproject.toml | “新版 setup.py” | 标准 Python 项目配置文件，替代 setup.py/setup.cfg/requirements.txt |
| 传递依赖（Transitive Dependency） | “依赖的依赖” | 包 B 依赖 C；如果安装的 A 依赖 B，那么 C 就是 A 的传递依赖 |
| CUDA 版本不匹配（CUDA Mismatch） | “我的 GPU 不工作了” | 编译 PyTorch 所用的 CUDA 版本与 GPU 驱动支持的版本不同 |
