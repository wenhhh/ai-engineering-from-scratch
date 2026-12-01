# 编辑器配置(Editor Kurulum)

> Editör senin arkadaşındır. Bir kere ayarlayın, işinizi engellemeyin, ama görevinizi paylaşmanıza yardımcı olun.

**Type:** Build
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~20 分钟

## 学习目标(Eğitim hedefleri)

- VS Code ve Python、Jupyter、code check(Linting) ve uzak mesafeli SSH'nin gerekli genişlemesi
- 工作流程配置保存时格式化 (Save üzerinde biçimlendirme) 类型检查 (Type Checking) 笔记本输出滚动
- 配置 Remote SSH,像操作本地代码一样编辑和调试远程GPU 机器上的代码
- 评估替代编辑器(Cursor、Windsurf、Neovim), bunları AI 工作时的取舍 ile karşılaştırın

## 问题(Problem)

Editörde binlerce saat harcayacaksınız Python'u yazmak, not defteri çalıştırmak, denetleme eğitim döngüsü geçmek ve SSH'yi geçmek için GPU'yu bağlamak.

Doğru ayarlama 20 dakika sürer. Atlamak için her gün 20 dakika kaybedebilirsin.

## 概念(Konsep)

AI 工程(AI Mühendisliği) editör konfigürasyonu beş bölüm gerektirir:

```mermaid
graph TD
    L5["5. 远程开发（Remote Development）<br/>通过 SSH 连接 GPU 机器、云端虚拟机"] --> L4
    L4["4. 终端集成（Terminal Integration）<br/>运行脚本、调试、监控 GPU"] --> L3
    L3["3. AI 专用设置<br/>自动格式化、类型检查、列标尺"] --> L2
    L2["2. 扩展（Extension）<br/>Python、Jupyter、Pylance、GitLens"] --> L1
    L1["1. 基础编辑器<br/>VS Code：免费、可扩展、通用"]
```

```figure
s0-lsp-roundtrip
```

## 动手实现(Build It)

### 第 1 步:安装 VS Code(Adım 1: VS Code yükle)

推使用 VS Code──它免费──支持各种操作系统──对Jupyter 笔记本支持完善,扩展生态涵盖AI 工作所需的各种功能──

- Evet .[code.visualstudio.com](https://code.visualstudio.com/)Aşağıya.

Sonunda test:

```bash
code --version
```

Eğer macOS 找不到 `code`,打开 VS Code,按 `Cmd+Shift+P`,输入Shell Command,选择将 'code' 命令安装到 PATH(PATH'te 'code' komutunu yükle)。

### 第 2 步:安装必需扩展(Adım 2: Temel Uzantıları Kurun)

打开 VS Code 的集成终端(all platform均为 `` Ctrl+```), 工作需要的扩展:

```bash
code --install-extension ms-python.python
code --install-extension ms-python.vscode-pylance
code --install-extension ms-toolsai.jupyter
code --install-extension eamodio.gitlens
code --install-extension ms-vscode-remote.remote-ssh
code --install-extension ms-python.debugpy
code --install-extension ms-python.black-formatter
code --install-extension charliermarsh.ruff
```

Çeşitli genişleme amaçları:

| 扩展 | 用途 |
|-----------|-----|
| Python | 语言支持、虚拟环境检测、运行与调试 |
| Pylance | 快速类型检查、自动补全、导入解析 |
| Jupyter | 在 VS Code 内运行笔记本，浏览变量 |
| GitLens | 查看谁修改了什么，行内显示 git blame |
| Remote SSH | 像打开本地目录一样打开远程 GPU 机器上的文件夹 |
| Debugpy | Python 单步调试（Step-through Debugging） |
| Black Formatter | 保存时自动格式化，保持风格一致 |
| Ruff | 快速代码检查，发现常见错误 |

本课的 `code/vscode/extensions.json`Dosya tam bir önerme listesi içerir.`.vscode/extensions.json`Bu programı aç ve bu programı yüklemenizi tavsiye ederim.

### 第 3 步: konfiguration settings(Adım 3: Ayarları yapılandır)

复制本课 `code/vscode/settings.json`Orta ayar veya geçiş`Settings > Open Settings (JSON)`Ellemel uygulama.

AI 工作的关键设置:

```jsonc
{
    "python.analysis.typeCheckingMode": "basic",
    "editor.formatOnSave": true,
    "editor.rulers": [88, 120],
    "notebook.output.scrolling": true,
    "files.autoSave": "afterDelay"
}
```

Bu ayarların önemi:

- **基础类型检查（basic）**Yapılan işlemler::运行前发现参数类型错误,减少排查张量形状(Tensor Shape) 不匹配与API 参数错误的时间。
- **保存时格式化**Şekil: yeniden düşünme, Black'e teslim et.
- **第 88 和 120 列的标尺（Ruler）**:Black 在第88 列换行;第120 列标记用于提醒文档字符串(Docstring) 和注释过长。
- **笔记本输出滚动**Bu da bir dizi farklı yöntemi oluşturur.
- **自动保存（Auto-save）**Unutma kaydetmek, eski kodları çalıştırmak için kullanılır.

### 第 4 步:终端集成(Adım 4: Terminal Entegreasyonu)

VS Code'un entegre terminalinde çalıştırılabilir.

Aşağıdaki yöntemle yapılandır:

```jsonc
{
    "terminal.integrated.defaultProfile.osx": "zsh",
    "terminal.integrated.defaultProfile.linux": "bash",
    "terminal.integrated.fontSize": 13,
    "terminal.integrated.scrollback": 10000
}
```

实用快捷键:

| 操作 | macOS | Linux/Windows |
|--------|-------|---------------|
| 显示或隐藏终端 | `` Ctrl+` `` | `` Ctrl+` `` |
| 新建终端 | `` Ctrl+Shift+` `` | `` Ctrl+Shift+` `` |
| 拆分终端 | `Cmd+\` | `Ctrl+Shift+5` |

Birini ayırmak çok uygundur.`nvidia-smi -l 1`Ya da`watch -n 1 nvidia-smi`- Kontrol GPU.

### 第 5 步:远程开发,通过SSH 连接GPU 机器(5 . Adım: Uzaktan geliştirme (SSH into GPU Boxes))

Bu AI 工作中最重要的扩展──你将在远程机器上运行训练──云端虚拟机、实验室服务器、Lambda、Vast.ai) 里程运行训练──Uzak SSH 让你像操作本地机器一样打开远程文件系统、编辑文件、运行终端和调试──

配置步骤:

1. 安装 Uzak SSH 扩展(第 2 步已完成)
2. 按 `Ctrl+Shift+P`(Yada `Cmd+Shift+P`),输入Remote-SSH: Host'a bağlanmak (连接到主机) 
3. 输入 `user@your-gpu-box-ip`- Evet.
4. VS Code otomatik olarak uzaktan makinelerde kurulmuş servis kesimleri bileşeni yapar.

Gizli anahtar erişimi gerçekleştirmek için SSH anahtarını yapılandır:

```bash
ssh-keygen -t ed25519 -C "your-email@example.com"
ssh-copy-id user@your-gpu-box-ip
```

Kullanım kolaylığı için,`~/.ssh/config`- ...

```text
Host gpu-box
    HostName 203.0.113.50
    User ubuntu
    IdentityFile ~/.ssh/id_ed25519
    ForwardAgent yes
```

Şimdi geçiyor.`Remote-SSH: Connect to Host > gpu-box`- Evet.

## 替代方案 (alternatifler)

### Cursor 编辑器(Cursor)

[cursor.com](https://cursor.com)VS Code 派生、内置 AI 代码生成功能的編集器, aynı genişleme önizlemesi ve ayar biçimi kullanıyor. Cursor kullanılırsa, bu ders içeriği hala uygundur.`settings.json`和 `extensions.json`- Evet.

### Windsurf 编辑器(Windsurf)

[windsurf.com](https://windsurf.com)Diğer bir de, AI'ye dayalı bir editör ve VS Code'a dayalı bir editör. Aynı şekilde aynı genişleme, ayar biçimi ve Uzak SSH desteğine sahiptir.

### Vim/Neovim 编辑器(Vim/Neovim)

Eğer Vim veya Neovim'i kullanıyorsanız ve çalışma verimliliği yanlışsa, kullanmaya devam edin. Python AI'nin 工作所需的最低配置如下:

- Kullan .**pyright**Ya da**pylsp**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- Kullan .**nvim-lspconfig**集成语言服务器(Language Server)
- Kullan .**jupyter-vim**Ya da**molten-nvim**实现类似笔记本的执行方式
- Kullan .**telescope.nvim**搜索文件和符号(Simbol)
- Kullan .**none-ls.nvim**配合黑和 ruff  biçimlendirme ve kod kontrolü

Eğer Vim'i kullanmamışsanız, artık başlamayın.

## 实际应用(Use It)

完成配置后, günlük iş süreci aşağıdaki gibi:

1. VS Code 中打开项目文件((或通过远程SSH 连接GPU 机器) ⋅
2. Python'u yazmak için otomatik olarak tamamlanmak, tip tip tip ve error tip kullanmak.
3. Jupyter 扩展在编辑器内运行 Jupyter 笔记本。
4. Kullanım: DATA`uv pip install`Ve GPU'yu izliyordu.
5. GitLens'in önüne geçiyor.

## 练习(Eğitimler)

1. VS Kod ve 2. adım listeden tüm genişlemeler
2. Sınıfı`settings.json` Kopyalı VS Kodunu  Konfigurasyon içinde
3. 打开 Python 文件,验证 Pylance 能显示类型提示,Black 能在保存时格式化
4. Uzaktan bir makineye erişebilirseniz, Uzak SSH'yi yapılandırın ve üzerindeki dosyaları açın.

### 提示(İşaretler)

**练习 1。**2. aşama                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code --install-extension <id>`个个安装 `code/vscode/extensions.json`Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri`code --list-extensions`Bu dosya her kimselere bir bakış açısı ile onaylanmıştır.

**练习 2。**打开 Ayarlar > Açık Ayarlar (JSON),将 `code/vscode/settings.json`İçeriği yapıştırın. Eğer dosya yapılandırılmışsa, lütfen birlikte yapılandırın ve yasal JSON değerini koruyun.

**练习 3。**Bir türlü bir işlev yazıp, fareyi kullanımda bekleyen bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden boşluk eklemek ve bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir türden bir tür tür türden bir türden bir türden bir türden bir tür

**练习 4。**Önceden servisçi eklendi`~/.ssh/config`, ve sonunda onayladı .`ssh <host>`Normal bağlantı yapılabilir. Ardından Uzak SSH 命令连接; VS Code 远程机器上运行时,左下角状态会显示该主机名.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 语言服务器协议（Language Server Protocol，LSP） | “自动补全引擎” | 编辑器向特定语言服务器获取类型信息、补全和诊断结果的标准协议 |
| Pylance | “Python 插件” | Microsoft 的 Python 语言服务器，使用 Pyright 进行类型检查并提供 IntelliSense |
| Remote SSH | “在服务器上工作” | 在远程机器上运行轻量服务器，并将界面传送到本地编辑器的 VS Code 扩展 |
| 保存时格式化（Format on Save） | “自动美化” | 每次保存时编辑器都会运行格式化器（Black、Ruff），使代码风格始终一致 |
