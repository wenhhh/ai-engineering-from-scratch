# 开发环境 (Dev Môi trường)

> 工具会塑造你的思考方式―― Một lần sắp xếp, đưa nó vào chỗ tốt――

**Type:** Build
**Languages:** Python, Node.js, Rust
**Prerequisites:** 无
**Time:** ~45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ zero cấu hình Python 3.11+、Node.js 20+ 和 Rust 工具链(Toolchain)
- 配置虚拟环境(Virtual Environment) và包管理器(Paket Manager), thực hiện có thể tái tạo
- 验证能否通过 CUDA/MPS 使用图形处理器(GPU),并运行一次张量(Tensor)测试运算
- ‧Bộ trình ‧运行时‧Runtime (đời chạy) ‧AI 库

## 问题(Vấn đề)

Bạn sẽ sử dụng Python,TypeScript,Rust và Julia, trong 500 bài học, học AI Engineering. Nếu môi trường có vấn đề, mỗi bài học sẽ trở thành một công cụ hơn, thay vì học kiến thức.

Nhiều người bỏ qua cấu hình môi trường, sau đó mất vài giờ để tìm kiếm nhập lỗi, xung đột phiên bản và sự thiếu hụt CUDA.

## 概念(The Concept)

AI  kỹ thuật môi trường chia thành bốn tầng:

```mermaid
graph TD
    A["4. AI/机器学习（ML）库\nPyTorch、JAX、transformers 等"] --> B["3. 语言运行时\nPython 3.11+、Node 20+、Rust、Julia"]
    B --> C["2. 包管理器\nuv、pnpm、cargo、juliaup"]
    C --> D["1. 系统基础\n操作系统、shell、git、编辑器、GPU 驱动"]
```

Chúng tôi tự lắp đặt, mỗi tầng đều phụ thuộc vào một tầng bên dưới nó.

```figure
s0-env-stack
```

## 动手实现(Construit It)

### 第 1 步: hệ thống nền tảng (Stage 1: System Foundation)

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

### 第 2 步:用 uv 配置 Python(Bước 2: Python với uv)

Chúng tôi sử dụng `uv`Nó có thể tự động quản lý môi trường ảo hơn pip 10 快 100 倍.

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

### 第 3 步: cấu hình Node.js với pnpm(Step 3: Node.js với pnpm)

Sử dụng cho các khóa học TypeScript, bao gồm các phần mềm thông minh (Agent) 模型上下文协议 (Mode Context Protocol, MCP) server và Web 应用)).

```bash
curl -fsSL https://fnm.vercel.app/install | bash
fnm install 22
fnm use 22

npm install -g pnpm

node -e "console.log('Node', process.version)"
```

Fnm 安装器会先检查 `unzip`; thiếu phụ thuộc, sẽ gợi ý `Not installing fnm due to missing dependencies.`Không xuất hiện. Nó được cài đặt trên Linux, trên macOS, trên homebrew.`unzip`Ubuntu、Debian 和 WSL2 可通过步骤 1 的 apt 命令安装它(跳过这个步骤时,运行 `sudo apt install -y unzip`(■)

**macOS / Apple Silicon（M1/M2/M3/M4）：**Nếu cài đặt quy trình`Error: Cannot install under Rosetta 2 in ARM default prefix (/opt/homebrew)`停止,说明终端运行在Rosetta 2 下(`arch`输出 `i386`), trong khi Homebrew là bản gốc arm64 版本──强制以 arm64 cài đặt fnm, sẽ kết nối nó vào vỏ, sau đó từ `fnm install 22`开始重新运行上述命令:

```bash
arch -arm64 brew install fnm
echo 'eval "$(fnm env --use-on-cd)"' >> ~/.zshrc
source ~/.zshrc
```

### 第 4 步:Cỉ hỏng

Sử dụng cho các khóa học có yêu cầu hiệu suất cao, ví dụ: suy luận (Inference) và phát triển hệ thống.

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

rustc --version
cargo --version
```

### 第 5 步:Julia,可选(Bước 5: Julia (Pháctional))

Sử dụng các khóa học toán học chuyên sâu, tận dụng lợi thế của Julia.

```bash
curl -fsSL https://install.julialang.org | sh

julia -e 'println("Julia ", VERSION)'
```

### 第 6 步: Configure GPU (Nếu có)

**NVIDIA (Linux / Windows):**

```bash
nvidia-smi

# Install PyTorch with CUDA
uv pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124
```

**macOS / Apple Silicon（M1/M2/M3/M4）：**Mac không hỗ trợ CUDA, đây là tình huống bình thường, không phải là hư hỏng.**不要**传入 `--index-url .../cuXXX`(Những bánh xe này chỉ áp dụng cho Linux / Windows, vì vậy sẽ được cài đặt thất bại)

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

Không có GPU cũng không liên quan. Hầu hết các khóa học có thể chạy trên bộ xử lý trung ương (CPU). Đối với các khóa học có quy mô lớn, bạn có thể sử dụng Google Colab hoặc GPU.

### 第7 步:验证要开始的学习路线(Bước 7: Kiểm tra tuyến đường bạn muốn bắt đầu)

Tất cả các lệnh trong bài này đều được thực hiện trong thư mục gốc của kho, nghĩa là bao gồm
`README.md`和 `phases/`                                                                                                                                                                                                                                                              
 bắt đầu các dự án cần thiết trong các tuyến đường được chọn.
Một kết luận rõ ràng, chứ không phải là một cảnh báo đầy đủ.

开始完整的初学者学习序列:

```bash
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route beginner
```

Cũng chỉ cần kiểm tra đường học của bạn:

```bash
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route ml-foundations
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route llm-engineering
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route agents
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route mcp
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route agent-skills
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route certification
```

Nếu muốn cùng một lần kiểm tra trước cũng kiểm tra có thể lựa chọn
及 tiếp theo phụ thuộc vào việc sử dụng khóa học, xin thêm `--show-later`后续工具缺失不会阻止
Anh bắt đầu chọn đường đi.

Mỗi kiểm tra thất bại cần thiết sẽ cho thấy đường kiểm tra hoặc sai lầm nhập khẩu, và
具体修复命令──智能体技能(Agent Skills) 和认证路线还会显示
需要手动执行的宿主检查, vì Python 脚本无法证明 AI 宿主已经
发现某项技能,也无法证明所选技能作用域可写──

Sau khi kiểm tra sơ bộ, sẽ in ấn các lệnh chính xác của chương trình có thể chạy:

```text
Ready to start Beginner course.
Next: python3 phases/01-math-foundations/01-linear-algebra-intuition/code/vectors.py
```

## 实际应用( Sử dụng nó)

Môi trường của bạn đã sẵn sàng, chúng ta có thể bắt đầu kiểm tra chỉ mới có đường...
các khóa học cần thời gian cài đặt lại, không cần thiết để chuẩn bị toàn bộ bộ bộ kỹ thuật và trì hoãn lớp một
Tất cả các khóa học sẽ được sử dụng đến các công cụ sau:

| 语言 | 使用阶段 | 包管理器 |
|----------|---------|-----------------|
| Python | 阶段 1–12（机器学习（Machine Learning，ML）、深度学习（Deep Learning，DL）、自然语言处理（Natural Language Processing，NLP）、视觉、音频、大语言模型（Large Language Model，LLM）） | uv |
| TypeScript | 阶段 13–17（工具、智能体、智能体群（Swarm）、基础设施） | pnpm |
| Rust | 阶段 12、15–17（对性能要求高的系统） | cargo |
| Julia | 阶段 1（数学基础） | Pkg |

## 交付成果(Ship It)

Bài học này được phát hành bằng chứng, bất cứ ai có thể chạy nó để kiểm tra cấu hình môi trường của mình.

`outputs/prompt-env-check.md`提供一个提示词(Prompt), để giúp AI 助手诊断环境问题──

## 练习(Các bài tập)

1. 运行验证脚本并修复 tất cả thất bại
2. Đối với các khóa học tạo Python  ảo môi trường và cài đặt PyTorch
3. Sử dụng bốn ngôn ngữ khác nhau viết Hello world, và từng bước chạy

### 提示(Công cớ)

**练习 1。**Từ kho hàng hóa`python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route beginner`, trước sửa chữa kiểm tra thất bại đầu tiên, tiếp tục xử lý thứ hai.

**练习 2。**Trong thư mục kho `uv venv` tạo môi trường ảo, kích hoạt nó, tiếp theo bước 6 trong lệnh để ứng dụng phần cứng của bạn cài đặt PyTorch.`python -c "import torch; print(torch.__version__)"`Nếu bạn ấn bản, bạn sẽ được cài đặt thành công.

**练习 3。**Sử dụng概念(The Concept)技术里的四个运行时:Python、基于 Node.js的TypeScript、Rust 和 Julia──各自写一个小文件并分别使用`python3``npx tsx`(Node.js không thể trực tiếp运行)`.ts`文件) 、`cargo run`Hoặc`rustc`Và `julia`执行──每次运行都必须印出你的消息并以退出码 0 结束──
