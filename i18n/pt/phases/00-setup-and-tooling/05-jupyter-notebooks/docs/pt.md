# Júpiter 笔记本(Júpiter Notas)

> 笔记本是AI 工程 (AI Engineering) 的实验台──你在这里制作原型,再将验证可行的部分投入生产──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## Objectivos de aprendizagem)

- Instalação e inicialização de JupyterLab、Jupyter Notebook, ou instalação de Jupyter  Expansão VS Code
- Use magia ordenar (Magic Command)`%timeit`- Não.`%%time`- Não.`%matplotlib inline`) realizar testes de base e demonstrar resultados visíveis dentro do
-  Diferença entre cenários de uso de notas e de guiões, adotados explorar no livro de notas, em processo de trabalho de entrega de guiões
- 识别并避免常见笔记本陷:乱序执行(Execução fora de ordem) 、 estado oculto(Estado oculto) 和内存泄漏(Memória Leak)

## 问题(O problema)

Artigo Artificial (AI) 论文、教程和 Kaggle 竞赛都在使用Jupyter 笔记本──它们让你分段运行代码、就地查看输出、将代码与解释放在一起,并快速代──没有笔记本学习AI,就像做数学作业一样没有草稿纸──

Mas o bloco de notas realmente existe. As pessoas usam-no para fazer tudo, inclusive trabalhos muito maus. Saber quando usar o bloco de notas, quando mudar o bloco de notas, pode evitar que o dia em seguida se enquadre em dificuldades de arranjo.

## 概念(O conceito)

笔记本由一系列单元格 (Celha) composto, cada单元格中存放代码或文本──

```mermaid
graph TD
    A["**Markdown 单元格**\n# 我的实验\n测试学习率（Learning Rate）0.01"] --> B["**代码单元格（Code Cell）** ► 运行\nmodel.fit(X, y, lr=0.01)\n---\n输出：loss = 0.342"]
    B --> C["**代码单元格** ► 运行\nplt.plot(losses)\n---\n输出：内嵌图表"]
```

O kernel é um processo Python que funciona na base de dados. Quando o código é enviado para o kernel, o kernel é executado e retorna o resultado. Todos os componentes são compartilhados entre os mesmos.

```mermaid
graph LR
    A[笔记本界面（Notebook UI）] <--> B[内核（Kernel）\nPython 进程]
    B --> C[将变量保留在内存中]
    B --> D[按你点击的任意顺序运行单元格]
    B --> E[重启时原进程结束]
```

按你点击的任意顺序既是它的强项,也很容易误伤自己的地方──

```figure
s0-cell-order
```

## 动手实现(Construir)

### 第 1 步: seleccion界面(Passo 1: Escolha sua interface)

三种选择,同一种格式:

| 界面 | 安装方式 | 最适合的场景 |
|-----------|---------|----------|
| JupyterLab | 先运行 `pip install jupyterlab`，再运行 `jupyter lab` | 完整的集成开发环境（Integrated Development Environment，IDE）体验、多标签页、文件浏览器、终端 |
| Jupyter Notebook | 先运行 `pip install notebook`，再运行 `jupyter notebook` | 简单、轻量，每次使用一个笔记本 |
| VS Code | 安装“Jupyter”扩展 | 直接在现有编辑器中使用，集成 git 和调试功能 |

O que é que eu faço?`.ipynb`文件──选你喜欢的即可──AI 工作中最常用的是JupyterLab──

```bash
pip install jupyterlab
jupyter lab
```

### 第 2 步: importante快捷键(Passo 2: atalhos de teclado que importam)

操作分为两种模式──按 `Escape`进入命令模式(Command Mode,左侧显示蓝色条),按 `Enter`进入编辑模式(Edit Mode,显示绿色条) 』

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

Usas-te-á diariamente inúmeras vezes.`Shift+Enter`Primeiro, lembra-te disso.

### 第 3 步:单元格类型(Passo 3: tipos de células)

**代码单元格**运行 Python 并显示输出:

```python
import numpy as np
data = np.random.randn(1000)
data.mean(), data.std()
```

输出:`(0.0032, 0.9987)`

**Markdown 单元格**染格式化文本── Use it to record what you are doing and why you are doing it──support it tags、粗体、斜体、LaTeX 数学公式(`$E = mc^2$`)、表格和图片──

### 第 4 步: magia ordenar

Estes não são Python 语法, mas Jupyter 专用命令,以 `%`(行魔法命令, Line Magic) ou `%%`(单元格魔法命令, Cell Magic)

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

`%timeit`Multiple runcode e obter valor médio;`%%time`Só estou a fazer uma pequena análise.`%timeit`, treinamento , operação`%%time`- Não.

**启用内嵌绘图：**

```python
%matplotlib inline
```

Agora, cada vez mais.`plt.plot()`Ou `plt.show()`, tudo vai estar diretamente no bloco de notas.

**不离开笔记本即可安装包：**

```python
!pip install scikit-learn
```

`!`Antes de usar para executar qualquer comando de shell.

**检查环境变量：**

```python
%env CUDA_VISIBLE_DEVICES
```

### 第 5 步:内嵌显示富输出(Passo 5: Exibir a saída rica em linha)

O bloco de notas irá automaticamente mostrar o valor da última expressão do bloco.

```python
import pandas as pd

df = pd.DataFrame({
    "model": ["Linear", "Random Forest", "Neural Net"],
    "accuracy": [0.72, 0.89, 0.94],
    "training_time": [0.1, 2.3, 45.6]
})
df
```

Isso inclui um formato HTML formatizado, em vez de um texto puro de saída.

```python
import matplotlib.pyplot as plt

plt.figure(figsize=(8, 4))
plt.plot([1, 2, 3, 4], [1, 4, 2, 3])
plt.title("Inline Plot")
plt.show()
```

Os gráficos aparecem no gráfico abaixo. É por isso que o laptop ocupa a posição dominante no trabalho da IA: dados, gráficos e código podem ser visualizados simultaneamente.

显示图片时:

```python
from IPython.display import Image, display
display(Image(filename="architecture.png"))
```

### 第 6 步:Google Colab ((estágio 6: Google Colab)

Colab é gratuito no cloud Jupyter 笔记本, fornece GPU 预装库 bem como Google Drive 集成, não precisa de configuração.

1. 访问 [colab.research.google.com](https://colab.research.google.com)
2. 上传本课程中的任意 `.ipynb`文件
3. 选择运行时(Runtime)> 更改运行时类型(Cambiar o tipo de runtime)> T4 GPU(免费)

Colab e Jupiters:
- 文件不会跨会话保留(por favor, salve até Drive ou baixar)
- Preparei-me para a minha vida.
- - Não .`from google.colab import files`Arquivo de download
- - Não .`from google.colab import drive; drive.mount('/content/drive')`实现持久化存储 (em inglês: 持久化存储)
- 连续 90 分钟无操作后,会话会超时(免费套餐)

## 实际应用(Use It)

### 笔记本与脚本:如何选择(Notebooks vs. Scripts: Quando usar qual)

| 适合使用笔记本 | 适合使用脚本 |
|-------------------|-----------------|
| 探索数据集 | 训练流水线（Training Pipeline） |
| 制作模型原型 | 可复用的工具函数 |
| 可视化结果 | 任何带有 `if __name__` 的程序 |
| 解释你的工作 | 定时运行的代码 |
| 快速实验 | 生产代码 |
| 课程练习 | 包与库 |

O princípio é:**在笔记本中探索，以脚本交付**- Não.

Atividades de trabalho
1. Em nota no explorar dados
2. Em notas de trabalho
3. Após a verificação, o código será transferido para o`.py`文件中
4. Vou voltar a fazer isto.`.py`文件导入笔记本, continuar a experimentar

### 常见陷(Traspas comuns)

**乱序执行（Out-of-order Execution）。**Você primeiro executa um single-element form 5, re- executa um 2, depois executa um 7.

**隐藏状态（Hidden State）。**删除单元格后,它创建的变量仍然留在内存中──笔记本看似干净,但依赖于一个已经不存在的单元格──解决方法:定期重启内核──

**内存泄漏（Memory Leak）。**Carregar um conjunto de dados de 4 GB, treinamento modelo, recarregar outro conjunto de dados, mas não liberar qualquer memória.`del variable_name`和 `gc.collect()`, ou reiniciar o núcleo.

## 交付成果(Enviá-lo)

本课产出:
- `outputs/prompt-notebook-helper.md`, para a sua análise

## 练习(Exercícios)

1. 打开 JupyterLab, criar o seu próprio bloco de notas, usar `%timeit`Comparar lista de informações (List Comprehension) com numpy  criar contém 100.000 个随机数组时的耗时
2. Crear um simultaneamente contendo Markdown 和代码单元格的笔记本, carregar CSV、显示数据(DataFrame)并绘图表──然后执行内核(Kernel)> 重启并运行全部(Restart & Run All),验证它能够从上到下运行
3. - Não .`code/notebook_tips.py`Codificação de código em Colab 笔记本, usando GPU gratuito 运行

### 提示(Pensas)

**练习 1。**- Não .`jupyter lab` Iniciar o JupyterLab, reiniciar os dois projetos em cada um deles `%timeit`开头的单元格──两个单元格都使用相同的100,000 规模,确保对比是相同的工作量──

**练习 2。**- Não .`pd.read_csv`读取数据,把数据写在单元格最后一行显示出,并使用 `df.plot()`Ou matplotlib 绘图── executar Kernel > Restart & Run All 后, cada um dos dispositivos de cálculo de execução deve mostrar um número, e não pode haver qualquer erro.

**练习 3。**粘贴代码前先在 Colab 选择 Runtime > Alterar o tipo de runtime > GPU──当 `code/notebook_tips.py`Cada função é bem impressa, e simplesmente impressa.`torch.cuda.is_available()` Retorno `True`时,说明运行正确――

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 内核（Kernel） | “运行代码的东西” | 执行单元格并在内存中保留变量的独立 Python 进程 |
| 单元格（Cell） | “代码块” | 笔记本中可独立运行的单元，内容是代码或 Markdown |
| 魔法命令（Magic Command） | “Jupyter 技巧” | 以 `%` 或 `%%` 开头、用于控制笔记本环境的特殊命令 |
| `.ipynb` | “笔记本文件” | 包含单元格、输出和元数据的 JSON 文件，名称代表 IPython Notebook |

## 延伸阅读(Ler mais)

- [JupyterLab 文档](https://jupyterlab.readthedocs.io/), compreender o funcionamento completo
- [Google Colab 常见问题](https://research.google.com/colaboratory/faq.html)Conheça as limitações e funções especiais do Colab
- [28 个 Jupyter Notebook 技巧](https://www.dataquest.io/blog/jupyter-notebook-tips-tricks-shortcuts/), entender o rápido funcionamento do usuário
