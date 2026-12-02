# Git 与协作(Git & Collaboration)

> 版本控制(Version Control) không phải là một lựa chọn. Ở đây, mỗi thử nghiệm, mỗi mô hình, cũng như nội dung của mỗi bài học được thực hiện, phải được đưa vào version control.

**Type:** Learn
**Languages:** --
**Prerequisites:** 第 0 阶段，第 01 课
**Time:** ~30 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 配置 git 用户身份,并掌握暂存(add) 、提交(commit) 和推送(push) 的日常工作流程
- 创建并合并分支 (tổ chức), thực hiện các thí nghiệm tách biệt với nhau mà không phá hủy chính 主分支
- 编写 `.gitignore`, loại trừ mô hình kiểm tra điểm (Mô hình kiểm tra điểm) và các tập tin thứ hai lớn
- Sử dụng `git log`浏览提交历史, hiểu quá trình phát triển của dự án

## 问题(Vấn đề)

Bạn sẽ viết hàng trăm tập tin mã trong 20 giai đoạn. Nếu không có kiểm soát phiên bản, bạn có thể mất kết quả công việc, gây ra sự phá hủy không thể hủy bỏ, cũng không thể hợp tác với người khác.

Git là công cụ kiểm soát phiên bản, GitHub là nơi quản lý mã.

## 核心概念 (Phái niệm)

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
1. 经常保存(`git commit`(văn)
2. 推送到远程仓库(`git push`(văn)
3. 为实验创建分支(`git checkout -b experiment`(văn)

```figure
s0-commit-dag
```

## 动手实现(Construit It)

### 步骤 1: configure git(Step 1: Cài đặt git)

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

### 步骤 2:日常工作流程(Bước 2: Giao dịch công việc hàng ngày)

```bash
git status
git add file.py
git commit -m "Add perceptron implementation"
git push origin main
```

### 步骤 3:为实验创建分支(Bước 3: Nhánh cho thí nghiệm)

Trong thí nghiệm, bạn sẽ sửa đổi và gửi, sau đó quay lại phần chính.

```bash
git checkout -b experiment/new-optimizer

# ... make changes, commit ...

git checkout main
git merge experiment/new-optimizer
```

### 步骤 4: sử dụng本课程仓库(Step 4: Làm việc với khóa học repo này)

Bạn không thể trực tiếp gửi đến kho khóa học, vì chỉ có người bảo trì có quyền viết.`origin`Tôi sẽ chỉ cho bản sao của mình:

Trong tiến bộ của mình phân支逐课学习,并提交你的代码──

```bash
git clone https://github.com/YOUR-USERNAME/ai-engineering-from-scratch.git
cd ai-engineering-from-scratch

git checkout -b my-progress
# work through lessons, commit your code
git push origin my-progress
```

## 实际应用( Sử dụng nó)

Học tập này chỉ cần các lệnh sau:

| 命令 | 使用场景 |
|---------|------|
| `git clone` | 获取课程仓库 |
| `git add` + `git commit` | 保存工作成果 |
| `git push` | 将工作成果备份到 GitHub |
| `git checkout -b` | 在不破坏 main 主分支的情况下尝试新想法 |
| `git log --oneline` | 查看自己做过哪些修改 |

Những thứ này đã đủ rồi.

## 练习(Các bài tập)

1. 派生本仓库,克隆(Clone) 你派生副本,创建名为 `my-progress`n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n
2. 创建 `.gitignore`, loại trừ mô hình kiểm tra tập tin`.pt``.pth``.safetensors`(văn)
3. Sử dụng `git log --oneline`Xem lịch sử nộp hồ sơ của kho này, hiểu các bài học được thêm vào như thế nào

### 提示(Công cớ)

**练习 1。**Trên GitHub lên click fork, sau đó `git clone`Bạn tự gửi thư đến kho chứa URL.`git push -u origin my-progress`Sau đó, mở kho hàng của bạn trên GitHub, xác nhận phân chia xuất hiện trong danh sách.`my-progress`及你的文件──

**练习 2。**Trong thư mục kho `.gitignore`文件中为每种扩展名各添加一行模式, ví dụ:`*.pt`◊ tạo ra một tập tin trống sau khi vận hành `git status`; chúng không nên xuất hiện trong danh sách các tài liệu không theo dõi.

**练习 3。**运行 `git log --oneline`,再运行 `git log --oneline -- phases/00-setup-and-tooling`Chỉ hiển thị các sửa đổi của giai đoạn này.`git show --stat <hash>`Xem nó thêm thêm những tài liệu học tập nào.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 提交（Commit） | “保存” | 整个项目在某个时间点的快照 |
| 分支（Branch） | “一个副本” | 指向某次提交的指针，会随着你的工作推进而向前移动 |
| 合并（Merge） | “组合代码” | 将一个分支中的修改应用到另一个分支 |
| 远程仓库（Remote） | “云端” | 托管在其他地方（GitHub、GitLab）的仓库副本 |
