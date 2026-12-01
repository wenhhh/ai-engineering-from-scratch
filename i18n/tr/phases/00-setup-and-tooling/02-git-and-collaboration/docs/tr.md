# Git & Kooperation)

> Versiyon Kontrolü seçeneği değildir. Burada, her deney, her model ve her ders başlatılan tüm uygulamaların içeriği, tüm versiyon kontrolü içerir.

**Type:** Learn
**Languages:** --
**Prerequisites:** 第 0 阶段，第 01 课
**Time:** ~30 分钟

## 学习目标(Eğitim hedefleri)

- 配置 git user身份,并掌握暂存(add) 、提交(commit) 和推送(push) 的日常工作流程
- 创建并合并分支 (Branch), birbirinden ayrılık deneyimi yaparak ana bölgeyi bozmadan
- 编写 `.gitignore`, excluir模型检查点 (Model Checkpoint) ve büyük ikili sistemli dosyalar
- Kullanım`git log`浏览提交历史,了解项目演变过程

## 问题(Problem)

20 aşamada yüzlerce kod dosyası yazacaksın. Eğer sürüm kontrolü yoksa, iş sonuçlarını kaybedebilirsin, geri çekilmez hasara yol açabilirsin ve başkalarıyla işbirliği yapamazsın.

Git, GitHub'un yönetim kodları olduğu bir yer. Bu ders sadece bu ders için gerekli olan içeriği öğrenmek için kullanılır.

## 核心概念(Köncept)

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

Üç şey hatırlıyorum:
1. 经常保存(`git commit`)
2. 推送到远程仓库(`git push`)
3. "Önemli bir deneyim yaratmak için"...`git checkout -b experiment`)

```figure
s0-commit-dag
```

## 动手实现(Build It)

### 步骤 1: git yapılandırma

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

### 步骤 2:日常工作流程(Adım 2: Gündelik iş akışı)

```bash
git status
git add file.py
git commit -m "Add perceptron implementation"
git push origin main
```

### 步骤 3:为实验创建分支(Adım 3: Deney için dallama)

Bu deney boyunca değişiklik yapıp gönderilince, tekrar başlıkta bulunur.

```bash
git checkout -b experiment/new-optimizer

# ... make changes, commit ...

git checkout main
git merge experiment/new-optimizer
```

### 步骤 4:使用本课程仓库(Adım 4: Bu kurs repo ile çalışmak)

Siz doğrudan program depoyu gönderemezsiniz, çünkü sadece bakıcıların yazma hakkı vardır.`origin`Kendi başınıza doğru:

Kendi gelişiminde, dersler ödeyerek, kodunuzu gönderin.

```bash
git clone https://github.com/YOUR-USERNAME/ai-engineering-from-scratch.git
cd ai-engineering-from-scratch

git checkout -b my-progress
# work through lessons, commit your code
git push origin my-progress
```

## 实际应用(Use It)

Öğrenmek için aşağıdaki emirler gerekir:

| 命令 | 使用场景 |
|---------|------|
| `git clone` | 获取课程仓库 |
| `git add` + `git commit` | 保存工作成果 |
| `git push` | 将工作成果备份到 GitHub |
| `git checkout -b` | 在不破坏 main 主分支的情况下尝试新想法 |
| `git log --oneline` | 查看自己做过哪些修改 |

Bunlar yeterlidir. Bu ders değişmeye gerek yok.

## 练习(Eğitimler)

1. 派生本仓库,克隆(Clone) 你派生副本,创建名为 `my-progress`Yeni bir dosya oluşturun, gönderin ve gönderin.
2. 创建 `.gitignore`, excluir模型检查点文件(`.pt`- Evet.`.pth`- Evet.`.safetensors`)
3. Kullanım`git log --oneline`Bu depoyu oku, her sınıfın nasıl eklendiğini öğren.

### 提示(İşaretler)

**练习 1。**GitHub'da Fork'e tıklayıp sonra `git clone`Kendi kendini gönderme depo URL.`git push -u origin my-progress`GitHub'da, gönderme depolarını açarak, bir bölümün listede bulunduğunu onaylayın.`my-progress`Senin dosyalarınla.

**练习 2。**Depoya kök defterinde`.gitignore`文件中为每种扩展名各添加一行模式,例如 `*.pt`◊ her türlü genişleme için bir boş dosya oluşturun ve sonra çalışın `git status`Bu kayıtlar, takip edilmeyen dosya listesinde görünmemeli.

**练习 3。**运行  İşlem`git log --oneline`,再运行 `git log --oneline -- phases/00-setup-and-tooling`Sadece bu aşamada yapılan değişiklikleri göstermek için gönderilen bir gönderme ve gönderme seçin.`git show --stat <hash>`Ne tür dersler eklendiğine bak.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 提交（Commit） | “保存” | 整个项目在某个时间点的快照 |
| 分支（Branch） | “一个副本” | 指向某次提交的指针，会随着你的工作推进而向前移动 |
| 合并（Merge） | “组合代码” | 将一个分支中的修改应用到另一个分支 |
| 远程仓库（Remote） | “云端” | 托管在其他地方（GitHub、GitLab）的仓库副本 |
