# 开发环境 (المنطقة البيئية)

> أدوات ستشكّل طريقة تفكيرك.

**Type:** Build
**Languages:** Python, Node.js, Rust
**Prerequisites:** 无
**Time:** ~45 分钟

## 學习目標 (تعليم أهداف)

- من التكوين الصفري Python 3.11+、Node.js 20+ 和 Rust 工具链(سلسلة الأدوات)
- 配置虚拟环境(البيئة الافتراضية) و包管理器(مدير الحزمة) ،实现可复现构建
- 验证能否通过 CUDA/MPS 使用图形处理器(GPU) ،并运行一次张量(Tensor)测试运算
- فهم نظام 包 运行时(Runtime) AI 库

## مشكلة (المشكلة)

ستستخدم Python、TypeScript、Rust 和 Julia، في 500 درجة من الدورات لتعلم إصلاح الذكاء الاصطناعي 工程(AI Engineering)。 إذا كانت هناك مشاكل في البيئة، فإن كل درجة ستصبح مع أدوات، وليس معرفة التعلم‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

الكثير من الناس يخطون إعداد البيئة ثم يضعون ساعات في البحث عن إدخال الأخطاء، وتصادم الإصدارات، ونقص القيادة.

## مفهوم (المفهوم)

الذكاء الاصطناعي المهني ينقسم إلى أربع مستويات:

```mermaid
graph TD
    A["4. AI/机器学习（ML）库\nPyTorch、JAX、transformers 等"] --> B["3. 语言运行时\nPython 3.11+、Node 20+、Rust、Julia"]
    B --> C["2. 包管理器\nuv、pnpm、cargo、juliaup"]
    C --> D["1. 系统基础\n操作系统、shell、git、编辑器、GPU 驱动"]
```

نحن نضع كل طبقة تحتها

```figure
s0-env-stack
```

## 动手实现(بنيها)

### 第 1 步: نظام基础(خطوة 1: أساس النظام)

نظام التفتيش ووضع الأدوات الأساسية

```bash
# macOS
xcode-select --install
brew install git curl wget

# Ubuntu/Debian
sudo apt update && sudo apt install -y build-essential git curl wget unzip

# Windows (use WSL2)
wsl --install -d Ubuntu-24.04
```

### 第 2 步:用 uv 配置 Python(خطوة 2: Python مع uv)

نحن نستخدم`uv`: انها تقدر بتنظيم البيئة الافتراضية بشكل تلقائي 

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

### 第3 步: إعداد Node.js مع pnpm(خطوة 3: Node.js مع pnpm)

تستخدم في قسم النسخة النمطية  دروس، بما في ذلك الذكاء  وكيل) 模型上下文协议 نموذج بروتوكول السياق، MCP) الخادم والشبكة 应用

```bash
curl -fsSL https://fnm.vercel.app/install | bash
fnm install 22
fnm use 22

npm install -g pnpm

node -e "console.log('Node', process.version)"
```

فnm 安装器会先检查 `unzip`؛ غياب الاعتماد , سوف تقتنع`Not installing fnm due to missing dependencies.`ليس خارجها. انها في لينكس فوق حل ضغط زيب 文件, في macOS فوق من خلال Homebrew تنصيبها. macOS自带 `unzip`أوبنتو، ديبيان و WSL2 قابل للمرّة الأولى من التّنفيذ`sudo apt install -y unzip`(‬)

**macOS / Apple Silicon（M1/M2/M3/M4）：**إذا كان الإجراءات`Error: Cannot install under Rosetta 2 in ARM default prefix (/opt/homebrew)`توقف،说明终端运行在 روزيتا 2 下(`arch`输出 `i386`و هو أساسي في أسلحة 64 .`fnm install 22`开始重新运行上述命令:

```bash
arch -arm64 brew install fnm
echo 'eval "$(fnm env --use-on-cd)"' >> ~/.zshrc
source ~/.zshrc
```

### 第4 步:الصدأ

تستخدم في دروس تتطلب عالية من الأداء، مثل التفكير (التأثير) والتنمية النظامية.

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

rustc --version
cargo --version
```

### 第5 步:جوليا,可选(خطوة 5:جوليا (اختياري))

باستخدام دروس رياضية مكثفة، لعب دورة جوليا

```bash
curl -fsSL https://install.julialang.org | sh

julia -e 'println("Julia ", VERSION)'
```

### 第 6 步: إعداد GPU ((若有) ((خطوة 6: إعداد GPU (إذا كان لديك واحد))

**NVIDIA (Linux / Windows):**

```bash
nvidia-smi

# Install PyTorch with CUDA
uv pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124
```

**macOS / Apple Silicon（M1/M2/M3/M4）：**ماك لا يدعم كودا، هذا أمر طبيعي، ليس إصابة**不要**传入 `--index-url .../cuXXX`(هذه العجلات 包 only suitable for Linux/Windows, therefore会安装失败)。安装普通版本,其中包含 Apple's MPS(Metal) GPU 后端(Backend):

```bash
uv pip install torch torchvision torchaudio
```

验证(طبق على جميع المنصات):

```python
import torch
print(f"CUDA available: {torch.cuda.is_available()}")           # False on macOS — expected
print(f"MPS available:  {torch.backends.mps.is_available()}")   # True on Apple Silicon
if torch.cuda.is_available():
    print(f"GPU: {torch.cuda.get_device_name(0)}")
```

没有GPU也没关系── معظم الدورات يمكن تشغيلها على محركات المعالجة المركزية (CCU)── بالنسبة للدورات الكبيرة في التدريب، يمكنك استخدام Google Colab أو GPU云端──

### 第7 步:验证要开始的学习路线(خطوة 7: تحقق من المسار الذي تريد البدء فيه)

كل هذه الاوامر يجب ان تعمل في المخزن
`README.md`和 `phases/`‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬
開始選路需要的項目──默認跳過後續才會使用工具,讓新學員看到
نتيجة واضحة، وليس تحذير كامل

开始完整的初学者学习序列:

```bash
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route beginner
```

ويمكنني فقط أن أبحث عن طريق تعلمك

```bash
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route ml-foundations
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route llm-engineering
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route agents
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route mcp
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route agent-skills
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route certification
```

إذا كنت تريد أن تستخدم الاختيارات
و التوقف على استخدام الدورة اللاحقة، من فضلكم إضافة`--show-later`  后续工具缺失不会阻止
بدأت في اختيار الطريق

كل فاشل من التفتيشات الضرورية سوف تعطى طريق التفتيش أو خطأ الإدخال، وكذلك
具体修复命令──智能体技能(وكيل المهارات) و认证路线还会显示
تحتاج إلى تنفيذ المضيف المفتاح ، لأن Python لا يمكن أن يثبت AI المضيف قد
发现某项技能,也无法证明所选技能作用域可写──

بعد مرور المبتدئين على المرحلة الأولى، سوف نقوم بطبع أول إصدار من المرحلة الأولى:

```text
Ready to start Beginner course.
Next: python3 phases/01-math-foundations/01-linear-algebra-intuition/code/vectors.py
```

## 实际应用(استعمل ذلك)

بيئتك جاهزة، يمكننا البدء في عملية التفتيش
 دروس تحتاج إلى وقت إعادة تثبيتها، لا حاجة لتجهيز مجموعة كاملة من التقنيات و التأخير في الدورة الأولى
كل الدورة تستخدم الأدوات التالية:

| 语言 | 使用阶段 | 包管理器 |
|----------|---------|-----------------|
| Python | 阶段 1–12（机器学习（Machine Learning，ML）、深度学习（Deep Learning，DL）、自然语言处理（Natural Language Processing，NLP）、视觉、音频、大语言模型（Large Language Model，LLM）） | uv |
| TypeScript | 阶段 13–17（工具、智能体、智能体群（Swarm）、基础设施） | pnpm |
| Rust | 阶段 12、15–17（对性能要求高的系统） | cargo |
| Julia | 阶段 1（数学基础） | Pkg |

## 交付成果(شحن ذلك)

هذا المنتج هو كتاب إثبات، أي شخص يمكن أن يستخدمها للتحقق من تكوين بيئي الخاص به.

`outputs/prompt-env-check.md`提供一个提示词(Prompt) ، لخدمة المساعدة في إصلاح الصحة العصرية 助手诊断环境问题──

## 练习(تمارين)

1. 运行验证脚本并修复所有失败项
2. لأجل هذا البرنامج إنشاء Python  الظروف الافتراضية ووضع PyTorch
3. استخدام 4 لغات مختلفة إصدار هيلو العالم برنامج،并一运行

### 提示(معلومات)

**练习 1。**من مخزن الجذور`python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route beginner`، أولاً إصلاح أول صف من الفشل في التفتيش ، ثم إعادة التعامل مع آخر صف. عندما تقوم بإعادة تشغيل الكتاب المقدس وكل المراجعات الضرورية تمر بالكامل ، فإن التفتيش يكمل.

**练习 2。**في مخزن`uv venv`إنشاء بيئة افتراضية، تنشيطها، ووفقاً للخطوة 6 في إطار تحديد أوامر أجهزةك، قم بتثبيت PyTorch.`python -c "import torch; print(torch.__version__)"`إذا طبعت نشر، توضح أنّه نجح.

**练习 3。**استخدام概念(المفهوم) 技术里四个运行时:Python、基于Node.js的TypeScript、Rust 和 Julia──各自写一个小文件并分别使用`python3`.`npx tsx`(Node.js 无法直接运行 `.ts`文件)`cargo run`أو`rustc`و`julia`كل مرة تقوم بها يجب أن تطبق رسالتك وتنتهي
