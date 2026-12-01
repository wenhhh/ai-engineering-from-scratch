# 开发环境 (पर्यावरण)

> 工具会塑造你的思考方式── एक बार इसे व्यवस्थित कर, इसे ठीक कर

**Type:** Build
**Languages:** Python, Node.js, Rust
**Prerequisites:** 无
**Time:** ~45 分钟

## 学习目标 (शिक्षा उद्देश्य)

- शून्य विन्यास पायथन 3.11+、नोड.जेएस 20+ 和 रुस्ट 工具链(Toolchain)
- 配置虚拟环境(Virtual Environment)和包管理器(पैकजेज मैनेजर),实现可复现构建
- 验证能否通过 CUDA/MPS 使用图形处理器(ग्राफिक्स प्रोसेसिंग यूनिट,GPU),并运行一次张量(Tensor)测试运算
- समझना सिस्टम 包 运行时(Runtime) AI 库 四层技术

## 问题(प्रश्न)

आप पायथन, टाइपस्क्रिप्ट, रुस्ट और जूलिया का उपयोग कर रहे हैं, 500 से अधिक वर्गों में एआई इंजीनियरिंग सीख रहे हैं।

 बहुत से लोग पर्यावरण विन्यास से चूक गए, फिर कुछ घंटों तक इजाजत लेने लगे  त्रुटि, संस्करण संघर्ष और CUDA  ड्राइविंग कमीशन

## 概念(कन्सेप्ट)

एआई  इंजीनियरिंग पर्यावरण में चार स्तरों में विभाजित हैः

```mermaid
graph TD
    A["4. AI/机器学习（ML）库\nPyTorch、JAX、transformers 等"] --> B["3. 语言运行时\nPython 3.11+、Node 20+、Rust、Julia"]
    B --> C["2. 包管理器\nuv、pnpm、cargo、juliaup"]
    C --> D["1. 系统基础\n操作系统、shell、git、编辑器、GPU 驱动"]
```

हम नीचे ऊपर की स्थापना, प्रत्येक स्तर पर निर्भर करता है नीचे की एक परत है.

```figure
s0-env-stack
```

## 动手实现(यह निर्माण)

### 第 1 步:系统基础(चरण 1: सिस्टम फाउंडेशन)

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

### 第 2 步:用 uv 配置 Python(चरण 2: uv के साथ Python)

हम उपयोग `uv`यह पाइप से 10100 गुना अधिक है, तथा यह स्वचालित रूप से वर्चुअल वातावरण का प्रबंधन कर सकता है।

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

### 第 3 步: Node.js को pnpm के साथ कॉन्फ़िगर करें

टाइपस्क्रिप्ट  पाठ्यक्रमों में शामिल हैं, जिसमें स्मार्ट शरीर (एजेंट) 模型上下文协议 (मॉडल कॉन्टेक्स्ट प्रोटोकॉल, एमसीपी) सर्वर और वेब 应用) 

```bash
curl -fsSL https://fnm.vercel.app/install | bash
fnm install 22
fnm use 22

npm install -g pnpm

node -e "console.log('Node', process.version)"
```

fnm 安装器会先检查 `unzip`; अभाव है कि निर्भरता, होगा सुझाव `Not installing fnm due to missing dependencies.`नहीं बाहर आया. यह लिनक्स पर अपलोड किया गया है.`unzip`;Ubuntu、Debian 和 WSL2 可通过步骤 1 的 apt 命令安装它(跳过这个步骤时,运行 `sudo apt install -y unzip`)。

**macOS / Apple Silicon（M1/M2/M3/M4）：**यदि इंस्टॉल प्रक्रिया के कारण `Error: Cannot install under Rosetta 2 in ARM default prefix (/opt/homebrew)`停止,说明终端运行在罗塞塔 2 下(`arch`输出 `i386`), जबकि होमब्रीव मूल रूप से arm64 संस्करण है।`fnm install 22`开始重新运行上述命令:

```bash
arch -arm64 brew install fnm
echo 'eval "$(fnm env --use-on-cd)"' >> ~/.zshrc
source ~/.zshrc
```

### 第 4 步:रस्ट(चरण 4:रस्ट)

उच्च प्रदर्शन आवश्यकताओं के लिए उपयोग किया जाता है, जैसे कि तर्क और प्रणाली विकास।

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

rustc --version
cargo --version
```

### 第 5 步:जुलिया,可选(चरण 5:जुलिया (वैकल्पिक))

गणित के परिचालन के गहन पाठ्यक्रम के साथ, जूलिया के लाभ का उपयोग करें।

```bash
curl -fsSL https://install.julialang.org | sh

julia -e 'println("Julia ", VERSION)'
```

### 第 6 步:配置 GPU(若有)(चरण 6: GPU सेटअप (यदि आपके पास एक है))

**NVIDIA (Linux / Windows):**

```bash
nvidia-smi

# Install PyTorch with CUDA
uv pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124
```

**macOS / Apple Silicon（M1/M2/M3/M4）：**मैक CUDA का समर्थन नहीं करता है, यह सामान्य स्थिति है, कोई दोष नहीं है।**不要**传入 `--index-url .../cuXXX`(ये पहिया 包 केवल लिनक्स / विंडोज के लिए उपयुक्त हैं, इसलिए होगा स्थापना विफल)

```bash
uv pip install torch torchvision torchaudio
```

验证( सभी प्लेटफार्मों के लिए लागू):

```python
import torch
print(f"CUDA available: {torch.cuda.is_available()}")           # False on macOS — expected
print(f"MPS available:  {torch.backends.mps.is_available()}")   # True on Apple Silicon
if torch.cuda.is_available():
    print(f"GPU: {torch.cuda.get_device_name(0)}")
```

没有GPU也没关系── अधिकांश पाठ्यक्रम केंद्रीय प्रसंस्करण इकाई (CPU) पर चल सकते हैं── प्रशिक्षण मात्रा के लिए, आप Google Colab या云端 GPU का उपयोग कर सकते हैं──

### 第7 步:验证要开始的学习路线(चरण 7: आप जिस मार्ग से शुरू करना चाहते हैं उसे सत्यापित करें)

इस वर्ग के सभी आदेशों को भंडारण के मूल सूची में संचालित किया जाना चाहिए, यानी शामिल है
`README.md`和 `phases/`का अभिलेख──预检(Preflight) केवल जांच
开始选路需要的项目──默认跳过后续才会使用的工具,让新学员看到
एक स्पष्ट निष्कर्ष, पूर्ण चेतावनी के बजाय।

开始完整的初学者学习序列:

```bash
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route beginner
```

मैं भी केवल जाँच कर सकते हैं आप क्या सीखना चाहते हैं मार्गः

```bash
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route ml-foundations
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route llm-engineering
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route agents
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route mcp
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route agent-skills
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route certification
```

यदि आप एक बार पूर्व जांच या जांच कर सकते हैं
及后续课程使用的依赖, कृपया जोड़ा `--show-later`后续工具缺失不会阻止
तुम शुरू अपने चुने हुए मार्ग को.

प्रत्येक असफल आवश्यक जांच में जांच के पथ या आयात त्रुटि का पता लगाया जाएगा, तथा
具体修复命令──智能体技能(एजेंट कौशल) 和认证路线还会显示
需要手动执行的宿主检查, क्योंकि पायथन 脚本无法证明 AI 宿主已经
 किसी कौशल का पता लगाने से, कही कौशल का चयन करने का प्रमाण नहीं मिल सकता।

प्रारंभिक छात्र मार्ग पूर्व परीक्षा पास होने के बाद, प्रथम भाग का सही आदेश मुद्रित किया जाएगा

```text
Ready to start Beginner course.
Next: python3 phases/01-math-foundations/01-linear-algebra-intuition/code/vectors.py
```

## 实际应用(इसे उपयोग करें)

आपका वातावरण तैयार है, हम अभी जांच शुरू कर सकते हैं।
 पाठ्यक्रम को समय पर पुनः स्थापित करने की आवश्यकता होती है,  पूरे तंत्र को तैयार करने के लिए  और  में देरी करने के लिए  प्रथम श्रेणी
 पूरे पाठ्यक्रम में निम्नलिखित उपकरण प्रयोग होंगे:

| 语言 | 使用阶段 | 包管理器 |
|----------|---------|-----------------|
| Python | 阶段 1–12（机器学习（Machine Learning，ML）、深度学习（Deep Learning，DL）、自然语言处理（Natural Language Processing，NLP）、视觉、音频、大语言模型（Large Language Model，LLM）） | uv |
| TypeScript | 阶段 13–17（工具、智能体、智能体群（Swarm）、基础设施） | pnpm |
| Rust | 阶段 12、15–17（对性能要求高的系统） | cargo |
| Julia | 阶段 1（数学基础） | Pkg |

## 交付成果(जहाज यह)

इस कक्षा में एक प्रमाण पत्र लिखा गया है, जिसे कोई भी अपने पर्यावरण के अनुकूलन की जांच करने के लिए चला सकता है।

`outputs/prompt-env-check.md`提供一个提示词(Prompt),用于帮助 AI 助手诊断环境问题──

## 练习(अनुশীলन)

1. 运行验证脚本并修复所有失败项
2. इस कोर्स में पायथन 虚拟环境 बनाएं और पायटॉर्च स्थापित करें
3. प्रयोग चार भाषाओं में अलग अलग लेखन हैलो वर्ल्ड कार्यक्रम,并一运行

### 提示(सूझाव)

**练习 1。**भंडारणमूल सूची से运行 `python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route beginner`, पहले पहले पहले असफलता का परीक्षण करें, फिर से अगले चरण का परीक्षण करें, और फिर से परीक्षण पूरा करें।

**练习 2。**भंडारण में उपयोग की गई`uv venv`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `python -c "import torch; print(torch.__version__)"`; यदि छापा प्रकाशन本号,说明安装成功──

**练习 3。**प्रयोग概念(The Concept) 技术里四个运行时:पायथन、基于Node.js के टाइपस्क्रिप्ट、रस्ट 和朱莉亚──各自写一个小文件并分别使用`python3``npx tsx`(Node.js 无法直接运行 `.ts`文件)`cargo run`या `rustc`और `julia`执行── प्रत्येक कार्य के लिए आपको अपनी सूचना को प्रिंट करना होगा और इसे समाप्त करना होगा──
