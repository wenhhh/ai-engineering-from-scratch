# Jupiter 笔记本(Notebooks de Jupiter)

> 笔记本是AI 工程(AI Engineering) 的实验台──你在这里制作原型,再将验证可行的部分投入生产──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## Objectifs d'apprentissage)

- Installez et lancez JupyterLab、Jupyter Notebook, ou montrez avec Jupyter  Extension VS Code
- Utilisez le commandement magique.`%timeit`- Je suis là.`%%time`- Je suis là.`%matplotlib inline`) effectuer des tests de base et présenter les résultats visibles à l'intérieur de la base
- 区分笔记与脚本的适用场景, adoption  explorer dans le livre de notes, à travers le processus de travail de livraison du livre
- 识别并避免常见笔记本陷:乱序执行(Exécution hors ordre) 、隐藏状态(Etat caché) 和内存泄漏(Memory Leak)

## 问题(Le problème)

Les thèmes de l'IA 论文、教程和 Kaggle 竞赛都在使用Jupyter 笔记本──它们让你分段运行代码、就地查看输出、将代码与解释放在一起,并快速代──没有笔记本学习 AI,就像做数学作业一样没有草稿纸──

Mais le journal existe réellement. Les gens l'utilisent pour tout, même pour des travaux très malhonnêtes.

## 概念(Le concept)

笔记本由一系列单元格 (Cell) 组成,每个单元格中存放代码或文本──

```mermaid
graph TD
    A["**Markdown 单元格**\n# 我的实验\n测试学习率（Learning Rate）0.01"] --> B["**代码单元格（Code Cell）** ► 运行\nmodel.fit(X, y, lr=0.01)\n---\n输出：loss = 0.342"]
    B --> C["**代码单元格** ► 运行\nplt.plot(losses)\n---\n输出：内嵌图表"]
```

Le kernel est un processus Python qui fonctionne à l'arrière-plan. Lorsqu'un seul élément est utilisé, le code est envoyé au kernel, et le résultat est rendu par le kernel.

```mermaid
graph LR
    A[笔记本界面（Notebook UI）] <--> B[内核（Kernel）\nPython 进程]
    B --> C[将变量保留在内存中]
    B --> D[按你点击的任意顺序运行单元格]
    B --> E[重启时原进程结束]
```

 selon votre ordre de clics  est à la fois son pouvoir, mais aussi facilement maltraiter son lieu 

```figure
s0-cell-order
```

## 动手实现(Cachez-le)

### 第 1 步:选择界面(Étapes 1: Choisissez votre interface)

三种选择, avec une forme:

| 界面 | 安装方式 | 最适合的场景 |
|-----------|---------|----------|
| JupyterLab | 先运行 `pip install jupyterlab`，再运行 `jupyter lab` | 完整的集成开发环境（Integrated Development Environment，IDE）体验、多标签页、文件浏览器、终端 |
| Jupyter Notebook | 先运行 `pip install notebook`，再运行 `jupyter notebook` | 简单、轻量，每次使用一个笔记本 |
| VS Code | 安装“Jupyter”扩展 | 直接在现有编辑器中使用，集成 git 和调试功能 |

 三者都读写同一种 `.ipynb`文件──选你喜欢的即可──AI 工作中最常用的是JupyterLab──

```bash
pip install jupyterlab
jupyter lab
```

### 第 2 步: important快捷键(Étapes 2: Chart-côtes de clavier qui comptent)

L'opération se déroule en deux modes.`Escape`进入命令模式(Command Mode, à gauche montre bleu-feu), en cliquant sur `Enter`进入编辑模式(Mode d'édition, montrer绿色条) 』

**命令模式（最常用）：**

| 按键 | 操作 |
|-----|--------|
| `Shift+Enter` | 运行当前单元格并移到下一个 |
| `A` | 在上方插入单元格 |
| `B` | 在下方插入单元格 |
| `DD` | 删除单元格 |
| `M` | 转换为 Markdown |
| `Y` | 转换为代码 |
| `Z` | 撤销单元格操作 |
| `Ctrl+Shift+H` | 显示所有快捷键 |

**编辑模式：**

| 按键 | 操作 |
|-----|--------|
| `Tab` | 自动补全 |
| `Shift+Tab` | 显示函数签名（Function Signature） |
| `Ctrl+/` | 添加或取消注释 |

Tu l'utiliseras sans nombre de fois par jour.`Shift+Enter`Tu dois d'abord t'en souvenir.

### 第3 步:单元格类型(Étapes 3: Types de cellules)

**代码单元格**运行 Python 并显示输出:

```python
import numpy as np
data = np.random.randn(1000)
data.mean(), data.std()
```

输出:`(0.0032, 0.9987)`

**Markdown 单元格**染格式化文本──用它记录你在做什么以及为什么这样做──它支持标题、粗体、斜体、LaTeX 数学公式(`$E = mc^2$`)、表格和图片──

### 第 4 步: Magic Order (étape 4: commandes magiques)

Ce ne sont pas Python, mais Jupiter.`%`(行魔法命令, ligne de magie) ou `%%`Je suis en train de faire une petite fête.

**测量代码耗时：**

```python
%timeit np.random.randn(10000)
```

输出:`45.2 us +/- 1.3 us per loop`

```python
%%time
model.fit(X_train, y_train, epochs=10)
```

输出:`Wall time: 2.34 s`

`%timeit`Multiple opérations code et valeur moyenne;`%%time`Il faut que tu le fasses une fois.`%timeit`, entraînement et utilisation`%%time`Il y a une autre.

**启用内嵌绘图：**

```python
%matplotlib inline
```

Aujourd'hui, chaque fois.`plt.plot()`Ou `plt.show()`Tout le monde est dans le tableau.

**不离开笔记本即可安装包：**

```python
!pip install scikit-learn
```

`!`Il est utilisé pour la mise en service de commandes de coque.

**检查环境变量：**

```python
%env CUDA_VISIBLE_DEVICES
```

### 第 5 步:内嵌显示富输出(Étape 5: Afficher la sortie en ligne riche)

Le journal affiche automatiquement la dernière valeur de l'expression de l'élément.

```python
import pandas as pd

df = pd.DataFrame({
    "model": ["Linear", "Random Forest", "Neural Net"],
    "accuracy": [0.72, 0.89, 0.94],
    "training_time": [0.1, 2.3, 45.6]
})
df
```

Il s'agit d'un format HTML formatisé, plutôt que de la sortie de texte pur.

```python
import matplotlib.pyplot as plt

plt.figure(figsize=(8, 4))
plt.plot([1, 2, 3, 4], [1, 4, 2, 3])
plt.title("Inline Plot")
plt.show()
```

Les graphiques apparaissent dans les unités de base ci-dessous. C'est la raison pour laquelle les ordinateurs de bureau occupent une position dominante dans le travail de l'IA: les données, les graphiques et le code peuvent être consultés simultanément.

显示图片时:

```python
from IPython.display import Image, display
display(Image(filename="architecture.png"))
```

### 第 6 步:Google Colab ((étape 6: Google Colab)

Colab est gratuit sur le cloud Jupyter, fournit des GPU, des pré-configurations et des Google Drive, sans aucune configuration.

1. 访问  référencement[colab.research.google.com](https://colab.research.google.com)
2. 上传本课程中的任意 `.ipynb`文件
3. 选择运行时(Runtime)> 更改运行时类型(Change de type de fonctionnement)> T4 GPU(免费)

Différence entre Colab et Jupiter:
- 文件不会跨会话保留(s'il vous plaît sauvegarder jusqu'à Drive ou télécharger)
- Je suis en train de faire des numpy, des pandas, des matplotlib, des torches, des tensours, des clears.
- - Je veux le faire .`from google.colab import files`Fichiers téléchargés
- - Je veux le faire .`from google.colab import drive; drive.mount('/content/drive')`实现持久化存储(L'entreposage constant)
- 连续 90 minutes sans opération, après, la réunion va être terminée

## 实际应用(Utilisez-le)

### 笔记本与脚本:如何选择(Notebooks vs Scripts: Quand utiliser lequel)

| 适合使用笔记本 | 适合使用脚本 |
|-------------------|-----------------|
| 探索数据集 | 训练流水线（Training Pipeline） |
| 制作模型原型 | 可复用的工具函数 |
| 可视化结果 | 任何带有 `if __name__` 的程序 |
| 解释你的工作 | 定时运行的代码 |
| 快速实验 | 生产代码 |
| 课程练习 | 包与库 |

Le principe est:**在笔记本中探索，以脚本交付**Il y a une autre.

Résultats de l'enquête:
1. Dans le journal explorer les données
2. Dans le journal de la production modèle original
3. Après vérification, le code sera transféré à `.py`文件中
4. Je vais les refaire.`.py`文件导入笔记本, continuer à expérimenter

### 常见陷(Pages communs)

**乱序执行（Out-of-order Execution）。**Tu fais d'abord le seul élément de la base 5, tu fais de nouveau le deuxième, tu fais ensuite le septième.

**隐藏状态（Hidden State）。**删除单元格后, elle a créé des variables qui restent dans la mémoire.

**内存泄漏（Memory Leak）。**Charger un ensemble de données de 4 Go, entraîner un modèle, recharger un autre ensemble de données, mais ne libérer aucun stockage.`del variable_name`et `gc.collect()`, ou à nouveau à l'intérieur nucléaire.

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/prompt-notebook-helper.md`, pour le référencement

## 练习(Les exercices)

1. 打开 JupyterLab, créer un journal, utiliser `%timeit`Comparer la liste avec la liste compréhension) et la liste numpy créer contient 100 000 numéros aléatoires de numéros de temps de consommation
2.  Créer un notebook qui contient simultanément Markdown et code en un seul et même élément, charger CSV、 montrer les données(DataFrame) et dessiner des cartes。 puis exécuter内核(Kernel)> Retourner et exécuter tout (Restart & Run All), vérifier qu'il peut exécuter de haut en bas
3. Il va`code/notebook_tips.py`Le code est collé à Colab 笔记本, utilisez gratuitement la GPU 运行

### 提示(Des conseils)

**练习 1。**- Je veux le faire .`jupyter lab`Œuvre de JupyterLab, deux projets seront mis en œuvre dans leur propre`%timeit`Les deux unités utilisent la même taille de 100 000 et s'assurent que la comparaison est la même quantité de travail.

**练习 2。**- Je veux le faire .`pd.read_csv`读取数据,把数据写在单元格最后一行显示出来,并使用 `df.plot()`Ou un plan de calcul de chaque élément doit afficher un numéro, et il ne peut y avoir d'erreur.

**练习 3。**粘贴代码前先在 Colab 选择 Runtime > Modifier le type de runtime > GPU──当 `code/notebook_tips.py`Chaque fonction est imprimée et sortie et est en un seul et même format.`torch.cuda.is_available()`Retour`True`时,说明运行正确──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 内核（Kernel） | “运行代码的东西” | 执行单元格并在内存中保留变量的独立 Python 进程 |
| 单元格（Cell） | “代码块” | 笔记本中可独立运行的单元，内容是代码或 Markdown |
| 魔法命令（Magic Command） | “Jupyter 技巧” | 以 `%` 或 `%%` 开头、用于控制笔记本环境的特殊命令 |
| `.ipynb` | “笔记本文件” | 包含单元格、输出和元数据的 JSON 文件，名称代表 IPython Notebook |

## 延伸阅读(Profondir la lecture)

- [JupyterLab 文档](https://jupyterlab.readthedocs.io/), connaître les fonctionnalités complètes
- [Google Colab 常见问题](https://research.google.com/colaboratory/faq.html), connaître les limites et fonctionnalités spécifiques de Colab
- [28 个 Jupyter Notebook 技巧](https://www.dataquest.io/blog/jupyter-notebook-tips-tricks-shortcuts/), comprendre l'opération rapide de l'utilisateur
