# Evidence: cheatsheets/notebooks-data-profiling.md

缩写: P0 = phases/00-setup-and-tooling. J = P0/05-jupyter-notebooks/docs/en.md, NH = P0/05-jupyter-notebooks/outputs/prompt-notebook-helper.md, D9 = P0/09-data-management/docs/en.md, DU = P0/09-data-management/code/data_utils.py, D12 = P0/12-debugging-and-profiling/docs/en.md, PD = P0/12-debugging-and-profiling/outputs/prompt-debug-ai-code.md.

## Notebook 快捷键 (command-table, 8)
- pip install jupyterlab 与 jupyter lab: J:57, 64-65
- Escape 命令模式与 Enter 编辑模式: J:70
- Shift+Enter 运行单元格并下移: J:76
- A / B 在上方或下方插入单元格: J:77-78
- DD 删除单元格: J:79
- M / Y 切换 Markdown / 代码: J:80-81
- Shift+Tab 查看函数签名: J:90
- Ctrl+Shift+H 查看全部快捷键: J:83

## 魔法命令 (command-table, 7)
- %timeit 多次运行取平均用于微基准: J:116, 128
- %%time 单次运行用于训练计时: J:122, 128
- %matplotlib inline 内联绘图: J:133, 136
- !pip install scikit-learn 通过 ! 运行 Shell 命令: J:141, 144
- %env CUDA_VISIBLE_DEVICES 查看环境变量: J:149
- %who 列出变量: NH:24
- !which python 检查内核 Python: NH:31

## Notebook 故障排查 (troubleshooting, 8)
- 乱序执行需 Kernel > Restart & Run All: J:225, NH:29
- 隐藏状态需定期重启内核: J:227
- 内存泄漏执行 del variable_name 与 gc.collect(): J:229, NH:24
- 内核静默崩溃需查看终端日志: NH:15
- print(df) 输出纯文本而末尾写 df 渲染富表格: NH:19
- pip 安装后导入失败在单元格运行 !pip install package: NH:31
- 死循环或等待 input() 执行 Kernel > Interrupt 或连按 I: NH:30
- Colab 闲置 90 分钟释放，使用 drive.mount('/content/drive'): J:199-200, NH:34-36

## 数据流水线 (architecture, 6 nodes, 5 edges)
- Hugging Face Hub 节点: D9:24
- datasets 库加载或流式读取: D9:25-26
- 本地缓存 ~/.cache/huggingface/: D9:27
- 格式转换 CSV、JSON、Parquet、Arrow: D9:28
- 数据划分 train / val / test: D9:29
- 训练流水线: D9:30
- 首次下载后自动缓存: D9:57

## 加载、流式读取、转换与划分 (annotated-code, 8 lines)
- load_dataset("stanfordnlp/imdb", split="train") 缓存加载: D9:57, 79
- streaming=True 流式加载 wikipedia: D9:64
- to_parquet、to_csv、to_json 转换: D9:81-83
- train_test_split(test_size=0.2, seed=42) 再分 test_size=0.125: D9:110-111
- 拆分得 train_ds、val_ds、test_ds: D9:113-115
- make_splits(ds, train_ratio=0.8, val_ratio=0.1, seed=42): DU:80, 173
- snapshot_download("sentence-transformers/all-MiniLM-L6-v2"): D9:135

## 文件格式与默认路径 (defaults, 6)
- CSV 体积大、Slow、可读性好: D9:90
- JSON 体积大、Slow、适合 API 与嵌套数据: D9:91
- Parquet 体积小、Fast、最佳存储格式: D9:92, 95
- Arrow 体积小、Fastest、内存级 datasets 格式: D9:93
- 80% 训练、10% 验证、10% 测试: D9:101-103
- ~/.cache/huggingface/datasets/ 与 ~/.cache/huggingface/hub/: D9:57, 139

## 将大文件排除在 Git 之外 (task-table, 7)
- .gitignore 规则 *.safetensors、*.pt、data/*.parquet、models/: D9:147-155
- git lfs track "*.safetensors": D9:162
- git add .gitattributes: D9:163
- dvc init: D9:172
- dvc add data/training_set.parquet: D9:173
- git add data/training_set.parquet.dvc data/.gitignore: D9:174
- dvc remote add -d myremote s3://my-bucket/dvc-store 与 dvc push: D9:206-207

## 调试与性能剖析工具 (task-table, 8)
- loss.item() > 100 或 isnan 时条件断点: D12:67-68
- pdb 命令 p outputs.shape、p loss.item()、c、q: D12:76-80
- python -m cProfile -s cumtime train.py: D12:144
- @profile 配合 kernprof -l -v train.py: D12:154, 161
- python -m memory_profiler your_script.py: D12:199
- tracemalloc.take_snapshot() 与 statistics("lineno"): D12:177-178
- torch.cuda.memory_allocated() 与 memory_reserved(): D12:209-210
- SummaryWriter("runs/experiment_1") 与 tensorboard --logdir=runs: D12:315, 335

## 调试工作流 (flow, 5 steps)
1. 用样本批次运行 check_shapes: D12:375
2. 前 10 步调用 debug_print: D12:376
3. 向 TensorBoard 记录损失、学习率与梯度范数: D12:377
4. 在故障点插入 breakpoint(): D12:378
5. 对比数据加载、前向与反向耗时并在 OOM 前剖析内存: D12:379

## 静默 AI Bug 排查 (troubleshooting, 8)
- 几步后 NaN 降 10 倍并加裁剪: PD:58
- 立即 NaN 改用 torch.log(x + 1e-8): PD:59
- 损失卡在 ln(num_classes) 移除误加的 .detach(): PD:61
- 99% 测试准确率属数据泄露，运行 check_data_leakage: PD:65, D12:276-279
- OOM 减小批大小并调用 torch.cuda.empty_cache(): D12:215-216, PD:66
- 反向传播 OOM 需每步调用 optimizer.zero_grad(): PD:67
- 训练慢且 GPU 利用率低设 num_workers=4、pin_memory=True: PD:69
- 设备不一致调用 check_devices(model, *tensors): D12:293-296

## 解读训练曲线 (qa, 5)
- 损失不下降原因: D12:340
- 损失剧烈震荡原因: D12:341
- 训练降而验证升属过拟合: D12:343
- 权重直方图坍缩属梯度消失: D12:344
- 梯度直方图爆炸需加裁剪: D12:345

## 实用提示 (tips, 5)
- Notebook 探索、脚本交付: J:215
- %timeit 对比 %%time: J:128
- 务必固定随机种子: D9:120
- 磁盘装不下时启用流式加载: D9:61
- 数据加载占 60% 耗时，设 num_workers > 0: D12:137
