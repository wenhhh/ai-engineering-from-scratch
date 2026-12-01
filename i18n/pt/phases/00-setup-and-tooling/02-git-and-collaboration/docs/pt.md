# Git 与协作(Git & Collaboração)

> 版本控制(Version Control) não é uma opção. Aqui, cada experiência, cada modelo, bem como o conteúdo de cada aula que se realiza, devem ser incluídos no controle de versão.

**Type:** Learn
**Languages:** --
**Prerequisites:** 第 0 阶段，第 01 课
**Time:** ~30 分钟

## Objectivos de aprendizagem)

- Configurar git como usuário,并掌握暂存(add) 、提交(comit) 和推送(push) 的日常工作流程
- 创建并合并分支 (Rágio), realizar experiências de separação entre si sem destruir a principal
- 编写 `.gitignore`, excluir modelos checkpoint (pontos de controlo de modelos) e grandes documentos
- Utilização `git log`浏览提交历史,了解项目演变过程

## 问题(O problema)

Você vai escrever centenas de documentos de código em 20 fases. Se não tiver controle de versão, você pode perder o resultado do trabalho, causar danos irreversíveis e não conseguir colaborar com os outros.

O Git é um instrumento de controle de versão, o GitHub é um local de gestão de código.

## 核心概念 (O conceito)

```mermaid
sequenceDiagram
    participant WD as 工作目录（Working Directory）
    participant SA as 暂存区（Staging Area）
    participant LR as 本地仓库（Local Repo）
    participant R as 远程仓库（Remote，GitHub）
    WD->>SA: git add
    SA->>LR: git commit
    LR->>R: git push
    R->>LR: git fetch
    LR->>WD: git pull
```

记住三件事:
1. 经常保存(`git commit`)
2. 推送到远程仓库(`git push`)
3. Para experimentar a criação de um grupo`git checkout -b experiment`)

```figure
s0-commit-dag
```

## 动手实现(Construir)

### 步骤 1: configurar git(Passo 1: Configurar git)

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

### 步骤 2: 日常工作流程(Passo 2: O fluxo de trabalho diário)

```bash
git status
git add file.py
git commit -m "Add perceptron implementation"
git push origin main
```

### 步骤 3:为实验创建分支(Passo 3: A ramificação para experimentos)

Em experiência, os componentes são modificados e submetidos, e depois retornam aos componentes principais.

```bash
git checkout -b experiment/new-optimizer

# ... make changes, commit ...

git checkout main
git merge experiment/new-optimizer
```

### 步骤 4: usar este curso depósito(Passo 4: Trabalhando com este curso repo)

Você não pode enviar diretamente para o armazém do curso, porque apenas os administradores têm o direito de escrever.`origin`- Eu vou dizer-te:

Em seu próprio progresso, dividindo-se por classe, e enviando seu código.

```bash
git clone https://github.com/YOUR-USERNAME/ai-engineering-from-scratch.git
cd ai-engineering-from-scratch

git checkout -b my-progress
# work through lessons, commit your code
git push origin my-progress
```

## 实际应用(Use It)

O curso de aprendizagem requer apenas as seguintes instruções:

| 命令 | 使用场景 |
|---------|------|
| `git clone` | 获取课程仓库 |
| `git add` + `git commit` | 保存工作成果 |
| `git push` | 将工作成果备份到 GitHub |
| `git checkout -b` | 在不破坏 main 主分支的情况下尝试新想法 |
| `git log --oneline` | 查看自己做过哪些修改 |

Estes já são suficientes.

## 练习(Exercícios)

1. 派生本仓库,克隆(Clone) 你派生副本,创建名为 `my-progress`É um processo de criação de um novo documento, de envio e de entrega.
2.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `.gitignore`, excluir modelos de verificação de documentos`.pt`- Não.`.pth`- Não.`.safetensors`)
3. Utilização `git log --oneline`Veja a história do armazém, veja como as classes são adicionadas.

### 提示(Pensas)

**练习 1。**Em GitHub cima clique em Fork, então `git clone`Sua própria envio de armazenamento URL.`git push -u origin my-progress`Depois, no GitHub, abre o teu depósito de remessas, confirma que apareceu na lista de divisões.`my-progress`E os teus documentos.

**练习 2。**Em depósito de dados`.gitignore`文件中为每种扩展名各添加一行模式, por exemplo `*.pt`◊ Para cada expansão nome criar um arquivo vazio depois de operar `git status`Não devem aparecer na lista de documentos não rastreados.

**练习 3。**运行 `git log --oneline`, re运行 `git log --oneline -- phases/00-setup-and-tooling`É apenas mostrado o submetido modificado de esta fase.`git show --stat <hash>`Veja quais são os documentos de curso que ele adicionou.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 提交（Commit） | “保存” | 整个项目在某个时间点的快照 |
| 分支（Branch） | “一个副本” | 指向某次提交的指针，会随着你的工作推进而向前移动 |
| 合并（Merge） | “组合代码” | 将一个分支中的修改应用到另一个分支 |
| 远程仓库（Remote） | “云端” | 托管在其他地方（GitHub、GitLab）的仓库副本 |
