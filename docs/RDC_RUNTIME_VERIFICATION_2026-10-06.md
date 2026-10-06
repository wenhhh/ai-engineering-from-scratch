# RDC 运行验证凭据：Go 与 Rust 项目

执行日期：2026-10-06。本次接续封存上一轮实际运行结果，没有将凭据完整性检查计为重跑。

## 已执行结果

| 项目 | 固定上游 | 译版快照 | 编译后演示场景 |
|---|---:|---:|---:|
| `changelog-writer-from-git` | 25 项通过 | 25 项通过 | 两版各 1 |
| `distributed-eval-farm` | 26 项通过 | 26 项通过 | 两版各 1 |
| `desktop-control` | 29 项通过 | 29 项通过 | 两版各 1 |
| `durable-agent-jobs` | 27 项通过 | 27 项通过 | 两版各 1 |
| 合计 | 107 | 107 | 8 |

共 214 次阶段测试执行，零失败、零跳过。全部评分为 `solution` 模式，`certificateEligible=false`，不生成学习者完成资格。演示按场景计数；一个崩溃恢复场景可以包含多次程序启动。

## 来源核对

上游固定于 `c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca`。封存时逐文件核对，两份快照各 147 条 SHA-256 全部匹配；译版快照也与主分支提交 `6b07ea6d58803f8d7567fea69bfad182727279e7` 对应的当前文件一致。上游快照同时对照固定提交的 Git blob 核实。原始评分报告、测试日志、演示标准输出及错误输出先与上一轮记录的摘要核对，再原样纳入版本库。

最初为避免主工作区并行写入而采用隔离运行。旧的报告 worktree 存在大量已暂存删除，保持原状，不执行 reset、clean 或覆盖恢复。本次只在主汉化分支加入审计材料并更新当前待验证清单，历史批次报告保留当时缺少工具链的真实记录。

## 演示实际含义

更新日志工具保留两条来源记录与迁移说明；两版的来源 JSON 摘要一致，Markdown 因展示文字汉化而不同。

分布式评估演示完成本地子进程故障恢复。最终评估 **4 条记录，其中 3 条预测正确**；执行完整性与预测正确率分别记录。旧报告草稿中的“三项任务全部完成且评分正确”不符合原始数据，本报告已更正，未修改任何日志或评分结果。PID 与工作进程到达顺序原样保存，不宣称原始输出逐字一致。

持久化任务演示观察到写入输出后崩溃，恢复时复用已有输出；首项任务最终为 completed、版本 4、尝试次数 2。桌面控制使用本地测试后端，`native_verified=false`；两版 PPM 图像与轨迹摘要一致，没有向真实桌面发送输入。

## 工具链与验证边界

上一轮在仓库隔离目录安装 Go 1.27.1 与 Rust 1.99.0，并保存官方来源与校验结果；详见配套 JSON。Rust 明确编译为 `aarch64-unknown-linux-musl`，使用随工具链提供的链接器。PATH、可执行临时目录、Go 模块离线设置仅对测试进程生效，未改变系统安装或 shell 配置。工具链与二进制文件不加入版本库。

本记录不覆盖 macOS 原生桌面权限、NFS、断电持久性、任意外部副作用恰好一次、真实云服务、可选 Python 框架、浏览器视觉或电子书。后续源文件变化需重新测试。

## 复核入口

[完整凭据](runtime-verification/2026-10-06.json)登记源文件摘要、32 份原始证据、测试及演示边界。

```bash
python3 -m unittest discover -s scripts -p test_runtime_verification_receipt.py -v
```

该命令检查已保存证据，不重新运行项目。实际重跑应在匹配快照、具备上述工具链的环境中分别执行：

```bash
python3 scripts/project_test.py changelog-writer-from-git --all --solution --strict
python3 scripts/project_test.py distributed-eval-farm --all --solution --strict
python3 scripts/project_test.py desktop-control --all --solution --strict
python3 scripts/project_test.py durable-agent-jobs --all --solution --strict
```
