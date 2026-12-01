# 编辑器配置(Configuración del editor)

> El editor es tu compañero. Una vez configurado, deja que no se interfiera en el trabajo, sino que te ayude a compartir tareas.

**Type:** Build
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~20 分钟

## 学习目标 (Objetivos de aprendizaje)

- Instalación VS Código y Python, Jupyter, código de control de Linting y de la expansión de SSH de distancia
- Para AI 工作流程配置保存时格式化(Format on Save) 类型检查(Type Checking) y笔记本输出滚动
- Configurar SSH remoto, como operación local como editar y modificar código de GPU de distancia  máquina
- 评估替代编辑器(Cursor、Windsurf、Neovim), compararlos en el trabajo de la IA

## 问题(El problema)

Usted pasará miles de horas en el editor escribiendo Python, ejecutando un cuaderno, y pasando por SSH, conectando GPUs.

La configuración correcta toma 20 minutos. Saltar sobre ella, entonces todos perderán 20 minutos por día.

## 概念(El concepto)

La configuración de los editores de AI Engineering necesita cinco partes:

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

## 动手实现(Construirlo)

### 第 1 步:安装 VS Code(Pase 1: Instalar el código VS)

 Recomendamos usar VS Code── es gratis── soporta todo tipo de sistemas operativos─ para Jupyter 笔记本支持完善, expansión生态 abarcan las diversas funciones necesarias para el trabajo de la IA―

Desde[code.visualstudio.com](https://code.visualstudio.com/)Descarga.

En el terminal:

```bash
code --version
```

Si macOS 找不到 `code`, abre VS Código, por`Cmd+Shift+P`,输入Shell Command,选择将 'code' 命令安装到PATH(Installe el comando 'code' en PATH)。

### Sector de la construcción de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de

打开 VS Code 的集成终端(todas las plataformas están en `` Ctrl+```), installar AI 工作需要的扩展:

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

Utilización de la ampliación:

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

本课的 `code/vscode/extensions.json`文件包含完整推列表. 文件包含完整推列表. 文件将它复制到你的项目文件的文件.`.vscode/extensions.json`En el centro, abre el archivo del proyecto y le pedirá que instale estas extensiones.

### 第 3 步: configuración de configuración(Pase 3: Configurar Configuraciones)

复制本课                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `code/vscode/settings.json`En el medio de la configuración, o a través de `Settings > Open Settings (JSON)`Aplicación manual.

Configuración clave de AI 工作:

```jsonc
{
    "python.analysis.typeCheckingMode": "basic",
    "editor.formatOnSave": true,
    "editor.rulers": [88, 120],
    "notebook.output.scrolling": true,
    "files.autoSave": "afterDelay"
}
```

La importancia de estas configuraciones:

- **基础类型检查（basic）**:运行前发现参数类型错误,减少排查张量形状(Tensor Shape) no coincide con API 参数错误的时间。
- **保存时格式化**No hay necesidad de volver a pensar en el formato, entregue a Black 处理。
- **第 88 和 120 列的标尺（Ruler）**: Negro en la 88a línea de cambios; en la 120a línea de marcas para recordar
- **笔记本输出滚动**En el caso de las máquinas de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de de de la máquina de la máquina de la máquina de de de de de de de
- **自动保存（Auto-save）**: olvidar la conservación hará que el código de entrenamiento funcione en el código antiguo.

### 第 4 步:终端集成(Pase 4: Integración de la terminal)

Puede ejecutar el entrenamiento en el terminal integrado de VS Code, guión de control de GPU y gestión de entorno.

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

拆分终端很实用: uno para ejecutar un guión, otro para usar `nvidia-smi -l 1`O `watch -n 1 nvidia-smi`Monitoring GPU♪

### 第 5 步:远程开发, a través de SSH 连接 GPU 机器(Pase 5: Desarrollo remoto (SSH en cajas de GPU))

Esta es la mayor expansión de la IA en el trabajo. Usted se ejecutará en el sistema de archivos de larga distancia, editando archivos, operando en el terminal y haciendo un ensayo.

配置步骤:

1. 安装 Remote SSH 扩展(第 2 步已完成)
2. 按  `Ctrl+Shift+P`(o `Cmd+Shift+P`),输入Remote-SSH: Conectar con el anfitrión(连接到主机)。
3. 输入  `user@your-gpu-box-ip`¿Qué es eso?
4. VS Code se instalará automáticamente en un equipo remoto en un servicio de un equipo.

Para lograr el acceso de clave, configurar SSH 密钥:

```bash
ssh-keygen -t ed25519 -C "your-email@example.com"
ssh-copy-id user@your-gpu-box-ip
```

Para su uso fácil, el propietario se unirá.`~/.ssh/config`¿Qué es esto ?

```text
Host gpu-box
    HostName 203.0.113.50
    User ubuntu
    IdentityFile ~/.ssh/id_ed25519
    ForwardAgent yes
```

Ahora pasa por aquí.`Remote-SSH: Connect to Host > gpu-box`Es posible que se conecte directamente.

## 替代方案 (alternativas)

### Cursor 编辑器(Cursor)

[cursor.com](https://cursor.com)Es basado en el editor de VS Code 派生、内置 AI 代码生成功能, utilizando el mismo extender ecosystem y configuración de formato. Si se utiliza Cursor, el contenido de este curso sigue siendo aplicable.`settings.json`Y `extensions.json`Es decir,

### Windsurf 编辑器(Windsurf)

[windsurf.com](https://windsurf.com)Es otro editor basado en la IA como núcleo, basado en el código VS. También tiene la misma extensión, configuración y soporte remoto de SSH.

### Vim/Neovim 编辑器(Vim/Neovim)

Si ya utilizas Vim o Neovim, y la eficiencia de trabajo no está mal, sigue usando──Python AI 工作所需的最低配置如下:

- ¿ Qué ?**pyright**O **pylsp** realizar tipo de inspección (a través de Mason o manual)
- ¿ Qué ?**nvim-lspconfig**集成语言服务器(Servidor de lenguaje)
- ¿ Qué ?**jupyter-vim**O **molten-nvim**实现类似笔记本的执行方式
- ¿ Qué ?**telescope.nvim**搜索文件和符号(símbolo)
- ¿ Qué ?**none-ls.nvim** Capacitación de negro y ruff  realizar el formato y el código de inspección

Si aún no usas Vim, no empieces ahora. Su curva de aprendizaje te dispersará en el aprendizaje de la inteligencia artificial.

## 实际应用(Use It)

完成配置后, el proceso de trabajo diario es el siguiente:

1. En VS Code en el proyecto de archivos abiertos (en inglés)
2. 借助自动补全、类型提示和行内错误提示编写Python──
3. Utiliza Jupyter 扩展在编辑器内运行 Jupyter 笔记本。
4. Uso de terminales de integración de operaciones de entrenamiento`uv pip install`Y controlar la GPU.
5. 提交前使用 GitLens 审阅修改──

## 练习(Ejercicios)

1. Instalación VS Código y 2o 步列出的所有扩展
2. ¿Qué es esto?`settings.json` Copie hasta su VS Código  Configuración
3. 打开 Python 文件,验证 Pylance 能显示类型提示,Black 能在保存时格式化
4. Si puedes acceder a una máquina remota, configure el SSH remoto y abra los archivos de la misma.

### 提示(Intigo)

**练习 1。**Instalar 2o 步表中列出的扩展,或使用 `code --install-extension <id>`个个安装 `code/vscode/extensions.json`En el caso de la empresa, la empresa tiene un número de clientes.`code --list-extensions`Y luego, un control de este archivo se verifica para cada identificación.

**练习 2。**打开 Configuraciones > Configuraciones abiertas (JSON),将 `code/vscode/settings.json`Si el archivo ya está configurado, por favor, agrega el valor de la clave y mantenga JSON legal; JSON 语法损坏时 VS Code 会使用红线标标出──

**练习 3。** redactar una función con tipo de anotación, y suspendir el ratón en la configuración, el piloto mostrará el tipo de deducción.  Añadir varios espacios en una línea y guardar el archivo.

**练习 4。**先将服务器添加到 `~/.ssh/config`, y se confirma en el terminal .`ssh <host>`Puede conectarse normalmente. Luego se utiliza el comando de conexión remota de SSH. Cuando el código VS se ejecuta en un dispositivo de distancia, el estado de la esquina izquierda muestra el nombre del ordenador.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 语言服务器协议（Language Server Protocol，LSP） | “自动补全引擎” | 编辑器向特定语言服务器获取类型信息、补全和诊断结果的标准协议 |
| Pylance | “Python 插件” | Microsoft 的 Python 语言服务器，使用 Pyright 进行类型检查并提供 IntelliSense |
| Remote SSH | “在服务器上工作” | 在远程机器上运行轻量服务器，并将界面传送到本地编辑器的 VS Code 扩展 |
| 保存时格式化（Format on Save） | “自动美化” | 每次保存时编辑器都会运行格式化器（Black、Ruff），使代码风格始终一致 |
