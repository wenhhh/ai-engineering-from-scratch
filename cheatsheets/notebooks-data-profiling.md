---
id: notebooks-data-profiling
title: Notebook、数据文件与性能剖析
code: ND
subtitle: 安全运行 Notebook、加载与划分数据集、将大文件排除出 Git、剖析耗时与内存并捕获静默 AI Bug。
hue: 285
sources: phases/00-setup-and-tooling/05-jupyter-notebooks, phases/00-setup-and-tooling/09-data-management, phases/00-setup-and-tooling/12-debugging-and-profiling
source_hash: 51d70b9241509845
---

## Notebook 快捷键
type: command-table
from: phases/00-setup-and-tooling/05-jupyter-notebooks/docs/en.md

| 快捷键/命令 | 作用 |
|---|---|
| `pip install jupyterlab` then `jupyter lab` | 安装并启动 JupyterLab |
| `Escape` / `Enter` | 切换命令模式 / 编辑模式 |
| `Shift+Enter` | 运行当前单元格并跳至下一个 |
| `A` / `B` | 在上方 / 下方插入单元格 |
| `DD` | 删除当前单元格 |
| `M` / `Y` | 转换为 Markdown / 代码单元格 |
| `Shift+Tab` | 显示函数签名提示 |
| `Ctrl+Shift+H` | 显示全部快捷键列表 |

## 魔法命令
type: command-table
from: phases/00-setup-and-tooling/05-jupyter-notebooks/docs/en.md, phases/00-setup-and-tooling/05-jupyter-notebooks/outputs/prompt-notebook-helper.md

| 命令 | 作用 |
|---|---|
| `%timeit np.random.randn(10000)` | 多次运行取平均，适合微基准测试 |
| `%%time` | 仅运行当前单元格一次，适合训练计时 |
| `%matplotlib inline` | 在 Notebook 内联渲染图表 |
| `!pip install scikit-learn` | `!` 可运行任意 Shell 命令 |
| `%env CUDA_VISIBLE_DEVICES` | 查看指定环境变量 |
| `%who` | 列出内存中已定义的全部变量 |
| `!which python` | 检查当前内核使用的 Python 路径 |

## Notebook 故障排查
type: troubleshooting
from: phases/00-setup-and-tooling/05-jupyter-notebooks/docs/en.md, phases/00-setup-and-tooling/05-jupyter-notebooks/outputs/prompt-notebook-helper.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 本地能跑、别人报错 | 单元格执行顺序混乱 | 分享前先执行 Kernel > Restart & Run All |
| 清理后仍依赖已删单元格 | 内核残留隐藏状态 | 定期重启内核验证 |
| 内存占用持续攀升 | 变量跨单元格常驻内存 | 执行 `del variable_name` 与 `gc.collect()` |
| 内核静默崩溃 | 界面隐藏了底层报错 | 查看启动 Jupyter 的终端输出 |
| `print(df)` 只显示纯文本 | 未作为最后一行表达式 | 将 `df` 单独放在单元格末尾 |
| `pip install` 后导入仍报错 | 安装到了另一套 Python 环境 | 在单元格内运行 `!pip install package` |
| 单元格一直卡住运行 | 正在等待 `input()` 或死循环 | 执行 Kernel > Interrupt，或连按两次 `I` |
| Colab 文件丢失 | 空闲 90 分钟后免费会话释放 | 挂载云盘 `drive.mount('/content/drive')` |

## 数据流水线
type: architecture
from: phases/00-setup-and-tooling/09-data-management/docs/en.md

```arch
node | hub | 1,1 | Hugging Face Hub | 数据集与模型仓库 | store
node | lib | 2,1 | datasets 库 | 加载或流式读取 | process
node | cache | 3,1 | 本地缓存 | ~/.cache/huggingface/ | store
node | fmt | 2,2 | 格式转换 | CSV, JSON, Parquet, Arrow | process
node | split | 3,2 | 数据划分 | train / val / test | process
node | train | 4,2 | 你的训练流水线 | | model
edge | hub | lib | 下载
edge | lib | cache | 首次加载
edge | lib | fmt |
edge | fmt | split |
edge | split | train |
```

## 加载、流式读取、转换与划分
type: annotated-code
lang: python
from: phases/00-setup-and-tooling/09-data-management/docs/en.md, phases/00-setup-and-tooling/09-data-management/code/data_utils.py

```python
dataset = load_dataset("stanfordnlp/imdb", split="train")   # 首次加载后自动缓存
stream = load_dataset("wikimedia/wikipedia", "20231101.en", split="train", streaming=True)
dataset.to_parquet("imdb_train.parquet")                    # 也可使用 to_csv、to_json
split = dataset.train_test_split(test_size=0.2, seed=42)
train_val = split["train"].train_test_split(test_size=0.125, seed=42)
train_ds, val_ds, test_ds = train_val["train"], train_val["test"], split["test"]
make_splits(ds, train_ratio=0.8, val_ratio=0.1, seed=42)    # data_utils 辅助函数
model_dir = snapshot_download("sentence-transformers/all-MiniLM-L6-v2")
```

## 文件格式与默认路径
type: defaults
from: phases/00-setup-and-tooling/09-data-management/docs/en.md

| 格式/设置 | 性能/默认值 | 说明 |
|---|---|---|
| CSV | Slow | 体积大，便于人工阅读与电子表格查看 |
| JSON | Slow | 体积大，适合 API 与嵌套数据结构 |
| Parquet | Fast | 体积小，AI 工程首选磁盘存储格式 |
| Arrow | Fastest | 体积小，内存零拷贝，`datasets` 内部采用 |
| 训练集划分比例 | 80% | 验证集 10%，测试集 10% |
| 数据集缓存路径 | `~/.cache/huggingface/datasets/` | 模型缓存位于 `~/.cache/huggingface/hub/` |

## 将大文件排除在 Git 之外
type: task-table
from: phases/00-setup-and-tooling/09-data-management/docs/en.md
span: 2

| 任务 | 代码 |
|---|---|
| 在 gitignore 忽略权重与数据 | `*.safetensors`, `*.pt`, `data/*.parquet`, `models/` |
| 使用 Git LFS 追踪大文件 | `git lfs track "*.safetensors"` |
| 提交 LFS 追踪规则 | `git add .gitattributes` |
| 初始化 DVC | `dvc init` |
| 使用 DVC 追踪数据集 | `dvc add data/training_set.parquet` |
| 提交指针文件与忽略规则 | `git add data/training_set.parquet.dvc data/.gitignore` |
| 将数据推送至 S3 远端 | `dvc remote add -d myremote s3://my-bucket/dvc-store` then `dvc push` |

## 调试与性能剖析工具
type: task-table
from: phases/00-setup-and-tooling/12-debugging-and-profiling/docs/en.md
span: 2

| 任务 | 代码 |
|---|---|
| 仅在损失异常时中断 | `if loss.item() > 100 or torch.isnan(loss): breakpoint()` |
| 在 pdb 中交互检查 | `p outputs.shape`, `p loss.item()`, then `c` or `q` |
| 函数级耗时剖析 | `python -m cProfile -s cumtime train.py` |
| 逐行耗时剖析 | `@profile`, then `kernprof -l -v train.py` |
| 逐行内存剖析 | `python -m memory_profiler your_script.py` |
| 定位最大内存分配点 | `tracemalloc.take_snapshot().statistics("lineno")` |
| 查看 GPU 显存占用 | `torch.cuda.memory_allocated()`, `torch.cuda.memory_reserved()` |
| 可视化训练曲线 | `SummaryWriter("runs/experiment_1")`, then `tensorboard --logdir=runs` |

## 调试工作流
type: flow
from: phases/00-setup-and-tooling/12-debugging-and-profiling/docs/en.md

1. **训练前**: 使用一个样本批次运行 `check_shapes` 检查形状。
2. **前 10 步**: 用 `debug_print` 核查损失、输出与梯度，确保无 NaN。
3. **训练期间**: 将损失、学习率与梯度范数写入 TensorBoard。
4. **发生中断时**: 在故障位置插入 `breakpoint()` 现场检查。
5. **性能优化**: 分别计时数据加载、前向与反向传播，接近 OOM 时剖析内存。

## 静默 AI Bug 排查
type: troubleshooting
from: phases/00-setup-and-tooling/12-debugging-and-profiling/docs/en.md, phases/00-setup-and-tooling/12-debugging-and-profiling/outputs/prompt-debug-ai-code.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 训练几步后出现 NaN | 学习率过高 | 将学习率降低 10 倍并加上梯度裁剪 |
| 立即出现 NaN | 对零或负数取对数 | 改用 `torch.log(x + 1e-8)` |
| 损失卡在 ln(num_classes) | 梯度流中断 | 移除误加的 `.detach()` |
| 测试准确率异常高达 99% | 发生数据泄露 | 运行 `check_data_leakage(train_set, test_set)` |
| 显存溢出（OOM） | 批大小过大 | 将批大小减半并调用 `torch.cuda.empty_cache()` |
| 反向传播阶段 OOM | 历史梯度未清空 | 每步执行 `optimizer.zero_grad()` |
| 训练缓慢且 GPU 利用率低 | 数据加载成为瓶颈 | 设置 `num_workers=4` 与 `pin_memory=True` |
| 张量位于错误设备 | CPU 张量配 GPU 模型 | 运行 `check_devices(model, *tensors)` |

## 解读训练曲线
type: qa
from: phases/00-setup-and-tooling/12-debugging-and-profiling/docs/en.md

- **损失始终不下降？** 学习率过低，或模型架构存在缺陷。
- **损失剧烈震荡？** 学习率设置过高。
- **训练损失下降而验证损失上升？** 模型正在过拟合。
- **权重直方图坍缩趋零？** 发生了梯度消失。
- **梯度直方图发散爆炸？** 应立即加入梯度裁剪。

## 实用提示
type: tips
from: phases/00-setup-and-tooling/05-jupyter-notebooks/docs/en.md, phases/00-setup-and-tooling/09-data-management/docs/en.md, phases/00-setup-and-tooling/12-debugging-and-profiling/docs/en.md

- 在 Notebook 中探索原型，在正式脚本中交付运行。
- 用 `%timeit` 做微基准测试，用 `%%time` 给训练计时。
- 务必固定随机种子，相同种子才能保证划分一致。
- 当数据集超出磁盘容量时启用流式加载（streaming）。
- 数据加载常占训练总耗时的 60%，务必设置 `num_workers > 0`。
