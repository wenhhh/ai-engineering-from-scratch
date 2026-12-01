# Jupyter 笔记本(Jupyter Cuadernos de notas)

> 笔记本是AI 工程(AI Engineering) 的实验台──你在这里制作原型,再将验证可行的部分投入生产──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## 学习目标 (Objetivos de aprendizaje)

- Instalar y iniciar JupyterLab、Jupyter Notebook, o instalar con Jupyter  Extender VS Code
- Use magia orden (Mágico comando)`%timeit`¿Qué es esto?`%%time`¿Qué es esto?`%matplotlib inline`) realizar pruebas de base y mostrar resultados visibles dentro de un solo elemento
-  Diferencia entre escenario de uso de un guión y un guión, adopción  explorar en el guión, en el proceso de trabajo de entrega de un guión
- 识别并避免常见笔记本陷:乱序执行(Execución fuera de orden) 、 estado oculto(Estado oculto) y内存泄漏(Leaque de memoria)

## 问题(El problema)

AI 论文、教程和 Kaggle 竞赛都在使用Jupyter 笔记本──它们 te hacen dividir el código de funcionamiento、 en el terreno de la búsqueda de la salida、 el código y la explicación se ponen juntos,并快速代── no se necesita un libro de notas para aprender AI, como hacer tareas matemáticas pero no hay un borrador de papel──

Pero el bolígrafo sí existe en el peligro. La gente lo usa para hacer todo, incluso para hacer un trabajo muy malo.

## 概念(El concepto)

笔记本由一系列单元格 (Cell) 组成, cada单元格中存放代码或文本──

```mermaid
graph TD
    A["**Markdown 单元格**\n# 我的实验\n测试学习率（Learning Rate）0.01"] --> B["**代码单元格（Code Cell）** ► 运行\nmodel.fit(X, y, lr=0.01)\n---\n输出：loss = 0.342"]
    B --> C["**代码单元格** ► 运行\nplt.plot(losses)\n---\n输出：内嵌图表"]
```

内核 (内核) es un proceso de Python que se ejecuta en la base posterior. Se envía un código a un núcleo interno, se ejecuta y se devuelve el resultado. Todos los componentes comparten un mismo núcleo interno, por lo que los cambios se conservan entre diferentes unidades.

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

## 动手实现(Construirlo)

### 第 1 步: seleccionar la interfaz

Tres tipos de selección, de la misma forma:

| 界面 | 安装方式 | 最适合的场景 |
|-----------|---------|----------|
| JupyterLab | 先运行 `pip install jupyterlab`，再运行 `jupyter lab` | 完整的集成开发环境（Integrated Development Environment，IDE）体验、多标签页、文件浏览器、终端 |
| Jupyter Notebook | 先运行 `pip install notebook`，再运行 `jupyter notebook` | 简单、轻量，每次使用一个笔记本 |
| VS Code | 安装“Jupyter”扩展 | 直接在现有编辑器中使用，集成 git 和调试功能 |

Tres personas han escrito lo mismo.`.ipynb`文件──选你喜欢的即可──AI 工作中最常用的是 JupyterLab──

```bash
pip install jupyterlab
jupyter lab
```

### 第 2 步:important快捷键(Pase 2: Cortes de teclado que importan)

操作分为两种模式──按 `Escape`进入命令模式(Modo de comando, izquierda muestra azul color条), pulsa `Enter`进入编辑模式(Edit Mode, muestra el color verde) 』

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

Lo usas un sinnúmero de veces al día.`Shift+Enter`Primero, recuerda que...

### Sección 3: Tipo de células)

**代码单元格**运行 Python 并显示输出:

```python
import numpy as np
data = np.random.randn(1000)
data.mean(), data.std()
```

输出:`(0.0032, 0.9987)`

**Markdown 单元格**染格式化文本── Use it to record what you are doing and why you are doing it──supports title、粗体、斜体、LaTeX 数学公式(`$E = mc^2$`)、表格和图片──

### 第 4 步: órdenes mágicas

Estos no son Python 语法, sino Jupyter 专用命令,以 `%`(行魔法命令, Línea de magia) o`%%`(单元格魔法命令, Mágica de la célula)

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

`%timeit`Codificación de la operación en varias ocasiones y valor medio;`%%time`Sólo se ejecuta una vez.`%timeit`, entrenamiento , operación`%%time`¿Qué es eso?

**启用内嵌绘图：**

```python
%matplotlib inline
```

Ahora cada vez más.`plt.plot()`O `plt.show()`, todo estará directamente en el cuaderno de la pantalla.

**不离开笔记本即可安装包：**

```python
!pip install scikit-learn
```

`!`Antes de usar para ejecutar cualquier orden de caparazón.

**检查环境变量：**

```python
%env CUDA_VISIBLE_DEVICES
```

### 第 5 步:内嵌显示富输出(Pase 5: Muestre la salida rica en línea)

笔记本会自动显示单元格中最后表达的值──不过, puedes controlar el contenido:

```python
import pandas as pd

df = pd.DataFrame({
    "model": ["Linear", "Random Forest", "Neural Net"],
    "accuracy": [0.72, 0.89, 0.94],
    "training_time": [0.1, 2.3, 45.6]
})
df
```

Esto se traduce en un formato HTML de forma, en lugar de un texto de texto de salida.

```python
import matplotlib.pyplot as plt

plt.figure(figsize=(8, 4))
plt.plot([1, 2, 3, 4], [1, 4, 2, 3])
plt.title("Inline Plot")
plt.show()
```

Los gráficos se presentan en los siguientes números. Es por eso que los ordenadores dominan el trabajo de la IA: datos, gráficos y código pueden ser vistos simultáneamente.

显示图片时:

```python
from IPython.display import Image, display
display(Image(filename="architecture.png"))
```

### Seis pasos: Colab de Google

Colab es un dispositivo de red gratuito de Jupyter, que ofrece GPU, pre-construcción y Google Drive, sin necesidad de configuración.

1. 访问 [colab.research.google.com](https://colab.research.google.com)
2. 上传本课程中的任意 `.ipynb`文件
3. 选择运行时(Runtime)> 更改运行时类型(Cambiar el tipo de tiempo de ejecución)> T4 GPU(免费)

Colab y Jupitero nativos:
- 文件不会跨会话保留(por favor guarde hasta Drive o descarga)
- Preparación de las numpy, pandas, matplotlib, torcha, tenso flujo, esclarecer
- ¿ Qué ?`from google.colab import files`Archivos de descarga
- ¿ Qué ?`from google.colab import drive; drive.mount('/content/drive')`实现持久化存储 (¿Cómo se puede almacenar el archivo de datos en forma permanente?)
- 连续 90 分钟无操作后,会话会超时(免费套餐)

## 实际应用(Use It)

### 笔记本与脚本:如何选择(Notesbooks vs. Scripts: Cuándo usar cuál)

| 适合使用笔记本 | 适合使用脚本 |
|-------------------|-----------------|
| 探索数据集 | 训练流水线（Training Pipeline） |
| 制作模型原型 | 可复用的工具函数 |
| 可视化结果 | 任何带有 `if __name__` 的程序 |
| 解释你的工作 | 定时运行的代码 |
| 快速实验 | 生产代码 |
| 课程练习 | 包与库 |

El principio es:**在笔记本中探索，以脚本交付**¿Qué es eso?

El proceso habitual en el trabajo de IA:
1. En el libro de notas explorar datos
2. En el libro de notas
3. Después de la verificación, el código se trasladará a`.py`文件中
4. ¡Vamos a hacer esto!`.py`文件导入笔记本, continuar la experiencia

### 常见陷(Trampas comunes)

**乱序执行（Out-of-order Execution）。**Usted primero ejecuta un núcleo 5, vuelve a ejecutar 2, luego ejecuta un 7―, pero otros pueden usarlo en su máquina, pero de arriba a abajo ejecuta un error.

**隐藏状态（Hidden State）。**删除单元格后, la variación que crea permanece en内存中──笔记本看似干净, pero depende de un单元格── solucion: regularly restart内核──

**内存泄漏（Memory Leak）。**Cargar un conjunto de datos de 4 GB, entrenar el modelo, volver a cargar otro conjunto de datos, pero no liberar ningún almacenamiento.`del variable_name`Y `gc.collect()`, o reiniciar el núcleo.

## 交付成果(Envío)

本课产 出:
- `outputs/prompt-notebook-helper.md`, para la modificación de los problemas de la escritura

## 练习(Ejercicios)

1. Abre JupyterLab, crea un cuaderno, usa`%timeit`Comparación de la lista de la información (Comprensión de la lista) con la numpy  Creación contiene 100.000                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 
2. Crear una cuenta de código y código de un solo elemento, cargar CSV DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA
3. ¿ Qué ?`code/notebook_tips.py`Enlace de código en Colab 笔记本, usar GPU gratis 运行

### 提示(Intigo)

**练习 1。**¿ Qué ?`jupyter lab`Initiar JupyterLab, reiniciará las dos realizaciones en sus respectivas`%timeit`开头的单元格──两个单元格都使用相同的100,000 规模,确保对比是相同的工作量──

**练习 2。**¿ Qué ?`pd.read_csv`读取数据,把数据写在单元格最后一行显示出来,并使用 `df.plot()`O matplotlib 绘图── ejecutar Kernel > Reiniciar y ejecutar Todos 后, cada uno de los dispositivos de cálculo de ejecución de los componentes deben mostrar un número, y no puede haber ningún error.

**练习 3。**粘贴代码前先在 Colab 选择 Runtime > Cambia el tipo de tiempo de ejecución > GPU──当 `code/notebook_tips.py`Cada función está bien impreso, salido y en un solo formato.`torch.cuda.is_available()` regresar `True`时,说明运行正确──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 内核（Kernel） | “运行代码的东西” | 执行单元格并在内存中保留变量的独立 Python 进程 |
| 单元格（Cell） | “代码块” | 笔记本中可独立运行的单元，内容是代码或 Markdown |
| 魔法命令（Magic Command） | “Jupyter 技巧” | 以 `%` 或 `%%` 开头、用于控制笔记本环境的特殊命令 |
| `.ipynb` | “笔记本文件” | 包含单元格、输出和元数据的 JSON 文件，名称代表 IPython Notebook |

## 延伸阅读(Lea más)

- [JupyterLab 文档](https://jupyterlab.readthedocs.io/), conocer el funcionamiento completo
- [Google Colab 常见问题](https://research.google.com/colaboratory/faq.html)Conozca las limitaciones y funciones especiales de Colab
- [28 个 Jupyter Notebook 技巧](https://www.dataquest.io/blog/jupyter-notebook-tips-tricks-shortcuts/), entender el rápido funcionamiento del usuario
