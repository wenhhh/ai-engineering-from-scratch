# Git 与协作(Git & Collaboration)

> 版本控制 (Version Control) कोई विकल्प नहीं है। यहाँ, प्रत्येक प्रयोग, प्रत्येक मॉडल, तथा प्रत्येक कक्षा के लिए उपलब्ध सामग्री को संस्करण नियंत्रण में शामिल किया जाना चाहिए।

**Type:** Learn
**Languages:** --
**Prerequisites:** 第 0 阶段，第 01 课
**Time:** ~30 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 配置 git user身份,并掌握暂存(add) 、提交(commit) तथा推送(push) के दैनिक कार्यप्रवाह
- 创建并合并分支 (शाखा) , मुख्य मुख्य分支 को विनाश किए बिना एक दूसरे से अलग होने के प्रयोग करें
- 编写 `.gitignore`, excluding模型检查点(Model Checkpoint) और बड़े पैमाने पर द्वितीयक फाइलें
- उपयोग `git log`浏览提交历史, जानें परियोजना के विकास प्रक्रिया

## 问题(प्रश्न)

आप 20 चरणों में सैकड़ों कोड फ़ाइलों को लिखेंगे। यदि संस्करण नियंत्रण नहीं है, तो आप काम के परिणाम खो सकते हैं, अपूरणीय क्षति का कारण बन सकते हैं, और दूसरों के साथ सहयोग नहीं कर सकते हैं।

Git है संस्करण नियंत्रण उपकरण, GitHub है प्रबंधन कोड की जगह।

## 核心概念 (कन्सेप्ट)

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
3. 为了实验创建分支(`git checkout -b experiment`)

```figure
s0-commit-dag
```

## 动手实现(यह निर्माण)

### 步骤 1: git को कॉन्फ़िगर करें

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

### 步骤 2: दैनिक कार्यप्रवाह

```bash
git status
git add file.py
git commit -m "Add perceptron implementation"
git push origin main
```

### 步骤 3:为实验创建分支(चरण 3: प्रयोगों के लिए शाखा)

प्रयोग में संशोधन और प्रस्तुत करने के लिए, फिर मुख्य भाग में वापस जाने के लिए।

```bash
git checkout -b experiment/new-optimizer

# ... make changes, commit ...

git checkout main
git merge experiment/new-optimizer
```

### 步骤 4: इस कोर्स को स्टोर करें

आप सीधे पाठ्यक्रम भंडारण में नहीं भेज सकते, क्योंकि केवल रखरखावकर्ता ही लिखने का अधिकार है।`origin`अपने स्वयं के प्रति अपना हाथ बढ़ाओः

अपने उन्नति में वर्ग-प्रति-वर्ग सीखें, तथा अपना कोड प्रस्तुत करें।

```bash
git clone https://github.com/YOUR-USERNAME/ai-engineering-from-scratch.git
cd ai-engineering-from-scratch

git checkout -b my-progress
# work through lessons, commit your code
git push origin my-progress
```

## 实际应用(इसे उपयोग करें)

इस कोर्स को निम्नलिखित आदेशों की आवश्यकता होती हैः

| 命令 | 使用场景 |
|---------|------|
| `git clone` | 获取课程仓库 |
| `git add` + `git commit` | 保存工作成果 |
| `git push` | 将工作成果备份到 GitHub |
| `git checkout -b` | 在不破坏 main 主分支的情况下尝试新想法 |
| `git log --oneline` | 查看自己做过哪些修改 |

ये पर्याप्त हैं। इस कोर्स को बदलने की जरूरत नहीं है।

## 练习(अनुশীলन)

1. 派生本仓库,克隆(Clone) 你派生副本,创建名为 `my-progress`का एक हिस्सा, एक नया फ़ाइल बनाएं, प्रस्तुत करें और भेजें
2. 创建 `.gitignore`,排除模型检查点文件(`.pt``.pth``.safetensors`)
3. उपयोग `git log --oneline`查看本仓库的提交历史, जानें प्रत्येक वर्ग कैसे जोड़ा गया है

### 提示(सूझाव)

**练习 1。**GitHub पर क्लिक करें फोर्क, फिर `git clone`अपने आप को भेजें भंडारण के URL.`git push -u origin my-progress` बाद में, GitHub पर अपने शिपिंग भंडार खोलें, पुष्टि करें कि विभाजन सूची में दिखाई दिया `my-progress`及你的文件──

**练习 2。**भंडारण के मूल सूची में `.gitignore`文件中为每种扩展名各添加一行模式,例如 `*.pt`                                                                                                                                                                                                                                                              `git status`; वे सभी अवलोकन किए गए दस्तावेजों की सूची में दिखाई नहीं देना चाहिए।

**练习 3。**运行 `git log --oneline`, पुनः运行 `git log --oneline -- phases/00-setup-and-tooling`इस चरण में केवल संशोधनों की प्रस्तुतियों को प्रदर्शित करना।`git show --stat <hash>`, देखो यह क्या नए पाठ्यक्रम दस्तावेजों को जोड़ा गया है.

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 提交（Commit） | “保存” | 整个项目在某个时间点的快照 |
| 分支（Branch） | “一个副本” | 指向某次提交的指针，会随着你的工作推进而向前移动 |
| 合并（Merge） | “组合代码” | 将一个分支中的修改应用到另一个分支 |
| 远程仓库（Remote） | “云端” | 托管在其他地方（GitHub、GitLab）的仓库副本 |
