# Jupiter 笔记本(Jupyter Not defterleri)

> 笔记本是AI 工程(AI Engineering) 的实验台──你在这里制作原型,再将验证可行的部分投入生产──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 学习目标(Eğitim hedefleri)

- Yapılandırıp çalıştır JupyterLab、Jupyter Notebook, veya Yapılandırıp Yapılandır  Genişle VS Code
- 使用魔法命令 (Sihirli Komut)`%timeit`- Evet.`%%time`- Evet.`%matplotlib inline`) temel test yaparak ve sonuçları birim içinde göstererek
- Not ve metin kullanım alanını ayırmak, not içinde araştırmak, metin teslimatında çalışma süreci kullanmak
- 识别并避免常见笔记本陷:乱序执行(Söz dışı İcra) 、隐藏状态(Hidden State) 和内存泄漏(Memory Leak)

## 问题(Problem)

AI 论文、教程和 Kaggle 竞赛都在使用Jupyter 笔记本──它们让你分段运行代码、就地查看输出、将代码与解释放在一起,并快速代──没有笔记本学习 AI,就像做数学作业但没有草稿纸──

Ancak not defteri gerçekten bir tuzağa düşmüştür. İnsanlar onu her şeyi yapmak için kullanıyor, hatta çok iyi bir iş bile dahil. Not defteri ne zaman kullanılacağını bilerek, not defteri ne zaman değiştirilmesi gerektiğini bilir.

## 概念(Konsep)

笔记本由一系列单元格 (Hepsi) hücre, her单元格中存放代码或文本 (Hepsi) hücre

```mermaid
graph TD
    A["**Markdown 单元格**\n# 我的实验\n测试学习率（Learning Rate）0.01"] --> B["**代码单元格（Code Cell）** ► 运行\nmodel.fit(X, y, lr=0.01)\n---\n输出：loss = 0.342"]
    B --> C["**代码单元格** ► 运行\nplt.plot(losses)\n---\n输出：内嵌图表"]
```

内核 (内核) bir sonraki aşamada yürütülen Python 进程idir.

```mermaid
graph LR
    A[笔记本界面（Notebook UI）] <--> B[内核（Kernel）\nPython 进程]
    B --> C[将变量保留在内存中]
    B --> D[按你点击的任意顺序运行单元格]
    B --> E[重启时原进程结束]
```

                                                                                                                                                                                                                                                              

```figure
s0-cell-order
```

## 动手实现(Build It)

### 第 1 步:选择界面(Adım 1: Ara yüzünü seç)

Üç种选择,同一种格式:

| 界面 | 安装方式 | 最适合的场景 |
|-----------|---------|----------|
| JupyterLab | 先运行 `pip install jupyterlab`，再运行 `jupyter lab` | 完整的集成开发环境（Integrated Development Environment，IDE）体验、多标签页、文件浏览器、终端 |
| Jupyter Notebook | 先运行 `pip install notebook`，再运行 `jupyter notebook` | 简单、轻量，每次使用一个笔记本 |
| VS Code | 安装“Jupyter”扩展 | 直接在现有编辑器中使用，集成 git 和调试功能 |

Üç kişi okudum yazıyor aynı şekilde`.ipynb`文件──选你喜欢的即可──AI 工作中最常用的是JupyterLab──

```bash
pip install jupyterlab
jupyter lab
```

### 第 2 步: önemli hızlı anahtar(Adım 2: Önemli olan klavyeler)

Operasyon bölümü iki modüyle oluşur.`Escape`进入命令模式(Komut Modu,左侧显示蓝色条),按 `Enter`进入编辑模式(Edit Mode,显示绿色条) 』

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

Her gün sayısız kez kullanırsın.`Shift+Enter`Önce hatırla.

### 第3 步:单元格类型(Adım 3: Hücre türleri)

**代码单元格**Python'u gösterir ve çıkartır:

```python
import numpy as np
data = np.random.randn(1000)
data.mean(), data.std()
```

输出:`(0.0032, 0.9987)`

**Markdown 单元格**染格式化文本──使用它记录你在做什么以及为什么这样做──它支持标题、粗体、斜体、LaTeX 数学公式(`$E = mc^2$`)、表格和图片──

### 第 4 步: Büyü emri

Bunlar Python 语法 değil, Jupiter 专用命令,以`%`(行魔法命令, Line Magic) veya `%%`(单元格魔法命令, Hücre Sihiri) Başlangıç:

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

`%timeit`Çok kez çalışmak için ortalama değer alınmaz.`%%time`Sadece bir kez yürüyüşe çıkıyorum.`%timeit`, training运行用 `%%time`- Evet.

**启用内嵌绘图：**

```python
%matplotlib inline
```

Şimdi her seferinde kullanıyorum.`plt.plot()`Ya da`plt.show()`, tüm doğrudan bir not defterinde 染图表.

**不离开笔记本即可安装包：**

```python
!pip install scikit-learn
```

`!`Ön kullanılır 命令

**检查环境变量：**

```python
%env CUDA_VISIBLE_DEVICES
```

### 第 5 步:内嵌显示富输出(Adım 5: Zengin çıkış çizgisini göster)

Notlar otomatik olarak birim içindeki son ifade değerini gösterir.

```python
import pandas as pd

df = pd.DataFrame({
    "model": ["Linear", "Random Forest", "Neural Net"],
    "accuracy": [0.72, 0.89, 0.94],
    "training_time": [0.1, 2.3, 45.6]
})
df
```

Bu, sadece metin çıkışı yerine biçimlendirilmiş bir HTML tabloyu oluşturur.

```python
import matplotlib.pyplot as plt

plt.figure(figsize=(8, 4))
plt.plot([1, 2, 3, 4], [1, 4, 2, 3])
plt.title("Inline Plot")
plt.show()
```

图表会出单元格正下面―― işte bu yüzden bilgisayarlar AI çalışmalarında baskın bir konumdadır:

显示图片时:

```python
from IPython.display import Image, display
display(Image(filename="architecture.png"))
```

### 第 6 步:Google Colab(Adım 6: Google Colab)

Colab ücretsiz bir bulut bağlantısı Jupyter 笔记本, GPU 预装库 ve Google Drive 集成,配置无需,

1. 访问 [colab.research.google.com](https://colab.research.google.com)
2. 上传本课程中的任意 `.ipynb`文件
3. 选择运行时(Runtime)> 更改运行时类型(Chyoke çalışma süresi tipi)> T4 GPU(免费)

Colab ile yerli Jupyter arasındaki fark:
- 文件不会跨会话保留(Please save to Drive or download)
- - Ne? - Ne? - Ne? - Ne?
- Kullan .`from google.colab import files`Üst ya da indir dosya
- Kullan .`from google.colab import drive; drive.mount('/content/drive')`实现持久化存储 (Durmadan Depolama)
- 连续 90 分钟无操作后,会话会超时(免费套餐)

## 实际应用(Use It)

### 笔记本与脚本:如何选择(Kitablar vs. Scenarios: Ne zaman hangi kullanılır)

| 适合使用笔记本 | 适合使用脚本 |
|-------------------|-----------------|
| 探索数据集 | 训练流水线（Training Pipeline） |
| 制作模型原型 | 可复用的工具函数 |
| 可视化结果 | 任何带有 `if __name__` 的程序 |
| 解释你的工作 | 定时运行的代码 |
| 快速实验 | 生产代码 |
| 课程练习 | 包与库 |

Asıl kural:**在笔记本中探索，以脚本交付**- Evet.

AI 工作中的常见流程:
1. Bilgisayarın bir parçası .
2. Bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de
3. Verification Available, code transfer `.py`文件中
4. Bu şeyleri tekrar yapacağım.`.py`文件导入笔记本, devam ettirmek

### 常见陷(Ortaq tuzaklar)

**乱序执行（Out-of-order Execution）。**İlk seferinde 5 adet, tekrar 2 adet, sonra 7 adet, sonra 7 adet, sonra 7 adet, sonra 7 adet, sonra 7 adet, sonra 7 adet, sonra 7 adet, sonra 7 adet, sonra 7 adet, sonra 7 adet, sonra 7 adet, sonra 7 adet, sonra 7 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, sonra 5 adet, 5 adet, sonra 5 adet, sonra 5 adet, 4 adet, sonra 5 adet, 4 adet, sonra 5 adet, 4 adet, 4 adet, sonra 5 adet, 4 adet, 4 adet, sonra 5 adet, 4 adet, 4 gün, 4 gün, 4 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 5 gün, 15 gün, 5 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün, 15 gün,

**隐藏状态（Hidden State）。**删除单元格后,它创建的变量仍然留在内存中──笔记本看似干净,但依赖于一个已经不存在的单元格──解决方法:定期重启内核──

**内存泄漏（Memory Leak）。**4GB bir veri kümesi, eğitim modeli, yeniden yükleme, hiçbir kayda sahip değil.`del variable_name`和 `gc.collect()`, veya yeniden başlatın.

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/prompt-notebook-helper.md`, için , 调试笔记本问题

## 练习(Eğitimler)

1. 打開JupyterLab,创建笔记本,用 `%timeit`Listesi ile karşılaştırın Listesi Anlaşması) ve numpy  oluşturmak 100.000 随机数组时的耗时
2. 创建一个同时包含Markdown 和代码单元格的笔记本,加载 CSV、显示数据(DataFrame)并绘图表――然后执行内核(Kernel)> 重启并运行全部(Restart & Run All),验证它能够从上到下运行
3. - Ben de .`code/notebook_tips.py`Ortalama kodları Colab'a yapıştırmak, ücretsiz GPU kullanmak

### 提示(İşaretler)

**练习 1。**Kullan .`jupyter lab` JupyterLab'ı başlatmak, iki farklı uygulamaları kendi başlarına yerleştirmek.`%timeit`开头的单元格──两个单元格都使用相同的100,000 规模,对比是相同的工作量──

**练习 2。**Kullan .`pd.read_csv`读取数据,把数据写在单元格最后一行显示出,并使用 `df.plot()`Ya da matplotlib 绘图──执行 Kernel > Restart & Run All 后, her bir单元格'ın yürütme hesaplama cihazı da bir numarası göstermelidir, hiçbir hatası yoktur.

**练习 3。**粘贴代码前先在 Colab 选择 Runtime > Runtime türünü değiştir > GPU。当 `code/notebook_tips.py`Her işlevi kolayca basılır, çıkarılır ve bir parça içindir.`torch.cuda.is_available()`Geri dön .`True`时,说明运行正确──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 内核（Kernel） | “运行代码的东西” | 执行单元格并在内存中保留变量的独立 Python 进程 |
| 单元格（Cell） | “代码块” | 笔记本中可独立运行的单元，内容是代码或 Markdown |
| 魔法命令（Magic Command） | “Jupyter 技巧” | 以 `%` 或 `%%` 开头、用于控制笔记本环境的特殊命令 |
| `.ipynb` | “笔记本文件” | 包含单元格、输出和元数据的 JSON 文件，名称代表 IPython Notebook |

## 延伸阅读(Daha Fazla Okumak)

- [JupyterLab 文档](https://jupyterlab.readthedocs.io/)Tam fonksiyonu öğrenin .
- [Google Colab 常见问题](https://research.google.com/colaboratory/faq.html)Colab'in özel sınırlama ve özelliklerini öğrenin .
- [28 个 Jupyter Notebook 技巧](https://www.dataquest.io/blog/jupyter-notebook-tips-tricks-shortcuts/), kullanıcıların hızlı işlemini öğrenmek
