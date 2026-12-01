# Git avec协作(Git & Collaboration)

> 版本控制 (Contrôle de version) n'est pas une option. Ici, chaque expérience, chaque modèle, ainsi que le contenu de chaque classe d'action réalisée, doivent être inclus dans le contrôle de version.

**Type:** Learn
**Languages:** --
**Prerequisites:** 第 0 阶段，第 01 课
**Time:** ~30 分钟

## Objectifs d'apprentissage)

- 配置 git utilisateur身份,并掌握暂存(add) 、提交(commit) 和推送(push) 的日常工作流程
- Créer une branche, faire des expériences de séparation entre elles sans détruire la branche principale
- 编写 `.gitignore`, excluding模型检查点(Model Checkpoint) et de grands documents de deuxième nature
- Utilisation `git log`浏览提交历史, comprendre le processus d'évolution du projet

## 问题(Le problème)

Vous écrirez des centaines de fichiers de code en 20 étapes. Sans contrôle de version, vous risquez de perdre le travail, de causer des dégâts irréversibles et de ne pas pouvoir collaborer avec les autres.

Git est un outil de contrôle de version, GitHub est un lieu de gestion de code.

## 核心概念 (Le concept)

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

Je me souviens de trois choses:
1. 经常保存(`git commit`)
2. 推送到远程仓库(`git push`)
3. Pour faire des expériences`git checkout -b experiment`)

```figure
s0-commit-dag
```

## 动手实现(Cachez-le)

### 步骤 1: configurer git(Étapes 1: Configurer git)

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

### 步骤 2: le flux de travail quotidien

```bash
git status
git add file.py
git commit -m "Add perceptron implementation"
git push origin main
```

### 步骤 3: pour l'expérimentation créer分支(Étapes 3: Brancher pour les expériences)

Dans l'expérience, les modifications sont soumises, puis elles sont retournées à la partie principale.

```bash
git checkout -b experiment/new-optimizer

# ... make changes, commit ...

git checkout main
git merge experiment/new-optimizer
```

### 步骤 4: utiliser本课程仓库(Étapes 4: Travailler avec ce cours repo)

Vous ne pouvez pas directement envoyer le message à la bibliothèque du programme, car seuls les maîtres ont le droit d'écrire.`origin`Je vais vous dire:

Dans votre propre progression, vous devez apprendre et soumettre votre code.

```bash
git clone https://github.com/YOUR-USERNAME/ai-engineering-from-scratch.git
cd ai-engineering-from-scratch

git checkout -b my-progress
# work through lessons, commit your code
git push origin my-progress
```

## 实际应用(Utilisez-le)

Pour apprendre ce cours, il suffit de suivre les instructions suivantes:

| 命令 | 使用场景 |
|---------|------|
| `git clone` | 获取课程仓库 |
| `git add` + `git commit` | 保存工作成果 |
| `git push` | 将工作成果备份到 GitHub |
| `git checkout -b` | 在不破坏 main 主分支的情况下尝试新想法 |
| `git log --oneline` | 查看自己做过哪些修改 |

Ces éléments sont suffisants. Ce cours n'a pas besoin de changer de base.

## 练习(Les exercices)

1. 派生本仓库,克隆(Clone) 你派生副本,创建名为 `my-progress`Un nouveau projet de loi, un nouveau projet de loi, un nouveau projet de loi, un nouveau projet de loi, un nouveau projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi, un projet de loi,
2.  Création `.gitignore`, excluer le modèle de contrôle de fichiers`.pt`- Je suis là.`.pth`- Je suis là.`.safetensors`)
3. Utilisation `git log --oneline`Consultez l'historique de la mise en œuvre de ce stockage, pour savoir comment chaque classe est ajoutée

### 提示(Des conseils)

**练习 1。**Dans GitHub, cliquez sur Fork, puis `git clone`Vous envoyez votre propre adresse de stockage.`git push -u origin my-progress`Plus tard, sur GitHub, ouvre ton entrepôt de livraisons, confirme que des branches ont été enregistrées.`my-progress`Avec tes papiers.

**练习 2。**Dans le répertoire de l'entrepôt`.gitignore`文件中为每种扩展名各添加一行模式, par exemple `*.pt`◊ Créer un dossier vide pour chaque extension `git status`Ils ne devraient pas apparaître dans la liste des documents non suivis.

**练习 3。**运行  référencement`git log --oneline`, re运行 `git log --oneline -- phases/00-setup-and-tooling`Pour montrer uniquement les modifications apportées à la présentation de la phase.`git show --stat <hash>`Regardez quelles sont les nouvelles notes de cours.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 提交（Commit） | “保存” | 整个项目在某个时间点的快照 |
| 分支（Branch） | “一个副本” | 指向某次提交的指针，会随着你的工作推进而向前移动 |
| 合并（Merge） | “组合代码” | 将一个分支中的修改应用到另一个分支 |
| 远程仓库（Remote） | “云端” | 托管在其他地方（GitHub、GitLab）的仓库副本 |
