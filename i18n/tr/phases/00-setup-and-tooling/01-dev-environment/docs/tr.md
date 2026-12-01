# 开发环境 (Dev Çevre)

> Bir kere ayarlayın, bir kere ayarlayın.

**Type:** Build
**Languages:** Python, Node.js, Rust
**Prerequisites:** 无
**Time:** ~45 分钟

## 学习目标(Eğitim hedefleri)

- Python 3.11+、Node.js 20+ 和 Rust 工具链(Toolchain)
- 配置虚拟环境(Virtual Environment) 和包管理器(Paket Yöneticisi),可复现构建实现
- 验证能否通过 CUDA/MPS 使用图形处理器(GPU),并运行一次张量(Tensor)测试运算
- Anlama Sistem 包 运行时(Runtime) AI 库 四层技术

## 问题(Problem)

Python, TypeScript, Rust ve Julia'yı 500 bölümden fazla zaman içinde AI Engineering'e ulaşacaksınız.

Birçok kişi çevre ayarlarını atladı, sonra birkaç saat harcadılar.

## 概念(Konsep)

AI 工程 ortamı dört katlıktır:

```mermaid
graph TD
    A["4. AI/机器学习（ML）库\nPyTorch、JAX、transformers 等"] --> B["3. 语言运行时\nPython 3.11+、Node 20+、Rust、Julia"]
    B --> C["2. 包管理器\nuv、pnpm、cargo、juliaup"]
    C --> D["1. 系统基础\n操作系统、shell、git、编辑器、GPU 驱动"]
```

Biz alt üstü yüklüyoruz, her katın altındaki katın üzerinde.

```figure
s0-env-stack
```

## 动手实现(Build It)

### 第 1 步:系统基础(Adım 1: Sistem Temel)

Kontrol sistemi ve temel araçlar

```bash
# macOS
xcode-select --install
brew install git curl wget

# Ubuntu/Debian
sudo apt update && sudo apt install -y build-essential git curl wget unzip

# Windows (use WSL2)
wsl --install -d Ubuntu-24.04
```

### 第 2 步:用 uv 配置 Python(Adım 2: Python with uv)

Biz kullanıyoruz .`uv`Bu, bir pirinçten 10 100 倍 daha hızlı, görsel ortamı otomatik olarak yönetir.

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

### 第 3 步: Node.js ile pnpm ayarlayın

TypeScript  dersleri, akıllı vücut, ajan, model, bağlam protokolü, MCP) sunucu ve web uygulamaları dahil olmak üzere kullanılmıştır.

```bash
curl -fsSL https://fnm.vercel.app/install | bash
fnm install 22
fnm use 22

npm install -g pnpm

node -e "console.log('Node', process.version)"
```

Fnm 安装器会先检查 `unzip`- Ne? - Hayır.`Not installing fnm due to missing dependencies.`Not backed out. Linux'ta ZIP dosyasını çözüyor, MacOS'ta Homebrew tarafından yükleniyor.`unzip`Ubuntu、Debian 和 WSL2 可通过步骤 1 的 apt 命令安装它(跳过这个步骤时,运行 `sudo apt install -y unzip`)。

**macOS / Apple Silicon（M1/M2/M3/M4）：**Eğer bir işlemi yaparsanız`Error: Cannot install under Rosetta 2 in ARM default prefix (/opt/homebrew)`停止,说明终端运行在Rosetta 2 下(`arch`输出 `i386`), Homebrew ise orijinal olarak arm64  versiyonu.`fnm install 22`Başlayın yeniden çalışmaya.

```bash
arch -arm64 brew install fnm
echo 'eval "$(fnm env --use-on-cd)"' >> ~/.zshrc
source ~/.zshrc
```

### 第 4 步:Kırıklık(Adım 4:Kırıklık)

Yüksek performans gereksinimleri olan dersler için kullanılır, örneğin düşünce (Inference) ve sistem geliştirme.

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

rustc --version
cargo --version
```

### 第 5 步:Julia,可选(Adım 5: Julia (Önlü)

Julia'nın avantajlarını kullanmak için matematik çalışmaları yoğun bir ders kullanın.

```bash
curl -fsSL https://install.julialang.org | sh

julia -e 'println("Julia ", VERSION)'
```

### 第 6 步: GPU ayarlama (Yüksek bir GPU varsa)

**NVIDIA (Linux / Windows):**

```bash
nvidia-smi

# Install PyTorch with CUDA
uv pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124
```

**macOS / Apple Silicon（M1/M2/M3/M4）：**Mac CUDA'yı desteklemiyor, normal bir durum.**不要**传入 `--index-url .../cuXXX`(Bu tekerlekler 包 sadece Linux / Windows için uygundur, bu nedenle instal失败)。安装普通版本, içeren Apple'ın MPS(Metal) GPU 后端(Backend):

```bash
uv pip install torch torchvision torchaudio
```

验证(所有平台 için geçerli):

```python
import torch
print(f"CUDA available: {torch.cuda.is_available()}")           # False on macOS — expected
print(f"MPS available:  {torch.backends.mps.is_available()}")   # True on Apple Silicon
if torch.cuda.is_available():
    print(f"GPU: {torch.cuda.get_device_name(0)}")
```

没有 GPU也没关系── çoğu ders merkezi işlemci üzerinde çalıştırılabilir── eğitim miktarı büyük dersler için Google Colab veya云端 GPU kullanılabilir──

### 第7 步:验证要开始的学习路线(7 . Adım: Başlamak istediğiniz yolu doğrulayın)

Bu dersin tüm emirleri depo kökenli defterinde çalışmalıdır, yani içerir.
`README.md`和 `phases/`Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri
Yeni öğrencilere göre, seçilen yolun ihtiyaçları için projeler.
Bir açık sonucu, tam bir uyarı değil.

开始完整的初学者学习序列:

```bash
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route beginner
```

Sadece öğrenmek istediğin yolu kontrol edebilirsin:

```bash
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route ml-foundations
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route llm-engineering
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route agents
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route mcp
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route agent-skills
python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route certification
```

Eğer istersen bir kez de kontrol edebilirsin
及后续课程使用的依赖, lütfen ekleyin `--show-later`❖ Sonraki araç eksikliği durdurmaz
Senin seçtiğin yolu seçmeye başladın.

Her başarısızlık için gerekli denetim, denetim yolu veya giriş hatası ile birlikte,
具体修复命令──智能体技能(Agent becerileri) 和认证路线还会显示
需要手动执行的宿主检查, çünkü Python 脚本不能证明 AI 宿主已经已经
                                                                                                                                                                                                                                                              

İlk öğrenci yolunun önceden geçişinden sonra, ilk bölümün yürütülebilir derslerin kesin emirlerini basılacak:

```text
Ready to start Beginner course.
Next: python3 phases/01-math-foundations/01-linear-algebra-intuition/code/vectors.py
```

## 实际应用(Use It)

Çevre hazır, sadece kontrol yolu başlayabiliriz.
课程需要时重新安装,不必为了配备整套技术而拖延第一课
Tüm ders aşağıdaki araçlara kadar kullanılacak:

| 语言 | 使用阶段 | 包管理器 |
|----------|---------|-----------------|
| Python | 阶段 1–12（机器学习（Machine Learning，ML）、深度学习（Deep Learning，DL）、自然语言处理（Natural Language Processing，NLP）、视觉、音频、大语言模型（Large Language Model，LLM）） | uv |
| TypeScript | 阶段 13–17（工具、智能体、智能体群（Swarm）、基础设施） | pnpm |
| Rust | 阶段 12、15–17（对性能要求高的系统） | cargo |
| Julia | 阶段 1（数学基础） | Pkg |

## 交付成果(Gemiş Yap)

Bu ders, herkesin kendi çevre düzenini kontrol etmek için kullanabileceği bir test kitabı oluşturdu.

`outputs/prompt-env-check.md`提供一个提示词(Prompt), AI'ye yardımcı olmak için 助手诊断环境问题──

## 练习(Eğitimler)

1. 运行验证脚本并修复所有失败项
2. Bu derste Python oluşturmak 虚拟环境并安装 PyTorch
3. 4 dilde bir dizi Hello world yazma programı, bir bir çalıştırma

### 提示(İşaretler)

**练习 1。**Depo kökenli katalogdan `python3 phases/00-setup-and-tooling/01-dev-environment/code/verify.py --route beginner`İlk satırın başarısız olduğunu kontrol et, sonra aşağıdaki satırın işlenmesini tekrar yap.

**练习 2。**Depoda kök kaydı kullanılır`uv venv`虚拟环境 oluştur, onu etkinleştir, tekrar 6. adım ile pyTorch'u yükle, pyTorch'u pyTorch'u yükle.`python -c "import torch; print(torch.__version__)"`Bu, bir başarıdır.

**练习 3。**kullanım 概念 概念 概念 技术 技术 里四个运行时:Python 基于 Node.js 类型脚本  Rust 和 Julia 它们各自写一个小文件并分别使用 `python3`- Evet.`npx tsx`(Node.js 无法直接运行 `.ts`文件) 、`cargo run`Ya da`rustc`Ve `julia`Her seferinde mesajınızı basıp çıkartmak zorundasınız.
