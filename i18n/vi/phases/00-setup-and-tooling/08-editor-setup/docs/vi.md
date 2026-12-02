# 编辑器配置(Settup Editor)

> 编辑器 là bạn bè của bạn. Một lần sắp xếp tốt, để nó không còn cản trở công việc, mà giúp bạn chia sẻ nhiệm vụ.

**Type:** Build
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~20 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Lắp đặt VS Code và Python、Jupyter、代码检查(Linting) và SSH từ xa
- 工作流程配置保存时格式化(Format on Save) 类型检查(Type Checking) và笔记本输出滚动
- 配置 Remote SSH,像操作本地代码一样编辑和调试远程 GPU 机器上的代码
- 评估替代编辑器(Cursor、Windsurf、Neovim), so sánh chúng được sử dụng cho AI 工作时的取舍

## 问题(Vấn đề)

Bạn sẽ dành hàng ngàn giờ trong trình chỉnh sửa để viết Python, chạy sổ cái, điều chỉnh vòng tròn tập luyện, và qua SSH  kết nối GPU  máy tính.

Đúng là cần 20 phút để vượt qua, nếu mỗi ngày chúng ta mất 20 phút.

## 概念(The Concept)

AI 工程(AI Engineering) của biên tập viên cấu hình cần có năm phần:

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

## 动手实现(Construit It)

### 第 1 步:安装 VS Code(Bước 1: Lắp đặt VS Code)

 Sử dụng VS Code.  Nó miễn phí.                                                                                                                                                                                                                                                         

Từ [code.visualstudio.com](https://code.visualstudio.com/)- Thả xuống.

Trong kết thúc:

```bash
code --version
```

Nếu macOS 找不到 `code`,打开 VS Code,按 `Cmd+Shift+P`,输入Shell Command,选择将 'code' 命令安装到PATH(Install 'code' command in PATH)。

### 第 2 步:安装必需扩展(Bước 2: Lắp đặt các tiện ích mở rộng thiết yếu)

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

Các mục đích mở rộng:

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

本课的 `code/vscode/extensions.json`文件包含完整推列表. 文件包含完整推列表. 文件将它复制到您的项目文件的`.vscode/extensions.json`Trung, mở tài liệu dự án khi VS Code sẽ nhắc bạn cài đặt các mở rộng này.

### 第 3 步: cấu hình cài đặt(Bước 3: Thiết lập cài đặt)

复制本课 `code/vscode/settings.json`Trong cài đặt, hoặc qua `Settings > Open Settings (JSON)`Làm việc bằng tay.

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

Tầm quan trọng của các thiết lập này:

- **基础类型检查（basic）**:运行前发现参数类型错误,减少排查张量形状(Tensor Shape) không phù hợp với API 参数错误的时间。
- **保存时格式化**Không cần phải nghĩ lại về hình thức, giao cho người da đen.
- **第 88 和 120 列的标尺（Ruler）**:Black 在第88列换行;第120列标记用于提醒文档字符串(Docstring) 和注释过长。
- **笔记本输出滚动**: training loop có thể in hàng ngàn dòng. Không có vùng tròn, xuất bảng sẽ mở rộng vô hạn.
- **自动保存（Auto-save）**: forget save will let train script run old code。 tự động lưu giữ có thể tránh được tình huống này。

### 第 4 步:终端集成(Bước 4: Kết hợp nhà ga)

Bạn có thể chạy trong kết thúc tích hợp của VS Code, kiểm soát GPU và quản lý môi trường.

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

拆分终端很实用: một运行脚本, một khác sử dụng `nvidia-smi -l 1`Hoặc`watch -n 1 nvidia-smi`监控 GPU.

### 第 5 步:远程开发, thông qua SSH 连接 GPU 机器(Bước 5: Phát triển từ xa (SSH thành GPU Box))

Đây là sự mở rộng quan trọng nhất trong AI 工作. Bạn sẽ được tập luyện trên máy tính từ xa.

配置步骤:

1. 安装 Remote SSH 扩展(第 2 步已完成)
2. 按 `Ctrl+Shift+P`(hoặc `Cmd+Shift+P`),输入Remote-SSH: Kết nối với Host(连接到主机)
3. 输入 `user@your-gpu-box-ip`
4. VS Code sẽ tự động cài đặt trên máy tính từ xa các bộ phận dịch vụ.

Để thực hiện truy cập mật khẩu miễn phí, cấu hình SSH 密钥:

```bash
ssh-keygen -t ed25519 -C "your-email@example.com"
ssh-copy-id user@your-gpu-box-ip
```

Để dễ dàng sử dụng, sẽ có chủ máy tham gia`~/.ssh/config`- Có thể là:

```text
Host gpu-box
    HostName 203.0.113.50
    User ubuntu
    IdentityFile ~/.ssh/id_ed25519
    ForwardAgent yes
```

现在通过 `Remote-SSH: Connect to Host > gpu-box`Đó là một kết nối trực tiếp.

## 替代方案 (Các lựa chọn thay thế)

### Cursor 编辑器(Cursor)

[cursor.com](https://cursor.com)Nó dựa trên máy biên tập có khả năng tạo ra và phát triển của VS Code, sử dụng cùng một mô hình mở rộng và thiết lập. Nếu sử dụng Cursor, nội dung của bài học này vẫn có thể áp dụng.`settings.json`和 `extensions.json`Đó là...

### Windsurf 编辑器(Windsurf)

[windsurf.com](https://windsurf.com)là một bộ chỉnh sửa khác dựa trên AI như một lõi, dựa trên VS Code  xuất phát.

### Vim/Neovim 编辑器(Vim/Neovim)

Nếu bạn đã sử dụng Vim hoặc Neovim, và hiệu quả làm việc không sai, hãy tiếp tục sử dụng.

- 用 **pyright**Hoặc**pylsp**Chuẩn bị kiểm tra kiểu máy (via Mason hoặc manual installation)
- 用 **nvim-lspconfig**集成语言服务器(Language Server)
- 用 **jupyter-vim**Hoặc**molten-nvim**实现类似笔记本的执行方式
- 用 **telescope.nvim**搜索文件和符号(Thiết ký)
- 用 **none-ls.nvim**配合 đen 和 ruff  thực hiện định dạng hóa và kiểm tra mã

Nếu bạn chưa sử dụng Vim, hãy đừng bắt đầu ngay bây giờ.

## 实际应用( Sử dụng nó)

完成配置后, quy trình làm việc hàng ngày như sau:

1. Trong VS Code 中打开项目文件(或通过远程SSH 连接GPU 机器) 。
2. 借助自动补全、类型提示和行内错误提示编写 Python。
3. Sử dụng Jupyter 扩展在编辑器内运行 Jupyter 笔记本。
4. Sử dụng tập hợp kết thúc vận hành`uv pip install`Và giám sát GPU.
5. 提交前用 GitLens 审阅修改。

## 练习(Các bài tập)

1.  安装 VS Code 和第2步列出的所有扩展
2. 将本课的 `settings.json`复制到你的 VS Code 配置中
3. 打开 Python 文件,验证 Pylance 能显示类型提示,Black 能在保存时格式化
4. Nếu có thể truy cập máy tính từ xa, hãy configure Remote SSH và mở các file trên nó

### 提示(Công cớ)

**练习 1。**安装第 2 步表格中列出的扩张,或使用 `code --install-extension <id>`个个安装 `code/vscode/extensions.json`Trung 扩展 ID──运行 `code --list-extensions`Và từng lần một lần kiểm tra các tài liệu này kiểm tra từng ID.

**练习 2。**打开  cài đặt > Open Settings (JSON),将 `code/vscode/settings.json`Nếu tài liệu đã được cấu hình, xin hãy hợp tác và giữ giá trị JSON hợp pháp; JSON 语法损坏时 VS Code 会使用红线标标出。

**练习 3。**编写 một hàm có kiểu ghi,并将鼠标悬挂在调用处,Pylance sẽ hiển thị kiểu ghi ra.                                                                                                                                                                                                                                                

**练习 4。**先将服务器添加到 `~/.ssh/config`, và xác nhận trong cuối cùng `ssh <host>`Có thể kết nối bình thường. Sau đó sử dụng Remote SSH 命令连接; khi VS Code 运行在远程机器上时,左下角状态会显示该主机名.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 语言服务器协议（Language Server Protocol，LSP） | “自动补全引擎” | 编辑器向特定语言服务器获取类型信息、补全和诊断结果的标准协议 |
| Pylance | “Python 插件” | Microsoft 的 Python 语言服务器，使用 Pyright 进行类型检查并提供 IntelliSense |
| Remote SSH | “在服务器上工作” | 在远程机器上运行轻量服务器，并将界面传送到本地编辑器的 VS Code 扩展 |
| 保存时格式化（Format on Save） | “自动美化” | 每次保存时编辑器都会运行格式化器（Black、Ruff），使代码风格始终一致 |
