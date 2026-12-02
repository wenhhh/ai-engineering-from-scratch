# Jupyter 笔记本(Jupyter Notebook)

> 笔记本是AI 工程(AI Engineering) 实验台──你在这里制作原型,再将验证可行的部分投入生产──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~30 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Lắp đặt và khởi động JupyterLab、Jupyter Notebook, hoặc装有 Jupyter 扩展的 VS Code
- 使用魔法命令 (Mật lệnh phép thuật)`%timeit``%%time``%matplotlib inline`) thực hiện các thử nghiệm cơ bản và hiển thị kết quả hiển thị trong đơn vị
- 区分笔记与脚本的适用场景,采用在笔记中探索,以脚本交付工作流程
- 识别并避免常见笔记本陷:乱序执行(Bất lệnh Thực hiện) 、隐藏状态(Hidden State) 和内存泄漏(Memory Leak)

## 问题(Vấn đề)

AI 论文、教程和 Kaggle 竞赛都在使用Jupyter 笔记本──它们让你分段运行代码、就地查看输出、将代码与解释放在一起,并快速代──无需笔记本学习AI,就像做数学作业却没有草稿纸──

Nhưng sổ cái thực sự có một cái bẫy. Người ta sử dụng nó để làm mọi thứ, kể cả việc nó không giỏi lắm.

## 概念(The Concept)

笔记本由一系列单元格 (单元格) 组成, mỗi单元格中存放代码或文本──

```mermaid
graph TD
    A["**Markdown 单元格**\n# 我的实验\n测试学习率（Learning Rate）0.01"] --> B["**代码单元格（Code Cell）** ► 运行\nmodel.fit(X, y, lr=0.01)\n---\n输出：loss = 0.342"]
    B --> C["**代码单元格** ► 运行\nplt.plot(losses)\n---\n输出：内嵌图表"]
```

内核(Kernel) là một quá trình Python chạy trên nền tảng sau. Trong quá trình chạy đơn vị, mã code sẽ được gửi đến内核, được thực hiện bởi内核 và trả lại kết quả.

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

## 动手实现(Construit It)

### 第 1 步: chọn界面(Bước 1: Chọn giao diện của bạn)

三种选择,同一种格式:

| 界面 | 安装方式 | 最适合的场景 |
|-----------|---------|----------|
| JupyterLab | 先运行 `pip install jupyterlab`，再运行 `jupyter lab` | 完整的集成开发环境（Integrated Development Environment，IDE）体验、多标签页、文件浏览器、终端 |
| Jupyter Notebook | 先运行 `pip install notebook`，再运行 `jupyter notebook` | 简单、轻量，每次使用一个笔记本 |
| VS Code | 安装“Jupyter”扩展 | 直接在现有编辑器中使用，集成 git 和调试功能 |

三者都读写同一种 `.ipynb`文件──选你喜欢的即可──AI 工作中最常用的是 JupyterLab──

```bash
pip install jupyterlab
jupyter lab
```

### 第 2 步: quan trọng快捷键(Bước 2: Các đường tắt bàn phím quan trọng)

操作分为两种模式.`Escape`进入命令模式(Command Mode,左侧显示蓝色条),按 `Enter`进入编辑模式(Edit Mode,显示绿色条) 』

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

Anh sẽ dùng nó hàng ngày vô số lần.`Shift+Enter`Hãy nhớ nó trước.

### 第3 步:单元格类型(Bước 3: Các loại tế bào)

**代码单元格**运行 Python 并显示输出:

```python
import numpy as np
data = np.random.randn(1000)
data.mean(), data.std()
```

输出:`(0.0032, 0.9987)`

**Markdown 单元格**染格式化文本── dùng nó ghi lại bạn đang làm gì và tại sao bạn làm như vậy── nó hỗ trợ tiêu đề、粗体、斜体、LaTeX 数学公式(`$E = mc^2$`(■表格和图片──)

### 第 4 步: Magic命令 (Phước 4: lệnh phép thuật)

Những thứ này không phải Python 语法, mà là Jupyter 专用命令,以`%`(行魔法命令, Line Magic) hoặc `%%`(单元格魔法命令, Cell Magic)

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

`%timeit`多次运行代码并取平均值;`%%time`Chỉ运行一次──微基准测试 (Microbenchmark)  dùng`%timeit`, tập luyện vận hành sử dụng`%%time`

**启用内嵌绘图：**

```python
%matplotlib inline
```

Giờ mỗi lần dùng`plt.plot()`Hoặc`plt.show()`, tất cả sẽ trực tiếp trong sổ tay 染 hình ảnh.

**不离开笔记本即可安装包：**

```python
!pip install scikit-learn
```

`!`前用于运行 bất kỳ lệnh shell 命令。

**检查环境变量：**

```python
%env CUDA_VISIBLE_DEVICES
```

### 第 5 步:内嵌显示富输出(Bước 5: hiển thị đầu ra giàu trong dòng)

笔记本会自动显示单元格中最后表达的值──尽管如此, bạn có thể kiểm soát hiển thị nội dung:

```python
import pandas as pd

df = pd.DataFrame({
    "model": ["Linear", "Random Forest", "Neural Net"],
    "accuracy": [0.72, 0.89, 0.94],
    "training_time": [0.1, 2.3, 45.6]
})
df
```

Nó sẽ tạo ra một mô hình HTML được định dạng, thay vì chỉ xuất văn bản.

```python
import matplotlib.pyplot as plt

plt.figure(figsize=(8, 4))
plt.plot([1, 2, 3, 4], [1, 4, 2, 3])
plt.title("Inline Plot")
plt.show()
```

图表 sẽ xuất hiện dưới đơn vị chính xác. Đó chính là lý do tại sao laptop chiếm vị trí thống trị trong AI: dữ liệu, hình ảnh và mã có thể được xem cùng một lúc.

显示图片时:

```python
from IPython.display import Image, display
display(Image(filename="architecture.png"))
```

### 第 6 步:Google Colab(Step 6: Google Colab)

Colab là một phần mềm miễn phí của Jupyter, cung cấp GPU, dự bị và Google Drive tích hợp, không cần thiết lập.

1. 访问 [colab.research.google.com](https://colab.research.google.com)
2. 上传本课程中的任意 `.ipynb`文件
3. 选择运行时(Runtime)> 更改运行时类型(Chọn kiểu chạy)> T4 GPU(免费)

Sự khác biệt giữa Colab và Jupyter địa phương:
- 文件不会跨会话保留( xin lưu đến Drive hoặc tải xuống)
- 预装了 numpy,pandas,matplotlib,torch,tensorflow,sklearn
- 用 `from google.colab import files`Ưu tiên hoặc tải về tài liệu
- 用 `from google.colab import drive; drive.mount('/content/drive')`实现持久化存储 (Tạm dịch: 持久化存储)
- 连续 90 分钟无操作后,会话会超时(免费套餐)

## 实际应用( Sử dụng nó)

### 笔记本与脚本:如何选择(Tài ghi chép vs kịch bản: Khi nào sử dụng)

| 适合使用笔记本 | 适合使用脚本 |
|-------------------|-----------------|
| 探索数据集 | 训练流水线（Training Pipeline） |
| 制作模型原型 | 可复用的工具函数 |
| 可视化结果 | 任何带有 `if __name__` 的程序 |
| 解释你的工作 | 定时运行的代码 |
| 快速实验 | 生产代码 |
| 课程练习 | 包与库 |

Nguyên tắc là:**在笔记本中探索，以脚本交付**

Thông thường trong AI 工作流程:
1. Trong sổ tay tìm kiếm dữ liệu
2. Trong sổ tay tạo mô hình nguyên mẫu
3. 验证可行后,将代码 chuyển đến `.py`文件中
4. Tới đây.`.py`文件导入笔记本, tiếp tục thực hiện

### 常见陷(Thói chung)

**乱序执行（Out-of-order Execution）。**Bạn trước tiên chạy đơn vị 5, tái chạy 2, sau đó chạy 7。 ghi chép trên máy tính của bạn có thể sử dụng, nhưng người khác từ trên xuống chạy sẽ gặp lỗi。 giải pháp: chia sẻ trước khi thực hiện内核(Kernel)> 重启并运行全部(Restart & Run All)。

**隐藏状态（Hidden State）。**删除单元格后, nó tạo ra các biến đổi vẫn còn trong内存.

**内存泄漏（Memory Leak）。**Lắp đặt một tập dữ liệu 4GB, tập mô hình, tải lại một tập dữ liệu khác, nhưng không phát hành bất kỳ bộ nhớ nào.`del variable_name`和 `gc.collect()`, hoặc khởi động lại trong hạt nhân.

## 交付成果(Ship It)

本课产 出:
- `outputs/prompt-notebook-helper.md`, để调试笔记本问题

## 练习(Các bài tập)

1. 打开 JupyterLab, tạo sổ tay, dùng `%timeit`So sánh danh sách (List Comprehension) với numpy  tạo bao gồm 100.000 个随机数组时的耗时
2.  tạo một đồng thời chứa Markdown và mã code đơn元格 của ghi chép, tải CSV、 hiển thị dữ liệu(DataFrame)并 vẽ biểu đồ。 sau đó thực hiện内核(Kernel)> 重启并运行全部(Restart & Run All), xác minh nó có thể hoạt động từ trên xuống
3. sẽ`code/notebook_tips.py`Trung 代码 dán vào Colab 笔记本, sử dụng miễn phí GPU 运行

### 提示(Công cớ)

**练习 1。**用 `jupyter lab` khởi động JupyterLab, sẽ đưa hai thực hiện vào từng`%timeit`开头的单元格──两个单元格都使用相同的100,000 规模, đảm bảo so sánh là cùng một khối lượng.

**练习 2。**用 `pd.read_csv`读取数据,把数据写在单元格最后一行显示出来,并使用 `df.plot()`Hoặc matplotlib 绘图.执行 Kernel > Restart & Run All 后, mỗi đơn vị của các thiết bị tính toán thực hiện đều nên hiển thị số, và không thể có bất kỳ lỗi nào.

**练习 3。**粘贴代码前先在 Colab 选择 Runtime > Thay đổi loại runtime > GPU。当 `code/notebook_tips.py`Mỗi hàm đều được in, xuất và đơn vị trong`torch.cuda.is_available()` quay lại `True`时,说明运行正确.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 内核（Kernel） | “运行代码的东西” | 执行单元格并在内存中保留变量的独立 Python 进程 |
| 单元格（Cell） | “代码块” | 笔记本中可独立运行的单元，内容是代码或 Markdown |
| 魔法命令（Magic Command） | “Jupyter 技巧” | 以 `%` 或 `%%` 开头、用于控制笔记本环境的特殊命令 |
| `.ipynb` | “笔记本文件” | 包含单元格、输出和元数据的 JSON 文件，名称代表 IPython Notebook |

## 延伸阅读(Vì tiếp tục đọc)

- [JupyterLab 文档](https://jupyterlab.readthedocs.io/), hiểu đầy đủ chức năng
- [Google Colab 常见问题](https://research.google.com/colaboratory/faq.html), hiểu về các hạn chế và chức năng đặc biệt của Colab
- [28 个 Jupyter Notebook 技巧](https://www.dataquest.io/blog/jupyter-notebook-tips-tricks-shortcuts/), hiểu được tiến trình người dùng của nhanh chóng hoạt động
