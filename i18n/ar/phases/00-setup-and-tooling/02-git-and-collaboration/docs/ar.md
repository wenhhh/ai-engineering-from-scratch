# (Git 与协作(Git & Collaboration)

> 版本控制(Version Control) ليس خيارًا متاحًا. هنا، كل تجربة، كل نموذج، وكذلك محتوى كل درجة حركة يتم تنفيذها، يجب أن يتم إدراجها في إدارة الإصدار.

**Type:** Learn
**Languages:** --
**Prerequisites:** 第 0 阶段，第 01 课
**Time:** ~30 分钟

## 學习目標 (تعليم أهداف)

- 配置 git 用户身份,并掌握暂存(add) 、提交(commit) و推送(push)
- إنشاء مكة مكوثة في فروع) ، تنفيذ تجارب منفصلة عن بعضها البعض دون تدمير الرئيسية
- 编写 `.gitignore`, حذف النموذج معين
- استخدام `git log`浏览提交历史,了解项目演变过程

## مشكلة (المشكلة)

ستقومون بتدوين مئات الملفات الكودية خلال 20 مرحلة. إذا لم تكن لديك إصدارات تحت السيطرة، فيمكنك فقدان نتائج العمل، وتسبب في تدمير لا يمكن إلغاءه، أو عدم القدرة على التعاون مع الآخرين.

Git هو إصدار أداة التحكم، GitHub هو إدارة الكود حيث.

## 核心概念 (المفهوم)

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

تذكر ثلاثة أشياء:
1. 经常保存(`git commit`)
2. 推送到远程仓库(`git push`)
3. لأجل تجربة إنشاء`git checkout -b experiment`)

```figure
s0-commit-dag
```

## 动手实现(بنيها)

### 步骤 1: تثبيت git(خطوة 1: تثبيت git)

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

### 步骤 2: اليومي عمل流程(خطوة 2: سير العمل اليومي)

```bash
git status
git add file.py
git commit -m "Add perceptron implementation"
git push origin main
```

### الخطوة الثالثة: للخبرة (بناء التجارب)

في تجربة التشريع إجراء تعديل ومسجلة، ثم العودة إلى الرئيس التشريع المشترك ومسجلة.

```bash
git checkout -b experiment/new-optimizer

# ... make changes, commit ...

git checkout main
git merge experiment/new-optimizer
```

### 步骤 4: استخدام本课程仓库(خطوة 4: العمل مع هذا الدورة repo)

لا يمكنك أن ترسل مباشرة إلى مخزن الدروس، لأن فقط المحتفظين لديهم حقوق الكتابة.`origin`سأشير إلى نسخة خاصة بك

في تقدمك الخاص بتدريبك على درجة التعلم، ومسليم كودك.

```bash
git clone https://github.com/YOUR-USERNAME/ai-engineering-from-scratch.git
cd ai-engineering-from-scratch

git checkout -b my-progress
# work through lessons, commit your code
git push origin my-progress
```

## 实际应用(استعمل ذلك)

تعلم هذا البرنامج يتطلب فقط الوصيات التالية:

| 命令 | 使用场景 |
|---------|------|
| `git clone` | 获取课程仓库 |
| `git add` + `git commit` | 保存工作成果 |
| `git push` | 将工作成果备份到 GitHub |
| `git checkout -b` | 在不破坏 main 主分支的情况下尝试新想法 |
| `git log --oneline` | 查看自己做过哪些修改 |

هذه كافية. هذا البرنامج لا يحتاج إلى تغيير.

## 练习(تمارين)

1. 派生本仓库,克隆(Clone) 你派生副本,创建名为 `my-progress`يُمكنك أن تُحصل على معلومات جديدة
2.  إقامة `.gitignore`, حذف模型检查点文件`.pt`.`.pth`.`.safetensors`)
3. استخدام `git log --oneline`انظر تاريخ تقديم المخزن، تعرف كل دروس كيفية إضافة

### 提示(معلومات)

**练习 1。**على GitHub 上点击 فورك، ثم `git clone`تُرسل نفسك إلى مخزن المواقع`git push -u origin my-progress`بعد ذلك، في موقع "جيت هوب" افتح مخزنك المخصص للتسجيلات، و تأكد من ظهورها في قائمة التسجيلات`my-progress`وملفاتك

**练习 2。**في مخزن الارقام`.gitignore`文件中为每种扩展名各添加一行模式,例如 `*.pt`◊ لـ كل نوع من التوسع إقامة ملف فارغ بعد التشغيل `git status`؛ لا ينبغي أن تظهر في قائمة الملفات غير المتابعة

**练习 3。**运行 `git log --oneline`,再运行`git log --oneline -- phases/00-setup-and-tooling`لتظهر فقط تعديلات على هذه المرحلة. اختيار واحد من هذه المرحلة`git show --stat <hash>`انظروا ما هي الملفات الدراسية الجديدة

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 提交（Commit） | “保存” | 整个项目在某个时间点的快照 |
| 分支（Branch） | “一个副本” | 指向某次提交的指针，会随着你的工作推进而向前移动 |
| 合并（Merge） | “组合代码” | 将一个分支中的修改应用到另一个分支 |
| 远程仓库（Remote） | “云端” | 托管在其他地方（GitHub、GitLab）的仓库副本 |
