# 开发环境 (محيط و محیط زیست)

> ابزار مي تونه طرز فکرت رو شکل بده.

**Type:** Build
**Languages:** Python, Node.js, Rust
**Prerequisites:** 无
**Time:** ~45 分钟

## 学习目标 (هدف های یادگیری)

- از صفر تنظیم پایتون 3.11+、Node.js 20+ 和 Rust 工具链(Toolchain)
- 配置虚拟环境(Virtual Environment) و包管理器(پاکج مدیر) ،实现可复现构建
- 验证能否通过 CUDA/MPS استفاده از پردازشگر图形(GPU) ،并运行一次张量(Tensor)测试运算
- فهم سیستم 包 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时 运行时

## 问题(مشکل)

شما در حال حاضر با استفاده از پایتون, تایپ اسکریپت, رست و جولیا, در 500 قسمت دیگر آموزش مهندسی هوش مصنوعی (AI Engineering) می خواهید.

خیلی ها از تنظیمات محیط عبور می کنند و بعد چند ساعت می گذرند که واردات و اشتباهات و تعارض نسخه و کودای را بررسی می کنند.

## مفهوم

AI 工程环境 به چهار طبقه تقسیم شده است:

```mermaid
graph TD
    A["4. AI/机器学习（ML）库\nPyTorch、JAX、transformers 等"] --> B["3. 语言运行时\nPython 3.11+、Node 20+、Rust、Julia"]
    B --> C["2. 包管理器\nuv、pnpm、cargo、juliaup"]
    C --> D["1. 系统基础\n操作系统、shell、git、编辑器、GPU 驱动"]
```

ما از پايين بالا نصب شده ايم، هر طبقه ي ما به طبقه ي پايينش وابسته است.

```figure
s0-env-stack
```

## 动手实现(بنیادش کنید)

### 第 1 步:系统基础 ( مرحله 1: پایه سیستم)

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

### 第2 步:用 uv 配置 Python( مرحله 2: Python با uv)

ما استفاده می کنیم`uv`: آن را به طور خودکار مدیریت محیط مجازی  10100 倍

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

### 第3 步: تنظیم Node.js با pnpm

استفاده شده برای کلاس های TypeScript، از جمله هوشمند体 (Agent) 模型上下文协议 (MCP) سرور و وب 应用)

```bash
curl -fsSL https://fnm.vercel.app/install | bash
fnm install 22
fnm use 22

npm install -g pnpm

node -e "console.log('Node', process.version)"
```

فنم نصب ساز سازان`unzip`؛ کمبود که وابسته است ، میخواهم بهت بگم`Not installing fnm due to missing dependencies.`نه بیرون آمد. آن را در لینوکس بالا حل فشار فایل زپ, در macOS بالا از طریق نصب خانگی.`unzip`.Ubuntu、Debian 和 WSL2 可通过步骤 1 的 apt 命令安装它(跳过这个步骤时,运行 `sudo apt install -y unzip`)

**macOS / Apple Silicon（M1/M2/M3/M4）：**اگه برنامه نصب بشه`Error: Cannot install under Rosetta 2 in ARM default prefix (/opt/homebrew)`停止,说明终端运行在 روزتا 2 下(`arch`输出 `i386`), و Homebrew هم اصلی است arm64 版本.`fnm install 22`شروع دوباره اجرا کردن دستورات بالا:

```bash
arch -arm64 brew install fnm
echo 'eval "$(fnm env --use-on-cd)"' >> ~/.zshrc
source ~/.zshrc
```

### 第4 步: زنگ

برای استفاده از دوره های با نیازهای عملکرد بالا، به عنوان مثال استدلال و توسعه سیستم

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

rustc --version
cargo --version
```

### 第5 步:جولیا,可选( مرحله 5:جولیا (اختيار)

با استفاده از کلاس های ریاضی و محاسبات، از مزایای جولیا استفاده کنید.

```bash
curl -fsSL https://install.julialang.org | sh

julia -e 'println("Julia ", VERSION)'
```

### 第 6 步:配置 GPU(若有)( مرحله 6: تنظیم GPU (اگر شما یک))

**NVIDIA (Linux / Windows):**

```bash
nvidia-smi

# Install PyTorch with CUDA
uv pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124
```

**macOS / Apple Silicon（M1/M2/M3/M4）：**ماک از CUDA حمایت نمی کنه، این وضعیت طبیعی است، نه نقص**不要**传入 `--index-url .../cuXXX`(این چرخ ها فقط برای لینوکس / ویندوز مناسب هستند، بنابراین می توانند نصب شوند)

```bash
uv pip install torch torchvision torchaudio
```

验证(适用于所有平台):

```python
import torch
print(f"CUDA available: {torch.cuda.is_available()}")           # False on macOS — expected
print(f"MPS available:  {torch.backends.mps.is_available()}")   # True on Apple Silicon
if torch.cuda.is_available():
    print(f"GPU: {torch.cuda.get_device_name(0)}")
```

没有GPU也没关系──大多数课程可在中央处理器 (中央处理器,CPU) 上运行──对于训练量大的课程,可以使用Google Colab或云端 GPU──

### 第7 步:验证要开始的学习路线( مرحله 7: مسیر را که می خواهید شروع کنید تایید کنید)

تمام دستورات این کلاس باید در فهرست زیرنویس اجرا شوند، یعنی شامل شوند
`README.md`و`phases/`                                                                                                                                                                                                                                                              
开始选路需要的项目──默认跳过后续才会使用的工具,让新学员看
یک نتیجه گیری واضح و نه یک هشدار کامل

开始完整的初学者学习序列:

```bash
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route beginner
```

فقط ميتونم روستا يادگيري رو چک کنم:

```bash
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route ml-foundations
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route llm-engineering
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route agents
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route mcp
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route agent-skills
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route certification
```

اگر میخواستم یکبار پیش بینی و بررسی کنم ابزار انتخاب
及 بعد از استفاده از دوره ها، لطفا اضافه کنید `--show-later`                                                                                                                                                                                                                                                              
شروع کرد راه انتخابش رو

هر آزمایش ناگزیر شکست خورده، مسیر یا خطای وارداتی را نشان می دهد و
具体修复命令──智能体技能(ایجنتی مهارت ها) و认证路线还会显示
需要手动执行的宿主检查, چون Python 脚本无法证明 AI 宿主已经
发现某项技能,也无法证明所选技能作用域可写──

پس از مرور، اولین بخش از دستورات عملی را چاپ می کنم:

```text
Ready to start Beginner course.
Next: python3 phases/01-math-foundations/01-linear-algebra-intuition/code/vectors.py
```

## 实际应用(استفاده کنید)

محیط شما آماده است، می تونیم راه را شروع کنیم.
 کلاس نیاز به زمان نصب مجدد دارد، نیازی نیست برای آماده سازی کل مجموعه فن آوری و تاخیر در کلاس اول
تمام دوره ها به ابزار زیر استفاده می شود:

| 语言 | 使用阶段 | 包管理器 |
|----------|---------|-----------------|
| Python | 阶段 1–12（机器学习（Machine Learning，ML）、深度学习（Deep Learning，DL）、自然语言处理（Natural Language Processing，NLP）、视觉、音频、大语言模型（Large Language Model，LLM）） | uv |
| TypeScript | 阶段 13–17（工具、智能体、智能体群（Swarm）、基础设施） | pnpm |
| Rust | 阶段 12、15–17（对性能要求高的系统） | cargo |
| Julia | 阶段 1（数学基础） | Pkg |

## 交付成果(باده اش)

این کلاس یک کتاب اثبات شده را منتشر کرده است، هر کسی می تواند آن را برای بررسی محیط زیست خود اجرا کند.

`outputs/prompt-env-check.md`提供一个提示词(Prompt),用于帮助 AI 助手诊断环境问题──

## تمرینات

1. 运行验证脚本并修复所有失败项
2. برای این دوره ایجاد پایتون  مجازی محیط و نصب PyTorch
3. به چهار زبان مختلف برنامه های "سلام دنیا" را نوشته و به صورت تدریجی اجرا می کند.

### 提示(مسلحات)

**练习 1。**از فهرست مخزن`python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route beginner`، اول اصلاح اول خط شکست خورده از چک، دوباره به عمل بعدی بروید. وقتی دوباره از کارنامه شروع می کنید و تمام پروژه های لازم را به اجرا می رسانید، چک تمام می شود.

**练习 2。**در فهرست مخزن`uv venv` ایجاد محیط مجازی، آن را فعال کنید، دوباره مطابق مرحله 6 در دستورات نصب PyTorch.`python -c "import torch; print(torch.__version__)"`اگر چاپ چاپ کتاب شماره،说明安装成功――

**练习 3。**استفاده概念(The Concept) 技术里的四个运行时:Python、基于 Node.js的TypeScript、Rust 和 Julia──各自写一个小文件并分别使用`python3``npx tsx`(Node.js 无法直接运行)`.ts`文件)`cargo run`یا`rustc`و`julia`执行── هر بار که کار می کنی باید پیامت رو چاپ کنی و از کار بریز
