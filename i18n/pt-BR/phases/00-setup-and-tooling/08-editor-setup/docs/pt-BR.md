# 编辑器配置(Editor Configuração)

> O editor é o teu companheiro. Uma vez configurado, deixe-o não impede o trabalho, mas ajuda-o a fazer as tarefas.

**Type:** Build
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~20 分钟

## Objectivos de aprendizagem)

- Instalação VS Código e Python、Jupyter、Código de verificação(Linting) e remota SSH necessária expansão
- Para AI 工作流程配置保存时格式化(Formatar em Save) 类型检查(Type Checking) 和笔记本输出滚动
- Configurar Remote SSH, como operação local como editar e modificar código de GPU de distância  máquina
- 评估替代编辑器(Cursor、Windsurf、Neovim), compará-los com os seus utilizadores em trabalho com IA

## 问题(O problema)

Você vai gastar milhares de horas no editor para escrever Python, executar o seu diário, fazer o ciclo de treinamento, e passar por SSH, conectando GPUs.

A configuração precisa de 20 minutos. Salto sobre ele, e todos perdem 20 minutos por dia.

## 概念(O conceito)

A configuração do editor de AI 工程(AI Engineering) requer cinco partes:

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

## 动手实现(Construir)

### 第 1 步:安装 VS Code(Passo 1: Instale o código VS)

 Usar VS Code── é gratuito── suporta todos os tipos de sistemas operacionais─ para o Jupyter 笔记本支持完善,扩展生态涵盖 AI 工作所需的各种功能──

De[code.visualstudio.com](https://code.visualstudio.com/)Desça.

Em final de contas:

```bash
code --version
```

Se macOS 找不到 `code`, abre VS Código, press `Cmd+Shift+P`,输入Shell Command,选择将 'code' 命令安装到 PATH(Instale 'code' command em PATH)。

### 第 2 步:安装必需扩展(Passo 2: Instalar Extensões Essenciais)

打开 VS Code 的集成终端( Todas as plataformas são` Ctrl+```), instal instal 工作需要的扩展:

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

Utilização de diferentes extensões:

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

本课的 `code/vscode/extensions.json`O documento contém uma lista completa de recomendações.`.vscode/extensions.json`Abre o arquivo do projeto e encontre o código VS.

### 第 3 步: configuração de configuração(Passo 3: Configurar Configurações)

复制本课 `code/vscode/settings.json`No meio do ambiente, ou através de`Settings > Open Settings (JSON)`Aplicação manual.

Configuração de AI 工作的关键设置:

```jsonc
{
    "python.analysis.typeCheckingMode": "basic",
    "editor.formatOnSave": true,
    "editor.rulers": [88, 120],
    "notebook.output.scrolling": true,
    "files.autoSave": "afterDelay"
}
```

Importância destas configurações:

- **基础类型检查（basic）**O tempo de execução é de aproximadamente um ano.
- **保存时格式化**Não é preciso pensar mais sobre o formato, entregue ao negro.
- **第 88 和 120 列的标尺（Ruler）**: Negro 在第 88 列换行;第 120 列标记用于提醒文档字符串(Docstring) 和注释过长──
- **笔记本输出滚动**O ciclo de treinamento pode imprimir milhares de linhas.
- **自动保存（Auto-save）**O que é que é o que acontece?

### 第 4 步:终端集成(Passo 4: Integração do Terminal)

Você pode operar no terminal integrado do VS Code, treinamento, monitoramento de GPU e gestão de ambiente.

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

拆分终端很实用: um é executado, outro é usado `nvidia-smi -l 1`Ou `watch -n 1 nvidia-smi`- Supervisão de GPU.

### 第 5 步:远程开发, através de SSH 连接 GPU 机器(Step 5: Desenvolvimento remoto (SSH em GPU Boxes))

É a maior expansão do trabalho da IA. Você vai trabalhar em máquinas de distância.

配置步骤:

1. 安装 Remote SSH 扩展(第 2 步已完成)
2. 按 `Ctrl+Shift+P`(ou `Cmd+Shift+P`),输入Remote-SSH: Conectar-se ao Host(连接到主机)
3. 输入 `user@your-gpu-box-ip`- Não.
4. O código VS irá ser instalado automaticamente em um dispositivo remoto.

Para realizar o acesso de código aberto, configure a chave SSH:

```bash
ssh-keygen -t ed25519 -C "your-email@example.com"
ssh-copy-id user@your-gpu-box-ip
```

Para facilitar o uso, será o principal`~/.ssh/config`- Não .

```text
Host gpu-box
    HostName 203.0.113.50
    User ubuntu
    IdentityFile ~/.ssh/id_ed25519
    ForwardAgent yes
```

Agora, por aqui.`Remote-SSH: Connect to Host > gpu-box`É possível ligar-se directamente.

## 替代方案 (alternativas)

### Cursor 编辑器(Cursor)

[cursor.com](https://cursor.com)É baseado em um editor de VS Code 派生、内置 AI 代码生成功能的编辑器, usando o mesmo extensão de ecossistema e formato de configuração.`settings.json`和 `extensions.json`É o que se passa.

### Windsurf 编辑器(Windsurf)

[windsurf.com](https://windsurf.com)É outro editor baseado em AI como núcleo, baseado em VS Code, que também possui a mesma extensão, configuração e suporte a Remote SSH.

### Vim/Neovim 编辑器(Vim/Neovim)

Se já estiveres usando o Vim ou o Neovim, e a eficiência de trabalho não é errada, continua a usar o Python AI  Trabalho  As configurações mínimas necessárias para o trabalho são as seguintes:

- - Não .**pyright**Ou **pylsp** realizar tipo de inspecção ((por meio de Mason ou manual)
- - Não .**nvim-lspconfig**集成语言服务器(Language Server)
- - Não .**jupyter-vim**Ou **molten-nvim**实现类似笔记本的执行方式
- - Não .**telescope.nvim**搜索文件和符号(símbolo)
- - Não .**none-ls.nvim**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

Se você ainda não usou o Vim, não comece agora. Sua curva de aprendizagem irá deslocar sua aprendizagem de IA.

## 实际应用(Use It)

完成配置后, o processo de trabalho diário é o seguinte:

1. Em VS Code 中打开项目文件(或通过远程SSH 连接GPU 机器) ⋅
2. 借助自动补全、类型提示和行内错误提示编写Python──
3. Utilize Jupyter 扩展在编辑器内运行 Jupyter 笔记本。
4. Utilize integrado terminal operando treinamento`uv pip install`Não monitorizar GPU.
5. 提交前使用 GitLens 审阅修改──

## 练习(Exercícios)

1. Instalação VS Código e 2o 步列出的所有扩展
2. O que é isso?`settings.json` Copy to your VS Código  Configuração
3. 打开 Python 文件,验证 Pylance 能显示类型提示,Black 能在保存时格式化
4. Se puder acessar uma máquina remota, configure o Remote SSH e abra os arquivos.

### 提示(Pensas)

**练习 1。**Instalação 2o 步表中列出的扩张,或使用 `code --install-extension <id>`个个安装 `code/vscode/extensions.json`O que é o "expansion ID"?`code --list-extensions`E, por fim, a análise do documento é feita em cada documento.

**练习 2。**打开 Configurações > Configurações abertas (JSON),将 `code/vscode/settings.json`Se o arquivo já estiver configurado, por favor, mantenha o valor JSON legal; JSON 语法损坏时 VS Code 会使用红线标标出──

**练习 3。** escrever uma função com tipo de inatividade, e colocar o mouse pendente no lugar de consulta, o piloto irá mostrar o tipo de inatividade.  Adicionar vários espaços em uma linha e salvar o arquivo.

**练习 4。**Primeiro servidor adicionado`~/.ssh/config`, e confirmado no terminal `ssh <host>`Pode ser conectado normalmente. Em seguida, use o comando de conectividade remota de SSH. Quando o código VS estiver em funcionamento em máquinas de distância, o estado do canto esquerdo mostrará o nome do usuário.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 语言服务器协议（Language Server Protocol，LSP） | “自动补全引擎” | 编辑器向特定语言服务器获取类型信息、补全和诊断结果的标准协议 |
| Pylance | “Python 插件” | Microsoft 的 Python 语言服务器，使用 Pyright 进行类型检查并提供 IntelliSense |
| Remote SSH | “在服务器上工作” | 在远程机器上运行轻量服务器，并将界面传送到本地编辑器的 VS Code 扩展 |
| 保存时格式化（Format on Save） | “自动美化” | 每次保存时编辑器都会运行格式化器（Black、Ruff），使代码风格始终一致 |
