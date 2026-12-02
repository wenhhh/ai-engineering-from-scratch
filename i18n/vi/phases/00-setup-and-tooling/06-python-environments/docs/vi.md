# Python 环境(Python môi trường)

> 依赖地狱 (Dependency Hell) thực sự tồn tại.

**Type:** Build
**Languages:** Shell
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng `uv``venv`Hoặc`conda`创建隔离的虚拟环境
- 编写包含可选依赖组的 `pyproject.toml`,并生成锁文件(Lockfile) để đảm bảo khả năng tái tạo (Reproducibility)
- 诊断并修复常见问题: 全局安装、混用 pip/conda、CUDA 版本不匹配
- Các chiến lược môi trường phân chia theo giai đoạn để thực hiện các dự án dựa trên xung đột

## 问题(Vấn đề)

Bạn đã cài đặt PyTorch 2.4 cho một dự án (được điều chỉnh tốt) .

Đây là tình huống thường xảy ra trong công việc AI/Machine Learning,ML, các lý do bao gồm:

- PyTorch、JAX 和 TensorFlow từng tự kèm theo CUDA của riêng mình 绑定(Binding)
- 模型库会锁定特定框架版本
- toàn cảnh`pip install`会覆盖先前安装的内容
- CUDA 11.8  cấu trúc với CUDA 12.x  động cơ không thể sử dụng, ngược lại

Giải pháp: Mỗi dự án sử dụng môi trường riêng biệt, có một bộ gói riêng của mình.

## 概念(The Concept)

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

## 动手实现(Construit It)

### 方案 1:uv venv,推(Nhân lựa 1: uv venv (Tắc nghị))

`uv`là tốc độ nhanh nhất Python 包管理器 (Paket Manager), hơn pip 快 10100 倍── nó sẽ được thực hiện trong môi trường ảo, Python 版本和依赖解析 (Dependency Resolution) được tích hợp trong một công cụ quản lý──

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh

uv python install 3.12

cd your-project
uv venv
source .venv/bin/activate
```

Ưu điểm:

```bash
uv pip install torch numpy
```

Một bước tạo ra với `pyproject.toml`Các dự án:

```bash
uv init my-ai-project
cd my-ai-project
uv add torch numpy matplotlib
```

### 方案 2:venv,内置工具(n lựa chọn 2:venv (đã được tích hợp)

Nếu không thể lắp `uv`, có thể sử dụng Python tự带 `venv`- Có thể là:

```bash
python3 -m venv .venv
source .venv/bin/activate  # Linux/macOS
.venv\Scripts\activate     # Windows

pip install torch numpy
```

Nó hơn `uv`慢, nhưng nếu cài đặt Python thì có thể sử dụng.

### 方案 3:conda,按需使用(选3:conda (Khi bạn cần nó))

Conda có thể quản lý CUDA 工具包、cuDNN 和 C 库等非 Python phụ thuộc vào:

- 需要特定版本的 CUDA 工具包, nhưng không muốn cài đặt trong phạm vi hệ thống
- Sử dụng tập hợp chia sẻ, không thể cài đặt hệ thống包
- 某库的安装说明要求使用公寓

```bash
# Install miniconda (not the full Anaconda)
curl -LsSf https://repo.anaconda.com/miniconda/Miniconda3-latest-Linux-x86_64.sh -o miniconda.sh
bash miniconda.sh -b

conda create -n myproject python=3.12
conda activate myproject

conda install pytorch torchvision torchaudio pytorch-cuda=12.4 -c pytorch -c nvidia
```

记住一条规则: Nếu sử dụng conda 管理某环境,就用 conda 管理该环境中的所有包──在 conda 环境中混用`pip install`, sẽ gây ra khó khăn để loại bỏ các xung đột phụ thuộc.

### 本课程:按阶段管理环境(Đối với khóa học này: Chiến lược từng giai đoạn)

Bạn có thể tạo ra một môi trường cho toàn bộ bộ các khóa học, nhưng đừng làm như vậy.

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

`code/env_setup.sh`Trung tâm văn bản sẽ tạo ra cơ sở môi trường của chương trình này.

## pyproject.toml 基础(pyproject.toml Basics)

Mỗi dự án Python đều nên có một dự án`pyproject.toml`, dùng một tài liệu thay thế `setup.py``setup.cfg`和 `requirements.txt`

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

Sau đó cài đặt:

```bash
uv pip install -e ".[torch]"    # base + PyTorch
uv pip install -e ".[llm]"     # base + LLM SDKs
uv pip install -e ".[torch,llm]" # everything
```

## 锁文件(Lockfiles)

锁文件将每个依赖 (include传递依赖) 锁定到确切版本,以保证可复现性: ai cũng được cài đặt bằng khóa, đều sẽ nhận được gói hoàn toàn giống nhau.

```bash
# uv generates uv.lock automatically when using uv add
uv add numpy

# pip-tools approach
uv pip compile pyproject.toml -o requirements.lock
uv pip install -r requirements.lock
```

Để cài đặt các file được gửi đến Git.

## 常见错误(Những sai lầm phổ biến)

### 1. 全局安装(Sắp đặt trên toàn cầu)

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

### 2. 混用 pip 和 conda(Xúc hợp ống và conda)

```bash
conda create -n myenv python=3.12
conda activate myenv
conda install pytorch -c pytorch
pip install some-other-package   # BAD: can break conda's dependency tracking
conda install some-other-package # GOOD: let conda manage everything
```

Nếu cần phải sử dụng ống trong con số, một số gói chỉ có thể qua ống, trước tiên lắp đặt tất cả các con số, cuối cùng lắp đặt lại ống.

### 3. 忘记激活环境(Hãy quên kích hoạt)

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

虚拟环境大小通常为200MB2GB──它们 chỉ适用于本机, không thể trực tiếp được chuyển sang các máy khác──应改为提交`pyproject.toml`Và các tài liệu khóa.

### 5. CUDA 版本不匹配(CUDA phiên bản không phù hợp)

```bash
nvidia-smi                # shows driver CUDA version (e.g., 12.4)
python -c "import torch; print(torch.version.cuda)"  # shows PyTorch CUDA version

# These must be compatible.
# PyTorch CUDA version must be <= driver CUDA version.
```

## 实际应用( Sử dụng nó)

运行配置脚本, tạo môi trường khóa học:

```bash
bash phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh
```

Nó sẽ được tạo ra trong thư mục kho .`.venv`,并安装,验证核心依赖.

## 练习(Các bài tập)

1. 运行 `env_setup.sh`, xác nhận tất cả kiểm tra thông qua
2. Tạo một môi trường ảo thứ hai, trong đó lắp đặt các phiên bản khác nhau của numpy, xác nhận hai môi trường tách biệt với nhau
3. Để cùng một lúc cần PyTorch và Anthropic SDK viết các dự án `pyproject.toml`
4. Vì vậy, toàn局 cài đặt một gói, quan sát vị trí cài đặt của nó, sau đó gỡ bỏ

### 提示(Công cớ)

**练习 1。**Từ kho hàng hóa`bash phases/00-setup-and-tooling/06-python-environments/code/env_setup.sh`◊ từng bước đọc xuất; Nếu một mục kiểm tra thất bại, sửa lại một mục sau đó chạy lại văn bản cho đến khi tất cả các mục kiểm tra thông qua.

**练习 2。**Trong tài liệu mới`uv venv`创建第二环境, kích hoạt nó,并指定版本号安装较旧版本的 numpy(例如 `numpy==1.26.4`(■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■`python -c "import numpy; print(numpy.__version__)"`; xuất phát hai phiên bản phải khác nhau.

**练习 3。**Ví dụ trong 以pyproject.toml 基础 để khởi điểm, trong`dependencies` 下列出 `torch`和 `anthropic`在新环境中运行 `uv pip install -e .`Hoặc`uv sync`Khi hai gói đều có thể không có thông báo nhập khẩu, tài liệu đó là định dạng chính xác.

**练习 4。**退出所有虚拟环境,运行 `pip install --user <small package>`, rồi thực hiện`pip show <package>`Không xem`Location`Một đường.`pip uninstall <package>`卸载 nó,运行 lại một lần `pip show`确认已被移除──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 虚拟环境（Virtual Environment） | “一个 venv” | 包含 Python 解释器和包的隔离目录，独立于系统 Python |
| 锁文件（Lockfile） | “锁定的依赖” | 列出所有包及其确切版本的文件，保证不同机器安装结果一致 |
| pyproject.toml | “新版 setup.py” | 标准 Python 项目配置文件，替代 setup.py/setup.cfg/requirements.txt |
| 传递依赖（Transitive Dependency） | “依赖的依赖” | 包 B 依赖 C；如果安装的 A 依赖 B，那么 C 就是 A 的传递依赖 |
| CUDA 版本不匹配（CUDA Mismatch） | “我的 GPU 不工作了” | 编译 PyTorch 所用的 CUDA 版本与 GPU 驱动支持的版本不同 |
