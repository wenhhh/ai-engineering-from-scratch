# 编辑器配置(编辑器设置)

> 编辑器是你的伴侣. 一次配置好,让它不再妨碍工作,而是帮助你分担任务.

**Type:** Build
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~20 分钟

## 学习目标 (学习目标)

- 装备 VS Code 以及 Python、Jupyter、代码检查(Linting) 和远程SSH所需的扩展
- 为 AI 工作流程配置保存时格式化(格式在保存) 类型检查(类型检查) 和笔记本输出滚动
- 配置远程SSH,像操作本地代码一样编辑和调试远程GPU 机器上的代码
- 评估替代编辑器(Cursor、Windsurf、Neovim),比较它们用于AI工作时的取舍

## 问题问题问题

你将在编辑器中花费数千小时编写Python,运行笔记本,调试训练循环,并通过SSH 连接GPU机器.配置不当让每个工作都受到阻碍:没有自动补充,类型提示和行内错误提示,需要手动格式化,终端操作也很重.

确切配置需要20分钟.跳过它,每天都会损失20分钟.

## 概念:概念

编辑器配置需要五个部分:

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

## 动手实现(建立它)

### 第1步:安装 VS代码(第一步:安装 VS代码)

推使用 VS Code──它免费──支持各种操作系统──支持完善,扩展生态,包括人工智能工作所需的各种功能──

从[code.visualstudio.com](https://code.visualstudio.com/)下载

在终端中验证:

```bash
code --version
```

如果 macOS 找不到`code`打开 VS 代码,按`Cmd+Shift+P`,输入Shell命令,选择将'代码' 命令安装到PATH(安装'代码'命令在PATH) 。

### 第2步:安装必需扩展(第二步:安装基本扩展)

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

各种扩展用途:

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

本课的`code/vscode/extensions.json`文件包含完整的推列表.将它复制到您的项目文件.`.vscode/extensions.json`打开项目文件,然后给你安装这些扩展.

### 第3步:配置设置(步骤3:配置设置)

复制本课`code/vscode/settings.json`通过中设置`Settings > Open Settings (JSON)`动作应用

工作的关键设置:

```jsonc
{
    "python.analysis.typeCheckingMode": "basic",
    "editor.formatOnSave": true,
    "editor.rulers": [88, 120],
    "notebook.output.scrolling": true,
    "files.autoSave": "afterDelay"
}
```

这些设置的重要性:

- **基础类型检查（basic）**运行前发现参数类型错误,减少排查张量形状(ensor Shape) 不匹配与API 参数错误的时间。
- **保存时格式化**没有必要再考虑格式,交给黑人处理.
- **第 88 和 120 列的标尺（Ruler）**黑色在第88列换行;第120列标记用于提醒文档字符串(文件串) 和注释过长。
- **笔记本输出滚动**没有滚动区域,输出面板会无限扩张.
- **自动保存（Auto-save）**记住保存会让训练脚本运行旧代码.

### 第4步:终端集成(第四步:终端集成)

您可以在 VS Code 的集成端末运行训练脚本,监控GPU和管理环境.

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

拆分终端很实用:一个运行脚本,另一个用`nvidia-smi -l 1`或`watch -n 1 nvidia-smi`监控GPU.

### 第5步:远程开发,通过SSH 连接GPU机器(第5步:远程开发 (SSH进入GPU盒))

这是在人工智能工作中最重要的扩展. 你会在远程机器上运行训练.

配置步骤:

1. 安装远程SSH 扩展(第2步已完成)
2. 按 `Ctrl+Shift+P`(或 `Cmd+Shift+P`),输入远程SSH:连接到主机)
3. 输入`user@your-gpu-box-ip`,我知道.
4. VS 代码将自动安装在远程机器上的服务端组件.

为了实现免密码访问,配置SSH 密钥:

```bash
ssh-keygen -t ed25519 -C "your-email@example.com"
ssh-copy-id user@your-gpu-box-ip
```

为了方便使用,将主机加入`~/.ssh/config`其他:

```text
Host gpu-box
    HostName 203.0.113.50
    User ubuntu
    IdentityFile ~/.ssh/id_ed25519
    ForwardAgent yes
```

现在通过`Remote-SSH: Connect to Host > gpu-box`直接连接.

## 替代方案 (替代方案)

### 曲器 编辑器 曲器

[cursor.com](https://cursor.com)是基于 VS Code 派生、内置 AI 代码生成功的编辑器,使用相同的扩展生态和设置格式.`settings.json`和 `extensions.json`现在,我可以.

### 风冲浪 编辑器

[windsurf.com](https://windsurf.com)另一个基于AI的编辑器,基于VS代码.

### / 编辑器

如果您已经使用Vim或Neovim,且工作效率不错,就继续使用──Python AI 工作所需的最低配置如下:

- 用**pyright**或**pylsp**进行类型检查 (通过 Mason 或手动安装)
- 用**nvim-lspconfig**集成语言服务器(语言服务器)
- 用**jupyter-vim**或**molten-nvim**实现类似笔记本的执行方式
- 用**telescope.nvim**搜索文件和符号(符号)
- 用**none-ls.nvim**配合黑和 进行格式化和代码检查

如果你还没有使用Vim,就不要现在开始.它的学习曲线将分散你的学习AI工程精力.

## 实际应用 (使用它)

完成配置后,日常工作流程如下:

1. 在 VS Code 中打开项目文件 (或通过远程SSH 连接GPU机器) .
2. 借助自动补充,类型提示和行内错误提示编写Python──
3. 使用Jupyter 扩展在编辑器内运行Jupyter 笔记本。
4. 使用集成终端运行训练脚本、执行 `uv pip install`并监控GPU.
5. 提交前使用GitLens 审阅修改.

## 练习(练习)

1. 安装 VS 代码 和第2步列出的所有扩展
2. 将本课的`settings.json`复制到你的 VS 代码配置中
3. 打开Python文件,验证Pylance 能显示类型提示,黑色 能在保存时格式化
4. 如果可以访问远程机器,配置远程SSH并打开上面的文件

### 提示(提示)

**练习 1。**安装第2步表中列出的扩展,或使用`code --install-extension <id>`个别安装`code/vscode/extensions.json`中的扩展ID──运行 `code --list-extensions`逐一对照该文件对每个身份证进行核查.

**练习 2。**打开设置>开设置 (JSON),将 `code/vscode/settings.json`如果该文件已配置,请合并键值并保持合法JSON;JSON语法损坏时 VS Code 会使用红线标签.

**练习 3。**编写一个带类型注解函数,并将鼠标悬挂在调用处,Pylance会显示推断出的类型――在某行中多加几个空格然后保存文件;黑色必须在保存时自动重新格式化该行――

**练习 4。**先将服务器添加到`~/.ssh/config`终端中确认`ssh <host>`可以正常连通. 然后使用远程SSH命令连接.当 VS Code 运行在远程机器上时,左下角状态会显示该主机名称.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 语言服务器协议（Language Server Protocol，LSP） | “自动补全引擎” | 编辑器向特定语言服务器获取类型信息、补全和诊断结果的标准协议 |
| Pylance | “Python 插件” | Microsoft 的 Python 语言服务器，使用 Pyright 进行类型检查并提供 IntelliSense |
| Remote SSH | “在服务器上工作” | 在远程机器上运行轻量服务器，并将界面传送到本地编辑器的 VS Code 扩展 |
| 保存时格式化（Format on Save） | “自动美化” | 每次保存时编辑器都会运行格式化器（Black、Ruff），使代码风格始终一致 |
