# 关与协作(关与合作)

> 版本控制 (版本控制) 不是可选项.在这里,每次实验,每种模型以及每种动手实现的内容都必须纳入版本控制.

**Type:** Learn
**Languages:** --
**Prerequisites:** 第 0 阶段，第 01 课
**Time:** ~30 分钟

## 学习目标 (学习目标)

- 配置 git 用户身份,并掌握暂存(添加) 、提交(承诺) 和推送(推) 的日常工作流程
- 创建并合并分支 (分支),开展相互隔离的实验,而不破坏主要分支
- 编写`.gitignore`排除模型检查点 (模型检查点) 和大型二进制文件
- 使用 `git log`浏览提交历史,了解项目发展过程

## 问题问题问题

你将在20个阶段编写数百个代码文件. 如果没有版本控制,你可能会失去工作成果,造成不可撤销的破坏,也无法与他人合作.

基特是版本控制工具,GitHub是托管代码的地方.本课程只介绍学习本课程所需的内容,不作额外扩展.

## 核心概念 (概念)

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
2. 推送到远程仓库`git push`)
3. 为实验创建分支`git checkout -b experiment`)

```figure
s0-commit-dag
```

## 动手实现(建立它)

### 步骤 1:配置 git(步骤 1:配置 git)

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

### 步骤 2:日常工作流程(步骤 2:日常工作流程)

```bash
git status
git add file.py
git commit -m "Add perceptron implementation"
git push origin main
```

### 步骤3:为实验创建分支(步骤3:分支实验)

在实验分支进行修改并提交,然后返回主分支合并.

```bash
git checkout -b experiment/new-optimizer

# ... make changes, commit ...

git checkout main
git merge experiment/new-optimizer
```

### 步骤 4:使用本课程仓库(步骤 4:与本课程进行合作)

你不能直接送到课程仓库,因为只有维护者才有写入权.`origin`现在我指向你自己的副本:

在自己的进步分支课程学习,并提交你的代码.

```bash
git clone https://github.com/YOUR-USERNAME/ai-engineering-from-scratch.git
cd ai-engineering-from-scratch

git checkout -b my-progress
# work through lessons, commit your code
git push origin my-progress
```

## 实际应用 (使用它)

学习本课程只需要以下命令:

| 命令 | 使用场景 |
|---------|------|
| `git clone` | 获取课程仓库 |
| `git add` + `git commit` | 保存工作成果 |
| `git push` | 将工作成果备份到 GitHub |
| `git checkout -b` | 在不破坏 main 主分支的情况下尝试新想法 |
| `git log --oneline` | 查看自己做过哪些修改 |

这些已经够了. 本课程不需要变基.

## 练习(练习)

1. 派生本仓库,克隆(克隆) 你派生副本,创建名为`my-progress`编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑: 编辑:
2. 创建`.gitignore`排除模型检查点文件`.pt`,我知道.`.pth`,我知道.`.safetensors`)
3. 使用 `git log --oneline`查看本仓库提交历史,了解各类是如何添加的

### 提示(提示)

**练习 1。**在 GitHub 上点击叉,然后`git clone`你自己发送仓库的URL.`git push -u origin my-progress`之后,在GitHub上打开你的派生仓库,确认分支列表出现了`my-progress`及你的文件.

**练习 2。**在仓库根目录中`.gitignore`文件中为每种扩展名称各添加一行模式,例如`*.pt`为了每种扩展名 创建一个空文件后运行`git status`它们都不应出现在未跟踪文件列表中.

**练习 3。**运行`git log --oneline`运行`git log --oneline -- phases/00-setup-and-tooling`仅显示过本阶段的修改提交.`git show --stat <hash>`查看它新增了哪些课程文件.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 提交（Commit） | “保存” | 整个项目在某个时间点的快照 |
| 分支（Branch） | “一个副本” | 指向某次提交的指针，会随着你的工作推进而向前移动 |
| 合并（Merge） | “组合代码” | 将一个分支中的修改应用到另一个分支 |
| 远程仓库（Remote） | “云端” | 托管在其他地方（GitHub、GitLab）的仓库副本 |
