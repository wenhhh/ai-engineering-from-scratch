# Git 与协作(Git & همکاری)

> 版本控制 (Version Control) یک گزینه نیست. در اینجا، هر آزمایش، هر مدل و همچنین محتوای هر کلاس عملیاتی که انجام می شود، باید به کنترل نسخه اضافه شود.

**Type:** Learn
**Languages:** --
**Prerequisites:** 第 0 阶段，第 01 课
**Time:** ~30 分钟

## 学习目标 (هدف های یادگیری)

- 配置 git 用户身份,并掌握暂存(add) 、提交(commit) و推送(push)
- 创建并合并分支 (شرکت) ، انجام تجربیات جداسازی از یکدیگر بدون تخریب اصلی 主分支
- 编写 `.gitignore`, حذف مدل چک نقطه ((مده چک نقطه) و بزرگ دو
- استفاده کنید`git log`浏览提交历史,了解项目演变过程

## 问题(مشکل)

شما در 20 مرحله صدها فایل کد را می نویسید. اگر کنترل نسخه نداشته باشید، ممکن است نتیجه کار را از دست بدهید، آسیب های غیر قابل برگشت ایجاد کنید و همچنین نمی توانید با دیگران همکاری کنید.

Git یک ابزار کنترل نسخه است، GitHub یک مکان مدیریت کد است.

## 核心概念 (تصوری)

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

سه تا چيز رو يادم مياد:
1. 经常保存(`git commit`)
2. 推送到远程仓库(`git push`)
3. برای تجربه ساخت و ساز`git checkout -b experiment`)

```figure
s0-commit-dag
```

## 动手实现(بنیادش کنید)

### 步骤 1: تنظیم git( مرحله 1: تنظیم git)

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

### 步骤 2: روزانه 工作流程( مرحله 2: جریان کار روزانه)

```bash
git status
git add file.py
git commit -m "Add perceptron implementation"
git push origin main
```

### 步骤 3:为实验创建分支(پای 3: شاخه سازی برای آزمایشات)

در تجربۀ تقسیم بندی اصلاحات و ارسال ها انجام می شود و سپس به بخش اصلی تقسیم بندی می گردد.

```bash
git checkout -b experiment/new-optimizer

# ... make changes, commit ...

git checkout main
git merge experiment/new-optimizer
```

### 步骤 4: استفاده از本课程仓库( مرحله 4: کار با این دوره repo)

شما نمی توانید به طور مستقیم به انبار کلاس ارسال کنید، چون فقط نگهبانان حق نوشتن دارند.`origin`به عنوان یک نسخه از خود شما اشاره می کنم:

در پیشرفت خود به تدریج یاد بگیرید و کد خود را ارسال کنید.

```bash
git clone https://github.com/YOUR-USERNAME/ai-engineering-from-scratch.git
cd ai-engineering-from-scratch

git checkout -b my-progress
# work through lessons, commit your code
git push origin my-progress
```

## 实际应用(استفاده کنید)

درآمدی که در این دوره انجام می شود فقط به دستورات زیر نیاز دارد:

| 命令 | 使用场景 |
|---------|------|
| `git clone` | 获取课程仓库 |
| `git add` + `git commit` | 保存工作成果 |
| `git push` | 将工作成果备份到 GitHub |
| `git checkout -b` | 在不破坏 main 主分支的情况下尝试新想法 |
| `git log --oneline` | 查看自己做过哪些修改 |

اینها کافی است.

## تمرینات

1. 派生本仓库,克隆(Clone) 你派生副本,创建名为 `my-progress`از این رو، یک پرونده جدید بسازید، ارسال کنید و ارسال کنید.
2. 创建 `.gitignore`, حذف مدل چک چک点文件`.pt``.pth``.safetensors`)
3. استفاده کنید`git log --oneline`به تاریخچه ارسال این مخزن مراجعه کنید و ببینید که چگونه هر کلاس اضافه شده است

### 提示(مسلحات)

**练习 1。**در GitHub 上 کلیک فورک، سپس `git clone`‫تو خودت ارسال کردی ‫درایورایز این فروشگاه`git push -u origin my-progress`بعد، در GitHub، فروشگاه ارسال خود را باز کنید، تایید کنید که در لیست شاخه ها ظاهر شده است`my-progress`و پرونده ات رو

**练习 2。**در فهرست مخزن`.gitignore`文件中为每种扩展名各添加一行模式,例如 `*.pt`◊ برای هر گونه گسترش نام ایجاد یک فایل خالی پس از اجرا`git status`؛ آنها نباید در لیست پرونده های غیر قابل پیگیری ظاهر شوند.

**练习 3。**运行 `git log --oneline`,再运行`git log --oneline -- phases/00-setup-and-tooling`فقط نشان دادن ارسال تغییرات در این مرحله. انتخاب یک بار ارسال و اجرا`git show --stat <hash>`،ببینید که چه پرونده های آموزشی جدید اضافه شده است

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 提交（Commit） | “保存” | 整个项目在某个时间点的快照 |
| 分支（Branch） | “一个副本” | 指向某次提交的指针，会随着你的工作推进而向前移动 |
| 合并（Merge） | “组合代码” | 将一个分支中的修改应用到另一个分支 |
| 远程仓库（Remote） | “云端” | 托管在其他地方（GitHub、GitLab）的仓库副本 |
