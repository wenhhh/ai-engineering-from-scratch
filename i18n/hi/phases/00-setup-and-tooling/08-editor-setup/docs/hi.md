# 编辑器配置(संपादक सेटअप)

> 编辑器是你的伴侣―― एक बार इसे व्यवस्थित करें, इसे काम में बाधा नहीं होने दें, बल्कि आपको कार्य में मदद करें――

**Type:** Build
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~20 分钟

## 学习目标 (शिक्षा उद्देश्य)

- VS कोड तथा पायथन、ज्यूपिटर、कोड जांच(लिंकिंग) और दूरस्थ SSH की आवश्यकता का विस्तार
- 工作流程配置保存时格式化(फॉर्मेट पर सहेजें) 类型检查(प्रकार जांच) तथा笔记本输出滚动
- 配置 Remote SSH, जैसे ऑपरेटिंग स्थानीय कोड के रूप में संपादन और调试 दूरस्थ GPU 机器 पर कोड
- 评估替代编辑器(Cursor、Windsurf、Neovim), इन्हें AI 工作时的取舍 से तुलना करें

## 问题(प्रश्न)

आप संपादक में हजारों घंटे खर्च करेंगे पायथन लिखने, काम करने के लिए, नोटबुक चलाने के लिए, और SSH के माध्यम से प्रशिक्षण चक्र को समायोजित करने के लिए।

सही तैनाती में 20 मिनट लगते हैं।

## 概念(कन्सेप्ट)

एआई 工程(एआई इंजीनियरिंग) के संपादक विन्यास को पांच भागों की आवश्यकता होती हैः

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

## 动手实现(यह निर्माण)

### 第 1 步:安装 VS Code(चरण 1: VS कोड स्थापित करें)

推使用 VS Code──它免费──支持各种操作系统──对 Jupyter 笔记本支持完善,扩展生态涵盖AI 工作所需的各种功能──

से [code.visualstudio.com](https://code.visualstudio.com/)नीचे लो

पर终端中验证:

```bash
code --version
```

यदि macOS 找不到 `code`,打开 VS कोड,按 `Cmd+Shift+P`,输入Shell Command,选择将 'कोड' 命令安装到PATH(PATH में 'कोड' कमांड स्थापित करें)。

### 第 2 步:安装必需扩展(चरण 2: आवश्यक विस्तार स्थापित करें)

打开 VS Code 的集成终端(所有平台均为 `` Ctrl+```),安装 AI 工作需要的扩展:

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

विभिन्न विस्तार के उपयोगः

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

本课的 `code/vscode/extensions.json`文件包含完整推列表──将它复制到您的项目文件的 `.vscode/extensions.json`इस परियोजना के लिए एक कोड खोलें और आपको इन विस्तारों को स्थापित करने के लिए कहें।

### 第 3 步:配置设置(चरण 3: सेटिंग्स कॉन्फ़िगर करें)

复制本课 `code/vscode/settings.json`मध्य सेटिंग, या के माध्यम से `Settings > Open Settings (JSON)`हाथ से आवेदन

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

इन सेटिंग्स का महत्वः

- **基础类型检查（basic）**:运行前发现参数类型错误,减少排查张量形状(टेन्सर आकार) API 参数错误的时间与不匹配──
- **保存时格式化**: नज़रा फिर से विचार करने के लिए प्रारूप, ड्सर्व दे ब्लैक 处理。
- **第 88 和 120 列的标尺（Ruler）**: ब्लैक में 88 列换行; में 120 列标记用于提醒文档字符串(डॉक्सस्ट्रिंग)
- **笔记本输出滚动**: प्रशिक्षण चक्र में हजारों पंक्तियाँ मुद्रित हो सकती हैं।
- **自动保存（Auto-save）**: भूलकर सहेजेंगा प्रशिक्षण स्क्रिप्ट को पुराने कोड पर चलाने में मदद करें।

### 第 4 步:终端集成(चरण 4: टर्मिनल एकीकरण)

आप VS Code के एकीकृत टर्मिनल में चल सकते हैं प्रशिक्षण स्क्रिप्ट, निगरानी GPU और प्रबंधन पर्यावरण

按以下方式配置:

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

拆分终端很实用: एक运行脚本, दूसरा उपयोग `nvidia-smi -l 1`या `watch -n 1 nvidia-smi`监控 GPU──

### 第 5 步:远程开发,通过SSH 连接GPU 机器(चरण 5: रिमोट डेवलपमेंट (SSH into GPU Boxes))

यह एआई 工作 में सबसे महत्वपूर्ण विस्तार है। आप दूरस्थ यंत्रों पर चलेंगे।

配置步骤:

1. 安装 रिमोट SSH 扩展(第 2 步已完成)
2. 按 `Ctrl+Shift+P`(या `Cmd+Shift+P`),输入Remote-SSH: होस्ट से कनेक्ट(连接到主机)。
3. 输入 `user@your-gpu-box-ip`
4. वीएस कोड स्वचालित रूप से दूरस्थ मशीनों पर स्थापित सेवा उपकयों में से एक होगा।

मुक्त गुप्त प्रवेश को प्राप्त करने के लिए, SSH की कुंजी कॉन्फ़िगर करेंः

```bash
ssh-keygen -t ed25519 -C "your-email@example.com"
ssh-copy-id user@your-gpu-box-ip
```

उपयोग में आसानी के लिए, मुख्य पृष्ठ`~/.ssh/config`:

```text
Host gpu-box
    HostName 203.0.113.50
    User ubuntu
    IdentityFile ~/.ssh/id_ed25519
    ForwardAgent yes
```

现在通过 `Remote-SSH: Connect to Host > gpu-box`即可直接连接──

## 替代方案 (विकल्प)

### कर्सर 编辑器(कर्सर)

[cursor.com](https://cursor.com)यह वीएस कोड पर आधारित है 派生、内置 AI 代码生成功能的编辑器, उपयोग करता है एक ही विस्तार पारिस्थितिकी और सेटिंग प्रारूप।`settings.json`和 `extensions.json`इम्को.

### विंडसर्फ 编辑器(windsurf)

[windsurf.com](https://windsurf.com)यह एक और एआई के रूप में कोर, वीएस कोड पर आधारित संपादक है।

### विम/नियोवम 编辑器

यदि आप Vim या Neovim का उपयोग कर चुके हैं, और कार्यक्षमता गलत है, तो इसका उपयोग जारी रखें।

- उपयोग **pyright**या **pylsp** प्रकार की जांच कराएं (मेसन या हाथ से स्थापित)
- उपयोग **nvim-lspconfig**集成语言服务器(भाषा सर्वर)
- उपयोग **jupyter-vim**या **molten-nvim**实现类似笔记本的执行方式
- उपयोग **telescope.nvim**搜索文件和符号(सिंबल)
- उपयोग **none-ls.nvim** संयोजन काले और ruff  स्वरूपण और कोड जांच करने के लिए

यदि आप अभी तक Vim का उपयोग नहीं कर रहे हैं, तो अभी शुरू न करें। इसका सीखने की रेखा आपके सीखने की AI 工程 की精力 को बिखेर देगी।

## 实际应用(इसे उपयोग करें)

完成配置后, दैनिक कार्यप्रवाह इस प्रकार हैः

1. में VS Code 中打开项目文件(或通过远程SSH 连接GPU 机器) 
2. 借助自动补全、类型提示和行内错误提示编写 Python──
3. प्रयोग Jupyter 扩展在编辑器内运行 Jupyter 笔记本。
4. उपयोग इंटीग्रेटेड टर्मिनल संचालन प्रशिक्षण`uv pip install`और GPU की निगरानी।
5. 提交前用 GitLens 审阅修改──

## 练习(अनुশীলन)

1. स्थापना VS कोड और 2nd 步列出的 सभी विस्तार
2.  将本课的`settings.json` कॉपी करने के लिए अपने VS कोड  कॉन्फ़िगरेशन
3. 打开 Python 文件,验证 Pylance 能显示类型提示,Black 能在保存时格式化
4. यदि आप दूरस्थ मशीनों का उपयोग कर सकते हैं, तो रिमोट SSH कॉन्फ़िगर करें और उस पर फ़ाइलें खोलें

### 提示(सूझाव)

**练习 1。**स्थापना द्वितीय चरण                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code --install-extension <id>`个个安装 `code/vscode/extensions.json`中的扩展 ID──运行 `code --list-extensions`और प्रत्येक आईडी पर इस फाइल का एक-एक करके परीक्षण किया गया।

**练习 2。**打开 सेटिंग्स > ओपन सेटिंग्स (JSON),将 `code/vscode/settings.json`के सामग्री को अंदर चिपकाएँ। यदि फ़ाइल कॉन्फ़िगर की गई है, तो कृपया इसे वैध JSON;JSON भाषा के मानकों को बनाए रखें।

**练习 3。** एक प्रकार के साथ एक फ़ंक्शन लिखें, और इसे फ़ंक्शन में डाल दें, और इसे फ़ंक्शन में डाल दें, और फ़ंक्शन में फ़ंक्शन को फ़ंक्शन में डाल दें।

**练习 4。**先将服务器添加到 `~/.ssh/config`, और अंत में पुष्टि `ssh <host>`⇒ सामान्य कनेक्टिविटी. इसके बाद रिमोट SSH 命令连接; जब VS Code 运行在远程机器上时,左下角状态会显示该主机名

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 语言服务器协议（Language Server Protocol，LSP） | “自动补全引擎” | 编辑器向特定语言服务器获取类型信息、补全和诊断结果的标准协议 |
| Pylance | “Python 插件” | Microsoft 的 Python 语言服务器，使用 Pyright 进行类型检查并提供 IntelliSense |
| Remote SSH | “在服务器上工作” | 在远程机器上运行轻量服务器，并将界面传送到本地编辑器的 VS Code 扩展 |
| 保存时格式化（Format on Save） | “自动美化” | 每次保存时编辑器都会运行格式化器（Black、Ruff），使代码风格始终一致 |
