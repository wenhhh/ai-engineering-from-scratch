# 编辑器配置(Configuration de l'éditeur)

> L'éditeur est ton compagnon. Une fois configuré, laisse-le ne plus t'empêcher de travailler, mais aide-toi à partager les tâches.

**Type:** Build
**Languages:** --
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~20 分钟

## Objectifs d'apprentissage)

- Installation VS Code ainsi que Python、Jupyter、code check(Linting) et l'extension requise de SSH à distance
- Pour l'IA 工作流程配置保存时格式化(Format sur Save) 类型检查(Type Checking)
- Configurer le code de la GPU à distance
- 评估替代编辑器(Cursor、Windsurf、Neovim), comparez-les à l'utilisation de l'IA 工作时的取舍

## 问题(Le problème)

Vous passerez des milliers d'heures dans un éditeur pour rédiger Python, faire des notes, modifier le cycle de formation, et passer par SSH, connecter des GPU, etc. La configuration ne permettra pas de faire obstacle à chaque travail: pas de complément automatique, pas de type de suggestion et de suggestion d'erreur, nécessite de formatage manuel, l'opération du terminal est également très lourde.

Une bonne configuration prend 20 minutes. Sauter dessus, c'est perdre 20 minutes par jour.

## 概念(Le concept)

La configuration de l'éditeur de l'ingénierie de l'IA nécessite cinq parties:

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

## 动手实现(Cachez-le)

### 第 1 步:安装 VS Code(Étapes 1: Installez le code VS)

 utiliser VS Code.  Il est gratuit.  supporte toutes sortes de systèmes d'exploitation.  Supporte l'expansion et l'expansion de l'environnement sur Jupiter.

De [code.visualstudio.com](https://code.visualstudio.com/)Je suis en train de vous dire...

Dans le terminal:

```bash
code --version
```

Si macOS 找不到 `code`, ouvrir VS Code, par`Cmd+Shift+P`,输入Shell Command,选择将 'code' 命令安装到PATH(Installez la commande 'code' dans le PATH)。

### 第 2 步:安装必需扩展(Étape 2: Installer les extensions essentielles)

打开 VS Code 的集成终端(` Ctrl+```), installer AI 工作需要的扩展:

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

Utilisation de différentes extensions:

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

本课的 `code/vscode/extensions.json`文件包含完整推列表. 文件包含完整推列表. 文件包含完整推列表. 文件包含完整推列表. 文件包含完整推列表. 文件包含完整推列表. 文件包含完整推列表. 文件包含完整推列表. 文件包含完整推列表. 文件包含完整推列表. 文件将它复制到你的项目文件. 文件的文件.`.vscode/extensions.json`En milieu, ouvrez le fichier du projet et nous vous invitons à installer ces extensions.

### 第 3 步: configuration configuration(Étapes 3: Configurer les paramètres)

复制本课 `code/vscode/settings.json`En milieu de l'installation, ou par`Settings > Open Settings (JSON)`Application manuelle

Réglage de l'IA 工作:

```jsonc
{
    "python.analysis.typeCheckingMode": "basic",
    "editor.formatOnSave": true,
    "editor.rulers": [88, 120],
    "notebook.output.scrolling": true,
    "files.autoSave": "afterDelay"
}
```

L'importance de ces paramètres:

- **基础类型检查（basic）**:运行前发现参数类型错误,减少排查张量形状(Tensor Shape) Pas correspondant à l'API 参数错误的时间。
- **保存时格式化**Il ne faut pas revoir le format, c'est à dire le Black 处理──
- **第 88 和 120 列的标尺（Ruler）**:Noir dans la 88e ligne de changement; la 120e ligne de marque pour le fait de rappeler
- **笔记本输出滚动**Le cycle de formation peut imprimer des milliers de lignes.
- **自动保存（Auto-save）**: oublier de conserver va faire fonctionner le code du code.

### 第 4 步: terminal集成(Étape 4: Intégration du terminal)

Vous pouvez utiliser le script de formation, le contrôle de la GPU et l'environnement de gestion de VS Code.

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

拆分终端很实用: un script de fonctionnement, un autre utilise `nvidia-smi -l 1`Ou `watch -n 1 nvidia-smi`- Je suis en train de surveiller la GPU.

### 第 5 步: développement à distance, via SSH 连接 GPU 机器(Étapes 5: Développement à distance (SSH dans les boîtes GPU))

C'est l'expansion la plus importante de l'IA. Vous allez vous entraîner à la machine à distance.

配置步骤:

1. 安装 Remote SSH 扩展(第 2 步已完成)
2. 按 `Ctrl+Shift+P`(ou `Cmd+Shift+P`),输入Remote-SSH: Connectez-vous à l'hôte(连接到主机)
3. 输入 `user@your-gpu-box-ip`Il y a une autre.
4. Le code VS sera automatiquement installé sur un serveur de machines à distance.

Pour réaliser le libre accès à la clé, configurez la clé SSH:

```bash
ssh-keygen -t ed25519 -C "your-email@example.com"
ssh-copy-id user@your-gpu-box-ip
```

Pour une utilisation facile, le propriétaire de l'appareil peut y participer.`~/.ssh/config`- Le numéro de la liste:

```text
Host gpu-box
    HostName 203.0.113.50
    User ubuntu
    IdentityFile ~/.ssh/id_ed25519
    ForwardAgent yes
```

Je suis passé par là.`Remote-SSH: Connect to Host > gpu-box`Il y a une connexion directe.

## 替代方案 (alternatives)

### Cursor 编辑器(Cursor)

[cursor.com](https://cursor.com)Il est basé sur un éditeur de code de réussite basé sur VS Code 派生、内置 AI 代码生成功, utilisant le même format d'expansion et de configuration.`settings.json`et `extensions.json`Je suis là.

### Windsurf 编辑器(Windsurf)

[windsurf.com](https://windsurf.com)Il existe un autre éditeur basé sur le code VS, basé sur l'IA, qui possède également la même extension, le même format de configuration et le même support SSH à distance.

### Vim/Neovim 编辑器(Vim/Neovim)

Si vous avez déjà utilisé Vim ou Neovim, et que votre efficacité de travail est incorrecte, continuez à l'utiliser.

- - Je veux le faire .**pyright**Ou **pylsp** effectuer un type de contrôle (à travers la maçonnerie ou l'installation manuelle)
- - Je veux le faire .**nvim-lspconfig**集成语言服务器(Serveur de langue)
- - Je veux le faire .**jupyter-vim**Ou **molten-nvim**实现类似笔记本的执行方式
- - Je veux le faire .**telescope.nvim**搜索文件和符号(symbole)
- - Je veux le faire .**none-ls.nvim** associer noir 和 ruff  effectuer la formulation et le code d' inspection

Si vous n'avez pas encore utilisé Vim, ne commencez pas maintenant.

## 实际应用(Utilisez-le)

完成配置后, le processus de travail quotidien est le suivant:

1. Dans le code VS, le projet est ouvert.
2. 借助自动补全、类型提示和行内错误提示编写Python──
3. Utilisation de Jupiter 扩展在编辑器内运行 Jupyter 笔记本。
4. Utilisation de l'intégration du terminal de fonctionnement`uv pip install`Il surveille la GPU.
5. 提交前使用 GitLens 审阅修改──

## 练习(Les exercices)

1. Installation VS Code et 2e étape Liste de toutes les extensions
2. Le cours sera suivi`settings.json` Répondre à votre VS Code  Configuration
3. 打开 Python 文件,验证 Pylance 能显示类型提示,Black 能在保存时格式化
4. Si vous pouvez accéder à un appareil à distance, configurez le système de sécurité à distance et ouvrez les fichiers.

### 提示(Des conseils)

**练习 1。**Installation 2 步表中列出的扩张, ou usage `code --install-extension <id>`个个安装 `code/vscode/extensions.json`L'expansion de l'ID.`code --list-extensions`Il y a un document qui est vérifié par chaque ID.

**练习 2。**打开 Paramètres > Paramètres ouverts (JSON),将 `code/vscode/settings.json`Si le fichier est configuré, veuillez coller la valeur de la clé et la maintenir légale JSON; JSON 语法损坏时 VS Code 会使用红线标标出──

**练习 3。** écrivez une fonction avec un type d'annulation, et le souris sera suspendu à la position de référencement, le pilote montrera le type de conclusion ⋅ sur une ligne plus de plusieurs espaces avant de sauvegarder le fichier;

**练习 4。**Précédent serveur ajouté à `~/.ssh/config`, et confirmé à la fin`ssh <host>`Il peut être connecté normalement. Il peut être connecté à distance en utilisant le commandement de connexion à distance.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 语言服务器协议（Language Server Protocol，LSP） | “自动补全引擎” | 编辑器向特定语言服务器获取类型信息、补全和诊断结果的标准协议 |
| Pylance | “Python 插件” | Microsoft 的 Python 语言服务器，使用 Pyright 进行类型检查并提供 IntelliSense |
| Remote SSH | “在服务器上工作” | 在远程机器上运行轻量服务器，并将界面传送到本地编辑器的 VS Code 扩展 |
| 保存时格式化（Format on Save） | “自动美化” | 每次保存时编辑器都会运行格式化器（Black、Ruff），使代码风格始终一致 |
